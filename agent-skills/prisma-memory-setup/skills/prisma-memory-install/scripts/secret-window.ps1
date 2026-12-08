# The secret window on Windows. Run by secret.sh only, with the script on standard input:
#   powershell.exe -NoProfile -STA -Command - < secret-window.ps1
# The texts arrive in environment variables (labels, never secrets): PM_W_MODE (ask or note), PM_W_TITLE, PM_W_BODY,
# PM_W_OK, PM_W_CANCEL. What the person types leaves only on standard output; exit code 1 means Cancel.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)

$form = New-Object System.Windows.Forms.Form
$form.Text = $env:PM_W_TITLE
$form.StartPosition = 'CenterScreen'
$form.FormBorderStyle = 'FixedDialog'
$form.MaximizeBox = $false
$form.MinimizeBox = $false
$form.TopMost = $true
$form.ClientSize = New-Object System.Drawing.Size(540, 300)
$form.Font = New-Object System.Drawing.Font('Segoe UI', 10)

$label = New-Object System.Windows.Forms.Label
$label.Text = $env:PM_W_BODY
$label.Location = New-Object System.Drawing.Point(16, 14)
$label.Size = New-Object System.Drawing.Size(508, 190)
$form.Controls.Add($label)

$box = New-Object System.Windows.Forms.TextBox
$box.UseSystemPasswordChar = $true
$box.Location = New-Object System.Drawing.Point(16, 212)
$box.Size = New-Object System.Drawing.Size(508, 26)

$ok = New-Object System.Windows.Forms.Button
$ok.Text = $env:PM_W_OK
$ok.Location = New-Object System.Drawing.Point(424, 254)
$ok.Size = New-Object System.Drawing.Size(100, 30)
$ok.DialogResult = [System.Windows.Forms.DialogResult]::OK
$form.AcceptButton = $ok
$form.Controls.Add($ok)

if ($env:PM_W_MODE -eq 'ask') {
  $form.Controls.Add($box)
  $cancel = New-Object System.Windows.Forms.Button
  $cancel.Text = $env:PM_W_CANCEL
  $cancel.Location = New-Object System.Drawing.Point(312, 254)
  $cancel.Size = New-Object System.Drawing.Size(100, 30)
  $cancel.DialogResult = [System.Windows.Forms.DialogResult]::Cancel
  $form.CancelButton = $cancel
  $form.Controls.Add($cancel)
  $form.Add_Shown({ $form.Activate(); $box.Focus() })
} else {
  $form.Add_Shown({ $form.Activate() })
}

$result = $form.ShowDialog()
if ($env:PM_W_MODE -ne 'ask') { exit 0 }
if ($result -ne [System.Windows.Forms.DialogResult]::OK) { exit 1 }
[Console]::Out.Write($box.Text)
$box.Text = ''
exit 0
