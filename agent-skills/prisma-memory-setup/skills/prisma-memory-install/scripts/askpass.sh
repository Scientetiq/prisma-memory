#!/bin/sh
# askpass.sh — what SSH_ASKPASS points to during `access.sh install-key`. ssh starts it when the server asks for the
# password and reads the answer from its standard output; the answer comes from the secret window (secret.sh
# askpass), which refuses every caller except the system ssh running exactly that command. `exec` keeps the
# process, so the asking program stays the parent.
exec sh "$(dirname -- "$0")/secret.sh" askpass "$@"
