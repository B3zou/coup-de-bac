import scene from "../components/scene-creneau.html";
import { S, save, need } from "../model/session.js";
import { $ } from "../dom.js";
import { top } from "../components/etapes.js";

export function creneau() {
  const n = need("aide");
  if (n) return n;
  const SL = {
    am: {
      label: "Matin",
      from: 8,
      to: 12,
      say: "matin",
      icon: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 4v5M9.5 6.5L12 4l2.5 2.5M4.5 11.5l1.4 1.1M19.5 11.5l-1.4 1.1"/>',
    },
    pm: {
      label: "Après-midi",
      from: 14,
      to: 18,
      say: "après-midi",
      icon: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
    },
  };
  const fmt = (d, o) => new Intl.DateTimeFormat("fr-FR", o).format(d),
    cap = (s) => s[0].toUpperCase() + s.slice(1);
  const now = new Date(),
    skip = now.getHours() >= SL.pm.to ? 1 : 0;
  const D = Array.from({ length: 14 }, (_, i) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + i + skip,
    );
    return {
      date,
      off: { am: !skip && i === 0 && now.getHours() >= SL.am.to, pm: false },
    };
  });
  return {
    t: "Choisir un moment",
    h: `${top(1, 2, "accueil")}
    <div class="cren" id="cren">
    <div id="sc-slot"></div>
    <h1 tabindex="-1" id="titre">Quand voulez-vous de l'aide ?</h1>
    <div id="track" role="group" aria-labelledby="titre">
      ${D.map(
        (
          d,
          i,
        ) => `<div class="cday" data-i="${i}"><div class="date">${cap(fmt(d.date, { weekday: "short" }))}<b>${d.date.getDate()}</b></div>
        <div class="slots"><div class="pick"></div>
        ${Object.entries(SL)
          .map(
            ([k, s]) =>
              `<button type="button" class="cslot" data-h="${k}" aria-disabled="${d.off[k]}" aria-label="${fmt(d.date, { weekday: "long", day: "numeric", month: "long" })}, ${s.say}"><svg viewBox="0 0 24 24" aria-hidden="true">${s.icon}</svg><strong>${s.label}</strong><span>${d.off[k] ? "Passé" : `${s.from} h à ${s.to} h`}</span></button>`,
          )
          .join("")}
        </div></div>`,
      ).join("")}
    </div>
    <div class="cnav" role="group" aria-label="Changer de jour et confirmer">
      <button type="button" class="arr" id="prev" aria-label="Jour précédent"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button type="button" id="go">Confirmer</button>
      <button type="button" class="arr" id="next" aria-label="Jour suivant"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>
    <p class="hint2">Faites glisser les jours, puis touchez Matin ou Après-midi.</p>
    </div>`,
    after(r) {
      $("#sc-slot", r).outerHTML = scene;
      const g = (id) => document.getElementById(id),
        wrap = g("cren");
      const track = $("#track", r),
        cards = [...track.children],
        calm = matchMedia("(prefers-reduced-motion: reduce)");
      const lines = [...g("srecap").children],
        changed = new Set();
      let shown = -1,
        markTimer,
        done = false;
      function announce(texts, h) {
        const first = shown < 0,
          dir = Math.sign(cur - shown);
        shown = cur;
        texts.forEach((t, i) => {
          const el = lines[i];
          if (el.textContent === t) return;
          el.textContent = t;
          if (first || calm.matches) return;
          el.getAnimations().forEach((a) => a.cancel());
          const from =
            i === 2
              ? `translateY(${h === "pm" ? 14 : -14}px)`
              : `translateX(${dir * 22}px)`;
          el.animate(
            [
              { transform: from, opacity: 0 },
              { transform: "none", opacity: 1 },
            ],
            {
              duration: 340,
              delay: i === 1 ? 50 : 0,
              easing: "cubic-bezier(.2,.8,.2,1)",
              fill: "backwards",
            },
          );
          if (i !== 1) changed.add(el);
        });
        if (!changed.size) return;
        clearTimeout(markTimer);
        markTimer = setTimeout(() => {
          changed.forEach((el) =>
            el.animate(
              [
                {
                  backgroundSize: "0% 100%",
                  backgroundPosition: "0 0",
                  easing: "cubic-bezier(.3,.7,.2,1)",
                },
                {
                  backgroundSize: "100% 100%",
                  backgroundPosition: "0 0",
                  offset: 0.35,
                },
                {
                  backgroundSize: "100% 100%",
                  backgroundPosition: "100% 0",
                  offset: 0.65,
                  easing: "cubic-bezier(.5,0,.7,.3)",
                },
                { backgroundSize: "0% 100%", backgroundPosition: "100% 0" },
              ],
              { duration: 1100 },
            ),
          );
          changed.clear();
        }, 220);
      }
      let half = "am",
        cur = -1,
        target = 0,
        t2;
      const eff = (i) =>
        D[i].off[half] ? (half === "am" ? "pm" : "am") : half;
      const step = () =>
        cards[1].getBoundingClientRect().left -
        cards[0].getBoundingClientRect().left;
      const label = () => {
        const d = D[cur].date;
        return `${cap(fmt(d, { weekday: "long" }))} ${fmt(d, { day: "numeric", month: "long" })}, ${SL[eff(cur)].say}`;
      };
      const paint = () => {
        cards.forEach((c, i) => {
          const h = eff(i),
            on = i === cur;
          c.classList.toggle("hpm", h === "pm");
          c.classList.toggle("on", on);
          c.querySelectorAll(".cslot").forEach((b) => {
            b.setAttribute("aria-pressed", String(on && b.dataset.h === h));
            b.tabIndex = on ? 0 : -1;
          });
        });
        const hh = eff(cur),
          s = SL[hh],
          d = D[cur].date;
        wrap.classList.toggle("c-pm", hh === "pm");
        wrap.classList.toggle("c-ok", done);
        announce(
          [
            cap(fmt(d, { weekday: "long" })),
            fmt(d, { day: "numeric", month: "long" }),
            s.say,
          ],
          hh,
        );
        g("note").querySelector("span").textContent =
          `${cap(fmt(d, { weekday: "short", day: "numeric", month: "short" }))}, ${s.say}`;
        $("#prev", r).disabled = cur === 0;
        $("#next", r).disabled = cur === D.length - 1;
      };
      const onScroll = () => {
        const x = track.scrollLeft / step();
        cards.forEach((c, i) => {
          const p = Math.max(0, 1 - Math.abs(i - x));
          c.style.setProperty(
            "--p",
            p < 0.03 ? 0 : p > 0.97 ? 1 : p.toFixed(3),
          );
        });
        const k = Math.min(D.length - 1, Math.max(0, Math.round(x)));
        if (k !== cur) {
          cur = k;
          paint();
        }
        clearTimeout(t2);
        t2 = setTimeout(() => {
          target = cur;
        }, 140);
      };
      const go = (i, smooth = true) => {
        target = Math.min(D.length - 1, Math.max(0, i));
        track.scrollTo({
          left: target * step(),
          behavior: smooth && !calm.matches ? "smooth" : "instant",
        });
      };
      track.addEventListener("scroll", onScroll, { passive: true });
      /* Glisser à la souris comme au doigt, avec un peu d'élan au lâcher */
      let drag = null,
        moved = false;
      track.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "mouse" || e.button !== 0 || done) return;
        drag = {
          x: e.clientX,
          left: track.scrollLeft,
          t: performance.now(),
          v: 0,
          lx: e.clientX,
        };
        moved = false;
      });
      const pmove = (e) => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (!moved && Math.abs(dx) < 5) return;
        if (!moved) {
          moved = true;
          track.classList.add("grab");
        }
        const now = performance.now(),
          dt = now - drag.t;
        if (dt > 0) drag.v = (e.clientX - drag.lx) / dt;
        drag.t = now;
        drag.lx = e.clientX;
        track.scrollLeft = drag.left - dx;
      };
      addEventListener("pointermove", pmove);
      const release = () => {
        if (!drag) return;
        const v = drag.v;
        drag = null;
        if (!moved) return;
        track.classList.remove("grab");
        const x = track.scrollLeft / step(),
          fling = Math.max(-3, Math.min(3, -v * 3));
        go(Math.round(x + fling));
      };
      addEventListener("pointerup", release);
      track.addEventListener("dragstart", (e) => e.preventDefault());
      track.addEventListener("click", (e) => {
        if (moved) {
          moved = false;
          e.stopPropagation();
          return;
        }
        if (done) return;
        const card = e.target.closest(".cday");
        if (!card) return;
        const b = e.target.closest(".cslot"),
          i = +card.dataset.i;
        if (b && b.getAttribute("aria-disabled") !== "true") {
          half = b.dataset.h;
          paint();
        }
        if (i !== cur) go(i);
      });
      r.addEventListener("keydown", (e) => {
        if (
          done ||
          (!track.contains(document.activeElement) &&
            document.activeElement !== track)
        )
          return;
        const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key],
          h = { ArrowUp: "am", ArrowDown: "pm" }[e.key];
        if (!d && !h) return;
        e.preventDefault();
        if (d) go(target + d);
        else if (!D[cur].off[h]) {
          half = h;
          paint();
        }
        const i = d ? target : cur;
        cards[i]
          .querySelector(`[data-h=${eff(i)}]`)
          .focus({ preventScroll: true });
      });
      $("#prev", r).onclick = () => go(target - 1);
      $("#next", r).onclick = () => go(target + 1);
      let leave;
      $("#go", r).onclick = () => {
        if (done) return;
        go(cur, false);
        done = true;
        paint();
        S.slot = label();
        S.draft = S.slot;
        S.req = "envoi";
        save();
        leave = setTimeout(() => {
          location.hash = "envoi";
        }, 1300);
      };
      // Surprise de Noël : trois touches rapides sur le bac font sortir un lutin.
      const lidAt = (a) =>
        `translate(102px,30px) rotate(${a}deg) translate(-102px,-30px)`;
      const elfAt = (y, k) =>
        `translate(54px,30px) translateY(${y}px) scale(${k}) translate(-54px,-30px)`;
      const armAt = (a) =>
        `translate(590px,560px) rotate(${a}deg) translate(-590px,-560px)`;
      const frames = (f, list) =>
        list.map(([offset, ...v]) => ({
          offset,
          transform: f(...v),
          easing: "ease-in-out",
        }));
      let taps = 0,
        tapTimer,
        busy = false;
      g("hit").addEventListener("click", () => {
        if (busy) return;
        clearTimeout(tapTimer);
        tapTimer = setTimeout(() => {
          taps = 0;
        }, 600);
        if (++taps < 3) {
          if (!calm.matches)
            g("lid").animate(
              frames(lidAt, [
                [0, 0],
                [0.4, 5],
                [1, 0],
              ]),
              180,
            );
          return;
        }
        taps = 0;
        busy = true;
        const elf = g("elf"),
          T = { duration: 4200 };
        elf.setAttribute("visibility", "visible");
        const end = () => {
          elf.setAttribute("visibility", "hidden");
          busy = false;
        };
        if (calm.matches) {
          // animations réduites : il apparaît, sans mouvement
          const still = { duration: 2600 };
          g("lid").animate(
            [{ transform: lidAt(78) }, { transform: lidAt(78) }],
            still,
          );
          elf.animate(
            [{ transform: elfAt(-5, 0.65) }, { transform: elfAt(-5, 0.65) }],
            still,
          ).onfinish = end;
          return;
        }
        g("lid").animate(
          frames(lidAt, [
            [0, 0],
            [0.04, 9],
            [0.08, 1],
            [0.12, 11],
            [0.16, 3],
            [0.24, 88],
            [0.29, 76],
            [0.84, 78],
            [0.91, 0],
            [0.94, 5],
            [0.97, 0],
            [1, 0],
          ]),
          T,
        );
        elf.animate(
          frames(elfAt, [
            [0, 112, 0.56],
            [0.17, 112, 0.56],
            [0.22, 36, 0.58],
            [0.28, -10, 0.68],
            [0.34, -5, 0.65],
            [0.72, -5, 0.65],
            [0.75, -8, 0.66],
            [0.8, 24, 0.58],
            [0.87, 112, 0.56],
            [1, 112, 0.56],
          ]),
          T,
        ).onfinish = end;
        g("arm").animate(
          frames(armAt, [
            [0, 0],
            [0.34, 0],
            [0.4, 4],
            [0.46, -14],
            [0.52, 4],
            [0.58, -14],
            [0.64, 4],
            [0.7, 0],
            [1, 0],
          ]),
          T,
        );
        g("eyes").animate(
          [
            { opacity: 1, offset: 0 },
            { opacity: 1, offset: 0.5 },
            { opacity: 0, offset: 0.505 },
            { opacity: 0, offset: 0.53 },
            { opacity: 1, offset: 0.535 },
            { opacity: 1, offset: 1 },
          ],
          T,
        );
      });

      const ro = new ResizeObserver(() => {
        go(target, false);
        onScroll();
      });
      go(0, false);
      onScroll();
      ro.observe(track);
      return () => {
        removeEventListener("pointerup", release);
        removeEventListener("pointermove", pmove);
        ro.disconnect();
        clearTimeout(t2);
        clearTimeout(leave);
        clearTimeout(markTimer);
        clearTimeout(tapTimer);
      };
    },
  };
}
