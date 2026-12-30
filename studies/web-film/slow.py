"""Run the paused film tests against paced media responses on loopback."""
import argparse
import os
from pathlib import Path
import subprocess
import sys
from threading import Thread
from time import sleep

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
from serve import LocalServer, Preview


class Paced(Preview):
    def log_message(self, *args):
        pass

    def copyfile(self, source, outputfile):
        if self.remaining is None or self.remaining < 65536:
            return super().copyfile(source, outputfile)
        try:
            sleep(0.074)
            while self.remaining:
                block = source.read(min(self.remaining, 131072))
                if not block:
                    break
                outputfile.write(block)
                self.remaining -= len(block)
                if self.remaining:
                    sleep(0.030)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass


def run(browser):
    with LocalServer(("127.0.0.1", 0), Paced) as server:
        env = dict(os.environ)
        env['LAB_URL'] = f'http://127.0.0.1:{server.server_port}/'
        env['LAB_ENGINE'] = browser
        host = Thread(target=server.serve_forever, daemon=True)
        host.start()
        try:
            subprocess.run(
                ['node', 'tests/moonwinder.mjs', '--movies'], check=True, env=env, cwd=ROOT
            )
        finally:
            server.shutdown()
            host.join()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("browser", choices=["webkit", "firefox", "chromium"])
    run(parser.parse_args().browser)
