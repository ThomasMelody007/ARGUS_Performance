from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import threading
import webbrowser

PORT = 8782
os.chdir(Path(__file__).resolve().parent)

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()

try:
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
except OSError as exc:
    print(f"Cannot start ARGUS on port {PORT}: {exc}")
    print("Close the previous ARGUS server window and try again.")
    raise SystemExit(1)

url = f"http://localhost:{PORT}/"
print("ARGUS Performance v1.0.0 — Theme Library (12 themes)")
print(f"Serving files from: {Path.cwd()}")
print(f"ARGUS Performance: {url}")
print("Keep this window open. Press Ctrl+C to stop.")
threading.Timer(0.5, lambda: webbrowser.open(url)).start()
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
