# Private pilot handoff

Base c48ddbc88778cb241b68ca94a9fe2ec6618b10aa. Candidate branch codex/invoicechase-quality-upgrade. Resolve the reviewed snapshot with git rev-parse HEAD and use the exact handoff SHA. Keep feature/invoice-chase and its PR separate. Original owner ZIP SHA-256 remains 1c1099ec62d608ccad8b074385009577b4c18f88bb3155204577a2bb6920b050.

## Evidence

Run npm run build, npm test, node pilot/check.js, node pilot/static.js and python3 pilot/history.py from the root using the reviewed existing dependency tree. To reproduce the packaged run, set BUILD_DIR to the extracted candidate directory for both browser suites. Use SHOTS=1 only to regenerate evidence. The baseline ran the original suite and the before variant of the stress script against its original build. Compare identical local-date fixtures below.

| Width | Baseline | Candidate |
| --- | --- | --- |
| 360 | [Before](before/360.png) | [After](after/360.png) |
| 390 | [Before](before/390.png) | [After](after/390.png) |
| 768 | [Before](before/768.png) | [After](after/768.png) |
| 1024 | [Before](before/1024.png) | [After](after/1024.png) |
| 1440 | [Before](before/1440.png) | [After](after/1440.png) |

The long publishing name and LKR 1,000,000,899.99 fixture split two amounts at 768 and 720 before the change. The wider paired totals and separate reminder fix both. No detected overflow, split amount, undersized visible button, animation or axe violation in the six reduced-motion layouts. Checked rendered screenshots for overlap. Client names wrap, and overdue partial amounts retain their status. The editor now distinguishes recipient and message, and confirmation protects edits. Duplicate numbers return focus to the input. Invalid backups explain recovery and preserve data.

## Requirements and boundaries

Nine unit groups and three browser journeys passed. The mobile journey covers creation, five fields, tone and mocked recipient handoff, settings and mixed totals. The desktop journey covers keyboard entry, editing, partial receipts, contact migration, all mocked handoffs, explicit history, client summary, CSV and JSON transfers, calendar privacy, notification dedupe, filtering, offline persistence and 500 records. The stress journey adds large balances, text search, full settlement of a partially paid USD invoice, reload, failed restore, duplicate focus and cancelling draft replacement. The 16 core and six additional axe scans found zero violations, including zero serious or critical. See [measurements](../docs/validation.md) and [threat review](security.md).

At 720 × 480 CSS pixels and device scale 2 we tested the equivalent reflow area of a 1440 × 960 display at 200%, including dialog fit. Native browser zoom, physical devices, assistive technology, external handlers and direct Windows launch remain unverified. Lighthouse was absent with no approved revision. No Lighthouse or field performance score. Target below 100 ms for 500 invoices comes from Muse issue 4. Hosted CI remained inactive. No new installation, service purchase or paid operation requested. Allowances and billing are owner-reported, with no live meter available.

## Provisional assessment

| Criterion | Points | Basis |
| --- | ---: | --- |
| Visual | 18/20 | Matched grid edges and currency hierarchy. Independent critique pending. |
| UX | 18/20 | Five fields, guarded edits and actionable recovery. No unaided user study. |
| Responsive | 14/15 | Both observed wrapping failures fixed. Native zoom pending. |
| Typography | 9/10 | Tabular figures and stable rows. OS font differences remain. |
| Functionality | 15/15 | Approved local journeys and mocked boundaries passed. |
| Accessibility | 9/10 | Focus, contrast, motion, touch and automated scans. Manual assistive technology pending. |
| Performance | 4/5 | Local target met. No calibrated hardware or Lighthouse. |
| Documentation | 5/5 | Reproduction, paired renders, hashes and manual checks supplied. |

**92/100 provisional. Private review only.** No score overrides a mandatory gate. Dependency advisory review, hosted verification where required, independent Muse QA and owner approval remain open. No external template repository was supplied. Keep the scaffold here. Exclude pilot/, private notes, history and review archives from any future clean public export. Recheck links and distribute only reviewed files and licence notices.
