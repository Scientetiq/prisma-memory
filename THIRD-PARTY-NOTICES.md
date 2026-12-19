# Third-party notices

This file names the third-party material of Prisma Memory: what this repository includes, with the copyright holder
and the full text of each licence, and what the build installs or pulls on your server. The short list is in
[NOTICE](NOTICE); the licence texts are also in the `third_party_licenses/` directory. None of this material is part
of the Software as defined in the Prisma Memory License 1.0: each component is used under its own licence.

## Included in this repository

| Component | Version | Copyright | Licence | Where |
| --- | --- | --- | --- | --- |
| Inter typeface, by Rasmus Andersson: two font files (Latin and Cyrillic subsets) for weights 400, 500 and 600 | 4.001 (git 66647c0bb) | 2016 The Inter Project Authors | SIL Open Font License 1.1 | `packages/admin/src/app/fonts.css` |
| Lucide icons (path data), with portions derived from Feather | several releases | 2026 Lucide Icons and Contributors; 2013-present Cole Bemis for the Feather portions | ISC, and MIT for the Feather portions | `packages/admin/src/components/icons.tsx`, `packages/admin/src/app/icon.svg` |
| QR Code generator library, by Project Nayuki (abridged port; the SVG output follows the library's own SVG routine) | 1.8.0 of the TypeScript library | Project Nayuki | MIT | `packages/shared/src/qr-encode.ts`, `packages/shared/src/qr-svg.ts` |
| Unicode Character Database (derived tables) | 15.1.0 | 1991-2026 Unicode, Inc. | Unicode License v3 | `packages/shared/src/pipeline-text/unicode-data.ts`, `packages/converter/src/pdf/bidi-types.mjs` |
| SequenceMatcher from Python's difflib module, ported to TypeScript, and the float_divmod rule | CPython 3.13 | 2001-2024 Python Software Foundation | Python Software Foundation License Version 2 | `packages/shared/src/pipeline-text/difflib.ts`, `packages/shared/src/pipeline-text/pytext.ts` |
| pdf.js 6.5.438 (`pdfjs-dist`), two files, modified: parts removed and replaced, changes marked in the files | pdfjs-dist 6.5.438 | Mozilla Foundation, and the holders named in the section below | Apache-2.0, with parts under MIT, BSD-3-Clause and the Adobe font-metrics notice | `packages/converter/vendor/pdfjs/pdf.worker.mjs`, `packages/converter/vendor/pdfjs/pdf.mjs` |
| Adobe character maps shipped with pdf.js 6.5.438, 168 files, unmodified | pdfjs-dist 6.5.438 | 1990-2009 Adobe Systems Incorporated | BSD-3-Clause | `packages/converter/vendor/pdfjs/cmaps/` |

### Inter typeface

`packages/admin/src/app/fonts.css` embeds two subsets of the Inter typeface, Latin and Cyrillic, for the weights 400,
500 and 600. The same text is in `third_party_licenses/Inter-OFL-1.1.txt`.

```text
Copyright (c) 2016 The Inter Project Authors (https://github.com/rsms/inter)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL

-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION AND CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```

### Lucide icons

`packages/admin/src/components/icons.tsx` and `packages/admin/src/app/icon.svg` carry path data of Lucide icons; the
icons named in the text below are derived from the Feather project. The same text is in
`third_party_licenses/Lucide-ISC-and-Feather-MIT.txt`.

```text
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### QR Code generator library

`packages/shared/src/qr-encode.ts` is an abridged port of version 1.8.0 of the TypeScript QR Code generator library
by Project Nayuki: byte mode only, without segments and ECI. The file keeps the notice below in its header.
`packages/shared/src/qr-svg.ts` writes a code as SVG the way the library's own SVG routine does. The same text is in
`third_party_licenses/qrcodegen-MIT.txt`.

```text
QR Code generator library (TypeScript)

Copyright (c) Project Nayuki. (MIT License)
https://www.nayuki.io/page/qr-code-generator-library

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:
- The above copyright notice and this permission notice shall be included in
  all copies or substantial portions of the Software.
- The Software is provided "as is", without warranty of any kind, express or
  implied, including but not limited to the warranties of merchantability,
  fitness for a particular purpose and noninfringement. In no event shall the
  authors or copyright holders be liable for any claim, damages or other
  liability, whether in an action of contract, tort or otherwise, arising from,
  out of or in connection with the Software or the use or other dealings in the
  Software.
```

### Unicode data

`packages/shared/src/pipeline-text/unicode-data.ts` and `packages/converter/src/pdf/bidi-types.mjs` hold tables
derived from the Unicode Character Database 15.1.0 (`UnicodeData.txt`, SHA-256
`2fc713e6a31a87c4850a37fe2caffa4218180fadb5de86b43a143ddb4581fb86`). The same text is in
`third_party_licenses/Unicode-3.0.txt`.

```text
UNICODE LICENSE V3

COPYRIGHT AND PERMISSION NOTICE

Copyright © 1991-2026 Unicode, Inc.

NOTICE TO USER: Carefully read the following legal agreement. BY
DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.

Permission is hereby granted, free of charge, to any person obtaining a
copy of data files and any associated documentation (the "Data Files") or
software and any associated documentation (the "Software") to deal in the
Data Files or Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, and/or sell
copies of the Data Files or Software, and to permit persons to whom the
Data Files or Software are furnished to do so, provided that either (a)
this copyright and permission notice appear with all copies of the Data
Files or Software, or (b) this copyright and permission notice appear in
associated Documentation.

THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
THIRD PARTY RIGHTS.

IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
FILES OR SOFTWARE.

Except as contained in this notice, the name of a copyright holder shall
not be used in advertising or otherwise to promote the sale, use or other
dealings in these Data Files or Software without prior written
authorization of the copyright holder.
```

### CPython port of difflib

Copyright (c) 2001-2024 Python Software Foundation; All Rights Reserved.

`packages/shared/src/pipeline-text/difflib.ts` is a port of the `SequenceMatcher` class of the `difflib` module of
CPython 3.13. Summary of the changes made to Python: ported to TypeScript; elements are strings; `isjunk` is not
supported. `packages/shared/src/pipeline-text/pytext.ts` follows CPython's `float_divmod` rule for `divmod` of two
floating-point numbers (the quotient rounded down, the remainder with the sign of the divisor), written in TypeScript.
The same licence text is in
[third_party_licenses/Python-PSF-2.0.txt](third_party_licenses/Python-PSF-2.0.txt), followed there by a summary of
the same changes in its own words.

```text
PYTHON SOFTWARE FOUNDATION LICENSE VERSION 2
--------------------------------------------

1. This LICENSE AGREEMENT is between the Python Software Foundation
("PSF"), and the Individual or Organization ("Licensee") accessing and
otherwise using this software ("Python") in source or binary form and
its associated documentation.

2. Subject to the terms and conditions of this License Agreement, PSF hereby
grants Licensee a nonexclusive, royalty-free, world-wide license to reproduce,
analyze, test, perform and/or display publicly, prepare derivative works,
distribute, and otherwise use Python alone or in any derivative version,
provided, however, that PSF's License Agreement and PSF's notice of copyright,
i.e., "Copyright (c) 2001-2024 Python Software Foundation; All Rights Reserved"
are retained in Python alone or in any derivative version prepared by Licensee.

3. In the event Licensee prepares a derivative work that is based on
or incorporates Python or any part thereof, and wants to make
the derivative work available to others as provided herein, then
Licensee hereby agrees to include in any such work a brief summary of
the changes made to Python.

4. PSF is making Python available to Licensee on an "AS IS"
basis.  PSF MAKES NO REPRESENTATIONS OR WARRANTIES, EXPRESS OR
IMPLIED.  BY WAY OF EXAMPLE, BUT NOT LIMITATION, PSF MAKES NO AND
DISCLAIMS ANY REPRESENTATION OR WARRANTY OF MERCHANTABILITY OR FITNESS
FOR ANY PARTICULAR PURPOSE OR THAT THE USE OF PYTHON WILL NOT
INFRINGE ANY THIRD PARTY RIGHTS.

5. PSF SHALL NOT BE LIABLE TO LICENSEE OR ANY OTHER USERS OF PYTHON
FOR ANY INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES OR LOSS AS
A RESULT OF MODIFYING, DISTRIBUTING, OR OTHERWISE USING PYTHON,
OR ANY DERIVATIVE THEREOF, EVEN IF ADVISED OF THE POSSIBILITY THEREOF.

6. This License Agreement will automatically terminate upon a material
breach of its terms and conditions.

7. Nothing in this License Agreement shall be deemed to create any
relationship of agency, partnership, or joint venture between PSF and
Licensee.  This License Agreement does not grant permission to use PSF
trademarks or trade name in a trademark sense to endorse or promote
products or services of Licensee, or any third party.

8. By copying, installing or otherwise using Python, Licensee
agrees to be bound by the terms and conditions of this License
Agreement.
```

### pdf.js (two modified files)

In the two modified pdf.js files (`pdf.mjs` and `pdf.worker.mjs`), third-party material is everything outside the marked regions, together with the names and signatures of that material repeated inside them: it comes from the pdf.js project and stays under the terms its parts carry, which `THIRD-PARTY-NOTICES.md` lists with their scopes; it is not part of the Software, and the Prisma Memory License restricts no right those terms give in it. The Licensor's original contributions inside the marked regions — the regions between the comment lines `PRISMA-MEMORY-CHANGE-BEGIN` and `PRISMA-MEMORY-CHANGE-END`, the change notice at the head of each file included — are part of the Software under the Prisma Memory License 1.0.

`packages/converter/vendor/pdfjs/` holds two files of `pdfjs-dist` 6.5.438, published by the pdf.js project (Mozilla
Foundation) on the npm registry (`https://registry.npmjs.org/pdfjs-dist/-/pdfjs-dist-6.5.438.tgz`, SHA-256
`7461aefcd27c4ef0dd76f9ca5760f09466eb6b3f934432670c12132e7b3d6faa`, build `0a4153349` as `PROVENANCE.json` records
it; source repository `https://github.com/mozilla/pdf.js`, release tag of version 6.5.438). Both are modified: parts
are removed and replaced, and each file says what was changed in a change notice at its head, with every changed region
marked.

