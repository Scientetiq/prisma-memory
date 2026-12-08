// The English source of the `setting-labels` area. Its en.ts holds an empty overlay: the English labels and option
// titles are the table SETTING_LABELS of lib/setting-labels.ts (next to the messages folder). This module reads that
// table with the TypeScript parser (nothing is executed) and returns it in the shape of an overlay, so that a language
// overlay is compared with it like any catalogue: { SETTING_LABELS_OVERLAY: { "<path>": { label, options?: { value: title } } } }.
// Accepted entry forms: L("label"), L("label", [{ value: "v", title: "t" }, …]) and
// L("label", ["v", …].map((value) => ({ value, title: value }))). Anything else is refused, so the check never guesses.

import fs from "node:fs";
import path from "node:path";
import { ToolError, loadTypeScript } from "./catalogs.mjs";

export const SETTING_LABELS_AREA = "setting-labels";
export const OVERLAY_EXPORT = "SETTING_LABELS_OVERLAY";
const TABLE = "SETTING_LABELS";

/** The table file for a messages directory: <dir>/../lib/setting-labels.ts, or null when there is none. */
export function settingLabelsSource(dir) {
  const f = path.join(dir, "..", "lib", "setting-labels.ts");
  return fs.existsSync(f) ? f : null;
}

/** The English table of the file as an overlay-shaped module object. */
export function readSettingLabels(file) {
  const ts = loadTypeScript();
  const sf = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const where = (n) => `${path.basename(file)}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1}`;
  const fail = (n, why) => { throw new ToolError(`${where(n)}: ${why}`); };
  const text = (n, what) => (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) ? n.text : fail(n, `${what} is not a string literal`));
  const prop = (o, name) => o.properties.find((p) => p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) && p.name.text === name);

  const options = (n) => {
    const out = {};
    if (ts.isArrayLiteralExpression(n)) {
      for (const el of n.elements) {
        if (!ts.isObjectLiteralExpression(el)) fail(el, "an option is not an object literal");
        const v = prop(el, "value"), t = prop(el, "title");
        if (!v || !t || !ts.isPropertyAssignment(v) || !ts.isPropertyAssignment(t)) fail(el, "an option needs value and title");
        out[text(v.initializer, "an option value")] = text(t.initializer, "an option title");
      }
      return out;
    }
    // ["a", "b"].map((value) => ({ value, title: value })): each value is its own title
    if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === "map"
      && ts.isArrayLiteralExpression(n.expression.expression) && n.arguments.length === 1) {
      const fn = n.arguments[0];
      const body = fn && ts.isArrowFunction(fn) && ts.isParenthesizedExpression(fn.body) ? fn.body.expression : null;
      const param = fn && ts.isArrowFunction(fn) && fn.parameters.length === 1 && ts.isIdentifier(fn.parameters[0].name) ? fn.parameters[0].name.text : null;
      const same = body && ts.isObjectLiteralExpression(body) && param && body.properties.length === 2
        && body.properties.every((p) => (ts.isShorthandPropertyAssignment(p) && p.name.text === "value" && param === "value")
          || (ts.isPropertyAssignment(p) && p.name.text === "value" && ts.isIdentifier(p.initializer) && p.initializer.text === param)
          || (ts.isPropertyAssignment(p) && p.name.text === "title" && ts.isIdentifier(p.initializer) && p.initializer.text === param));
      if (!same) fail(n, "options built by a map other than (value) => ({ value, title: value })");
      for (const el of n.expression.expression.elements) { const v = text(el, "an option value"); out[v] = v; }
      return out;
    }
    return fail(n, "options are neither an array literal nor a map of one");
  };

  let table = null;
  const visit = (n) => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.name.text === TABLE && n.initializer) table = n.initializer;
    if (!table) n.forEachChild(visit);
  };
  visit(sf);
  if (!table || !ts.isObjectLiteralExpression(table)) throw new ToolError(`${path.basename(file)}: no object literal ${TABLE}`);

  const labels = {};
  for (const p of table.properties) {
    if (!ts.isPropertyAssignment(p) || !(ts.isStringLiteral(p.name) || ts.isIdentifier(p.name))) fail(p, "an entry is not a plain property");
    const call = p.initializer;
    if (!ts.isCallExpression(call) || !ts.isIdentifier(call.expression) || call.arguments.length < 1 || call.arguments.length > 2) {
      fail(p, "an entry is not L(label[, options])");
    }
    const entry = { label: text(call.arguments[0], "a label") };
    if (call.arguments[1]) entry.options = options(call.arguments[1]);
    if (Object.hasOwn(labels, p.name.text)) fail(p, `the path ${p.name.text} is listed twice`);
    labels[p.name.text] = entry;
  }
  return { [OVERLAY_EXPORT]: labels };
}
