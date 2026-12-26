#!/bin/sh
# Usage: sh tools/guard/build.sh /path/to/OnDeviceGuard
set -eu
revision=cfd4aef5cbbe9eeb360e53a9937b64b261d4880b
root=$(cd "$(dirname "$0")/../.." && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
git -C "$1" archive "$revision" Cargo.toml Cargo.lock rust-toolchain.toml crates LICENSE-MIT generated/ThirdPartyNotices.txt | tar -xf - -C "$work"
cd "$work"
cp "$root/tools/guard/browser.rs" crates/engine/src/
# Permit the two named exports only in the bridge. No unsafe blocks are needed.
sed 's/^#!\[forbid(unsafe_code)\]/#![deny(unsafe_code)]/' crates/engine/src/lib.rs > lib.rs
printf '\n#[allow(unsafe_code)]\nmod browser;\n' >> lib.rs
mv lib.rs crates/engine/src/lib.rs
printf '\n[lib]\ncrate-type = ["cdylib"]\n' >> crates/engine/Cargo.toml
# The synchronous scanner never creates random job IDs or starts threads.
export RUSTFLAGS='--cfg getrandom_backend="unsupported" -C strip=symbols'
cargo build --release --locked -p ondevice-guard-core --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/ondevice_guard_core.wasm "$root/public/guard/profanity.wasm"
chmod 644 "$root/public/guard/profanity.wasm"
# Extract notices for this target only, excluding the mobile bindings and tools.
cargo tree --locked -p ondevice-guard-core --target wasm32-unknown-unknown -e normal --prefix none > deps
python3 - <<'PYTHON' > "$root/public/guard/notices.txt"
from pathlib import Path
dependencies = set()
for row in Path("deps").read_text().splitlines():
    name, version = row.split()[:2]
    if name != "ondevice-guard-core":
        dependencies.add(f"{name} {version[1:]}")
print(Path("LICENSE-MIT").read_text())
separator = "=" * 72 + "\n"
for item in Path("generated/ThirdPartyNotices.txt").read_text().split(separator):
    header = item.partition("\n")[0]
    if header in dependencies:
        print(separator + item.rstrip())
        dependencies.remove(header)
if dependencies:
    raise ValueError(f"Missing notices for {dependencies}")
PYTHON
# Keep the public list and the initial no-JavaScript policy aligned with this build.
python3 - "$root/public/guard/terms.txt" <<'PYTHON'
import json
from pathlib import Path
import sys
source = Path("crates/engine/src/packs/lexicon.rs").read_text()
rows = source.split("const PROFANITY_EN_RAW: &[&str] = &[", 1)[1].split("];", 1)[0]
terms = [json.loads(line.strip().rstrip(",")) for line in rows.splitlines() if line.strip()]
Path(sys.argv[1]).write_text("\n".join(terms) + "\n")
PYTHON
cd "$root"
node --input-type=module <<'JS'
import fs from 'node:fs';
import {compileMatcher} from './src/demos/ondeviceguard/matcher.js';
const check = await compileMatcher(fs.readFileSync('public/guard/profanity.wasm'));
fs.writeFileSync('src/data/default-policy.json', JSON.stringify(check.scan('').policy, null, 2)+'\n');
JS
