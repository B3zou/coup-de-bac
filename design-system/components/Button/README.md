# Button

Bouton en pilule, 56px de haut, libellé en gras qui dit ce que la personne veut faire.

## Variantes

- `cdb-btn--primary` : l'action principale (« J'ai besoin d'aide », « Me prévenir »). Une par zone d'écran.
- `cdb-btn--accent` : jaune, pour l'action côté voisin aidant (« Je veux aider un voisin ») ou sur fond `navy`.
- `cdb-btn--ghost` : action secondaire ou de retrait (« Plus tard »).
- `cdb-btn--sm` : 44px, seulement dans l'en-tête.
- `cdb-btn--block` : pleine largeur (mobile, fenêtre).

## Règles

- Libellé en phrase, verbe ou « J'ai / Je veux » en tête, 4 mots maximum.
- Un `<button>` pour une action, un `<a>` pour une navigation, avec la même classe.
- Un bouton qui ouvre une fenêtre porte `aria-haspopup="dialog"`.
- Sur mobile, les boutons d'un groupe passent pleine largeur et s'empilent.
- Fourni par le consommateur : le libellé et le comportement au clic.
