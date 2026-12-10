import * as p from "@clack/prompts";
import { banner, color } from "./ui.mjs";
async function ask(prompt) {
  const answer = await prompt;
  if (p.isCancel(answer))
    throw new Error("Cancelled. Your existing files have not been removed.");
  return answer;
}
export async function dashboard(commands) {
  banner();
  p.intro(color.mint("YOUR LOCAL CREATIVE TOOLBOX"));
  const choice = await ask(
    p.select({
      message: "What would you like to make?",
      options: [
        {
          value: "pdf",
          label: "PDF → PMD",
          hint: "pages, passwords & batch ZIP",
        },
        {
          value: "word",
          label: "Word → PMD (DOC / DOCX)",
          hint: "local browser · preview, pages & ZIP",
        },
        {
          value: "image",
          label: "Image → PMD",
          hint: "PNG, JPEG, WebP, TIFF & more",
        },
        {
          value: "templates",
          label: "Blank templates",
          hint: "22 exact PageMaker page presets",
        },
        {
          value: "web",
          label: "Run local web app",
          hint: "open the converter in your browser",
        },
        {
          value: "studio",
          label: "PMD Design Studio",
          hint: "browser-only · text, photos & layouts",
        },
        {
          value: "inspect",
          label: "Inspect a PMD file",
          hint: "check dimensions & binary container",
        },
        {
          value: "doctor",
          label: "Check installation",
          hint: "verify engine, assets & native modules",
        },
        { value: "quit", label: "Exit" },
      ],
    }),
  );
  if (choice === "quit") {
    p.outro("See you next time.");
    return;
  }
  if (["web", "word", "studio", "doctor"].includes(choice)) {
    await commands[choice]();
    return;
  }
  if (choice === "templates") {
    const { listTemplates } = await import("../../src/node.js");
    const slug = await ask(
      p.select({
        message: "Choose a blank page size",
        maxItems: 10,
        options: listTemplates().map((t) => ({
          value: t.slug,
          label: t.name,
          hint: `${t.widthMm.toFixed(1)} × ${t.heightMm.toFixed(1)} mm`,
        })),
      }),
    );
    const output = await ask(
      p.text({
        message: "Save PMD to",
        defaultValue: `${slug}.pmd`,
        placeholder: `${slug}.pmd`,
      }),
    );
    await commands.templates(slug, { output });
    return;
  }
  const input = await ask(
    p.text({
      message:
        choice === "inspect"
          ? "Path to PMD file"
          : `Path to ${choice === "pdf" ? "PDF" : "image"} file`,
      placeholder: choice === "pdf" ? "./document.pdf" : "./photo.png",
      validate: (v) => (!v?.trim() ? "Enter a file path." : undefined),
    }),
  );
  if (choice === "inspect") {
    const { inspectPmd } = await import("../../src/node.js");
    p.note(JSON.stringify(await inspectPmd(input), null, 2), "Publication");
    return;
  }
  const output = await ask(
    p.text({
      message: "Output path (.pmd or .zip)",
      defaultValue: choice === "pdf" ? "pages.zip" : "image.pmd",
      placeholder: choice === "pdf" ? "pages.zip" : "image.pmd",
    }),
  );
  const dpi = await ask(
    p.select({
      message: "Resolution",
      options: [
        { value: "auto", label: "Auto best fit", hint: "recommended" },
        { value: "150", label: "150 DPI" },
        { value: "96", label: "96 DPI" },
        { value: "72", label: "72 DPI" },
      ],
    }),
  );
  const placement = await ask(
    p.select({
      message: "Image placement",
      options: [
        { value: "margins", label: "Inside margins" },
        { value: "full", label: "Full page" },
        { value: "uniform", label: "Uniform margins" },
      ],
    }),
  );
  const quality = await ask(
    p.text({
      message: "JPEG quality (1–100)",
      defaultValue: "92",
      placeholder: "92",
      validate: (v) =>
        !Number.isFinite(Number(v)) || Number(v) < 1 || Number(v) > 100
          ? "Use a number from 1 to 100."
          : undefined,
    }),
  );
  let preset = "auto";
  if (choice === "image") {
    const { listTemplates } = await import("../../src/node.js");
    preset = await ask(
      p.select({
        message: "Image page size",
        maxItems: 8,
        options: [
          { value: "auto", label: "Match image aspect ratio" },
          ...listTemplates().map((t) => ({ value: t.slug, label: t.name })),
        ],
      }),
    );
  }
  let pages, password;
  if (choice === "pdf") {
    pages = await ask(
      p.text({ message: "Pages (leave empty for all)", placeholder: "1-3,5" }),
    );
    const encrypted = await ask(
      p.confirm({
        message: "Does this PDF need a password?",
        initialValue: false,
      }),
    );
    if (encrypted)
      password = await ask(p.password({ message: "PDF password", mask: "•" }));
  }
  await commands.convert(
    [input],
    { output, dpi, quality, preset, placement, pages: pages || undefined },
    password,
  );
  p.outro(color.mint("Finished. Your original file is unchanged."));
}
