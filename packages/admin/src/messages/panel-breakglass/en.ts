
export const REASONS: Readonly<Record<string, string>> = {
    keys_lost: "security keys lost", sso_down: "identity provider unavailable", directory_down: "directory unavailable", incident: "incident", drill: "drill",
};

export const PAGE_TEXT = {
  emergencyAccess: "Emergency access",
  emergencyAccess2: "Emergency access",
  openAnEmergencyAccessWindowOnTheVMFrom: "Emergency access requires an installation configured for it. The script deploy/bin/memory-admin cannot open a window when admin.bastion_cidrs is set or the anchors are in force. Where emergency access is configured and the call passes the source-address check, the syntax is memory-admin breakglass open --reason <reason>; <reason> is one of keys_lost, sso_down, directory_down, incident, drill. Each custodian enters their half of the key in turn. While it is open, sign-in without a security key is allowed only for reading and actions that restrict access. These sessions cannot provide a second signature. The window lasts at most admin.breakglass_max_hours (up to 2 hours); closing it revokes all its sessions.",
  emergencyAccessStatus: "emergency access status",
  window: "Window",
  tag1WindowOpenTag1Value2: "<tag1>Window open</tag1>{value2}.",
  closesAutomaticallyValue1ToCloseItEarlierRunMemory: "Closes automatically: {value1}. To close it earlier, run memory-admin breakglass close on the server.",
  windowClosed: "Window closed.",
};
