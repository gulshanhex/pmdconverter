"""Local Python CLI; compatible with the former bridge arguments."""
import argparse
from pathlib import Path

from .native import convert_image, convert_pdf

def main() -> None:
    parser = argparse.ArgumentParser(description="Convert an image or PDF locally to PageMaker PMD, without Node.")
    parser.add_argument("input")
    parser.add_argument("--output", required=True, help="PMD file, or ZIP for multiple PDF pages")
    parser.add_argument("--dpi", type=int, help="24–300; default adapts to PMD capacity")
    parser.add_argument("--quality", type=int, default=92, help="JPEG quality, 1–100")
    parser.add_argument("--pages", help="PDF pages, e.g. 1,3-5 (one based)")
    parser.add_argument("--password", help="Password for an encrypted PDF")
    parser.add_argument("--force", action="store_true", help="Replace an existing output after successful conversion")
    parser.add_argument("--placement", choices=("margins", "uniform", "full", "template"), default="margins")
    args = parser.parse_args()
    try:
        if Path(args.input).suffix.lower() == ".pdf":
            result = convert_pdf(args.input, args.output, args.dpi, args.quality,
                                 pages=args.pages, password=args.password,
                                 placement=args.placement, overwrite=args.force)
        else:
            if args.pages or args.password:
                parser.error("--pages and --password apply to PDF input only")
            result = convert_image(args.input, args.output, args.dpi, args.quality,
                                   placement=args.placement, overwrite=args.force)
    except (ValueError, OSError, RuntimeError) as error:
        parser.exit(1, f"Conversion failed: {error}\n")
    print(result)

if __name__ == '__main__':
    main()
