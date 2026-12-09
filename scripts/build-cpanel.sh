#!/usr/bin/env bash
# Build the static site for cPanel hosting (mlinpek.ba) and pack it into upload-sized zips.
# Output: dist-cpanel/mlinpek-*.zip — extract all of them into public_html.
set -euo pipefail
cd "$(dirname "$0")/.."
export NEXT_PUBLIC_SITE_URL="https://mlinpek.ba" NEXT_PUBLIC_FORM_BACKEND="cloudflare"
npm run build
rm -rf dist-cpanel && mkdir -p dist-cpanel/site
cp -R out/. dist-cpanel/site/
cp -R deploy/cpanel/. dist-cpanel/site/
rm -f dist-cpanel/site/_headers dist-cpanel/site/_redirects dist-cpanel/site/__forms.html
cd dist-cpanel/site
# zips under ~24 MB each (so they also fit upload limits)
zip -qr ../mlinpek-1-stranice.zip . -x 'photos/*' 'sequence/*' 'dokumenti/*'
zip -qr ../mlinpek-2-dokumenti.zip dokumenti
python3 - <<'PY'
import os, subprocess
def pack(prefix, root, limit=23_000_000):
    files=sorted(os.path.join(d,f) for d,_,fs in os.walk(root) for f in fs)
    part, size, n = [], 0, 1
    for f in files:
        s=os.path.getsize(f)
        if part and size+s>limit:
            subprocess.run(["zip","-q",f"../{prefix}-{n}.zip",*part],check=True); n+=1; part,size=[],0
        part.append(f); size+=s
    if part: subprocess.run(["zip","-q",f"../{prefix}-{n}.zip",*part],check=True)
pack("mlinpek-3-fotografije","photos")
pack("mlinpek-4-animacija","sequence")
PY
cd .. && rm -rf site && ls -la
