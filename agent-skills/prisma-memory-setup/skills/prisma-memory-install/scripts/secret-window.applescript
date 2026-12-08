-- The secret window on macOS. Run by secret.sh only:
--   osascript secret-window.applescript ask  TITLE BODY OK CANCEL SECONDS   prints what was typed; status 1 on Cancel
--   osascript secret-window.applescript note TITLE BODY OK ""     SECONDS   a message with one button
-- The texts arrive as arguments (they are labels, never secrets); what the person types leaves only on standard output.
on run argv
	set theMode to item 1 of argv
	set theTitle to item 2 of argv
	set theBody to item 3 of argv
	set okLabel to item 4 of argv
	set cancelLabel to item 5 of argv
	set waitSeconds to (item 6 of argv) as integer
	try
		tell me to activate
	end try
	if theMode is "note" then
		display dialog theBody with title theTitle buttons {okLabel} default button 1 with icon note giving up after waitSeconds
		return ""
	end if
	try
		set theAnswer to display dialog theBody with title theTitle default answer "" buttons {cancelLabel, okLabel} default button 2 cancel button 1 with icon note giving up after waitSeconds with hidden answer
	on error number -128
		error "cancelled" number 1
	end try
	if gave up of theAnswer then error "no answer" number 1
	return text returned of theAnswer
end run
