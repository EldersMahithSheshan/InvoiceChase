set -eu
search() { python3 -I -B -S .agents/skills/ui-ux-pro-max/scripts/search.py "$@"; }
search "invoicing receivables finance dashboard overdue payments dark fintech" --design-system -p InvoiceChase > workflows/raw/system.txt
search "focus keyboard contrast touch targets" --domain ux -n 4 > workflows/raw/ux.txt
search "financial dashboard tabular numbers" --domain typography -n 2 > workflows/raw/type.txt
search "responsive layout forms" --stack html-tailwind -n 3 > workflows/raw/layout.txt
