// The command-line output of the server operator's whole-instance export (workers, run-job.ts export_instance): terminal
// output, English like the installer's. No person reads it in the workspace or the panel; what people read of the
// export (the README, the note of an incomplete archive, the refusals of the export routes) is the table
// messages/export.ts, through exportMessage in ./messages.ts.

export const EXPORT_JOB_MESSAGES = {
  "export.at_rest_notice": "The archive is plain data: anyone who holds the file can read every record in it, including those hidden from AI agents. Store it like the database itself.",
  "export.job.bad_args": "Usage: run-job.ts export_instance --out <directory> [--space <slug>] [--no-originals]; each option at most once",
  "export.job.out_required": "Name the directory for the archive with --out <directory> (inside MEMORY_EXPORT_DIR)",
  "export.job.export_dir_invalid": "MEMORY_EXPORT_DIR must be an absolute path to an existing directory other than the root; mount a directory for exports into the workers container",
  "export.job.out_not_directory": "The --out directory does not exist or is not a directory",
  "export.job.out_outside_export_dir": "The --out directory is outside MEMORY_EXPORT_DIR (after resolving symbolic links); exports are written only there",
  "export.job.out_exists": "A file with the archive name (or its .partial name) already exists; nothing was overwritten",
  "export.job.out_refused": "The archive file could not be created safely in that directory; nothing was written",
  "export.job.space_not_found": "No space with that slug in this instance",
  "export.job.audit_unavailable": "The audit log did not accept the start of the export, so nothing was read or written; try again later",
  "export.job.alert_unavailable": "The alert for the security auditor could not be raised, so the export did not start; try again later",
} as const;
