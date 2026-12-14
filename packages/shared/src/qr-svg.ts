// Origin. qrCodeSvg follows the SVG output routine of the qrcodegen library (Project Nayuki, TypeScript version
// 1.8.0, MIT licence): one path of unit squares, one per dark module, over a white square with a quiet zone of
// `border` modules. The rest of the port is in qr-encode.ts; its header and THIRD-PARTY-NOTICES.md carry the same
// notice, and third_party_licenses/qrcodegen-MIT.txt holds the licence text. The routine is short, but the notice is
// repeated below so that this file carries it wherever it goes on its own.
//
// ---------------------------------------------------------------- qrcodegen licence notice (MIT)
// QR Code generator library (TypeScript)
//
// Copyright (c) Project Nayuki. (MIT License)
// https://www.nayuki.io/page/qr-code-generator-library
//
// Permission is hereby granted, free of charge, to any person obtaining a copy of
// this software and associated documentation files (the "Software"), to deal in
// the Software without restriction, including without limitation the rights to
// use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
// the Software, and to permit persons to whom the Software is furnished to do so,
// subject to the following conditions:
// - The above copyright notice and this permission notice shall be included in
//   all copies or substantial portions of the Software.
// - The Software is provided "as is", without warranty of any kind, express or
//   implied, including but not limited to the warranties of merchantability,
//   fitness for a particular purpose and noninfringement. In no event shall the
//   authors or copyright holders be liable for any claim, damages or other
//   liability, whether in an action of contract, tort or otherwise, arising from,
//   out of or in connection with the Software or the use or other dealings in the
//   Software.
// ---------------------------------------------------------------- end of notice

import { encodeQrText, type QrCode } from "./qr-encode.ts";

export const QR_BORDER = 4;

export function qrCodeSvg(qr: QrCode, border: number = QR_BORDER): string {
  if (!Number.isInteger(border) || border < 0 || border > 16) throw new RangeError("QR: border 0–16 modules");
  const n = qr.size + border * 2;
  const parts: string[] = [];
  for (let y = 0; y < qr.size; y++) {
    for (let x = 0; x < qr.size; x++) if (qr.modules[y]![x]) parts.push(`M${x + border},${y + border}h1v1h-1z`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" version="1.1" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR code">`
    + `<rect width="${n}" height="${n}" fill="#ffffff"/><path d="${parts.join("")}" fill="#000000"/></svg>`;
}

export function qrSvg(text: string): string {
  return qrCodeSvg(encodeQrText(text, { ecl: "M" }));
}
