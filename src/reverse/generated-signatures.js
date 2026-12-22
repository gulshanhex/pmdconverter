// SHA-256 signatures of the shipped PageMaker 7 assets. For recognition only.
export const blankSignatures = new Set([
  '964c990d8696aa7043b3ed21c83519f8e5fb57016fa2a2b861b3a8632e645e21', // 01-blank-a4-portrait.pmd
  '015e4b921a865b9c34b48cde4afa54f532444d06a5d1ac1eda04b25ed80b19cc', // 01-blank-a4-portrait.pmd
  'cd2a409fd2dd46e3b751a7232b19b76aab5770c7ceb1f5d2c1fdddd3703383c8', // 02-blank-a3-portrait.pmd
  '974b714edce77b04c2b74f4682aa8a8f0c69a4cc9dfbee30a4fab11d226dab4c', // 02-blank-a3-portrait.pmd
  '1f670c5486af89ec9a5e8040c5fe4ee01dc06b99525d453f3f3282c4c07dd3e3', // 03-blank-a5-portrait.pmd
  'c27f136365155553a1f068f10e7e950149a83178d3c58bc72b7467c7b79fb169', // 03-blank-a5-portrait.pmd
  '4404da8d83619cb48a01e3f089cb4be99ae057177a09bc3135db018d63443972', // 04-blank-tabloid.pmd
  '284eb6c152cf56fdaa59791919f33ef0cd1aab5b322824a54e31508f00dcff52', // 04-blank-tabloid.pmd
  'a15ad8bbd4d32a9b3a855852a2c8456bf7dbbfc948e90b8811387326f1598420', // 05-blank-letter-portrait.pmd
  'cea6e2a11a1d5d600a33189769fb7546a5ccc7135a1b49d716ad94492b1f0134', // 05-blank-letter-portrait.pmd
  'f1e6927a471ebe404ddf337ad2e9ae549a704e2d1577933d3e3e2345e20ad2bd', // 06-blank-legal-portrait.pmd
  'bbc3aa39cb181bde7b32b479e1e0bffe653f1770ba53f14a34c2c03b4813861a', // 06-blank-legal-portrait.pmd
  '71a1b850a31bc068acd90c8ca035bad6fbcd583afdb9780250b50974279966cd', // 07-blank-b5.pmd
  'cccda300e2fe973a252c433bde592617a0683c97bd9d15f06573a4f402fd04b6', // 07-blank-b5.pmd
  '0f096572ed19035f153f17f7da5e48d4bdd592a92d05631beabaa588e3029183', // 08-blank-custom-173x241mm.pmd
  '28aacc9a51a9ed61579877b28df64e28832d1c5fdb3fc8c0b67b103d154f8fd6', // 08-blank-custom-173x241mm.pmd
  '7f566a132bfcedda4a718aa4aff3e9a44d834b1ada4ec9a9fdbc12cae65dfe9a', // 26-blank-browser-small-500x335.pmd
  '619b2ef53e94a776ddaa9f82b767e37a8791fe7b49e41887be27cbe915938cdf', // 26-blank-browser-small-500x335.pmd
  '2f766c10ed0a1eed067f6df1a9e25dff4d207f5f1a700fad23986530b3e23d37', // 27-blank-browser-large-600x450.pmd
  '1e9e069144c640f2290ec2bd99635e8d19b8d94aee6406a07aa840ddc9b0d0f3', // 27-blank-browser-large-600x450.pmd
  'f7886eacb2fabe2e223541c75535a0d698282ea69acce5a120c97c033e30d342', // 28-blank-640x480.pmd
  'beb2ff04cd2ad84dcf01ff2b281ee65f1d847402ed78253f90e5c54ad8275300', // 28-blank-640x480.pmd
  '97b146e25ff37519636b2c77d56658feb378acf64b24da5e7b3bde48f9b0da5a', // 29-blank-svga-slide-800x600.pmd
  'd77316d14af599a3894dd2c437e97d5c54eea619adb9a861a8344165bdccfe4f', // 29-blank-svga-slide-800x600.pmd
  '9de648045951d01f78e309e42106310b1c7f6ae39ab0394a743b42b5e2762b99', // 30-blank-1024x768.pmd
  '6e71cc5d222fe2001cd5299e322e25f2e59b56cbce21b6b5c5186db426c94787', // 30-blank-1024x768.pmd
  'a10ae43f52cff729119778b9ebb7a5a8cfe479e9b7145fab36caae36d11c49bf', // 31-blank-ntsc-video-648x486.pmd
  '2c0c3436f6dde5cb127a0734d49293ee16b5d1634e9f620285cc6a705fa590c6', // 31-blank-ntsc-video-648x486.pmd
  '33b75b70d739a1f644a149bf825b19aad2ca8a70696e7821eb827afb39b4c69c', // 32-blank-pal-video-768x576.pmd
  'a24952a1af0d41ee61b5874b86fcf66785ba941b0e6a06c517e954a62b4c0d0a', // 32-blank-pal-video-768x576.pmd
  '18fa60a17ce4547b6b8ca9e6f87dc1323864d9bd8414733d14a986b9e415b4ed', // 33-blank-magazine.pmd
  '84b8ab2a6f942804903fa3a5dbe3a7c19def1b6ae146cda4e411c8e15684ddf2', // 33-blank-magazine.pmd
  '40fb4f5aaf4075544b76ad0325ef2194f61dbe091414acead4e70b93a900e082', // 34-blank-magazine-narrow.pmd
  '73130435cb2dd03c6a60d0e553603e247cfe7bafc1b2a84b43a5a68ad25c921a', // 34-blank-magazine-narrow.pmd
  '33bcc0c3b65dbedf8d70552ae20b64d666ec4ce4c16d30cda54ac657d334a2ed', // 35-blank-magazine-wide.pmd
  '1e0ef18b7e8ff813aa777091138b3d1b5395905a6aa7d69bb75d7de42fb7b76c', // 35-blank-magazine-wide.pmd
  'a77431e974f1d69bef043bf892d5694075222300e146d42a6f81ef0519a9ff5a', // 36-blank-magazine-broad.pmd
  '29bdb812225f297deb9f1681c8d1e931562d8dd77a381b2d29e42d28ee9817a1', // 36-blank-magazine-broad.pmd
  'a4a279ea67c7b8cf781096484bccef852309d35f3a24a7e1ff24930ca80d14d6', // 37-blank-compact-disc.pmd
  '3a3399a991094d137b584a638560c1e48ea427c412c389d99a051b7885d4d34a', // 37-blank-compact-disc.pmd
  '7c4cef242257cd3f2ac1220dec1f70508802c767cd737855cab26af9409a9fca', // 38-blank-letterhalf.pmd
  'e022f5314c08880464a7023346fb85f11c12986faf1de5cdb82f020602eddd47', // 38-blank-letterhalf.pmd
  'f5b171d9cb78b60e3e435cd84a8fa3ac3c8c3b14e04c53ce964cfff6a13b44c6', // 39-blank-legalhalf.pmd
  'd96498b88a1897dc8f0be99714ff9fe641b328f6028ec6e5dcf96d237560e90d', // 39-blank-legalhalf.pmd
]);
export const ranges = [[8,2],[16,2],[64,2],[72,2],[22,8],[48,4],[68,4],[1344,1],[1398,16],[3578,16],[3668,2],[3872,4],[3956,4],[4288,16],[25924,4],[26008,4],[26340,16],[26432,4],[26516,4],[26848,16],[26886,8],[26916,4],[26924,4],[972,4]];
export const prefixLength = 27200;
export const prefixHash = "4bb7d06b84b6240367870ccf97860c628c8cd6b1d6fd131307eaac7e5ab22fb8";
export const entriesHash = "e181be08cb9010e376adcd0e91c920bbf7864f0459abe08d00910820de62bcbb";
export const metadataHash = "1c7f1c778ad63d23983d8d1d8c844d4d1ba90ace5cd3cb8e9fc06825f926d8e7";