| File | SPDX expression (from its change notice) | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| `pdf.worker.mjs` | `Apache-2.0 AND MIT AND BSD-3-Clause AND APAFML AND LicenseRef-Prisma-Memory` | 2 072 610 | `cc573a4875a9f0e2a9639e1a24d46555b829017b186af3ae41ed1626b1710c0e` |
| `pdf.mjs` | `Apache-2.0 AND LicenseRef-Prisma-Memory` | 886 279 | `bb43e7170615af0eb01eddcd2dfb06cb006b935236838dfbfeab7ae499e16ce7` |

How the files were produced and how to check them: `CUT-SPEC.json` (161 712 bytes, SHA-256
`be34e8b6afbfa9108c5e85874fc6dfc4db20eecad01a058374f4d0892f912f16`) and `PROVENANCE.json` (24 290 bytes, SHA-256
`f147ae319f254c7e47f478386783d11dce811836ba498a561766a0123dbad980`) beside them. The same folder holds the 168 character
maps of the package, 1 165 667 bytes in all, unmodified (see "Adobe character maps"); their sums are in
`third_party_licenses/pdfjs-cmaps.sha256`. The same record of scopes, changes and origins is in
`third_party_licenses/pdfjs-modified-files.txt`.

Flate streams are inflated by `fflate`; see 'fflate and sax'.

