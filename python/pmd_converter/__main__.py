from .bridge import convert_image
import argparse

def main() -> None:
    parser = argparse.ArgumentParser(description='Use the installed PMD Converter CLI from Python.')
    parser.add_argument('input')
    parser.add_argument('--output', required=True)
    parser.add_argument('--dpi', type=int)
    parser.add_argument('--quality', type=int, default=92)
    args = parser.parse_args()
    convert_image(args.input, args.output, args.dpi, args.quality)

if __name__ == '__main__':
    main()
