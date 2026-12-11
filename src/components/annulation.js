import { send } from "../services/evenements.js";
import { S, save } from "../model/session.js";
/* Bloc « Annuler la demande » partagé par R4 et R5 */
let cx = "idle";
export function cancelBlock() {
  if (cx === "ask")
    return `<div class="ask"><p id="ask-q">Annuler cette demande ?</p><button type="button" class="btn p wide" data-x="yes">Oui, annuler</button><button type="button" class="btn s wide" data-x="keep">Non, garder</button></div>`;
  return `<div class="actions"><button type="button" class="btn s wide" data-x="ask">Annuler la demande</button></div>`;
}
export function bindCancel(r, render) {
  r.addEventListener("click", (e) => {
    const b = e.target.closest("[data-x]");
    if (!b) return;
    const x = b.dataset.x;
    if (x === "ask") {
      cx = "ask";
      render("[data-x=yes]");
    }
    if (x === "keep") {
      cx = "idle";
      render("[data-x=ask]");
    }
    if (x === "yes") {
      send({ type: "annulation", creneau: S.slot });
      S.req = "annulee";
      save();
      cx = "idle";
      render();
    }
  });
}
export function resetCancel() {
  cx = "idle";
}
