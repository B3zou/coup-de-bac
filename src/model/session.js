/* ===== État du prototype (gardé le temps de l'onglet) ===== */
const KEY = "cdb-proto-v1";
const blank = () => ({
  role: null,
  email: "",
  nom: "",
  prenom: "",
  tel: "",
  rue: "",
  comp: "",
  cp: "",
  ville: "",
  etage: "",
  created: false,
  slot: null,
  req: "aucune",
  h: {
    pending: ["martin", "roux", "blanc"],
    accepted: ["girard"],
    stage: {},
    refused: null,
    asking: null,
  },
});
export let S = blank();
try {
  const v = JSON.parse(sessionStorage.getItem(KEY));
  if (v && v.h) S = { ...blank(), ...v };
} catch {
  // Une session illisible laisse le profil initial en mémoire.
}
export const save = () => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(S));
  } catch {
    // La démo reste utilisable si le stockage est indisponible.
  }
};

/* Profils d'exemple pour remplir les formulaires de la démo */
export const SAMPLE = {
  aide: {
    email: "lucienne.martin@mail.fr",
    nom: "Martin",
    prenom: "Lucienne",
    tel: "06 18 21 32 64",
    rue: "12 rue des Lilas",
    comp: "Résidence Les Tilleuls, bât. B",
    cp: "13440",
    ville: "Cabannes",
    etage: "4",
  },
  propose: {
    email: "thomas.durand@mail.fr",
    nom: "Durand",
    prenom: "Thomas",
    tel: "07 52 14 88 30",
    rue: "3 rue du Moulin",
    comp: "",
    cp: "13440",
    ville: "Cabannes",
    etage: "",
  },
};
export const val = (k) => S[k] || (SAMPLE[S.role || "aide"] || {})[k] || "";
export const HOME = { aide: "accueil", propose: "demandes" };
export const PORTE = { aide: "besoin", propose: "aider" };
export const need = (role) =>
  !S.role || !S.email
    ? "inscription"
    : !S.created
      ? "infos"
      : role && S.role !== role
        ? HOME[S.role]
        : null;
export function resetSession() {
  S = blank();
  save();
}
