"""Capture actual Linux terminal output via PTY, then render it using pyte/Pillow.

Run from any working directory:
  python -m pip install Pillow pyte reportlab
  python docs/scripts/capture_cli.py

Requires installed Node dependencies and native Python package in the selected
Python environment. Captures only generated sample files, never user files.
Terminal rows and colors are decoded from actual process output; orange numbered
callouts identify real command/result rows rather than invented text.
"""
from pathlib import Path
import fcntl
import os
import pty
import select
import shlex
import struct
import subprocess
import sys
import tempfile
import termios
import time

import pyte
from PIL import Image, ImageDraw, ImageFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "docs" / "screenshots"
COLS, ROWS = 108, 65
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
COLORS = {
    "default": "#f1f5f9", "black": "#64748b", "red": "#f87171",
    "green": "#6ee7b7", "brown": "#facc15", "yellow": "#facc15",
    "blue": "#60a5fa", "magenta": "#e879f9", "cyan": "#67e8f9",
    "white": "#f8fafc", "brightblack": "#94a3b8",
    "brightred": "#fca5a5", "brightgreen": "#86efac",
    "brightyellow": "#fde047", "brightblue": "#93c5fd",
    "brightmagenta": "#f0abfc", "brightcyan": "#a5f3fc",
    "brightwhite": "#ffffff",
}


def capture(args, cwd, env, wait=None):
    fd, slave = pty.openpty()
    fcntl.ioctl(slave, termios.TIOCSWINSZ, struct.pack("HHHH", ROWS, COLS, 0, 0))
    proc = subprocess.Popen(args, cwd=cwd, stdin=slave, stdout=slave, stderr=slave, env=env, start_new_session=True)
    os.close(slave)
    buf = bytearray()
    start = time.monotonic()
    try:
        while time.monotonic() - start < 45:
            if select.select([fd], [], [], .15)[0]:
                try:
                    data = os.read(fd, 65536)
                except OSError:
                    break
                if not data:
                    break
                buf.extend(data)
            if wait and time.monotonic() - start >= wait:
                break
            if proc.poll() is not None:
                break
        if wait is None:
            code = proc.wait(timeout=5)
            if code != 0:
                raise RuntimeError(f"command failed ({code}): {buf.decode(errors='replace')}")
    finally:
        if proc.poll() is None:
            proc.terminate()
            try:
                proc.wait(timeout=3)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()
        os.close(fd)
    return buf.decode("utf-8", errors="replace")


def render(name, raw, title, markers=()):
    screen = pyte.Screen(COLS, ROWS)
    pyte.Stream(screen).feed(raw)
    first = 0
    last = max((r for r, line in enumerate(screen.display) if line.strip()), default=0)
    font = ImageFont.truetype(FONT, 16)
    bold = ImageFont.truetype(BOLD, 16)
    label = ImageFont.truetype(BOLD, 15)
    cw = round(font.getlength("M"))
    lh = 23
    width = cw * COLS + 85
    image = Image.new("RGB", (width, 95 + (last - first + 1) * lh), "#111b2e")
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, width, 49), fill="#1f2e48")
    draw.text((19, 15), title, font=label, fill="#f8fafc")
    x0, y0 = 56, 62
    rows = {}
    for i in range(first, last + 1):
        row = screen.buffer[i]
        y = y0 + (i - first) * lh
        for col in range(COLS):
            cell = row[col]
            if cell.bg != "default":
                bg = COLORS.get(cell.bg, "#" + cell.bg if len(cell.bg) == 6 else "#29374d")
                draw.rectangle((x0 + col*cw, y, x0+(col+1)*cw, y+lh), fill=bg)
            if cell.data and cell.data.strip():
                fg = COLORS.get(cell.fg, "#" + cell.fg if len(cell.fg) == 6 else "#f1f5f9")
                draw.text((x0 + col*cw, y), cell.data, font=bold if cell.bold else font, fill=fg)
        rows[i] = screen.display[i]
    for num, needle in enumerate(markers, 1):
        matches = [i for i, line in rows.items() if needle in line]
        if not matches:
            raise RuntimeError(f"callout target missing: {needle}")
        y = y0 + (matches[0] - first) * lh + 10
        draw.ellipse((9, y-12, 33, y+12), fill="#fbbf24")
        draw.text((15, y-10), str(num), font=label, fill="#0f172a")
        draw.line((34, y, x0-5, y), fill="#fbbf24", width=2)
        draw.polygon([(x0-5,y),(x0-11,y-4),(x0-11,y+4)], fill="#fbbf24")
    DEST.mkdir(exist_ok=True, parents=True)
    image.save(DEST/name, optimize=True)
    print(f"{name}: {image.size[0]}×{image.size[1]} actual terminal capture")


