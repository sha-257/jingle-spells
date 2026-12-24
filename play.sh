#!/bin/bash
# Start the game and open the host controls. Only this computer can reach it.
cd "$(dirname "$0")/game" || exit 1
PORT=8437 URL="http://localhost:8437/"
if curl -s "${URL}shared.js" 2>/dev/null | grep -q JINGLE_SPELLS; then
  echo "Jingle Spells is already running at $URL"; xdg-open "$URL?$(date +%s)" >/dev/null 2>&1; exit
fi
# no-store: the browser must never keep an old version of the game
python3 -c '
import sys
from http.server import SimpleHTTPRequestHandler as H, ThreadingHTTPServer as S
class NoStore(H):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
S(("127.0.0.1", int(sys.argv[1])), NoStore).serve_forever()' $PORT >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
sleep 0.7
kill -0 $SERVER 2>/dev/null || { echo "Port $PORT is in use by another program, so the game can't start."; exit 1; }
echo "Jingle Spells is running at $URL"
echo "Leave this window open while you play. Press Ctrl+C to quit."
xdg-open "$URL?$(date +%s)" >/dev/null 2>&1
wait $SERVER
