import { $, say, vue } from "./dom.js";
import { S, save, PORTE } from "./model/session.js";
import { send } from "./services/evenements.js";
import { resetCancel } from "./components/annulation.js";
import { inscription, infos, compte } from "./views/inscription.js";
import { accueil, envoi, attente, confirmee } from "./views/demande.js";
import { creneau } from "./views/creneau.js";
import { demandes } from "./views/voisin.js";

import { sansTelephone, lecture, fiche, inscrit } from "./views/fiche.js";

const routes = {
  "sans-tel": sansTelephone,
  lecture,
  fiche,
  inscrit,
  inscription,
  infos,
  compte,
  accueil,
  creneau,
  envoi,
  attente,
  confirmee,
  demandes,
};
/* ===== Routeur : un écran par ancre (#inscription, #infos…), la landing sinon ===== */
let accTimer,
  cleanup = null,
  prev = "";
function confirmPendingRequest() {
  S.req = "confirmee";
  save();
  send({ type: "acceptation_simulee", creneau: S.slot });
}

export function render(focusSel) {
  clearTimeout(accTimer);
  if (cleanup) {
    cleanup();
    cleanup = null;
  }
  if (S.req === "attente" && S.acceptAt) {
    const wait = S.acceptAt - Date.now();
    if (wait <= 0) {
      confirmPendingRequest();
    } else
      accTimer = setTimeout(() => {
        confirmPendingRequest();
        const h = location.hash.slice(1);
        if (h === "attente") location.hash = "confirmee";
        else if (h === "accueil") render();
        say("Bonne nouvelle : un voisin a accepté votre demande.");
      }, wait);
  }
  const h = location.hash.slice(1),
    v = Object.hasOwn(routes, h) ? routes[h] : null;
  document.body.classList.toggle("in-app", !!v);
  if (!v) {
    if (Object.hasOwn(routes, prev) && !S.created)
      send({ type: "abandon", etape: prev, porte: PORTE[S.role] || "" });
    document.title = "Coup de Bac";
    prev = h;
    return;
  }
  if (h !== prev) {
    resetCancel();
    if (h === "accueil" && S.req === "annulee") {
      S.req = "aucune";
      S.slot = null;
      save();
    }
  }
  const res = v();
  if (typeof res === "string") {
    location.replace("#" + res);
    return;
  }
  vue.innerHTML = "<div>" + res.h + "</div>";
  document.title = res.t + " · Coup de Bac";
  if (res.after) cleanup = res.after(vue.firstElementChild, render);
  const target = (focusSel && $(focusSel, vue)) || $("h1", vue);
  if (h !== prev) {
    window.scrollTo(0, 0);
    send({ type: "ecran", vue: h, role: S.role });
  }
  if (target) target.focus({ preventScroll: h === prev });
  prev = h;
}
