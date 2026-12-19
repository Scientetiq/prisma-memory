// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. Metrics of the fourteen standard PDF fonts for the builds whose cut removes the library's metric tables
// (S15 in CUT-SPEC.json): no metric data except the single monospace advance width 600 of the Courier family. Imports nothing.

const COURIER = ["Courier", "Courier-Bold", "Courier-BoldOblique", "Courier-Oblique"];
const OTHERS = ["Helvetica", "Helvetica-Bold", "Helvetica-BoldOblique", "Helvetica-Oblique", "Times-Roman", "Times-Bold",
  "Times-BoldItalic", "Times-Italic", "Symbol", "ZapfDingbats"];

let metrics = null;

/** The table of the fourteen fonts, built on first call: Courier's four faces map to 600, the others to an empty width map. */
function getMetrics() {
  if (metrics === null) {
    const table = Object.create(null);
    for (const name of COURIER) table[name] = 600;
    for (const name of OTHERS) table[name] = () => Object.create(null);
    metrics = Object.freeze(table);
  }
  return metrics;
}

const basicMetrics = Object.freeze(Object.create(null));

/** The basic metrics of the fourteen fonts: none. */
function getFontBasicMetrics() {
  return basicMetrics;
}

export { getMetrics, getFontBasicMetrics };
