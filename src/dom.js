export const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const $ = (s, r = document) => r.querySelector(s);
export const vue = $("#vue"),
  annonce = $("#annonce");
export const say = (t) => {
  annonce.textContent = "";
  setTimeout(() => (annonce.textContent = t), 60);
};
