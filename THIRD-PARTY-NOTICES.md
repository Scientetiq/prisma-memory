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
| Unicode Character Database (derived tables) | 15.1.0 | 1991-2026 Unicode, Inc. | Unicode License v3 | `packages/shared/src/pipeline-text/unicode-data.ts` |
| SequenceMatcher from Python's difflib module, ported to TypeScript, and the float_divmod rule | CPython 3.13 | 2001-2024 Python Software Foundation | Python Software Foundation License Version 2 | `packages/shared/src/pipeline-text/difflib.ts`, `packages/shared/src/pipeline-text/pytext.ts` |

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

`packages/shared/src/pipeline-text/unicode-data.ts` holds tables derived from the Unicode Character Database 15.1.0.
The same text is in `third_party_licenses/Unicode-3.0.txt`.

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
the document converter returns and writes skill packages. `sax` is not a direct dependency: it arrives through the S3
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
