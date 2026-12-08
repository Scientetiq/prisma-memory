// Parameter types of the functions of an English catalogue, read from the source with the TypeScript parser (no type
// checker). The result maps a key path ("TEXT.count", "GROUPS[2].hint") to one descriptor per parameter, which tells
// the checker what to call the function with.

import fs from "node:fs";
import { loadTypeScript } from "./catalogs.mjs";

/**
 * Descriptor of one parameter:
 *   { number, string, boolean, literals: string[] | null, probeable }
 * A parameter without annotation accepts numbers and strings. A parameter of another type (an object, a named type)
 * is not probeable: the function is then checked for kind and arity only. functionParams() adds the parameter's
 * name (name: string | null) to each descriptor.
 */
export function describeType(text) {
  if (text == null) return { number: true, string: true, boolean: false, literals: null, probeable: true };
  const t = text.replace(/\s+/g, " ").trim();
  const parts = splitUnion(t);
  const literals = [];
  let number = false, string = false, boolean = false, other = false, array = null;
  for (const p of parts) {
    const el = /^(?:readonly\s+)?(string|number)\[\]$|^(?:Readonly)?Array<(string|number)>$/.exec(p);
    if (el) { array = el[1] ?? el[2]; continue; }
    if (p === "unknown" || p === "any") { number = true; string = true; }
    else if (p === "number" || p === "bigint") number = true;
    else if (p === "string") string = true;
    else if (p === "boolean" || p === "true" || p === "false") boolean = true;
    else if (p === "null" || p === "undefined" || p === "void") continue;
    else if (/^"[^"]*"$|^'[^']*'$/.test(p)) literals.push(p.slice(1, -1));
    else if (/^-?\d+(\.\d+)?$/.test(p)) { number = true; }
    else other = true;
  }
  const probeable = number || string || boolean || array !== null || literals.length > 0;
  return { number, string, boolean, array, literals: literals.length ? literals : null, probeable: probeable && !(other && !number && !string) };
}

function splitUnion(t) {
  const out = [];
  let depth = 0, cur = "";
  for (const ch of t) {
    if ("<({[".includes(ch)) depth++;
    else if (">)}]".includes(ch)) depth--;
    if (ch === "|" && depth === 0) { out.push(cur.trim()); cur = ""; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
}

/** Map key path -> parameter descriptors, for every function literal reachable from the exports of file. */
export function functionParams(file) {
  const ts = loadTypeScript();
  const src = fs.readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const map = new Map();

  const record = (fn, p) => {
    map.set(p, fn.parameters.map((par) => {
      if (par.dotDotDotToken) return { number: false, string: false, boolean: false, literals: null, probeable: false, rest: true };
      if (!ts.isIdentifier(par.name)) return { number: false, string: false, boolean: false, literals: null, probeable: false, name: null };
      return { ...describeType(par.type ? par.type.getText(sf) : null), name: par.name.text };
    }));
  };

  const propName = (name) => {
    if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name) || ts.isPrivateIdentifier?.(name)) return name.text;
    return null;
  };

  const visit = (node, p) => {
    if (!node) return;
    while (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isNonNullExpression(node)
      || (ts.isSatisfiesExpression && ts.isSatisfiesExpression(node)) || ts.isTypeAssertionExpression?.(node)) node = node.expression;
    if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) return record(node, p);
    if (ts.isCallExpression(node)) {
      const callee = node.expression.getText(sf);
      if (callee === "Object.freeze") return visit(node.arguments[0], p);
      if (callee === "plural") return visit(node.arguments[0], `${p}.plural`);
      return;
    }
    if (ts.isObjectLiteralExpression(node)) {
      for (const prop of node.properties) {
        const name = prop.name ? propName(prop.name) : null;
        if (name == null) continue;
        if (ts.isPropertyAssignment(prop)) visit(prop.initializer, `${p}.${name}`);
        else if (ts.isMethodDeclaration(prop)) record(prop, `${p}.${name}`);
      }
      return;
    }
    if (ts.isArrayLiteralExpression(node)) {
      node.elements.forEach((el, i) => visit(el, `${p}[${i}]`));
    }
  };

  for (const st of sf.statements) {
    const exported = st.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    if (!exported) continue;
    if (ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name)) visit(d.initializer, d.name.text);
    } else if (ts.isFunctionDeclaration(st) && st.name) {
      record(st, st.name.text);
    }
  }
  return map;
}
