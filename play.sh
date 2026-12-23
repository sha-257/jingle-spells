#!/bin/bash
# Start the game and open the host controls. Only this computer can reach it.
cd "$(dirname "$0")/game" || exit 1
PORT=8437 URL="http://localhost:8437/"
if curl -s "${URL}shared.js" 2>/dev/null | grep -q JINGLE_SPELLS; then
  echo "Jingle Spells is already running at $URL"; xdg-open "$URL" >/dev/null 2>&1; exit
fi
python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
sleep 0.7
kill -0 $SERVER 2>/dev/null || { echo "Port $PORT is in use by another program, so the game can't start."; exit 1; }
echo "Jingle Spells is running at $URL"
echo "Leave this window open while you play. Press Ctrl+C to quit."
xdg-open "$URL" >/dev/null 2>&1
wait $SERVER
