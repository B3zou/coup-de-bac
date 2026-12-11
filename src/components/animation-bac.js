export function initBinAnimation(scene, calm) {
  const get = (id) => scene.querySelector("#" + id);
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
  const hit = get("hit");
  const onTap = () => {
    if (busy) return;
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => {
      taps = 0;
    }, 600);
    if (++taps < 3) {
      if (!calm.matches)
        get("lid").animate(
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
    const elf = get("elf"),
      T = { duration: 4200 };
    elf.setAttribute("visibility", "visible");
    const end = () => {
      elf.setAttribute("visibility", "hidden");
      busy = false;
    };
    if (calm.matches) {
      // animations réduites : il apparaît, sans mouvement
      const still = { duration: 2600 };
      get("lid").animate(
        [{ transform: lidAt(78) }, { transform: lidAt(78) }],
        still,
      );
      elf.animate(
        [{ transform: elfAt(-5, 0.65) }, { transform: elfAt(-5, 0.65) }],
        still,
      ).onfinish = end;
      return;
    }
    get("lid").animate(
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
    get("arm").animate(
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
    get("eyes").animate(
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
  };
  hit.addEventListener("click", onTap);
  return () => {
    clearTimeout(tapTimer);
    hit.removeEventListener("click", onTap);
  };
}
