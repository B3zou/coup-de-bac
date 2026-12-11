/* Worker Tesseract de Coup de Bac : charge le modèle français embarqué
   au lieu de le télécharger, puis lance le worker officiel de Tesseract.js. */
importScripts("lang/fra-traineddata.js");
const nativeFetch = self.fetch.bind(self);
self.fetch = (url, opts) => {
  if (String(url).endsWith("fra.traineddata.gz")) {
    const bin = atob(self.CDB_FRA_GZ_B64), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return Promise.resolve(new Response(bytes, {status: 200, headers: {"Content-Type": "application/gzip"}}));
  }
  return nativeFetch(url, opts);
};
importScripts("worker.min.js");
