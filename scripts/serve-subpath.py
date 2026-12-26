#!/usr/bin/env python3
"""Local HTTP server mounting the repo exclusively at http://127.0.0.1:8055/Lop5/."""

from __future__ import annotations

import functools
import http.server
import pathlib
import sys
from urllib.parse import urlsplit

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
HOST = "127.0.0.1"
PORT = 8055
MOUNT = "/Lop5"

MIME_OVERRIDES = {
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".html": "text/html; charset=utf-8",
}


class SubpathHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, **MIME_OVERRIDES}

    def _rewrite(self) -> bool:
        parts = urlsplit(self.path)
        if parts.path == MOUNT:
            self.send_response(301)
            self.send_header("Location", f"{MOUNT}/")
            self.end_headers()
            return False
        if not parts.path.startswith(f"{MOUNT}/"):
            self.send_error(404, f"Serve under {MOUNT}/ only")
            return False
        new_path = parts.path[len(MOUNT):] or "/"
        self.path = f"{new_path}?{parts.query}" if parts.query else new_path
        return True

    def do_GET(self) -> None:
        if self._rewrite():
            super().do_GET()

    def do_HEAD(self) -> None:
        if self._rewrite():
            super().do_HEAD()

    def log_message(self, fmt: str, *args: object) -> None:
        print(f"[serve-subpath] {fmt % args}", flush=True)


def main() -> int:
    handler = functools.partial(SubpathHandler, directory=str(REPO_ROOT))
    server = http.server.ThreadingHTTPServer((HOST, PORT), handler)
    print(f"Serving {REPO_ROOT} at http://{HOST}:{PORT}{MOUNT}/", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
