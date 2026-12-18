# Private threat review

| Boundary | Controls and residual risk |
| --- | --- |
| CSV and JSON | File size, record and schema checks, unique numbers, date and price validation and review before write. Escaped content and plain text fields. A malformed backup now gives a recovery instruction. Large synchronous parses can still occupy the UI. |
| Ledger | IndexedDB readwrite transaction with revision guard. Restore replaces the ledger explicitly. Same-origin scripts, local profile users and browser eviction remain risks. Use a dedicated trusted origin and private backups. Service worker handles scoped navigation, not ledger data. |
| Exports | Formula-prefix protection for text, generic calendar dates and accounting omissions. CSV reinterpretation by spreadsheet tools remains possible. JSON includes private notes and contacts. No encryption. |
| Communication | Explicit clipboard and encoded, fixed-handler drafts only. HTTPS payment strings are displayed, never requested. Handlers may retain URLs and sync history. Test doubles intercept all handoffs. Opt-in notification content stays generic. |
| Deployment | Recomputed inline SHA-256 CSP hashes, deny-by-default policy, no form posts, self worker. A future host must supply HTTPS, appropriate HSTS, nosniff, no-referrer, restrictive Permissions-Policy and response CSP frame-ancestors 'none'. No deployed headers verified. |
| Supply chain | Existing lock only. Static checks inventory registry origins, SHA-512 metadata and install script declarations, CSP hashes and source transports. esbuild declares a postinstall. No install invoked. Licence allowlist and secret patterns supplement review. No current advisory database or approved standalone Gitleaks available. These checks cannot establish absence of vulnerabilities or secrets. |

No high or critical finding identified in the checks run. Keep release blocked for incomplete dependency and release verification. Never publish pilot material or internal history as a clean public export.
