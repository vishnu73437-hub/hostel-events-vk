#!/usr/bin/env bash
# Prepare the system libraries and fonts that Playwright needs on a minimal
# Linux box where root/apt is not available. It downloads Debian packages into
# a local folder and prints the environment variables to export.
#
# Usage:
#   bash scripts/setup-playwright-local.sh
#   source /tmp/playwright-local/env.sh
#   npx playwright install chromium
set -euo pipefail

ROOT="${PLAYWRIGHT_LOCAL_DIR:-/tmp/playwright-local}"
APT_LISTS="$ROOT/apt-lists"
APT_CACHE="$ROOT/apt-cache"
DEBS="$ROOT/debs"
LIBS="$ROOT/root"
ENV_FILE="$ROOT/env.sh"

mkdir -p "$APT_LISTS/partial" "$APT_CACHE/archives/partial" "$DEBS" "$LIBS" "$ROOT/cache/fontconfig"

apt-get -o "Dir::State::lists=$APT_LISTS" -o "Dir::Cache=$APT_CACHE" update >/dev/null
(
  cd "$DEBS"
  apt-get -o "Dir::State::lists=$APT_LISTS" -o "Dir::Cache=$APT_CACHE" download \
    libglib2.0-0t64 libx11-6 libxcomposite1 libxdamage1 libxext6 libxfixes3 \
    libxrandr2 libasound2t64 libatk1.0-0t64 libatk-bridge2.0-0t64 \
    libatspi2.0-0t64 libdbus-1-3 libgbm1 libnspr4 libnss3 libxcb1 \
    libxkbcommon0 libxau6 libxdmcp6 libxi6 libxrender1 libdrm2 \
    fontconfig fontconfig-config libfontconfig1 fonts-dejavu-core >/dev/null
  for file in *.deb; do dpkg-deb -x "$file" "$LIBS"; done
)

cat > "$ROOT/fonts.conf" <<EOF
<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd">
<fontconfig>
  <dir>$LIBS/usr/share/fonts</dir>
  <cachedir>$ROOT/cache/fontconfig</cachedir>
</fontconfig>
EOF

cat > "$ENV_FILE" <<EOF
export LD_LIBRARY_PATH="$LIBS/usr/lib/x86_64-linux-gnu:$LIBS/lib/x86_64-linux-gnu\${LD_LIBRARY_PATH:+:\$LD_LIBRARY_PATH}"
export FONTCONFIG_PATH="$LIBS/etc/fonts"
export FONTCONFIG_FILE="$ROOT/fonts.conf"
export XDG_CACHE_HOME="$ROOT/cache"
EOF

echo "Playwright libraries are ready. Run: source $ENV_FILE"
