import { en, type Dict } from "./en";
import { cs } from "./cs";

const dicts: Record<"en" | "cs", Dict> = { en, cs };

export function makeT(locale: "en" | "cs") {
  const dict = dicts[locale] ?? en;
  return (key: keyof Dict, vars?: Record<string, string | number>): string => {
    let str: string = dict[key] ?? en[key] ?? String(key);
    if (vars) for (const [k, v] of Object.entries(vars)) str = str.replace(`{${k}}`, String(v));
    return str;
  };
}
