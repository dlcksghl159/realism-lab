"""Serve the Pages build on loopback with seeking for the downloadable films."""

import argparse
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1] / "docs"


def interval(header, size):
    """Return the first byte and one past the last byte of a single range.

    Ignore malformed or multipart requests by serving the full file.
    A valid range outside the file produces an empty interval.
    """
    match = re.fullmatch(r"bytes=(\d{0,18})-(\d{0,18})", header.strip(), re.ASCII | re.I)
    if not match:
        return None
    first, last = match.groups()
    if not first:
        return (max(0, size - int(last)), size) if last else None
    start = int(first)
    stop = int(last) + 1 if last else size
    if last and stop <= start:
        return None
    return min(start, size), min(stop, size)


class Preview(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".vtt": "text/vtt",
        ".mp4": "video/mp4",
        ".webm": "video/webm",
        ".mjs": "text/javascript",
        ".js": "text/javascript",
        ".wasm": "application/wasm",
        ".webp": "image/webp",
        ".svg": "image/svg+xml",
    }

    def __init__(self, *args, directory=ROOT, **kwargs):
        super().__init__(*args, directory=directory, **kwargs)

    def send_head(self):
        self.remaining = None
        path = Path(self.translate_path(self.path))
        if not path.resolve().is_relative_to(Path(self.directory).resolve()):
            self.send_error(HTTPStatus.NOT_FOUND)
            return None
        if path.suffix.lower() not in (".mp4", ".webm") or not path.is_file():
            return super().send_head()
        try:
            f = path.open("rb")
        except OSError:
            self.send_error(HTTPStatus.NOT_FOUND)
            return None
        try:
            info = os.fstat(f.fileno())
            size = info.st_size
            limits = interval(self.headers.get("Range", ""), size)
            if limits and limits[0] >= limits[1]:
                self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                self.send_header("Content-Range", f"bytes */{size}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                f.close()
                return None
            start, stop = limits or (0, size)
            f.seek(start)
            self.remaining = stop - start
            self.send_response(HTTPStatus.PARTIAL_CONTENT if limits else HTTPStatus.OK)
            if limits:
                self.send_header("Content-Range", f"bytes {start}-{stop - 1}/{size}")
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Length", str(self.remaining))
            self.send_header("Content-Type", self.extensions_map[path.suffix.lower()])
            self.send_header("Last-Modified", self.date_time_string(info.st_mtime))
            self.end_headers()
            return f
        except BaseException:
            f.close()
            raise

    def copyfile(self, source, outputfile):
        try:
            if self.remaining is None:
                return super().copyfile(source, outputfile)
            while self.remaining > 0:
                data = source.read(min(256 * 1024, self.remaining))
                if not data:
                    break
                outputfile.write(data)
                self.remaining -= len(data)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            # Switching films or seeking can cancel a request before it ends.
            pass


class LocalServer(ThreadingHTTPServer):
    request_queue_size = 128


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", default=4178, type=int)
    args = parser.parse_args()
    with LocalServer(("127.0.0.1", args.port), Preview) as server:
        print(f"Realism Lab at http://127.0.0.1:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
