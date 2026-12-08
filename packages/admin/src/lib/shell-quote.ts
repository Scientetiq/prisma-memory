import { text as M } from "../messages/oauth-connect";

export type ShellKind = "posix" | "powershell";

/** Shell quoting applies even to administrator-controlled addresses. No secret enters a command. */
export function shellQuote(value: string, shell: ShellKind): string {
  if (/[\r\n\0]/.test(value)) throw new Error(M.invalidLineBreakInConnectionParameters);
  return shell === "powershell" ? "'" + value.replaceAll("'", "''") + "'" : "'" + value.replaceAll("'", "'\"'\"'") + "'";
}
