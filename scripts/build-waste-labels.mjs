/*
 * Regenerates public/models/mobileclip/labels.json: one text embedding per waste type, averaged over
 * a few English descriptions. The browser compares a photo's embedding against these (zero-shot
 * classification), so only the 23 MB vision model is shipped, not the text model.
 *
 * Run once after editing PROMPTS (downloads the ~170 MB text model the first time):
 *   npm i --no-save @huggingface/transformers && node scripts/build-waste-labels.mjs
 */
import { AutoTokenizer, CLIPTextModelWithProjection } from "@huggingface/transformers";
import { writeFileSync } from "node:fs";
const PROMPTS = {
  plastic: ["a photo of plastic waste", "a pile of plastic bottles and plastic bags", "plastic litter on the ground"],
  organic: ["a photo of food waste", "rotting fruit and vegetable waste", "organic garbage and food scraps"],
  paper: ["a photo of waste paper and cardboard", "a pile of cardboard boxes", "newspapers and paper for recycling"],
  glass: ["a photo of glass bottles", "broken glass waste", "empty glass bottles and jars"],
  metal: ["a photo of metal cans", "scrap metal waste", "crushed aluminium cans"],
  electronic: ["a photo of electronic waste", "old computers and broken electronics", "discarded phones, cables and circuit boards"],
  construction: ["a photo of construction debris", "rubble, bricks and broken concrete", "building demolition waste"],
  other: ["a photo of mixed household garbage", "black garbage bags piled on the street", "a pile of mixed trash"],
  none: ["a photo of a clean street", "a photo of a person", "a photo of a room", "a photo of a landscape"],
};
const id = "Xenova/mobileclip_s0";
const tokenizer = await AutoTokenizer.from_pretrained(id);
const model = await CLIPTextModelWithProjection.from_pretrained(id, { dtype: "fp32" });
const out = {};
for (const [label, texts] of Object.entries(PROMPTS)) {
  const inputs = tokenizer(texts, { padding: "max_length", truncation: true });
  const { text_embeds } = await model(inputs);
  const rows = text_embeds.normalize().tolist();
  const mean = rows[0].map((_, i) => rows.reduce((s, r) => s + r[i], 0) / rows.length);
  const norm = Math.hypot(...mean);
  out[label] = mean.map((v) => Number((v / norm).toFixed(5)));
}
writeFileSync(
  "public/models/mobileclip/labels.json",
  JSON.stringify({ model: "Xenova/mobileclip_s0 (Apple MobileCLIP-S0), vision fp16", logitScale: 100, labels: out }),
);
console.log("labels:", Object.keys(out).join(", "));
