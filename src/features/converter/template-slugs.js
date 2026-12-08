export const TEMPLATE_DEFINITIONS = [
  { slug: "a4-portrait", file: "01-blank-a4-portrait.pmd", name: "A4 Portrait", cat: "print" },
  { slug: "a3-portrait", file: "02-blank-a3-portrait.pmd", name: "A3 Portrait", cat: "print" },
  { slug: "a5-portrait", file: "03-blank-a5-portrait.pmd", name: "A5 Portrait", cat: "print" },
  { slug: "tabloid", file: "04-blank-tabloid.pmd", name: "Tabloid", cat: "print" },
  { slug: "us-letter-portrait", file: "05-blank-letter-portrait.pmd", name: "US Letter Portrait", cat: "print" },
  { slug: "us-legal-portrait", file: "06-blank-legal-portrait.pmd", name: "US Legal Portrait", cat: "print" },
  { slug: "b5", file: "07-blank-b5.pmd", name: "B5", cat: "print" },
  { slug: "custom-173x241mm", file: "08-blank-custom-173x241mm.pmd", name: "Custom 173 × 241 mm", cat: "print" },
  { slug: "letter-half", file: "38-blank-letterhalf.pmd", name: "Letter Half", cat: "print" },
  { slug: "legal-half", file: "39-blank-legalhalf.pmd", name: "Legal Half", cat: "print" },
  { slug: "magazine-standard", file: "33-blank-magazine.pmd", name: "Magazine Standard", cat: "magazine" },
  { slug: "magazine-narrow", file: "34-blank-magazine-narrow.pmd", name: "Magazine Narrow", cat: "magazine" },
  { slug: "magazine-wide", file: "35-blank-magazine-wide.pmd", name: "Magazine Wide", cat: "magazine" },
  { slug: "magazine-broad", file: "36-blank-magazine-broad.pmd", name: "Magazine Broad", cat: "magazine" },
  { slug: "compact-disc-insert", file: "37-blank-compact-disc.pmd", name: "Compact Disc Insert", cat: "magazine" },
  { slug: "browser-small-500x335", file: "26-blank-browser-small-500x335.pmd", name: "Browser Small (500×335)", cat: "screen" },
  { slug: "browser-large-600x450", file: "27-blank-browser-large-600x450.pmd", name: "Browser Large (600×450)", cat: "screen" },
  { slug: "vga-640x480", file: "28-blank-640x480.pmd", name: "VGA 640 × 480", cat: "screen" },
  { slug: "svga-slide-800x600", file: "29-blank-svga-slide-800x600.pmd", name: "SVGA Slide 800 × 600", cat: "screen" },
  { slug: "xga-1024x768", file: "30-blank-1024x768.pmd", name: "XGA 1024 × 768", cat: "screen" },
  { slug: "ntsc-video-648x486", file: "31-blank-ntsc-video-648x486.pmd", name: "NTSC Video 648 × 486", cat: "screen" },
  { slug: "pal-video-768x576", file: "32-blank-pal-video-768x576.pmd", name: "PAL Video 768 × 576", cat: "screen" }
];

export const SLUG_TO_FILE = new Map(TEMPLATE_DEFINITIONS.map(item => [item.slug, item.file]));
