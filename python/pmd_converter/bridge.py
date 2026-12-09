"""Compatibility imports. Conversion now runs inside Python, with no subprocess."""
import shutil
import sys

from .native import convert_image, convert_pdf

def converter_command() -> str:
    """Return the Python CLI, or interpreter (invoke with -m pmd_converter).

    Retained for import compatibility; conversion functions never call it.
    """
    return shutil.which("pmd-converter-python") or sys.executable
