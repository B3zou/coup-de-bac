/* ===== Configuration du test =====
   ENDPOINT : URL qui reçoit les événements en POST JSON (route Symfony, Formspree, webhook…).
   Laisser vide pour un aperçu : rien n'est envoyé. Le mot de passe n'est jamais envoyé. */
const ENDPOINT = "";

const sid = Math.random().toString(36).slice(2, 10);
const utm = location.search;
export function send(ev) {
  if (!ENDPOINT) return;
  const data = {
    ...ev,
    session: sid,
    at: new Date().toISOString(),
    ref: document.referrer || "",
    utm,
  };
  try {
    const b = new Blob([JSON.stringify(data)], { type: "application/json" });
    if (!(navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, b)))
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        keepalive: true,
      }).catch(() => {});
  } catch {
    // La collecte facultative ne doit pas interrompre le parcours.
  }
}
