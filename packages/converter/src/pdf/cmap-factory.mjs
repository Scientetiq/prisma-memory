// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The binary data factory of the extraction child: it serves the vendored character maps and
// nothing else. The set is the specification's allow list (the 168 `cmaps/<name>.bcmap` records); a requested file name is
// compared with the base names of that set as a whole and never treated as a path. Before a map is served, its size and
// SHA-256 are compared with its record; a map that differs is refused as a name outside the set is.
// For standard font data it throws the one message that the console collector classifies as standard_font_data_absent.

import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

export const STANDARD_FONT_DATA_MESSAGE = "Binary data factory: standard font data is not provided";
const CMAP_PREFIX = "cmaps/";
const CMAP_SUFFIX = ".bcmap";

/**
 * cmapDir: the folder of the maps, ending with a separator. allowList: `allow_list.files` of the specification.
 * Returns the factory class that getDocument() instantiates.
 */
export function createCMapFactory({ cmapDir, allowList }) {
  if (typeof cmapDir !== "string" || cmapDir.length === 0) throw new TypeError("createCMapFactory: cmapDir is required");
  const records = new Map();
  for (const f of allowList) {
    if (typeof f.path !== "string" || !f.path.startsWith(CMAP_PREFIX) || !f.path.endsWith(CMAP_SUFFIX)) continue;
    const name = f.path.slice(CMAP_PREFIX.length);
    if (name.includes("/") || name.includes("\\")) continue;
    records.set(name, { size: f.size, sha256: f.sha256 });
  }
  const names = Object.freeze([...records.keys()].sort());

  class CMapFactory {
    constructor(options = {}) {
      this.options = options;
    }

    static get names() {
      return names;
    }

    async fetch({ kind, filename } = {}) {
      if (kind === "standardFontDataUrl") throw new Error(STANDARD_FONT_DATA_MESSAGE);
      if (kind !== "cMapUrl") throw new Error("Binary data factory: unsupported kind");
      const record = typeof filename === "string" ? records.get(filename) : undefined;
      if (!record) throw new Error("Binary data factory: not in the vendored set");
      const bytes = readFileSync(cmapDir + filename);
      if (bytes.length !== record.size || createHash("sha256").update(bytes).digest("hex") !== record.sha256) {
        throw new Error("Binary data factory: not in the vendored set");
      }
      return new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.length);
    }
  }
  return CMapFactory;
}
