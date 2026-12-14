# -*- coding: utf-8 -*-
"""Local-only launcher for the self-contained HTML, using Python's standard library."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
from urllib.parse import urlsplit
import webbrowser

ROOT = Path(__file__).resolve().parent


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.respond(False)

    def do_HEAD(self):
        self.respond(True)

    def respond(self, head):
        route = urlsplit(self.path).path
        if route not in ("/", "/sobratsya.html", "/favicon.svg"):
            self.send_error(404)
            return
        target = ROOT / ("public/favicon.svg" if route == "/favicon.svg" else "sobratsya.html")
        try:
            body = target.read_bytes()
        except OSError:
            self.send_error(503, "Application file is missing")
            return
        self.send_response(200)
        self.send_header("Content-Type", "image/svg+xml" if route == "/favicon.svg" else "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if not head:
            self.wfile.write(body)


def main():
    parser = argparse.ArgumentParser(description="Открыть приложение Собраться локально")
    parser.add_argument("--no-open", action="store_true", help="Не открывать браузер автоматически")
    options = parser.parse_args()
    if not (ROOT / "sobratsya.html").is_file():
        print("Не найден sobratsya.html. Распакуй весь архив приложения.", file=sys.stderr)
        return 1
    try:
        server = ThreadingHTTPServer(("127.0.0.1", 5173), Handler)
    except OSError as error:
        print(f"Не удалось открыть порт 5173: {error}", file=sys.stderr)
        print("Останови другой экземпляр приложения и повтори запуск.", file=sys.stderr)
        return 1
    print("Собраться: http://127.0.0.1:5173", flush=True)
    print("Для остановки нажми Ctrl+C. Сервер доступен только на этом компьютере.", flush=True)
    if not options.no_open:
        webbrowser.open("http://127.0.0.1:5173")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nПриложение остановлено.")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
