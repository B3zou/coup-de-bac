import "./styles/base.css";
import "./styles/landing.css";
import "./styles/parcours.css";
import "./styles/creneau.css";
import "./styles/fiche.css";
import "./styles/theme.css";
import { resetPaperForm } from "./views/fiche.js";
import personnages from "./illustrations/personnages.svg";
import { $, vue } from "./dom.js";
import { S, save, resetSession, HOME } from "./model/session.js";
import { resetPassword } from "./views/inscription.js";
import { send } from "./services/evenements.js";
import { render } from "./router.js";
import { initTheme } from "./components/theme.js";

document.body.insertAdjacentHTML("afterbegin", personnages);
send({ type: "visite" });
initTheme();
addEventListener("hashchange", () => render());

const where = (b) =>
  b.closest(".top")
    ? "menu"
    : b.closest(".hero")
      ? "haut"
      : b.closest(".who")
        ? "pour-qui"
        : "bas";
document.querySelectorAll("[data-door]").forEach((b) =>
  b.addEventListener("click", () => {
    const role = b.dataset.door === "aider" ? "propose" : "aide";
    send({ type: "clic", porte: b.dataset.door, emplacement: where(b) });
    if (S.created && S.role === role) {
      location.hash = HOME[role];
      return;
    }
    if (S.created) {
      resetSession();
      resetPassword();
      resetPaperForm();
    }
    S.role = role;
    save();
    location.hash = "inscription";
  }),
);
$(".skip").addEventListener("click", (e) => {
  e.preventDefault();
  (document.body.classList.contains("in-app") ? vue : $("#contenu")).focus();
});
$("#reset").addEventListener("click", () => {
  resetSession();
  resetPassword();
  resetPaperForm();
  location.hash = "";
});
render();
