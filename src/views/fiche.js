import examplePhoto from "../../fiche/exemple-jacqueline.jpg";
import { S, need, save, val } from "../model/session.js";
import { $, esc } from "../dom.js";
import { send } from "../services/evenements.js";
import {
  loadImage,
  loadScript,
  findQR,
  readText,
  parseFiche,
} from "../services/lecture-fiche.js";
import { top } from "../components/etapes.js";
import { OK } from "../components/icones.js";
import { field, check } from "../components/champs.js";

let photoURL, draft, lastCreated;
export function resetPaperForm() {
  if (photoURL?.startsWith("blob:")) URL.revokeObjectURL(photoURL);
  photoURL = draft = lastCreated = null;
}
function startReading(url, source) {
  resetPaperForm();
  photoURL = url;
  send({ type: "fiche_photo", source });
  location.hash = "lecture";
}

export function sansTelephone() {
  const n = need("propose");
  if (n) return n;
  return {
    t: "Inscrire un voisin sans téléphone",
    h: `${top(1, 3, "demandes")}
    <h1 tabindex="-1">Inscrire un voisin sans téléphone</h1>
    <p class="sub">Il a rempli la fiche papier ? Vous devenez son <strong>référent</strong> : son compte est créé, et c'est vous qui recevez les messages à sa place.</p>
    <figure class="fiche-ph">
      <svg viewBox="0 0 200 250" aria-hidden="true"><rect x="8" y="6" width="184" height="236" rx="10" fill="var(--bg)" stroke="var(--line)" stroke-width="3"/><rect x="26" y="26" width="84" height="12" rx="6" fill="#f7c948"/><rect x="26" y="48" width="104" height="8" rx="4" fill="var(--line)"/><rect x="134" y="24" width="44" height="44" rx="6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M142 32h10v10h-10zM160 32h10v10h-10zM142 50h10v10h-10zM160 50h4v4h-4zM166 56h4v4h-4z" fill="currentColor"/><g fill="none" stroke="#9aa3b8" stroke-width="2.5"><rect x="26" y="88" width="152" height="22" rx="4"/><rect x="26" y="122" width="152" height="22" rx="4"/><rect x="26" y="156" width="152" height="22" rx="4"/><rect x="26" y="190" width="152" height="36" rx="4"/></g></svg>
      <figcaption>La fiche d'inscription papier</figcaption>
    </figure>
    <input type="file" id="photo" accept="image/*" capture="environment" class="sr" tabindex="-1" aria-hidden="true">
    <div class="actions">
      <button type="button" class="btn p wide" id="scan">Scanner le QR code de la fiche</button>
      <button type="button" class="btn s wide" id="demo">Essayer avec une fiche d'exemple</button>
    </div>
    <p class="note">Prenez la fiche entière en photo, bien à plat et à la lumière. <a href="fiche/fiche-vierge.pdf" target="_blank" rel="noopener">Imprimer une fiche vierge</a></p>`,
    after(r) {
      const inp = $("#photo", r);
      $("#scan", r).addEventListener("click", () => inp.click());
      inp.addEventListener("change", () => {
        const file = inp.files[0];
        if (file) startReading(URL.createObjectURL(file), "appareil");
      });
      $("#demo", r).addEventListener("click", () =>
        startReading(
          location.protocol === "file:"
            ? examplePhoto
            : "fiche/exemple-jacqueline.jpg",
          "exemple",
        ),
      );
    },
  };
}
export function lecture() {
  const n = need("propose");
  if (n) return n;
  if (!photoURL) return "sans-tel";
  return {
    t: "Lecture de la fiche",
    h: `${top(2, 3, "sans-tel")}
    <h1 tabindex="-1">Lecture de la fiche</h1>
    <img class="shot" src="${photoURL}" alt="Photo de la fiche d'inscription">
    <ol class="lsteps" aria-live="polite">
      <li id="st-qr" class="run"><span class="dot" aria-hidden="true"></span><span>Recherche du QR code…</span></li>
      <li id="st-ocr"><span class="dot" aria-hidden="true"></span><span>Lecture de l'écriture</span><span class="bar" aria-hidden="true"><i id="ocr-bar"></i></span></li>
    </ol>
    <div id="lect-err"></div>`,
    after(r) {
      const qrLi = $("#st-qr", r),
        ocrLi = $("#st-ocr", r),
        err = $("#lect-err", r);
      const set = (li, cls, txt) => {
        li.className = cls;
        li.children[1].textContent = txt;
      };
      const controller = new AbortController();
      const { signal } = controller;
      let timer;
      (async () => {
        try {
          const img = await loadImage(photoURL);
          await loadScript("vendor/jsQR.js", () => window.jsQR);
          const code = findQR(img);
          if (signal.aborted) return;
          if (!code || !/^CDB-FICHE-\d+$/.test(code)) {
            set(qrLi, "bad", "QR code introuvable");
            err.innerHTML = `<div class="ask" style="border-color:var(--line)"><p>Je ne trouve pas le QR code de la fiche.</p><p class="sub" style="margin:0">Reprenez la photo en cadrant toute la fiche, bien à plat.</p><a class="btn p wide" href="#sans-tel">Reprendre la photo</a></div>`;
            $("a", err).focus();
            send({ type: "fiche_qr_absent" });
            return;
          }
          const num = code.split("-").pop();
          set(qrLi, "ok", `QR code lu : fiche n° ${num}`);
          set(ocrLi, "run", "Lecture de l'écriture… 0 %");
          let data = {};
          try {
            data = parseFiche(
              await readText(
                img,
                (p) => {
                  if (!signal.aborted) {
                    ocrLi.children[1].textContent = `Lecture de l'écriture… ${Math.round(p * 100)} %`;
                    $("#ocr-bar", r).style.width = Math.round(p * 100) + "%";
                  }
                },
                signal,
              ),
            );
            set(ocrLi, "ok", "Écriture lue");
          } catch {
            if (signal.aborted) return;
            set(
              ocrLi,
              "bad",
              "Lecture automatique indisponible, vous compléterez à la main",
            );
          }
          if (signal.aborted) return;
          draft = { num, ...data };
          send({
            type: "fiche_lue",
            fiche: num,
            champs: Object.keys(data).filter((k) => data[k]).length,
          });
          timer = setTimeout(() => {
            location.hash = "fiche";
          }, 700);
        } catch {
          if (signal.aborted) return;
          set(qrLi, "bad", "La photo n'a pas pu être lue");
          err.innerHTML = `<div class="actions"><a class="btn p wide" href="#sans-tel">Reprendre la photo</a></div>`;
        }
      })();
      return () => {
        controller.abort();
        clearTimeout(timer);
      };
    },
  };
}
export function fiche() {
  const n = need("propose");
  if (n) return n;
  if (!draft) return "sans-tel";
  const F = draft,
    got = ["nom", "prenom", "rue", "cp", "ville"].filter((k) => F[k]).length;
  const fld = (k, label, options) =>
    field(k, label, { ...options, value: F[k] || "" });
  return {
    t: "Vérifier la fiche",
    h: `${top(3, 3, "sans-tel")}
    <h1 tabindex="-1">Vérifiez la fiche${F.prenom ? " de " + esc(F.prenom) : ""}</h1>
    <p class="sub">${got ? "Lu sur la fiche n° " + esc(F.num) + ". Corrigez ce qui est mal lu." : "Fiche n° " + esc(F.num) + ". Recopiez les informations de la fiche."}</p>
    <form id="frm" novalidate>
      <div class="two">${fld("nom", "Nom", { ac: "off" })}${fld("prenom", "Prénom", { ac: "off" })}</div>
      <h2 class="sep">Adresse</h2>
      ${fld("rue", "Numéro et rue", { ac: "off" })}
      ${fld("comp", "Complément", { req: false, ac: "off" })}
      <div class="cpv">${fld("cp", "Code postal", { im: "numeric", max: "5", ac: "off" })}${fld("ville", "Ville", { ac: "off" })}</div>
      ${fld("etage", "Étage", { req: false, ac: "off" })}
      ${fld("tel", "Téléphone fixe", { req: false, type: "tel", ac: "off", hint: "Les SMS iront sur votre téléphone, en tant que référent." })}
      <div class="card ref"><p><strong>Référent :</strong> ${esc(S.prenom)} ${esc(S.nom)} · ${esc(S.tel || val("tel"))}</p></div>
      <div class="actions"><button class="btn p wide" type="submit">Créer son compte</button></div>
    </form>`,
    after(r) {
      $("#frm", r).addEventListener("submit", (e) => {
        e.preventDefault();
        const filled = (v) => v.length > 0;
        if (
          !check([
            ["nom", filled, "Indiquez son nom."],
            ["prenom", filled, "Indiquez son prénom."],
            ["rue", filled, "Indiquez son numéro et sa rue."],
            ["cp", (v) => /^\d{5}$/.test(v), "Le code postal a 5 chiffres."],
            ["ville", filled, "Indiquez sa ville."],
            [
              "tel",
              (v) => !v || /^(\+33|0)\s?[1-9]([\s.-]?\d{2}){4}$/.test(v),
              "Numéro à 10 chiffres, ou laissez vide.",
            ],
          ])
        )
          return;
        const p = { fiche: F.num, role: "aide" };
        for (const k of [
          "nom",
          "prenom",
          "rue",
          "comp",
          "cp",
          "ville",
          "etage",
          "tel",
        ])
          p[k] = $("#i-" + k).value.trim();
        S.h.proteges = [
          ...(S.h.proteges || []).filter((x) => x.fiche !== F.num),
          p,
        ];
        save();
        send({
          type: "inscription",
          porte: "sans-telephone",
          role: "aide",
          fiche: F.num,
          cp: p.cp,
          ville: p.ville,
          referent: S.email,
        });
        resetPaperForm();
        lastCreated = p;
        location.hash = "inscrit";
      });
    },
  };
}
export function inscrit() {
  const n = need("propose");
  if (n) return n;
  if (!lastCreated) return "demandes";
  return {
    t: "Compte créé",
    h: `${top(0, 0, null)}
    <div class="center">${OK("bigok")}<h1 tabindex="-1">Compte créé pour ${esc(lastCreated.prenom)} ${esc(lastCreated.nom)}</h1>
    <p class="sub">Vous êtes son référent. Ses messages arrivent sur votre téléphone, et ses demandes apparaissent dans votre compte.</p></div>
    <div class="actions"><a class="btn p wide" href="#demandes">Retour à mes demandes</a><a class="btn s wide" href="#sans-tel">Inscrire un autre voisin</a></div>`,
  };
}
