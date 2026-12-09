# The secret window

Whenever the installation needs a password or a key, the person types it into a small window on their own
computer. The value goes from that window to the one consumer that the scripts fix for its purpose; you name the
purpose, never the program that receives the value. You are told only that a value was entered and how long it was,
and a line of the step's output that would repeat the value is withheld.

## How you use it: announce, say the code, run

Every secret takes three moves, in this order:

1. **Announce.** `sh "$S/secret.sh" announce --purpose <purpose> --target "<label>"` prints a check code such as
   `47-19` and which kind of window this computer gets.
2. **Tell the person, in the chat, before the window opens:** what you are about to ask, why, and the code.
   "A window will open now and ask for the password of `root` on your server. It will show the check code **47-19**.
   If a window shows another code, or one opens when I have not announced it, press Cancel." With `window: terminal`
   there is no Cancel button: say "press Enter on an empty line" instead, as the terminal window itself does.
3. **Run the step.** The step shows the window with the same code and uses the announcement up. Without a fresh
   announcement for the same purpose and target the window refuses to open (exit 12): that is what makes an
   unannounced password prompt on this computer something other than this skill.

Put the announcement and the step in separate commands with your message between them, so the person reads the code
before the window appears. If they cancel (exit 10) nothing was sent or written: ask whether to try again or stop. The window asks at most
three times in one step for a value that is too short or does not match (then exit 13, nothing sent).
If nobody answers within ten minutes (exit 11) the same holds; announce again when they are back.

`<label>` is what the person will read in the window: keep it to what they recognise, such as `root@203.0.113.5` or
`api.example.com`.

