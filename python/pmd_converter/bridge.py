from __future__ import annotations
import shutil
import subprocess
from pathlib import Path

def converter_command() -> str:
    command = shutil.which("pmd-converter") or shutil.which("pmdconverter")
    if not command:
        raise RuntimeError("pmd-converter is not on PATH. Install the Node module first with install.sh or npm install.")
    return command

def convert_image(input_path: str | Path, output_path: str | Path, dpi: int | None = None, quality: int = 92) -> Path:
    args = [converter_command(), str(input_path), "--output", str(output_path), "--quality", str(quality)]
    if dpi is not None:
        args += ["--dpi", str(dpi)]
    subprocess.run(args, check=True)
    return Path(output_path)