#### Scopes inside the retained material

Line numbers are those of the published files (W: `build/pdf.worker.mjs`, M: `build/pdf.mjs`).

| Part | Where | Copyright and attribution | Licence | Revision | Text |
| --- | --- | --- | --- | --- | --- |
| The publisher's own code | everything not below | the notice both files carry, quoted below | Apache-2.0 | `pdfjs-dist` 6.5.438 | below; [third_party_licenses/pdfjs-Apache-2.0.txt](third_party_licenses/pdfjs-Apache-2.0.txt) |
| Brotli decoder | W:6472-8401 | "Copyright 2017 Google Inc. All Rights Reserved." with "Distributed under MIT license."; `LICENSE_BROTLI`: "Copyright (c) 2009, 2010, 2013-2016 by the Brotli Authors." | MIT | Brotli `js/decode.js` at `3499acbb7ac7818c1b929a8c9c5c5f8a634751da`, byte-identical | below; [third_party_licenses/pdfjs-brotli-MIT.txt](third_party_licenses/pdfjs-brotli-MIT.txt) |
| MurmurHash3 port | both files | "Copyright 2014 Opera Software ASA"; based on a public-domain reference | Apache-2.0 | as it stands in `pdfjs-dist` 6.5.438 | [third_party_licenses/pdfjs-Apache-2.0.txt](third_party_licenses/pdfjs-Apache-2.0.txt) |
| `bezierBoundingBox` | W:700, M:709 | "Copyright (c) 2013 Adobe Systems Incorporated. All rights reserved."; Snap.svg's `NOTICE` line 1 and the credit above `curveDim`, quoted below | Apache-2.0 | Snap.svg `src/path.js` at `b365287722a72526000ac4bfcf0ce4cac2faa015` | [third_party_licenses/pdfjs-Apache-2.0.txt](third_party_licenses/pdfjs-Apache-2.0.txt) |
| `XMLParserBase` | from W:39035 | "Copyright 2014 Mozilla Foundation"; no `NOTICE` | Apache-2.0 | shumway `src/avm2/natives/xml.ts` at `16451d8836fa85f4b16eeda8b4bda2fa9e2b22b0` | [third_party_licenses/pdfjs-Apache-2.0.txt](third_party_licenses/pdfjs-Apache-2.0.txt) |
| `JpegError` (five lines) | W:4208-4212 | the publisher's material; the 2011 JPEG decoder's credit lines, quoted below | Apache-2.0; MIT texts shipped as a precaution | `pdfjs-dist` 6.5.438; jpgjs texts at the commits below | below; [third_party_licenses/pdfjs-jpgjs-MIT-2011.txt](third_party_licenses/pdfjs-jpgjs-MIT-2011.txt) |
| Metrics of the fourteen standard fonts | W:20929-23952 | the AFM files' copyright and `Notice` lines, quoted below | the AFM notice (`APAFML`) | `Core14_AFMs.zip` (no revision; 127 150 bytes, SHA-256 `8c892c3c49553cfd2d2a27c4495b4bb12e2875115be7fd127ed3876df19d8654`) | below; [third_party_licenses/pdfjs-adobe-core14-MustRead.html](third_party_licenses/pdfjs-adobe-core14-MustRead.html), [third_party_licenses/pdfjs-adobe-core14-afm.txt](third_party_licenses/pdfjs-adobe-core14-afm.txt) |
| Glyph list and dingbat list | from W:11489; W:15819 | "Copyright 2002-2019 Adobe (http://www.adobe.com/)." | BSD-3-Clause | `adobe-type-tools/agl-aglfn` at `4036a9ca80a62f64f9de4f7321a9a045ad0ecfd6` (2019-10-31) | below; [third_party_licenses/pdfjs-adobe-glyph-list-BSD-3-Clause.txt](third_party_licenses/pdfjs-adobe-glyph-list-BSD-3-Clause.txt) |
| Encodings, CFF strings and charsets, Macintosh order | W:11459 and around; W:16381-16383; W:16151 | the publisher's material; equal to the published specifications (ISO 32000-1 Annex D, Technical Note 5176, Apple's `post` format 1), with named additions at empty codes (WinAnsi's eight, MacRoman's sixteen) | Apache-2.0 | `pdfjs-dist` 6.5.438 | [third_party_licenses/pdfjs-Apache-2.0.txt](third_party_licenses/pdfjs-Apache-2.0.txt) |
| Ten Chinese font-family names | W:36786-36790 | the publisher's material | Apache-2.0 | `pdfjs-dist` 6.5.438 | [third_party_licenses/pdfjs-Apache-2.0.txt](third_party_licenses/pdfjs-Apache-2.0.txt) |
| ZapfDingbats encoding additions | W:11465 region, codes 128-141 | the publisher's material; equal to the vendor's AFM encoding of ZapfDingbats | Apache-2.0 | `pdfjs-dist` 6.5.438 | [third_party_licenses/pdfjs-Apache-2.0.txt](third_party_licenses/pdfjs-Apache-2.0.txt) |

