import { S, save, need } from "../model/session.js";
import { $, esc } from "../dom.js";
import { I, OK } from "../components/icones.js";
import { top } from "../components/etapes.js";
import { bindCancel, cancelBlock } from "../components/annulation.js";
import { send } from "../services/evenements.js";

export function accueil() {
  const n = need("aide");
  if (n) return n;
  const open = S.req === "attente" || S.req === "confirmee";
  return {
    t: "Accueil",
    h: `<p class="hello">Bonjour ${esc(S.prenom)}</p>
    <div class="stage" id="sc"></div>
    <h1 tabindex="-1">Besoin d'aide pour sortir vos poubelles ?</h1>
    ${open ? `<div class="card"><p class="soft">Votre demande en cours</p><p class="when">${esc(S.slot)}</p><p>${S.req === "confirmee" ? "Jean M. viendra." : "En attente d'un voisin."}</p><div class="actions"><a class="btn s wide" href="#${S.req}">Voir ma demande</a></div></div>` : ""}
    <div class="actions"><a class="btn y big wide" href="#creneau">Je veux de l'aide</a></div>`,
    after(r) {
      const art = document.querySelector(".hero .stage svg.art");
      if (art) {
        const c = art.cloneNode(true);
        c.removeAttribute("role");
        c.removeAttribute("aria-label");
        c.setAttribute("aria-hidden", "true");
        $("#sc", r).append(c);
      }
    },
  };
}

export function envoi() {
  const n = need("aide");
  if (n) return n;
  if (!S.slot) return "creneau";
  if (S.req === "envoi") {
    send({ type: "demande", creneau: S.slot });
    S.req = "attente";
    S.acceptAt = Date.now() + 8000 + Math.round(Math.random() * 12000);
    save();
  }
  return {
    t: "Envoi de la demande",
    h: `${top(2, 2, null)}
    <h1 class="sr" tabindex="-1">Envoi de votre demande</h1>
    <div class="center" role="status" id="st"><div class="spin" aria-hidden="true"></div><p class="when" style="font:800 26px 'Plus Jakarta Sans',sans-serif;margin:0">Envoi en cours…</p></div>
    <div class="actions" id="next" hidden><a class="btn p wide" href="#attente">Voir ma demande</a></div>`,
    after(r) {
      const timer = setTimeout(() => {
        $("#st", r).innerHTML =
          `${OK("bigok")}<p style="font:800 26px 'Plus Jakarta Sans',sans-serif;margin:0">Demande envoyée</p><p class="sub" style="margin:0">Nous cherchons un voisin.<br>Vous recevrez un SMS.</p>`;
        $("#next", r).hidden = false;
      }, 1800);
      return () => clearTimeout(timer);
    },
  };
}

export function attente() {
  const n = need("aide");
  if (n) return n;
  if (S.req === "confirmee") return "confirmee";
  if (S.req === "annulee") return { t: "Demande annulée", h: annulee() };
  if (S.req !== "attente") return "accueil";
  return {
    t: "Demande en attente",
    h: `${top(0, 0, "accueil")}
    <span class="badge">${I.wait}Demande en attente</span>
    <h1 tabindex="-1" style="margin-top:14px">Votre demande</h1>
    <div class="card"><p class="soft">Le moment choisi</p><p class="when">${esc(S.slot)}</p><p>En attente d'un voisin. Vous recevrez un SMS dès qu'un voisin accepte.</p></div>
    ${cancelBlock()}
    <p class="demo">Démo : un voisin acceptera dans quelques secondes.</p>`,
    after: bindCancel,
  };
}

export function confirmee() {
  const n = need("aide");
  if (n) return n;
  if (S.req === "annulee") return { t: "Demande annulée", h: annulee() };
  if (S.req !== "confirmee") return S.req === "attente" ? "attente" : "accueil";
  return {
    t: "Demande confirmée",
    h: `${top(0, 0, "accueil")}
    <span class="badge ok">${OK("ico")}Demande confirmée</span>
    <h1 tabindex="-1" style="margin-top:14px">Un voisin a accepté</h1>
    <div class="card"><div class="who-v"><span class="av" aria-hidden="true">JM</span><div><p class="n" style="font:700 22px 'Plus Jakarta Sans',sans-serif">Jean M. viendra</p><p class="soft">Voisin vérifié</p></div></div>
      <p class="when" style="margin-top:16px">${esc(S.slot)}</p><p>Préparez vos poubelles devant votre porte.</p></div>
    ${cancelBlock()}`,
    after: bindCancel,
  };
}

function annulee() {
  return `${top(0, 0, null)}<div class="center">${I.wait.replace("<svg", '<svg style="width:72px;height:72px;color:var(--soft)"')}<h1 tabindex="-1">Demande annulée</h1><p class="sub">Aucun voisin ne viendra pour ce moment.</p></div>
    <div class="actions"><a class="btn p wide" href="#accueil" id="home">Retour à l'accueil</a></div>`;
}
