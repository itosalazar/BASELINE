"""Inline the CSS and JS so the board is one file: python3 design/bundle.py"""
import pathlib, re
d = pathlib.Path(__file__).parent
h = (d / "index.html").read_text()
h = re.sub(r'<link rel="stylesheet" href="([\w-]+\.css)">', lambda m: f"<style>\n{(d / m[1]).read_text()}</style>", h)
h = re.sub(r'<script src="([\w-]+\.js)"></script>', lambda m: f"<script>\n{(d / m[1]).read_text()}</script>", h)
(d / "baseline-design-board.html").write_text(h)