The font-style keyword set (W:32930) does not apply to this build: it is replaced by an empty set (see the changes).

The publisher's notice, which both files carry unchanged in their first lines:

```text
Copyright 2024 Mozilla Foundation

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

Line 1 of Snap.svg's `NOTICE` (at the revision above):

```text
Snap.svg is licensed under the Apache license version 2.0, January 2004  (see LICENSE file).
```

The credit comment above `curveDim` in Snap.svg's `src/path.js` (at the revision above):

```text
// Returns bounding box of cubic bezier curve.
// Source: http://blog.hackers-cafe.net/2009/06/how-to-calculate-bezier-curves-bounding.html
// Original version: NISHIO Hirokazu
// Modifications: https://github.com/timo22345
```

The glyph lists: Adobe Glyph List, table version 2.0 (`glyphlist.txt`), and ITC Zapf Dingbats Glyph List, table version
2.0 (`zapfdingbats.txt`), of `https://github.com/adobe-type-tools/agl-aglfn` at the revision above.

#### Changes

`pdf.worker.mjs`, from its change notice (line numbers of the published file):

```text
  lines 1801-1995    out 195 lines, 6080 bytes     in 5    colour-management binding: replaced by stubs
  lines 2788-2806    out 19 lines, 553 bytes       in 3    IccColorSpace.isUsable getter: replaced by a stub
  lines 4213-5299    out 1087 lines, 34253 bytes   in 0    JPEG decoder, except the class JpegError: removed
  lines 5355-5370    out 16 lines, 465 bytes       in 3    body of JpegStream.decodeImage: replaced by a stub
  lines 5376-5420    out 45 lines, 1486 bytes      in 3    body of JpegStream.getTransferableImage: replaced by
                                                           a stub
  lines 8446-8719    out 274 lines, 8086 bytes     in 3    generated JBIG2 loader: replaced by a stub
  lines 8922-9211    out 290 lines, 14193 bytes    in 3    Flate decoder: replaced by one binding line that passes
                                                           three names of this file (DecodeStream, FormatError,
                                                           warn) to a factory of Prisma Memory, which the import
                                                           line below this notice brings in from a separate file
  lines 9267-9544    out 278 lines, 8707 bytes     in 3    generated OpenJPEG loader: replaced by a stub
  lines 16210-16244  out 35 lines, 794 bytes       in 3    table of vertical presentation forms: replaced by an
                                                           empty table of the same name
  lines 28790-28885  out 96 lines, 108910 bytes    in 42   forty font tables for form rendering - glyph widths,
                                                           glyph mappings, scale factors and line metrics:
                                                           replaced by empty declarations of the same names
  lines 32442-32443  out 2 lines, 3037 bytes       in 3    bidirectional character-type tables: replaced by a
                                                           comment; the import line below this notice binds the
                                                           same two names to tables generated by Prisma Memory
                                                           from the Unicode Character Database 15.1.0, in a
                                                           separate file under the Unicode License V3
  line 32930         out 1 line, 425 bytes         in 3    font-style keyword set: replaced by an empty set
  line 65454         out 1 line, 39 bytes          in 0    source-map directive: removed
  after line 25      out nothing                   in 66   this notice
  after line 25      out nothing                   in 3    one import line, directly below this notice: it takes
                                                           the names the lines above say come from Prisma
                                                           Memory, all from one module of Prisma Memory
```