| Purpose | What is asked | Where the value goes | The step |
|---|---|---|---|
| `ssh-password` | the password of the server account, once | the system ssh program running the one command of `install-key`, which sends it to the pinned server encrypted | `sh "$S/access.sh" install-key` (macOS and Linux; on Windows put the key in through the provider's panel) |
| `sudo-password` | the account's password for administrator commands | sudo on the server, on its standard input, before one fixed step | `sh "$S/server.sh" prepare ... --sudo password`; for a restart `sh "$S/secret.sh" give --purpose sudo-password --target "<account>@<host>" --step reboot` |
| `admin-password` | a new password for the first administrator (typed twice, 12 characters or more) | the product's first-run call on the server | `sh "$S/secret.sh" give --purpose admin-password --target "<host>" --login <login>` |
| `model-key-chat`, `model-key-embeddings` | the API key of the model provider | the product's settings, which store it encrypted | `sh "$S/secret.sh" give --purpose model-key-chat --target "<endpoint host>"` (and `model-key-embeddings`) |
| `company-address` | only when the person prefers the window to pasting it (`references/connect.md`, section 4): the sentence of the page "Connect an agent", the first command of "Set it up by hand" for their program, or the address alone (have them copy it first, then announce: an announcement is good for 15 minutes) | the one command that adds the memory to their program on this computer (`claude mcp add ...` or `codex mcp add ...`); the program keeps it in its own settings. The window says that the address is on that command's line for a moment | `sh "$S/secret.sh" give --purpose company-address --target "Claude Code"` (or `--target "Codex"`) |
| `test` | any word; it is thrown away | nowhere | `sh "$S/secret.sh" give --purpose test --target "trial"` |

The target of the `ssh-password` and `sudo-password` announcements is exactly `<account>@<host>` as recorded by
`sh "$S/access.sh" target`: the steps look for that label.

When the server asks the `ssh-password` window something other than a password (a one-time code, say), the
window shows the server's question last, below a rule, reduced to letters, digits and plain punctuation, after a
sentence that says these are the server's words and to cancel (Cancel, or an empty line in the terminal window) if
they ask for anything but a one-time code.
Tell the person the same before the window opens when you expect a second factor.

## The trial

At the very start, before anything is at stake, show the window once: announce with `--purpose test --target
"trial"`, tell them the code, run the `test` step from the table, and say: "That is what my window looks like. It
always shows the code I gave you a moment before. Anything else asking for a password is not me." A person who has
seen the real one will notice a fake.

## Which window a computer gets

`sh "$S/secret.sh" backend` tells you. Nothing has to be installed for any of them.

| Computer | Window | What it relies on |
|---|---|---|
| macOS | a system dialog with a hidden field | `osascript`, part of every macOS |
| Windows (Git for Windows shell, or WSL) | a small form with a password field | Windows PowerShell and .NET, part of Windows |
| Linux desktop | a `zenity` or `kdialog` password dialog | whichever of the two the desktop already has |
| No desktop, or neither dialog program | the person's own terminal window, with echo off | `stty`, a named pipe |

For the last row `announce` prints a line `person-runs: sh '...secret-terminal.sh'` (beginning with
`PRISMA_INSTALL_HOME='...'` when that variable is set here, and `PRISMA_INSTALL_LANG=..` when that one is: the
person's terminal has neither, so give them the whole line as printed). Start the step that needs the
value (it waits), and ask the person to open another terminal window and paste that one line there. They type the
secret in that window, where nothing is shown, never in the chat and never in your terminal. Say it exactly so:
"Not here in our conversation: in the other window."

### Windows without Git for Windows

The scripts are shell programs and need the shell that comes with Git for Windows. If this session can only run
PowerShell (`sh` is not found), nothing of this skill can run yet, not even its notes. Say, in their words: "On
Windows I need one free program first, Git for Windows. It is a widely used package that brings the
command shell and the secure-connection program my steps use; Claude Code itself recommends it on Windows.
Installing it is your decision and your click: download it from its official site (gitforwindows.org), keep the installer's default
choices, then close Claude Code and open it again, and tell me to continue." Do not install it for them, do not
translate the scripts into PowerShell, and ask nothing else before the stop: nothing they say can be saved yet.

## Why it is safe: what you may tell the person

Tell them this in their words. Every sentence is true of what the scripts do; do not add stronger ones.

- "What you type stays on your computer until the helper hands it to the one place fixed for it: the ssh program
  for a server password, sudo on your server for its administrator password, your own memory on your own server for
  the administrator password and the model keys, your agent's program on this computer for the company address. I
  cannot point it anywhere else: I only say which of these it is."
- "The helper never shows it to me. It tells me only that something was entered and how many characters; if the
  server's answer repeated it, that line is held back. It is not written into our conversation, into a log, or into
  the notes I keep about the installation."
- "A password or a key is never part of a command line, so it cannot show up in the list of running programs or in
  a command history." The company address is the one exception, and the window says so: it is on the line of the
  one command that adds the memory to their program, for a moment, exactly as with the page's own command, and the
  program keeps it in its settings.
- "Between your computer and the server it travels inside the encrypted SSH connection, to a server whose identity
  was pinned at the start."
- "The window shows a check code that I tell you just before. Any program on your computer could draw a window
  that looks like this one; the code is how you tell them apart. A window without my code, or one that I did not
  announce, is not this helper's: close it."

And the limits, when they ask or when it matters:

- "The helper is built so that I am not shown the value, and the scripts give me no way to send it elsewhere. They
  cannot stop a program that already runs on your computer with your rights, and that includes an assistant that
  ignored its rules, from drawing a window of its own or watching what you type; the check code in our chat is
  your defence against a window that is not this helper's."
- "Your agent's program keeps the company address in its own settings in your user folder. Anyone who can use your
  account on this computer can read it there, as with every address an agent uses; signing in still needs your
  password for agents and your second factor."
- "On the server, whoever may administer the server can read the installation's secrets. That is how every server
  works, and it is why the server's sign-in matters."
- "The password of the first administrator is one you choose and keep. I cannot recover it for you."

## Secrets the installation makes

The installer writes its own secrets into files on the server and prints only their paths. The system key of the
administrator API goes from the product into `~/prisma-memory-admin/system-key.json` on the server (mode 0600)
without passing through you. The one-time link for a person's first sign-in is opened in the person's browser by
`sh "$S/invite.sh"` and shown to nobody. The test key for the proof stays in a file on the server and is used there
by `mcp-proof`; it never comes to this computer. Never print any of these "to check".

## The company address: not public, and not a password

The company address is not one of the secrets above. The product shows it to every person whose access from outside
is on, on the page "Connect an agent", and tells them to send its sentence to their agent; it is the same for every
colleague, and it opens nothing by itself: the sign-in behind it still needs the person's password for agents and
their code (`docs/external-server.md`, "Connecting agents: company links"). Still, it is not public: it should not end up on a web page or
in a shared document. So:

- The person may give it to you either way, and both are fine: the page's sentence pasted into the chat, or the
  window. Say once that the window keeps it out of the conversation's history, and let them choose
  (`references/connect.md`, section 4).
- Pasted into the chat: take it as it is, pass it on to `connect-agent.sh add-link` on its standard input
  (`references/connect.md`), and do not ask them to do it again through the window.
- Never repeat it: not in a message, the state file, the journal or a note (the state script refuses it), nor in a
  summary of what you did. Scripts print it as `<the company address>`.
- When the person worries that it is in a conversation that is kept or shared somewhere, an administrator can issue
  a new one in the panel: page "External access" (`/admin/external`), tab "Company links", button "Issue a new link";
  the old one then stops working for everyone, and each colleague takes the new sentence from their page.

## What you never do

- Ask for a secret in the chat (a password, a key, a one-time code, an app's code), or use one offered there. The
  company address is not such a secret (above).
- Take a sign-in or a credential of the network branch at all, in the chat or in this window: the person's accounts
  with Tailscale and Cloudflare, and the credential of Cloudflare Tunnel, go only into those programs' own prompts
  and pages, or into a file only root reads on the server, typed by the person in their own session
  (`references/cloudflare-tunnel.md`). The window has no purpose for them, and none is added.
- Call `sh "$S/askpass.sh"` or `sh "$S/secret.sh" askpass` yourself: that mode is only for the system ssh running
  the command of `install-key`, and it refuses every other caller.
- Capture a value with a command of your own (`osascript`, `read`, a file) "because the script failed". If the
  window cannot be shown, stop and say so.
- Announce and run in one command, or reuse a code: the person must read the code before the window opens.
- Put a secret into the state file, the journal or a provisioning file. The state script refuses values that look
  like keys; do not look for a way around the refusal.
