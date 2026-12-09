#!/usr/bin/env bash
# Start VEGGIEVERSE and open it in the browser: ./start.sh
cd "$(dirname "$0")"
(sleep 3; xdg-open http://127.0.0.1:5182/ >/dev/null 2>&1) &
exec npx vite --port 5182 --host 127.0.0.1