`pdf.mjs`, from its change notice:

```text
  lines 12906-12992  out 87 lines, 4747 bytes      in 3    body of FontLoader.#testFontLoaded: replaced by a stub
  lines 13223-13347  out 125 lines, 3836 bytes     in 3    content-disposition header parser: replaced by a stub
  lines 16114-16116  out 3 lines, 131 bytes        in 3    body of the text layer's font-size quantisation method:
                                                           replaced by a stub that returns its argument
  line 29224         out 1 line, 32 bytes          in 0    source-map directive: removed
  after line 25      out nothing                   in 34   this notice
```

#### The 2011 JPEG decoder

These texts are shipped as a precaution. They cover any part of the 2011 JPEG decoder's work that may remain in the modified worker. Shipping them does not mean that the decoder is shipped: the decoder was removed from this build.

The credit lines (lines 2-5 of `LICENSE` of `https://github.com/notmasteryet/jpgjs` at
`f1d30922fda93417669246f5a25cf2393dd9c108`):

```text
   Copyright (C) 2011 notmasteryet

   Contributors: Yury Delendik <ydelendik@mozilla.com>
                 Brendan Dahl <bdahl@mozilla.com>
```

The first MIT text, `LICENSE` at `497faf70c07a93a0d73e8c84957396e7d88e0919` (2011-08-09). The same text is in
`third_party_licenses/pdfjs-jpgjs-MIT-2011.txt`.

```text
Copyright (C) 2011 by notmasteryet

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

The second MIT text, `LICENSE` at `71fa3d6caa00e569e0096da9f22113adc810c8c2` (2011-11-22). The same text is in
`third_party_licenses/pdfjs-jpgjs-MIT-2011.txt`.

```text
Copyright (C) 2011 by notmasteryet

Contributors: Yury Delendik
              Brendan Dahl <bdahl@mozilla.com>

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

#### The font-metrics notice

The notice that accompanies Adobe's Core 14 AFM files, `MustRead.html` of `Core14_AFMs.zip`
(`https://download.macromedia.com/pub/developer/opentype/tech-notes/Core14_AFMs.zip`), whole. Its line ends are
normalised here to line feeds (the file ends its lines with lone carriage returns, which this file cannot keep); the
byte copy is `third_party_licenses/pdfjs-adobe-core14-MustRead.html`.

```html
<html>

	<head>
		<meta http-equiv="content-type" content="text/html;charset=iso-8859-1">
		<meta name="generator" content="Adobe GoLive 4">
		<title>Core 14 AFM Files - ReadMe</title>
	</head>

	<body bgcolor="white">
		<font color="white">or</font>
		<table border="0" cellpadding="0" cellspacing="2">
			<tr>
				<td width="40"></td>
				<td width="300">This file and the 14 PostScript(R) AFM files it accompanies may be used, copied, and distributed for any purpose and without charge, with or without modification, provided that all copyright notices are retained; that the AFM files are not distributed without this file; that all modifications to this file or any of the AFM files are prominently noted in the modified file(s); and that this paragraph is not modified. Adobe Systems has no responsibility or obligation to support the use of the AFM files. <font color="white">Col</font></td>
			</tr>
		</table>
	</body>

</html>
```

The copyright and `Notice` lines of the fourteen AFM files, by file (the files themselves are not distributed). The
same lines, with the vendor's paragraph and the modification note, are in
`third_party_licenses/pdfjs-adobe-core14-afm.txt`.

