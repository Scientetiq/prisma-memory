#!/bin/sh
# tls.sh — the certificate of the external part, kept on this server in ~/prisma-memory-tls/NAME (mode 0700). The key
# is made here and never leaves this server; only the signing request (public) is printed.
#
#   tls.sh request NAME   the key privkey.pem (an existing one is kept) and the signing request request.csr for NAME;
#                         prints the request
#   tls.sh put NAME       standard input: the certificate the issuer sent, with its chain (PEM) -> fullchain.pem;
#                         refuses anything that holds a private key
#   tls.sh paths NAME     the two paths, for the installer's --front-cert and --front-key
set -u
umask 077
LC_ALL=C; export LC_ALL
sub="${1:-}"; name="${2:-}"
case "$name" in ''|-*|.*|*..*|*[!A-Za-z0-9.-]*) echo "tls: NAME is a DNS name" >&2; exit 2 ;; esac
top="$HOME/prisma-memory-tls"; d="$top/$name"
paths() { echo "certificate-file: $d/fullchain.pem"; echo "key-file: $d/privkey.pem"; }
case "$sub" in
  request)
    mkdir -p "$d" && chmod 700 "$top" "$d" || { echo "tls: cannot create $d"; exit 1; }
    if [ -s "$d/privkey.pem" ]; then echo "key: kept, made earlier ($d/privkey.pem; it stays on this server)"
    else
      openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out "$d/privkey.pem" 2>/dev/null \
        || { rm -f "$d/privkey.pem"; echo "tls: openssl could not make the key"; exit 1; }
      chmod 600 "$d/privkey.pem"
      echo "key: made ($d/privkey.pem; it stays on this server)"
    fi
    openssl req -new -key "$d/privkey.pem" -subj "/CN=$name" -addext "subjectAltName=DNS:$name" -out "$d/request.csr" 2>/dev/null \
      || { echo "tls: openssl could not make the signing request"; exit 1; }
    echo "request-file: $d/request.csr"
    cat "$d/request.csr" ;;
  put)
    [ -d "$d" ] || { mkdir -p "$d" && chmod 700 "$top" "$d"; } || { echo "tls: cannot create $d"; exit 1; }
    tmp="$d/fullchain.pem.new"
    cat > "$tmp" || { rm -f "$tmp"; echo "tls: could not write the certificate"; exit 1; }
    if grep -q 'PRIVATE KEY' "$tmp"; then rm -f "$tmp"; echo "tls: refused: the file holds a private key; only the certificate goes here"; exit 3; fi
    if ! grep -q 'BEGIN CERTIFICATE' "$tmp" || ! openssl x509 -noout -in "$tmp" 2>/dev/null; then
      rm -f "$tmp"; echo "tls: refused: this is not a certificate in PEM form"; exit 3
    fi
    mv "$tmp" "$d/fullchain.pem" && chmod 600 "$d/fullchain.pem"
    echo "certificate: placed"
    paths ;;
  paths) paths ;;
  *) sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
