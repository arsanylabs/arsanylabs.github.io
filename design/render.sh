#!/bin/sh
# Renders design/linkedin-banner.png (upload to LinkedIn) and public/img/og.jpg (link preview). macOS + Chrome.
set -e
cd "$(dirname "$0")"
shot() { "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor="$1" --window-size="$2" --screenshot="$PWD/$4" "file://$PWD/$3" 2>/dev/null; }
shot 2 1584,396 linkedin-banner.html linkedin-banner.png
shot 1 1200,627 og.html og.tmp.png
sips -s format jpeg -s formatOptions 90 og.tmp.png --out ../public/img/og.jpg >/dev/null
rm og.tmp.png