```text
Courier.afm
Comment Copyright (c) 1989, 1990, 1991, 1992, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.
Notice Copyright (c) 1989, 1990, 1991, 1992, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.

Courier-Bold.afm
Comment Copyright (c) 1989, 1990, 1991, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.
Notice Copyright (c) 1989, 1990, 1991, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.

Courier-BoldOblique.afm
Comment Copyright (c) 1989, 1990, 1991, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.
Notice Copyright (c) 1989, 1990, 1991, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.

Courier-Oblique.afm
Comment Copyright (c) 1989, 1990, 1991, 1992, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.
Notice Copyright (c) 1989, 1990, 1991, 1992, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.

Helvetica.afm
Comment Copyright (c) 1985, 1987, 1989, 1990, 1997 Adobe Systems Incorporated.  All Rights Reserved.
Notice Copyright (c) 1985, 1987, 1989, 1990, 1997 Adobe Systems Incorporated.  All Rights Reserved.Helvetica is a trademark of Linotype-Hell AG and/or its subsidiaries.

Helvetica-Bold.afm
Comment Copyright (c) 1985, 1987, 1989, 1990, 1997 Adobe Systems Incorporated.  All Rights Reserved.
Notice Copyright (c) 1985, 1987, 1989, 1990, 1997 Adobe Systems Incorporated.  All Rights Reserved.Helvetica is a trademark of Linotype-Hell AG and/or its subsidiaries.

Helvetica-BoldOblique.afm
Comment Copyright (c) 1985, 1987, 1989, 1990, 1997 Adobe Systems Incorporated.  All Rights Reserved.
Notice Copyright (c) 1985, 1987, 1989, 1990, 1997 Adobe Systems Incorporated.  All Rights Reserved.Helvetica is a trademark of Linotype-Hell AG and/or its subsidiaries.

Helvetica-Oblique.afm
Comment Copyright (c) 1985, 1987, 1989, 1990, 1997 Adobe Systems Incorporated.  All Rights Reserved.
Notice Copyright (c) 1985, 1987, 1989, 1990, 1997 Adobe Systems Incorporated.  All Rights Reserved.Helvetica is a trademark of Linotype-Hell AG and/or its subsidiaries.

Symbol.afm
Comment Copyright (c) 1985, 1987, 1989, 1990, 1997 Adobe Systems Incorporated. All rights reserved.
Notice Copyright (c) 1985, 1987, 1989, 1990, 1997 Adobe Systems Incorporated. All rights reserved.

Times-Bold.afm
Comment Copyright (c) 1985, 1987, 1989, 1990, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.
Notice Copyright (c) 1985, 1987, 1989, 1990, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.Times is a trademark of Linotype-Hell AG and/or its subsidiaries.

Times-BoldItalic.afm
Comment Copyright (c) 1985, 1987, 1989, 1990, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.
Notice Copyright (c) 1985, 1987, 1989, 1990, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.Times is a trademark of Linotype-Hell AG and/or its subsidiaries.

Times-Italic.afm
Comment Copyright (c) 1985, 1987, 1989, 1990, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.
Notice Copyright (c) 1985, 1987, 1989, 1990, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.Times is a trademark of Linotype-Hell AG and/or its subsidiaries.

Times-Roman.afm
Comment Copyright (c) 1985, 1987, 1989, 1990, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.
Notice Copyright (c) 1985, 1987, 1989, 1990, 1993, 1997 Adobe Systems Incorporated.  All Rights Reserved.Times is a trademark of Linotype-Hell AG and/or its subsidiaries.

ZapfDingbats.afm
Comment Copyright (c) 1985, 1987, 1988, 1989, 1997 Adobe Systems Incorporated. All Rights Reserved.
Notice Copyright (c) 1985, 1987, 1988, 1989, 1997 Adobe Systems Incorporated. All Rights Reserved.ITC Zapf Dingbats is a registered trademark of International Typeface Corporation.
```

The modification note: the "Font metrics" paragraph of the worker's change notice, whole.

```text
Font metrics. The advance widths and basic metrics of the fourteen standard PDF fonts in this file (published
lines 20929-23952) are data from Adobe's Core 14 AFM files, re-encoded as program tables by the pdf.js project
and left unchanged by Scientetiq L.L.C-FZ. Against those files the re-encoding differs as follows: only advance widths
and four basic metrics are kept; the x-height of Courier is stored as -426 (file: 426); the x-height of
Courier-BoldOblique is stored as 426 (file: 439). The notice that accompanies the AFM files (MustRead.html,
verbatim), the files' copyright and Notice lines, and this note are reproduced in THIRD-PARTY-NOTICES.md and
in third_party_licenses/ of Prisma Memory.
```

#### Licence texts

The Apache License, Version 2.0, of the pdf.js project (`LICENSE` of the package). The same text is in
`third_party_licenses/pdfjs-Apache-2.0.txt` and in `packages/converter/vendor/pdfjs/LICENSE`.

```text
                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS
```

The MIT licence of the Brotli decoder (`LICENSE_BROTLI`; not a file of the registry archive: taken from the pdf.js
source repository, `external/brotli/LICENSE_BROTLI`, at the release tag of version 6.5.438). The same text is in
`third_party_licenses/pdfjs-brotli-MIT.txt` and in `packages/converter/vendor/pdfjs/LICENSE_BROTLI`.

