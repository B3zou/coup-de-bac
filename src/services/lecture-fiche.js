const LOCAL = location.protocol === "file:";
export const loadScript = (src, ok) =>
  ok()
    ? Promise.resolve()
    : new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = src;
        s.onload = res;
        s.onerror = rej;
        document.head.append(s);
      });
export const loadImage = (url) =>
  new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = url;
  });
export function findQR(img) {
  for (const max of [1400, 900, 2200]) {
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)),
      c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0, c.width, c.height);
    const q = window.jsQR(
      x.getImageData(0, 0, c.width, c.height).data,
      c.width,
      c.height,
      { inversionAttempts: "attemptBoth" },
    );
    if (q && q.data) return q.data.trim();
  }
  return null;
}
export async function readText(img, onProgress, signal) {
  await loadScript("vendor/tesseract/tesseract.min.js", () => window.Tesseract);
  signal.throwIfAborted();
  const cdn = "https://cdn.jsdelivr.net/npm/";
  const worker = await window.Tesseract.createWorker("fra", 1, {
    ...(LOCAL
      ? {
          workerPath: cdn + "tesseract.js@5.1.1/dist/worker.min.js",
          corePath: cdn + "tesseract.js-core@5.1.1",
          langPath: cdn + "@tesseract.js-data/fra/4.0.0_best_int",
        }
      : {
          workerPath: new URL("vendor/tesseract/ocr-worker.js", location.href)
            .href,
          corePath: new URL("vendor/tesseract/core", location.href).href,
          langPath: new URL("vendor/tesseract/lang", location.href).href,
          workerBlobURL: false,
          cacheMethod: "none",
        }),
    logger: (m) => {
      if (!signal.aborted && m.status === "recognizing text")
        onProgress(m.progress);
    },
  });
  try {
    signal.throwIfAborted();
    const k = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight)),
      c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    const x = c.getContext("2d");
    x.filter = "grayscale(1) contrast(1.4)";
    x.drawImage(img, 0, 0, c.width, c.height);
    const { data } = await worker.recognize(c);
    onProgress(1);
    return data.text || "";
  } finally {
    await worker.terminate();
  }
}
/* Les libellés imprimés servent de repères : « NOM : MOREAU » */
export function parseFiche(text) {
  const rules = {
    prenom: /^PR[ÉEe]N[O0]M/i,
    nom: /^N[O0]M\b/i,
    rue: /^ADRESSE/i,
    comp: /^C[O0]MPL/i,
    cp: /^C[O0]DE\s*P[O0]STAL/i,
    ville: /^VILLE/i,
    etage: /^[ÉE]TAGE/i,
    tel: /^T[ÉE]L[ÉE]PH/i,
  };
  const small = new Set([
    "de",
    "des",
    "du",
    "la",
    "le",
    "les",
    "et",
    "d",
    "l",
    "sur",
    "en",
    "aux",
    "au",
  ]);
  const title = (s) =>
    s
      .toLowerCase()
      .replace(/(^|[\s'’-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())
      .split(" ")
      .map((w, i) => (i && small.has(w.toLowerCase()) ? w.toLowerCase() : w))
      .join(" ");
  const out = {};
  for (const raw of text.split(/\n+/)) {
    const line = raw
      .trim()
      .replace(/[|_]+/g, " ")
      .replace(/\s{2,}/g, " ");
    for (const [k, re] of Object.entries(rules)) {
      if (out[k] || !re.test(line)) continue;
      let v = line
        .replace(re, "")
        .replace(/^[^:;]*?[:;]\s*/, "")
        .replace(/^[A-ZÉ ]*?\s*[:;]\s*/, "")
        .trim();
      if (k === "cp") v = (v.replace(/[Oo]/g, "0").match(/\d{5}/) || [""])[0];
      else if (k === "tel") {
        const d = v.replace(/[Oo]/g, "0").replace(/\D/g, "");
        v = d.length === 10 ? d.replace(/(\d{2})(?=\d)/g, "$1 ") : "";
      } else if (k === "etage")
        v = /^r\.?d\.?c/i.test(v)
          ? "RDC"
          : v.replace(/[^\dA-Za-zÀ-ÿ ]/g, "").trim();
      else v = title(v.replace(/[^\p{L}\d' -]/gu, "").trim());
      out[k] = v;
      break;
    }
  }
  return out;
}
