export const top = (n, t, back) =>
  `<div class="stepline">${back !== null ? `<a class="btn s sm" href="#${back}"><span aria-hidden="true">←</span> Retour</a>` : ""}${n ? `<p>Étape ${n} sur ${t}</p>` : ""}</div>${n ? `<div class="prog" aria-hidden="true"><i style="width:${Math.round((n / t) * 100)}%"></i></div>` : ""}`;