```text
Copyright (c) 2009, 2010, 2013-2016 by the Brotli Authors.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.  IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

The BSD licence of the glyph lists (the 34 lines that head both lists). The same text is in
`third_party_licenses/pdfjs-adobe-glyph-list-BSD-3-Clause.txt`.

```text
# -----------------------------------------------------------
# Copyright 2002-2019 Adobe (http://www.adobe.com/).
#
# Redistribution and use in source and binary forms, with or
# without modification, are permitted provided that the
# following conditions are met:
#
# Redistributions of source code must retain the above
# copyright notice, this list of conditions and the following
# disclaimer.
#
# Redistributions in binary form must reproduce the above
# copyright notice, this list of conditions and the following
# disclaimer in the documentation and/or other materials
# provided with the distribution.
#
# Neither the name of Adobe nor the names of its contributors
# may be used to endorse or promote products derived from this
# software without specific prior written permission.
#
# THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND
# CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES,
# INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
# MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
# DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR
# CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
# SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT
# NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
# LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION)
# HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
# CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR
# OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
# SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
# -----------------------------------------------------------
```

### Adobe character maps

`packages/converter/vendor/pdfjs/cmaps/` holds the 168 character maps (`.bcmap`) of `pdfjs-dist` 6.5.438, unmodified,
1 165 667 bytes in all; the sum of each file is in `third_party_licenses/pdfjs-cmaps.sha256`. The licence below is
`cmaps/LICENSE` of the package. The same text is in `third_party_licenses/pdfjs-cmaps-BSD-3-Clause.txt` and in
`packages/converter/vendor/pdfjs/cmaps/LICENSE`.

```text
%%Copyright: -----------------------------------------------------------
%%Copyright: Copyright 1990-2009 Adobe Systems Incorporated.
%%Copyright: All rights reserved.
%%Copyright:
%%Copyright: Redistribution and use in source and binary forms, with or
%%Copyright: without modification, are permitted provided that the
%%Copyright: following conditions are met:
%%Copyright:
%%Copyright: Redistributions of source code must retain the above
%%Copyright: copyright notice, this list of conditions and the following
%%Copyright: disclaimer.
%%Copyright:
%%Copyright: Redistributions in binary form must reproduce the above
%%Copyright: copyright notice, this list of conditions and the following
%%Copyright: disclaimer in the documentation and/or other materials
%%Copyright: provided with the distribution. 
%%Copyright:
%%Copyright: Neither the name of Adobe Systems Incorporated nor the names
%%Copyright: of its contributors may be used to endorse or promote
%%Copyright: products derived from this software without specific prior
%%Copyright: written permission. 
%%Copyright:
%%Copyright: THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND
%%Copyright: CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES,
%%Copyright: INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
%%Copyright: MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
%%Copyright: DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR
%%Copyright: CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
%%Copyright: SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT
%%Copyright: NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
%%Copyright: LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION)
%%Copyright: HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
%%Copyright: CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR
%%Copyright: OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
%%Copyright: SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
%%Copyright: -----------------------------------------------------------
```

## Installed by the build from the lock file

The build on your server installs the packages pinned in `pnpm-lock.yaml` from the public npm registry; this
repository does not include them. The lock file covers all supported platforms; each installation downloads the
subset that applies to its system and processor (the build binaries of one platform, for example). The production set
is 144 packages: MIT 117, Apache-2.0 AND MIT 4, ISC 8, Apache-2.0 5, BSD-3-Clause 4, MIT-0 2, CC-BY-4.0 1
(`caniuse-lite`), BlueOak-1.0.0 1, 0BSD 1, MIT OR CC0-1.0 1 (`type-fest`, used under MIT). The full list, with the
licence of each package, is in
[third_party_licenses/npm-production-packages.md](third_party_licenses/npm-production-packages.md). The generated list
records package-level licences. Additional notices for material incorporated into individual packages follow. The build
stages of the images also install the development tools that the lock file pins for them, to build the code; the images
that run do not keep them.

The package `next` contains, as published, compiled parts under the Mozilla Public License 2.0 that the product does
not use: the folder `dist/compiled/@vercel/og` (`@vercel/og` with satori and `resvg.wasm`, the MPL-2.0 text beside
them, and the Geist font, which states the SIL Open Font License 1.1). The `@next/swc` build binaries contain the
lightningcss library, which its authors publish under MPL-2.0. `next` also contains, as published, compiled copies of
`postcss-preset-env` and `string-hash` (`dist/compiled/`), whose package files state CC0-1.0. pnpm installs these
packages on your server as they are published; Prisma Memory neither changes nor redistributes them.

### fflate and sax

The product uses `fflate` at run time for ZIP archives: it checks Office files before conversion, unpacks the archives
the document converter returns and writes skill packages. The PDF text extractor also uses its streaming `Inflate`
class, through `packages/converter/src/pdf/flate-stream.mjs`, to inflate the Flate streams of PDF files in place of the
Flate decoder removed from the modified pdf.js worker; it calls no other part of the package. `sax` is not a direct
dependency: it arrives through the S3
client, as `minio` 8.0.7 depends on `xml2js` 0.6.2, which depends on `sax` 1.6.1. The notices below cover both packages
and the material they incorporate.

#### fflate 0.8.3

Copyright (c) 2026 Arjun Barrett

Licensed under the MIT License. The full text is in
[third_party_licenses/fflate-MIT.txt](third_party_licenses/fflate-MIT.txt).

fflate incorporates portions derived from UZIP.js, including Huffman tree construction and code-length limiting.

Copyright (c) 2018 Photopea

Licensed under the MIT License. The full text is in
[third_party_licenses/UZIP-MIT.txt](third_party_licenses/UZIP-MIT.txt).

#### sax 1.6.1

sax 1.6.1 by Isaac Z. Schlueter and contributors

Distributed under the [Blue Oak Model License 1.0.0](https://blueoakcouncil.org/license/1.0.0). A copy is in
[third_party_licenses/sax-BlueOak-1.0.0.txt](third_party_licenses/sax-BlueOak-1.0.0.txt).

The String.fromCodePoint polyfill identified as v0.1.0 in `lib/sax.js` is by Mathias Bynens.

Copyright Mathias Bynens <http://mathiasbynens.be/>

Licensed under the MIT License. The full text is in
[third_party_licenses/String.fromCodePoint-MIT.txt](third_party_licenses/String.fromCodePoint-MIT.txt).

The HTML entity mappings and initialization code in `lib/sax.js` were adapted from the `ent` module.

Copyright (c) 2011 James Halliday and contributors

The MIT licence for the ent contributions is in [third_party_licenses/ent-MIT.txt](third_party_licenses/ent-MIT.txt).

The HTML entity mappings in sax were adapted from the ent module, which derived its original table from
HTML::Entities 3.68.

Copyright 1995-2006 Gisle Aas. All rights reserved.

The original Perl module was distributed under the same terms as Perl itself.

The parser implements character and name rules from
[Extensible Markup Language (XML) 1.0, Fifth Edition](https://www.w3.org/TR/REC-xml/), W3C Recommendation of
26 November 2008, and namespace rules from [Namespaces in XML 1.0, Third Edition](https://www.w3.org/TR/REC-xml-names/),
W3C Recommendation of 8 December 2009.

## Pulled by the build on your server

We publish no ready images. `deploy/compose/setup` pulls these base images by digest and builds the images on your
server. For a server in a closed network, `tools/release/offline-kit.sh` on another machine that reaches the
registries builds the same images there, pulls the storage image by digest and saves them all in a kit;
`deploy/compose/setup --offline` on the server loads them from the kit, without pulling or building. For an external
server, the machine that makes its offline kit (`deploy/compose/setup edge-link`) pulls the base images by digest and
builds the external server's images there; `deploy/compose-edge/setup` on the external server loads them from the
kit, without pulling or building. The contents of the images are under their publishers' licences.

| Component | Licence | Where |
| --- | --- | --- |
| Node.js 22 on Debian bookworm (`node:22-bookworm-slim`) | Node.js: MIT; Debian packages: their own licences | `deploy/compose/images/app.Dockerfile`, `web.Dockerfile`, `demo-models.Dockerfile`, `inner.Dockerfile`, `relay.Dockerfile`; `deploy/compose-edge/images/edge.Dockerfile` |
| PostgreSQL 16 with pgvector (`pgvector/pgvector:pg16`) | PostgreSQL License; Debian packages: their own licences | `deploy/compose/images/db.Dockerfile`; `deploy/compose-edge/images/edge-pg.Dockerfile` |
| Caddy 2 on Alpine (`caddy:2.11.9-alpine`) | Caddy: Apache-2.0; Alpine packages: their own licences | `deploy/compose/images/proxy.Dockerfile`; `deploy/compose-edge/images/front.Dockerfile` |
| VersityGW 1.11.0 (`versity/versitygw`) | Apache-2.0 | `deploy/compose/compose.yaml` |
| pnpm 10, through corepack | MIT | `package.json` |

`deploy/host/prepare-host.sh` installs, where they are missing, Docker Engine with its command-line tool, containerd
and the Buildx and Compose plugins from Docker's package repository (`download.docker.com`), and from your operating
system's own repositories the firewall (`ufw`), automatic updates (`unattended-upgrades`), time synchronisation
(`systemd-timesyncd`), fail2ban with `python3-systemd`, and the tools that fetch and check Docker's key
(`ca-certificates`, `curl`, `gnupg`), all under their own licences.