def shell_commands(commands, cwd, env):
    # Print the executed command next to its original PTY output.
    source = "set -e\n" + "\n".join("printf '\\n$ %s\\n' " + shlex.quote(line) + "\n" + line for line in commands)
    return capture(["bash", "-c", source], cwd, env)


with tempfile.TemporaryDirectory(prefix="pmd-cli-docs-") as folder:
    work = Path(folder)
    bin_path = work / "bin"
    bin_path.mkdir()
    (bin_path / "pmd-converter").symlink_to(ROOT / "cli" / "pmd-converter.mjs")
    (bin_path / "python").write_text("#!/bin/sh\nexec " + shlex.quote(sys.executable) + ' "$@"\n')
    (bin_path / "python").chmod(0o755)
    env = dict(os.environ, PATH=f"{bin_path}:{os.environ['PATH']}", TERM="xterm-256color", COLORTERM="truecolor", FORCE_COLOR="1")
    env.pop("NO_COLOR", None)
    pic = Image.new("RGB", (420, 560), "#f4ebd7")
    d = ImageDraw.Draw(pic)
    d.rectangle((20,20,400,110), fill="#74205e")
    d.text((35,50),"SAMPLE COVER",fill="#fff")
    d.rectangle((65,150,350,480), fill="#e8b749")
    pic.save(work/"photo.png")
    c=canvas.Canvas(str(work/"book.pdf"), pagesize=(420, 595))
    for n in range(1, 4):
        c.drawString(40,530,f"PMD Converter sample page {n}")
        c.rect(40,120,320,350,fill=0)
        c.showPage()
    c.save()
    # Dashboard remains interactive; capture its actual visible initial state.
    render("cli-dashboard.png", capture(["pmd-converter"], work, env, wait=1.5),
           "PMD Converter · actual terminal dashboard", ("PDF", "Word", "Image", "Blank templates", "Run local web app", "PMD Design Studio", "Inspect a PMD", "Check installation", "Exit"))
    render("cli-doctor.png", shell_commands(["node --version", "pmd-converter --version", "pmd-converter doctor"], work, env),
           "PMD Converter · actual setup checks", ("$ node --version", "$ pmd-converter --version", "$ pmd-converter doctor"))
    render("cli-convert-inspect.png", shell_commands(["pmd-converter convert photo.png -o photo.pmd --preset a4-portrait --dpi 150", "pmd-converter inspect photo.pmd"], work, env),
           "PMD Converter · actual image conversion and inspection", ("$ pmd-converter convert", "$ pmd-converter inspect"))
    render("cli-local-web.png", capture(["pmd-converter", "web", "--port", "0", "--no-open"], work, env, wait=1.5),
           "PMD Converter · actual loopback server", ("Local web app is running:", "Keep this terminal open."))
    render("cli-word.png", capture(["pmd-converter", "word", "--port", "0", "--no-open"], work, env, wait=1.5),
           "PMD Converter · actual Word browser launcher", ("Local web app is running:", "Keep this terminal open."))
    render("python-cli.png", shell_commands(["python --version", "python -m pmd_converter photo.png --output py-photo.pmd", "python -m pmd_converter book.pdf --pages 1,3 --output py-pages.zip", "ls -lh py-photo.pmd py-pages.zip"], work, env),
           "Native Python · actual image and PDF conversion", ("$ python --version", "$ python -m pmd_converter photo", "$ python -m pmd_converter book", "$ ls -lh"))
