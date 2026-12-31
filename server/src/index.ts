import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { profilesRouter } from "./routes/profiles.js";
import { contentRouter } from "./routes/content.js";
import { progressRouter } from "./routes/progress.js";
import "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webDist = path.join(__dirname, "../../web/dist");

const app = express();
app.use(express.json());

app.get("/healthz", (_req, res) => res.send("ok"));
app.use("/api/profiles", profilesRouter);
app.use("/api/progress", progressRouter);
app.use("/api", contentRouter);

app.use(express.static(webDist));
app.get("*", (_req, res) => res.sendFile(path.join(webDist, "index.html")));

const port = Number(process.env.PORT ?? 8080);
app.listen(port, () => console.log(`cviceni server listening on ${port}`));
