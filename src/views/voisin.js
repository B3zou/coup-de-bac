import { S, save, need } from "../model/session.js";
import { PEOPLE } from "../model/voisins.js";
import { esc, say } from "../dom.js";
import { OK } from "../components/icones.js";
import { send } from "../services/evenements.js";

export function demandes() {
  const n = need("propose");
  if (n) return n;
  const H = S.h,
    np = H.pending.length;
  const pins = H.pending
    .map((id) => {
      const p = PEOPLE[id];
      return `<g transform="translate(${p.x} ${p.y})"><path d="M0 0c-7-9-11-14-11-20a11 11 0 0 1 22 0c0 6-4 11-11 20z" fill="#f7c948" stroke="#14213d" stroke-width="2"/><circle cy="-20" r="4" fill="#14213d"/></g>`;
    })
    .join("");
  const acc = H.accepted
    .map((id) => {
      const p = PEOPLE[id],
        st = H.stage[id];
      return `<div class="req-c" id="acc-${id}"><p class="when" style="margin:0 0 4px">${OK("ico")} ${esc(p.quand)}</p><p class="n">${esc(p.nom)}</p><p class="soft">${esc(p.adresse)} · ${esc(p.detail)}</p>
      ${
        !st
          ? `<div class="col"><button type="button" class="btn p wide" data-a="arrive" data-id="${id}">Je suis sur place</button>
        ${
          H.asking === id
            ? `<div class="ask"><p>Annuler ? La personne sera prévenue.</p><button type="button" class="btn p wide yes" data-a="cancel" data-id="${id}">Oui, annuler</button><button type="button" class="btn s wide" data-a="keep" data-id="${id}">Non, je viens</button></div>`
            : `<button type="button" class="btn s wide askb" data-a="ask" data-id="${id}">Annuler ma venue</button>`
        }</div>`
          : ""
      }
      ${st === "here" ? `<p role="status" tabindex="-1">Vous êtes sur place. ${esc(p.prenom)} a reçu un SMS.</p><div class="col"><button type="button" class="btn y wide" data-a="collect" data-id="${id}">Poubelles récupérées</button></div>` : ""}
      ${st === "done" ? `<p role="status" tabindex="-1">Récolte validée. Merci !</p>` : ""}
    </div>`;
    })
    .join("");
  return {
    t: "Demandes près de moi",
    h: `<p class="hello">Bonjour ${esc(S.prenom)}</p>
    <div class="map"><svg viewBox="0 0 360 180" role="img" aria-label="Plan du quartier : ${np} ${np > 1 ? "demandes" : "demande"} autour de chez vous.">
      <g stroke-width="14" stroke-linecap="round" fill="none" style="stroke:var(--bg)"><path d="M-10 92H370"/><path d="M150-10V190"/><path d="M40-10 290 190"/><path d="M250-10V80"/></g>
      <rect x="270" y="100" width="70" height="60" rx="10" fill="#1f8a5b" opacity=".18"/>
      <circle cx="150" cy="92" r="16" fill="#14213d" opacity=".15"/><circle cx="150" cy="92" r="8" fill="#14213d"/>
      ${pins}</svg></div>
    <h1 tabindex="-1">Demandes près de moi</h1>
    <p class="count">${np ? `${np} ${np > 1 ? "demandes" : "demande"} près de chez vous` : ""}</p>
      <div class="actions" style="margin:6px 0 4px"><a class="btn s wide" href="#sans-tel">Inscrire un voisin sans téléphone</a></div>
    ${H.refused ? `<div class="undo" role="status"><span>Demande refusée</span><button type="button" class="btn s sm" id="undo" data-a="undo">Revenir</button></div>` : ""}
    ${H.pending
      .map((id) => {
        const p = PEOPLE[id];
        return `<div class="req-c" id="req-${id}"><p class="n">${esc(p.nom)}</p><p class="soft">${esc(p.adresse)}</p><p class="soft">${esc(p.detail)}</p><p class="when">${esc(p.quand)}</p>
      <div class="row2"><button type="button" class="btn p" data-a="accept" data-id="${id}" aria-label="Accepter la demande de ${esc(p.nom)}">Accepter</button><button type="button" class="btn s" data-a="refuse" data-id="${id}" aria-label="Refuser la demande de ${esc(p.nom)}">Refuser</button></div></div>`;
      })
      .join("")}
    ${np ? "" : `<p class="empty">Aucune demande près de vous pour le moment.</p>`}
    <h2 class="list" id="mes">Mes demandes validées</h2>
    ${acc || `<p class="empty">Vous n'avez pas encore accepté de demande.</p>`}
      ${(H.proteges || []).length ? `<h2 class="list">Voisins dont je suis référent</h2><div class="refs">${H.proteges.map((x) => `<div class="req-c"><p class="n">${esc(x.prenom)} ${esc(x.nom)}</p><p class="soft">${esc(x.rue)}${x.etage ? " · " + esc(/^rdc$/i.test(x.etage) ? "rez-de-chaussée" : x.etage + "e étage") : ""} · ${esc(x.cp)} ${esc(x.ville)}</p><p class="soft">Fiche n° ${esc(x.fiche)}</p></div>`).join("")}</div>` : ""}
    <p class="sample">Demandes d'exemple pour la démonstration.</p>`,
    after(r, render) {
      r.addEventListener("click", (e) => {
        const b = e.target.closest("[data-a]");
        if (!b) return;
        const a = b.dataset.a,
          id = b.dataset.id,
          H = S.h,
          p = PEOPLE[id];
        let f = null,
          msg = "";
        if (a === "accept") {
          H.pending = H.pending.filter((x) => x !== id);
          H.accepted = [...H.accepted, id];
          H.refused = null;
          f = `#acc-${id} button`;
          msg = `Demande de ${p.nom} acceptée.`;
          send({ type: "acceptation", demande: id });
        }
        if (a === "refuse") {
          H.pending = H.pending.filter((x) => x !== id);
          H.refused = id;
          f = "#undo";
          msg = `Demande de ${p.nom} refusée.`;
          send({ type: "refus", demande: id });
        }
        if (a === "undo") {
          const back = H.refused;
          H.pending = [...H.pending, back];
          H.refused = null;
          f = `#req-${back} button`;
          msg = "Demande remise dans la liste.";
        }
        if (a === "arrive") {
          H.stage = { ...H.stage, [id]: "here" };
          H.asking = null;
          f = `#acc-${id} [role=status]`;
          send({ type: "sur_place", demande: id });
        }
        if (a === "collect") {
          H.stage = { ...H.stage, [id]: "done" };
          f = `#acc-${id} [role=status]`;
          send({ type: "recolte", demande: id });
        }
        if (a === "ask") {
          H.asking = id;
          f = `#acc-${id} .yes`;
        }
        if (a === "keep") {
          H.asking = null;
          f = `#acc-${id} .askb`;
        }
        if (a === "cancel") {
          H.accepted = H.accepted.filter((x) => x !== id);
          H.asking = null;
          f = "#mes";
          msg = `Venue chez ${p.nom} annulée. La personne est prévenue.`;
          send({ type: "annulation_venue", demande: id });
        }
        save();
        render(f);
        if (msg) say(msg);
      });
    },
  };
}
