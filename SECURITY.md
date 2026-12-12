---
type: security
id: SECURITY
status: active
owner: group:maintainers
created: 2026-01-26
updated: 2026-12-09
tags: [security]
---

# Security

The plugin runs on the user's Supernote with access to the open note. It asks for two permissions in `PluginConfig.json`, file read and file write (`plugin.permission.FILE:READ` and `plugin.permission.FILE:WRITE`), to read the page and the lasso selection and to add shapes to the current page. It asks for no internet access. Keep it that way unless a feature needs more, and record that need in a `RISK-*` note.

Guidelines:
- Do not commit secrets, credentials, or proprietary tool binaries.
- Treat build outputs and logs as generated artifacts; keep them out of version control.
- Avoid embedding absolute internal paths into documentation; prefer environment variables or repo-relative paths.
