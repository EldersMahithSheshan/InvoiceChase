"""Local signature review of reachable text blobs and archived text. Never print secrets."""
import io
import re
import subprocess
import zipfile

patterns = re.compile(rb'AKIA[A-Z0-9]{16}|gh[pousr]_[\w]{30,}|github_pat_\w{30,}|sk-[\w-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:password|secret|token)\s*[:=]\s*["\x27][^"\x27]{10,}', re.I)
def check(data):
    if data.startswith(b'PK\x03\x04'):
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            for member in archive.infolist():
                assert member.file_size < 8_000_000
                check(archive.read(member))
    elif b'\0' not in data:
        assert not patterns.search(data), 'Credential signature requires manual review'

count = 0
for entry in subprocess.check_output(['git','rev-list','--objects','HEAD']).splitlines():
    oid = entry.split()[0]
    if subprocess.check_output(['git','cat-file','-t',oid]).strip() == b'blob':
        check(subprocess.check_output(['git','cat-file','blob',oid]))
        count += 1
with open('pilot/InvoiceChase-candidate.zip','rb') as package:
    check(package.read())
print(count, 'reachable blobs inventoried, text and ZIP signature checks passed')
