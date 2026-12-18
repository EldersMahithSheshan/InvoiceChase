# InvoiceChase design · Dark Fintech

Put the next follow-up in context. Customers need to see the recipient, invoice, date source and remaining amount before opening an editable draft. Keep review separate from external handoff and explicit history entry. Never suggest a message has been sent.

- Use navy #0c1421, slate #131f30 and emerald #53e7b1 for actions. Pair coral overdue, amber today and green future markers with visible text. Use system sans for labels and monospace figures for comparison. Keep currency codes and cents visible. Use separate currency summaries and invoice counts for the aging bar.
- At 1280 CSS pixels and above, put the next draft and up to four other overdue shortcuts beside the register. From 1000 use a persistent left rail for client, transfer and settings controls. Below 1280 keep the draft above the register. At tablet widths combine date and status where space is tight. Under 720 move navigation into Menu, stack invoice rows and leave detailed aging in the disclosure. Stack unusually large totals.
- Keep a single Add invoice action and five initially visible inputs. Preserve optional fields, visible defaults, focus on invalid entries, high contrast focus rings and targets at least 44 pixels each way. Avoid motion, external assets and remote services. Use synthetic previews only.

Check the running register, draft, add, payment, error, long-name and empty states at 360, 390, 768, 1024 and 1440. Verify totals with mixed currencies, paid and partially settled records. Review compact and expanded dialogs with keyboard and touch.
