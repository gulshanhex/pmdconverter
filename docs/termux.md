# Android and Termux

PMD Converter can run on Android through Termux. Termux is the terminal environment; the standalone web tool opens in the phone browser.

## Install in Termux

```bash
pkg update
pkg install nodejs git python curl
curl -fsSL https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.sh | bash
export PATH="$HOME/.local/bin:$PATH"
pmd-converter
```

The first install needs internet because npm downloads the runtime dependency. After that, the terminal UI and image conversion run on the phone. Use Termux storage permission if your files are outside its private home directory:

```bash
termux-setup-storage
pmd-converter /sdcard/Download/input.png --output /sdcard/Download/output.pmd
```

## Open the local web tool on the phone

```bash
cd ~/.local/share/pmd-converter
./start-web.sh 8765
```

Open `http://127.0.0.1:8765/web/` in Chrome, Firefox, or another Android browser. The HTML/CSS/JavaScript tool runs locally and accepts PDF or image files from the phone.

## Updates

```bash
export PATH="$HOME/.local/bin:$PATH"
PMD_CONVERTER_HOME="$HOME/.local/share/pmd-converter" curl -fsSL https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.sh | bash
```
