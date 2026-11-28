import fs from "node:fs/promises";
import sharp from "sharp";
import { landmarks } from "../src/data/landmarks";
import { venues } from "../src/data/hospitality";
const lines = [
  "# Photography register",
  "",
  "Audited 28 November 2026. Curated photographs were imported from licensed original files, with actual output dimensions recorded below. No venue photo was copied from Pinterest, Google search or a business website without permission.",
  "",
  "## Landmark assets",
  "",
  "| Place | Local asset | Dimensions | Creator / licence | Source |",
  "|---|---|---|---|---|",
];
for (const item of landmarks.filter((p) => p.status === "PUBLISHED"))
  for (const image of item.images) {
    const metadata = await sharp(`public${image.path}`).metadata();
    lines.push(
      `| ${item.translations.en.name} | ${image.path} | ${metadata.width} × ${metadata.height} | ${image.creator} / ${image.license} | [Original record](${image.sourceUrl}) |`,
    );
  }
lines.push(
  "",
  "The editorial set replaces the former 1280px derivatives with reviewed original/high-resolution source variants processed without enlargement, up to 2800px wide or 3200px high. Supplementary context images retain their existing resolution. Actual dimensions above are measured from the published local assets. Main photographs and additional context photographs form the detail galleries. Selection rationale and remaining rights gaps: [PHOTO_RESEARCH_2026_11_28.md](PHOTO_RESEARCH_2026_11_28.md).",
  "",
  "## Venue rights / identity queue",
  "",
  "| Venue | Information reference | Photography |",
  "|---|---|---|",
);
for (const v of venues)
  lines.push(
    `| ${v.name} | [Reference](${v.url}) | Pending permission/reusable asset or verified Places photo integration; illustrated cover only |`,
  );
lines.push(
  "",
  "## Release gate",
  "",
  "- Every new photograph must have creator, source URL, licence/permission, attribution and retrieval date before publication.",
  "- Google Photos must resolve a reviewed Place ID. Keep transient URLs and author attribution subject to provider rules; do not turn them into permanently cached assets.",
  "- The empty venue-photo identity registry deliberately prevents matching an unrelated business.",
  "- Do not publish generated imagery as documentary venue photography. Do not remove watermarks.",
  "- Marrakesh Beach Club is distinguished from the urban bar of the same name. BOHO, SOL and Nargos research is retained as draft pending the specific verification gaps recorded in venue-photo-identities.ts.",
);
await fs.writeFile("docs/PHOTOGRAPHY_REGISTER.md", lines.join("\n") + "\n");
console.log(
  `Registered ${landmarks.length} landmark records and ${venues.length} venue photo gaps.`,
);
