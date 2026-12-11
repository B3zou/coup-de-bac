import { S, save, need, HOME, PORTE, SAMPLE, val } from "../model/session.js";
import { $, esc } from "../dom.js";
import { I, OK } from "../components/icones.js";
import { top } from "../components/etapes.js";
import { field, check } from "../components/champs.js";
import { send } from "../services/evenements.js";

let PWD = "motdepasse";
export function resetPassword() {
  PWD = "motdepasse";
}

export function inscription() {
  if (S.created) return HOME[S.role];
  const roles = [
    [
      "aide",
      "J'ai besoin d'aide",
      "Un voisin vient sortir mes poubelles.",
      I.home,
    ],
    [
      "propose",
      "Je veux aider",
      "Je sors les poubelles de mes voisins.",
      I.heart,
    ],
  ];
  return {
    t: "Créer votre compte",
    h: `${top(1, 3, "")}
    <h1 tabindex="-1">Créer votre compte</h1>
    <form id="frm" novalidate>
      <fieldset class="roles" aria-describedby="i-role-e"><legend>Qui êtes-vous ?</legend>
        ${roles.map(([v, l, h, ic]) => `<label class="opt"><input type="radio" name="role" value="${v}"${S.role === v ? " checked" : ""}><span><b>${l}</b><small>${h}</small></span><span class="ic" aria-hidden="true">${ic}</span></label>`).join("")}
        <span class="err" id="i-role-e"></span>
      </fieldset>
      ${field("email", "E-mail", { type: "email", ac: "email", ph: "jeanne@mail.fr" })}
      <div class="fld"><label for="i-pwd">Mot de passe <span class="req" aria-hidden="true">*</span></label><span class="hint" id="i-pwd-h">8 caractères minimum.</span>
        <div class="pw"><input id="i-pwd" type="password" required aria-required="true" autocomplete="new-password" aria-describedby="i-pwd-h i-pwd-e" value="${esc(PWD)}"><button type="button" class="btn s" id="eye" aria-pressed="false" aria-controls="i-pwd">Afficher</button></div>
        <span class="err" id="i-pwd-e"></span></div>
      <p class="note">Les champs marqués <span class="req" aria-hidden="true">*</span> sont obligatoires.</p>
      <div class="actions"><button class="btn p wide" type="submit">Continuer</button></div>
    </form>`,
    after(r) {
      r.querySelectorAll("[name=role]").forEach((x) =>
        x.addEventListener("change", () => {
          const em = $("#i-email"),
            was = Object.values(SAMPLE).some((o) => o.email === em.value);
          S.role = x.value;
          save();
          if (was && !S.email) em.value = val("email");
          $("#i-role-e").textContent = "";
          send({ type: "role", role: x.value });
        }),
      );
      $("#eye", r).addEventListener("click", (e) => {
        const p = $("#i-pwd"),
          show = p.type === "password";
        p.type = show ? "text" : "password";
        e.target.textContent = show ? "Masquer" : "Afficher";
        e.target.setAttribute("aria-pressed", String(show));
      });
      $("#frm", r).addEventListener("submit", (e) => {
        e.preventDefault();
        if (!S.role) {
          $("#i-role-e").textContent = "Choisissez d'abord qui vous êtes.";
          r.querySelector("[name=role]").focus();
          return;
        }
        if (
          !check([
            [
              "email",
              (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
              "Indiquez un e-mail valide, par exemple jeanne@mail.fr.",
            ],
            [
              "pwd",
              (v) => v.length >= 8,
              "Le mot de passe doit faire au moins 8 caractères.",
            ],
          ])
        )
          return;
        S.email = $("#i-email").value.trim();
        PWD = $("#i-pwd").value;
        save();
        location.hash = "infos";
      });
    },
  };
}

export function infos() {
  if (!S.role || !S.email) return "inscription";
  if (S.created) return HOME[S.role];
  const aide = S.role === "aide";
  return {
    t: "Vos coordonnées",
    h: `${top(2, 3, "inscription")}
    <h1 tabindex="-1">Vos coordonnées</h1>
    <p class="sub">${aide ? "Pour que votre voisin sache où venir." : "Pour vous montrer les demandes près de chez vous."}</p>
    <form id="frm" novalidate>
      <div class="two">${field("nom", "Nom", { ac: "family-name" })}${field("prenom", "Prénom", { ac: "given-name" })}</div>
      ${field("tel", "Téléphone", { type: "tel", ac: "tel", ph: "06 18 21 32 64", hint: "Pour recevoir les SMS." })}
      <h2 class="sep">Adresse</h2>
      ${field("rue", "Numéro et rue", { ac: "address-line1", ph: "12 rue des Lilas" })}
      ${field("comp", "Complément", { req: false, ac: "address-line2", ph: "Résidence B, appartement 12" })}
      <div class="cpv">${field("cp", "Code postal", { ac: "postal-code", im: "numeric", max: "5", ph: "13440" })}${field("ville", "Ville", { ac: "address-level2" })}</div>
      ${aide ? field("etage", "Étage", { req: false, im: "numeric", ph: "4 ou RDC", hint: "Votre voisin saura s'il doit monter." }) : ""}
      <p class="note">Les champs marqués <span class="req" aria-hidden="true">*</span> sont obligatoires.</p>
      <div class="actions"><button class="btn p wide" type="submit">Continuer</button></div>
    </form>`,
    after(r) {
      $("#frm", r).addEventListener("submit", (e) => {
        e.preventDefault();
        const filled = (v) => v.length > 0;
        if (
          !check([
            ["nom", filled, "Indiquez votre nom."],
            ["prenom", filled, "Indiquez votre prénom."],
            [
              "tel",
              (v) => /^(\+33|0)\s?[1-9]([\s.-]?\d{2}){4}$/.test(v),
              "Indiquez un numéro à 10 chiffres, par exemple 06 18 21 32 64.",
            ],
            ["rue", filled, "Indiquez votre numéro et votre rue."],
            ["cp", (v) => /^\d{5}$/.test(v), "Le code postal a 5 chiffres."],
            ["ville", filled, "Indiquez votre ville."],
          ])
        )
          return;
        for (const k of [
          "nom",
          "prenom",
          "tel",
          "rue",
          "comp",
          "cp",
          "ville",
          "etage",
        ]) {
          const el = $("#i-" + k);
          if (el) S[k] = el.value.trim();
        }
        S.created = true;
        save();
        send({
          type: "inscription",
          porte: PORTE[S.role],
          role: S.role,
          email: S.email,
          telephone: S.tel,
          cp: S.cp,
          ville: S.ville,
        });
        location.hash = "compte";
      });
    },
  };
}

export function compte() {
  const n = need();
  if (n) return n;
  return {
    t: "Compte créé",
    h: `${top(3, 3, null)}
    <div class="center">${OK("bigok")}<h1 tabindex="-1">Compte créé</h1>
    <p class="sub">Bienvenue, ${esc(S.prenom)}. ${S.role === "aide" ? "Vous pouvez demander de l'aide dès maintenant." : "Les demandes de vos voisins vous attendent."}</p></div>
    <div class="actions"><a class="btn p wide" href="#${HOME[S.role]}">Mon compte</a></div>`,
  };
}
