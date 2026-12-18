set -eu
: "${BUILD_DIR:?Set BUILD_DIR to the freshly extracted private ZIP}"
export VERIFY_ONLY=yes npm_config_update_notifier=false
git rev-parse HEAD
sha256sum --check --quiet toolkit/installed.sha256
sha256sum dark/InvoiceChase-Windows.zip
npm run build
for f in index.html sw.js LICENSE PapaParse-LICENSE.txt;do cmp dist/$f "$BUILD_DIR/$f"; sha256sum dist/$f;done
cmp pilot/START.txt "$BUILD_DIR/START.txt"
node --test workflows/gate.test.mjs
if (cd operation15-product-template && node scripts/qa.mjs) > /tmp/empty-template-check.txt 2>&1; then exit 1; fi
grep "ENOENT.*workflow-evidence.json" /tmp/empty-template-check.txt
npm test
node pilot/check.js
node dark/render.js after
echo '35 render assertions passed'
node pilot/static.js
python3 pilot/history.py
node_modules/.bin/prettier --check workflows/*.mjs operation15-product-template/scripts/qa.mjs
toolkit/local-bin/gitleaks dir --redact=100 --no-banner --max-archive-depth 1 "$BUILD_DIR"
toolkit/local-bin/gitleaks git --redact=100 --no-banner --max-archive-depth 1 --log-opts=--all .
echo 'Verification commands finished'
