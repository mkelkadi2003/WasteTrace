// Experimental in-browser waste classifier (client only).
//
// Zero-shot classification with Apple's MobileCLIP-S0: the vision model turns the photo into an
// embedding, which is compared with a precomputed text embedding for each waste type
// (public/models/mobileclip/labels.json, built by scripts/build-waste-labels.mjs). Everything runs
// on the user's device with ONNX Runtime Web; the photo is not sent anywhere for this.

import type { InferenceSession } from "onnxruntime-web";
import { WASTE_TYPES, type WasteType } from "@/lib/domain";

export type AiLabel = WasteType | "none";
export type AiPrediction = { label: AiLabel; probability: number }[];

const MODEL_URL = "/models/mobileclip/vision_model_fp16.onnx";
const LABELS_URL = "/models/mobileclip/labels.json";
const SIZE = 256;

type Labels = { logitScale: number; labels: Record<string, number[]> };

let loading: Promise<{ session: InferenceSession; ort: typeof import("onnxruntime-web"); labels: Labels }> | null = null;

/** Downloads the runtime, model and labels once per page; later calls reuse them. */
export function loadClassifier() {
  loading ??= (async () => {
    const ort = await import("onnxruntime-web/wasm");
    ort.env.wasm.wasmPaths = "/ort/";
    ort.env.wasm.numThreads = 1; // threads need cross-origin isolation, which this site does not enable
    const [session, labels] = await Promise.all([
      ort.InferenceSession.create(MODEL_URL, { executionProviders: ["wasm"] }),
      fetch(LABELS_URL).then((r) => {
        if (!r.ok) throw new Error(`labels: ${r.status}`);
        return r.json() as Promise<Labels>;
      }),
    ]);
    return { session, ort, labels };
  })().catch((error) => {
    loading = null; // allow a retry
    throw error;
  });
  return loading;
}

/** Resizes the shortest edge to 256 px, centre-crops 256×256 and returns RGB values in [0, 1] (NCHW). */
async function pixels(file: Blob): Promise<Float32Array> {
  const bitmap = await createImageBitmap(file);
  const scale = SIZE / Math.min(bitmap.width, bitmap.height);
  const w = bitmap.width * scale;
  const h = bitmap.height * scale;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, (SIZE - w) / 2, (SIZE - h) / 2, w, h);
  bitmap.close();

  const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
  const area = SIZE * SIZE;
  const out = new Float32Array(3 * area);
  for (let i = 0; i < area; i++) {
    out[i] = data[i * 4] / 255;
    out[area + i] = data[i * 4 + 1] / 255;
    out[2 * area + i] = data[i * 4 + 2] / 255;
  }
  return out;
}

/** Probabilities for each waste type (and "none": no waste visible), highest first. */
export async function classifyWaste(file: Blob): Promise<AiPrediction> {
  const { session, ort, labels } = await loadClassifier();
  const input = new ort.Tensor("float32", await pixels(file), [1, 3, SIZE, SIZE]);
  const output = await session.run({ [session.inputNames[0]]: input });
  const embedding = output[session.outputNames[0]].data as Float32Array;
  const norm = Math.hypot(...embedding);

  const names = [...WASTE_TYPES, "none"] as AiLabel[];
  const logits = names.map((name) => {
    const text = labels.labels[name];
    let dot = 0;
    for (let i = 0; i < text.length; i++) dot += text[i] * embedding[i];
    return (labels.logitScale * dot) / norm;
  });
  const max = Math.max(...logits);
  const exps = logits.map((v) => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return names
    .map((label, i) => ({ label, probability: exps[i] / sum }))
    .sort((a, b) => b.probability - a.probability);
}
