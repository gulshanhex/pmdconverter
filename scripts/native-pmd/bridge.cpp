#include <libpagemaker/libpagemaker.h>
#include <librevenge-stream/librevenge-stream.h>
#include <librevenge-generators/librevenge-generators.h>
#include <string>
#include <vector>
#include <emscripten/emscripten.h>

// Keep the parser entirely inside an isolated worker's bounded WebAssembly heap.
static librevenge::RVNGStringVector pages;
extern "C" {
EMSCRIPTEN_KEEPALIVE int parse_native(const unsigned char *data, unsigned size) {
  try {
    pages = librevenge::RVNGStringVector();
    if (!data || !size || size > 64u*1024u*1024u) return 0;
    librevenge::RVNGStringStream input(data, size);
    if (!libpagemaker::PMDocument::isSupported(&input)) return 0;
    librevenge::RVNGSVGDrawingGenerator gen(pages, "");
    if (!libpagemaker::PMDocument::parse(&input, &gen)) return 0;
    if (pages.empty() || pages.size() > 250) return 0;
    unsigned total = 0;
    for (unsigned i=0;i<pages.size();i++) {
      unsigned n = pages[i].size();
      if (!n || n > 32u*1024u*1024u || total > 64u*1024u*1024u-n) return 0;
      total += n;
    }
    return pages.size();
  } catch (...) { return 0; }
}
EMSCRIPTEN_KEEPALIVE const char *page_data(unsigned i) { return i < pages.size() ? pages[i].cstr() : nullptr; }
}
