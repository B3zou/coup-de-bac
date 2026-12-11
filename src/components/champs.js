import { $, esc } from "../dom.js";
import { val } from "../model/session.js";
export function field(k, label, o = {}) {
  const {
      type = "text",
      req = true,
      ac = "",
      ph = "",
      im = "",
      max = "",
      hint = "",
      value = val(k),
    } = o,
    id = "i-" + k;
  return `<div class="fld"><label for="${id}">${label}${req ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="optl">(facultatif)</span>'}</label>${hint ? `<span class="hint" id="${id}-h">${hint}</span>` : ""}<input id="${id}" name="${k}" type="${type}"${req ? ' required aria-required="true"' : ""}${ac ? ` autocomplete="${ac}"` : ""}${ph ? ` placeholder="${ph}"` : ""}${im ? ` inputmode="${im}"` : ""}${max ? ` maxlength="${max}"` : ""} aria-describedby="${hint ? id + "-h " : ""}${id}-e" value="${esc(value)}"><span class="err" id="${id}-e"></span></div>`;
}
export function check(rules) {
  let first = null;
  for (const [k, ok, msg] of rules) {
    const el = $("#i-" + k),
      bad = !ok(el.value.trim());
    if (bad) el.setAttribute("aria-invalid", "true");
    else el.removeAttribute("aria-invalid");
    $("#i-" + k + "-e").textContent = bad ? msg : "";
    if (bad && !first) first = el;
  }
  if (first) {
    first.focus();
    return false;
  }
  return true;
}
