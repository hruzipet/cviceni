"""Builds web/public/model/body.{json,bin} from MakeHuman CC0 assets (makehumancommunity/mpfb2)."""

import gzip
import json
import struct
import sys
from pathlib import Path

SOURCE = Path(sys.argv[1]) / "src/mpfb/data"
OUT = Path(__file__).resolve().parent.parent / "web/public/model"

TARGETS: dict[str, float] = {
    "macrodetails/caucasian-male-young": 1.0,
    "macrodetails/universal-male-young-maxmuscle-averageweight": 0.75,
    "macrodetails/universal-male-young-averagemuscle-averageweight": 0.25,
    "macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions": 0.75,
}
MESH_GROUPS = {"body": 0, "helper-l-eye": 1, "helper-r-eye": 1}


def load_obj(path: Path) -> tuple[list[list[float]], dict[str, list[list[int]]]]:
    vertices: list[list[float]] = []
    groups: dict[str, list[list[int]]] = {}
    current = ""
    for line in path.read_text().splitlines():
        kind, _, rest = line.partition(" ")
        if kind == "v":
            vertices.append([float(v) for v in rest.split()])
        elif kind == "g":
            current = rest.strip()
        elif kind == "f":
            groups.setdefault(current, []).append([int(p.split("/")[0]) - 1 for p in rest.split()])
    return vertices, groups


def apply_targets(vertices: list[list[float]]) -> None:
    for name, weight in TARGETS.items():
        with gzip.open(SOURCE / f"targets/{name}.target.gz", "rt") as handle:
            for line in handle:
                parts = line.split()
                if len(parts) != 4 or parts[0].startswith("#"):
                    continue
                vertex = vertices[int(parts[0])]
                for axis in range(3):
                    vertex[axis] += weight * float(parts[axis + 1])


def main() -> None:
    vertices, groups = load_obj(SOURCE / "3dobjs/base.obj")
    apply_targets(vertices)
    rig = json.loads((SOURCE / "rigs/standard/rig.game_engine.json").read_text())
    rig = rig.get("bones", rig)
    weights = json.loads((SOURCE / "rigs/standard/weights.game_engine.json").read_text())["weights"]

    floor = min(vertices[i][1] for face in groups["body"] for i in face)

    def to_world(point: list[float]) -> list[float]:
        return [round(point[0] * 0.1, 5), round((point[1] - floor) * 0.1, 5), round(point[2] * 0.1, 5)]

    def joint(spec: dict) -> list[float]:
        if spec.get("strategy") == "CUBE":
            ids = sorted({i for face in groups[spec["cube_name"]] for i in face})
        elif spec.get("strategy") == "MEAN":
            ids = spec["vertex_indices"]
        else:
            ids = [spec["vertex_index"]]
        return to_world([sum(vertices[i][a] for i in ids) / len(ids) for a in range(3)])

    # parents must precede children
    order: list[str] = []
    pending = dict(rig)
    while pending:
        for name, bone in list(pending.items()):
            if not bone["parent"] or bone["parent"] in order:
                order.append(name)
                del pending[name]

    influences: dict[int, list[tuple[float, int]]] = {}
    for bone_name, pairs in weights.items():
        bone_index = order.index(bone_name)
        for vertex_index, weight in pairs:
            influences.setdefault(vertex_index, []).append((weight, bone_index))

    remap: dict[int, int] = {}
    positions: list[float] = []
    parts: list[int] = []
    skin_index: list[int] = []
    skin_weight: list[int] = []
    indices: list[int] = []
    head = order.index("head")

    for group, part in MESH_GROUPS.items():
        for face in groups[group]:
            local = []
            for i in face:
                if i not in remap:
                    remap[i] = len(parts)
                    positions.extend(to_world(vertices[i]))
                    parts.append(part)
                    top = sorted(influences.get(i, [(1.0, head)]), reverse=True)[:4]
                    if part == 1:
                        top = [(1.0, head)]
                    total = sum(w for w, _ in top) or 1.0
                    top += [(0.0, 0)] * (4 - len(top))
                    quantized = [round(w / total * 255) for w, _ in top]
                    quantized[0] += 255 - sum(quantized)
                    skin_weight.extend(quantized)
                    skin_index.extend(b for _, b in top)
                local.append(remap[i])
            for a, b, c in [(0, 1, 2), (0, 2, 3)][: len(local) - 2]:
                indices.extend([local[a], local[b], local[c]])

    count = len(parts)
    assert count < 65536
    blob = struct.pack(f"<{count * 3}f", *positions)
    blob += struct.pack(f"<{len(indices)}H", *indices)
    blob += bytes(skin_index) + bytes(skin_weight) + bytes(parts)

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "body.bin").write_bytes(blob)
    meta = {
        "vertexCount": count,
        "indexCount": len(indices),
        "bones": [{"name": n, "parent": rig[n]["parent"], "head": joint(rig[n]["head"]), "tail": joint(rig[n]["tail"])} for n in order],
    }
    (OUT / "body.json").write_text(json.dumps(meta, separators=(",", ":")))
    (OUT / "LICENSE.txt").write_text(
        "Human body mesh, rig and morph data: MakeHuman / MPFB assets, CC0 1.0 (public domain).\n"
        "Source: https://github.com/makehumancommunity/mpfb2\n"
    )
    print(count, "vertices", len(indices) // 3, "triangles", len(blob), "bytes")
    for bone in meta["bones"]:
        if bone["name"] in {"pelvis", "spine_01", "spine_02", "spine_03", "neck_01", "head", "clavicle_l", "upperarm_l", "lowerarm_l", "hand_l", "thigh_l", "calf_l", "foot_l", "ball_l", "middle_03_l"}:
            print(bone["name"], bone["head"], bone["tail"])


if __name__ == "__main__":
    main()
