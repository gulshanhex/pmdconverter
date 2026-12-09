# Python bridge

This package exposes `convert_image()` and `python -m pmd_converter`. It calls the installed `pmd-converter` executable, so the binary format remains implemented in the tested JavaScript module.

From the repository root:

```bash
python3 -m venv .venv
. .venv/bin/activate
python -m pip install ./python
python -m pmd_converter input.png --output output.pmd
```

Install the Node command first with the repository installer or `npm install -g .`. The bridge has no third-party Python dependencies.
