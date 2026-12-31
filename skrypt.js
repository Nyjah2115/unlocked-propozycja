// Góra strony: Jagoda i Kuba na zmianę co 7 s. Klik w nazwisko albo pauza zatrzymuje, przesunięcie palcem zmienia.
(() => {
  const hero = document.querySelector(".hero"), foto = [...hero.querySelectorAll(".foto")], cyt = [...hero.querySelectorAll("blockquote")];
  const kto = [...hero.querySelectorAll(".kto button:not(.pauza)")], pauza = hero.querySelector(".pauza");
  const spokojnie = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let teraz = 0;
  const pokaz = n => {
    teraz = (n + foto.length) % foto.length;
    [foto, cyt, kto].forEach(l => l.forEach((e, i) => e.classList.toggle("jest", i === teraz)));
    kto.forEach((e, i) => e.setAttribute("aria-pressed", i === teraz));
  };
  const graj = tak => {
    hero.classList.toggle("gra", tak); pauza.classList.toggle("stoi", !tak);
    pauza.setAttribute("aria-label", tak ? "Zatrzymaj zmianę zdjęć" : "Wznów zmianę zdjęć");
  };
  hero.addEventListener("animationend", e => e.animationName === "czas" && pokaz(teraz + 1));
  kto.forEach((b, i) => b.addEventListener("click", () => { graj(false); pokaz(i); }));
  pauza.addEventListener("click", () => graj(!hero.classList.contains("gra")));
  let x = null;
  hero.addEventListener("touchstart", e => { x = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 60) { graj(false); pokaz(teraz + (d < 0 ? 1 : -1)); } }, { passive: true });
  const druga = foto[1].querySelector("img");
  const start = () => requestAnimationFrame(() => { hero.classList.add("ruch"); graj(!spokojnie); });
  druga.complete ? start() : ["load", "error"].forEach(z => druga.addEventListener(z, start, { once: true }));

  const menu = document.querySelector(".menu");
  document.querySelectorAll(".otworz").forEach(b => b.addEventListener("click", () => menu.showModal()));
  menu.addEventListener("click", e => { if (e.target.closest("a,.zamknij")) menu.close(); });
})();

// Pasek z menu: wraca, gdy przewijasz w górę.
(() => {
  const pasek = document.querySelector(".pasek"), hero = document.querySelector(".hero"); let bylo = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY; if (Math.abs(y - bylo) < 6) return;
    const widac = y < bylo && y > hero.offsetHeight; bylo = y;
    pasek.classList.toggle("widac", widac); pasek.inert = !widac;
  }, { passive: true });
})();

// Filmy grają bez dźwięku, gdy są na ekranie.
(() => {
  const spokojnie = matchMedia("(prefers-reduced-motion:reduce)").matches, filmy = [...document.querySelectorAll(".film video")];
  const cisza = (f, b) => { f.muted = true; b.textContent = "Włącz dźwięk"; b.setAttribute("aria-pressed", "false"); };
  const oko = new IntersectionObserver(w => w.forEach(({ target: f, isIntersecting: tak }) => {
    const b = f.parentElement.querySelector(".dzwiek");
    if (tak && !spokojnie) f.play().catch(() => {}); else { f.pause(); if (b) cisza(f, b); }
  }), { threshold: .25 });
  const blisko = new IntersectionObserver(w => w.forEach(x => { if (x.isIntersecting) { x.target.preload = "auto"; blisko.unobserve(x.target); } }), { rootMargin: "120% 0px" });
  filmy.forEach(f => { if (spokojnie) f.controls = true; else blisko.observe(f); oko.observe(f); });
  document.querySelectorAll(".dzwiek").forEach(b => b.addEventListener("click", () => {
    const f = b.parentElement.querySelector("video");
    if (!f.muted) return cisza(f, b);
    f.muted = false; f.currentTime = 0; f.play().catch(() => {}); b.textContent = "Wycisz"; b.setAttribute("aria-pressed", "true");
  }));
})();

// Litery L, O, C, K rozszerzają się, gdy wchodzą na ekran.
(() => {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const lit = [...document.querySelectorAll(".lit")]; let czeka = false;
  const licz = () => { czeka = false; lit.forEach(l => { const r = l.getBoundingClientRect(), t = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .62))); if (r.bottom > 0) l.style.setProperty("--szer", (62 + 63 * t).toFixed(1)); }); };
  addEventListener("scroll", () => { if (!czeka) { czeka = true; requestAnimationFrame(licz); } }, { passive: true }); licz();
})();

// Spacer po Radnej. Te same drzwi, wazon i poduszka są na kolejnych zdjęciach, więc kamera dojeżdża do przedmiotu na jednym
// i odjeżdża od niego na następnym. Ramki przedmiotów są w ułamkach zdjęcia: [lewo, góra, prawo, dół].
(() => {
  const spacer = document.querySelector(".spacer"), kadry = spacer.querySelector(".kadry"), plotno = kadry.querySelector("canvas"), g = plotno.getContext("2d");
  const pokoje = [...spacer.querySelectorAll(".pokoje li")], spokojnie = matchMedia("(prefers-reduced-motion:reduce)").matches, maly = matchMedia("(max-width:900px)").matches;
  const SRODEK = [[.5, .5], [.5, .5], [.55, .6], [.6, .8]];
  const CIECIA = [
    { t: .25, a: [.454, .452, .540, .615], b: [0, .387, .1135, .728], ile: .45, prawa: true },
    { t: .51, a: [.819, .495, .923, .572], b: [.431, .553, .527, .632], ile: .24 },
    { t: .77, a: [.688, .601, .798, .719], b: [.505, .585, .668, .715], ile: .36 }];
  const zdj = SRODEK.map((_, i) => { const o = new Image(); o.decoding = "async"; o.dataset.src = `zdjecia/spacer-${i + 1}${maly ? "-m" : ""}.webp`; return o; });
  let W = 0, H = 0, D = 1, stany = null, cel = 0, jest = -1, chodzi = false;

  const pokrycie = o => Math.max(W / o.naturalWidth, H / o.naturalHeight);
  const spoczynek = (o, [px, py]) => { const s = pokrycie(o); return [s, (W - o.naturalWidth * s) * px, (H - o.naturalHeight * s) * py]; };
  const zakres = (o, s, u, os) => { const d = (os ? o.naturalHeight : o.naturalWidth) * s; return [(os ? H : W) - (1 - u) * d, u * d]; };
  const ciecie = (A, B, c) => {
    const p = r => [c.prawa ? r[2] : (r[0] + r[2]) / 2, (r[1] + r[3]) / 2], pa = p(c.a), pb = p(c.b);
    for (let ile = c.ile; ile < 4; ile += .03) {
      const sa = ile * H / ((c.a[3] - c.a[1]) * A.naturalHeight), sb = ile * H / ((c.b[3] - c.b[1]) * B.naturalHeight);
      if (sa < pokrycie(A) || sb < pokrycie(B)) continue;
      const m = [0, 1].map(os => { const x = zakres(A, sa, pa[os], os), y = zakres(B, sb, pb[os], os), od = Math.max(x[0], y[0]), ddo = Math.min(x[1], y[1]); return od > ddo ? null : Math.min(ddo, Math.max(od, (os ? H : W) / 2)); });
      if (m.includes(null)) continue;
      return [[sa, m[0] - pa[0] * A.naturalWidth * sa, m[1] - pa[1] * A.naturalHeight * sa], [sb, m[0] - pb[0] * B.naturalWidth * sb, m[1] - pb[1] * B.naturalHeight * sb]];
    }
    return [spoczynek(A, [.5, .5]), spoczynek(B, [.5, .5])];
  };
  const miedzy = (a, b, t) => { const e = t * t * (3 - 2 * t), s = a[0] * Math.pow(b[0] / a[0], e), k = Math.abs(b[0] - a[0]) < 1e-6 ? e : (s - a[0]) / (b[0] - a[0]); return [s, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
  const ile = (p, od, ddo) => Math.min(1, Math.max(0, (p - od) / (ddo - od)));

  const uloz = () => {
    W = kadry.clientWidth; H = kadry.clientHeight; D = Math.min(devicePixelRatio || 1, 2); plotno.width = W * D; plotno.height = H * D;
    if (!zdj.every(o => o.naturalWidth)) return;
    const c = CIECIA.map((c, i) => ciecie(zdj[i], zdj[i + 1], c)); stany = zdj.map((o, i) => ({ we: i ? c[i - 1][1] : null, st: spoczynek(o, SRODEK[i]), wy: i < 3 ? c[i][0] : null })); jest = -1; ruszaj();
  };
  const kamera = (i, p) => {
    const s = stany[i], od = i ? CIECIA[i - 1].t : 0, ddo = i < 3 ? CIECIA[i].t : 1;
    if (spokojnie) return s.st;
    if (s.we && p < od + .1) return miedzy(s.we, s.st, ile(p, od, od + .1));
    if (s.wy && p > ddo - .12) return miedzy(s.st, s.wy, ile(p, ddo - .12, ddo));
    return s.st;
  };
  const rysuj = p => {
    g.setTransform(D, 0, 0, D, 0, 0); g.imageSmoothingQuality = "high";
    let i = CIECIA.filter(c => p >= c.t - .008).length; const c = CIECIA[i - 1], kryje = c ? ile(p, c.t - .008, c.t + .008) : 1;
    const maluj = (n, a) => { const [s, x, y] = kamera(n, p); g.globalAlpha = a; g.drawImage(zdj[n], x, y, zdj[n].naturalWidth * s, zdj[n].naturalHeight * s); };
    if (kryje < 1) maluj(i - 1, 1); maluj(i, kryje); g.globalAlpha = 1;
    const n = CIECIA.filter(c => p >= c.t).length; pokoje.forEach((e, k) => e.classList.toggle("jest", k === n));
  };
  const krok = () => {
    const r = cel - jest; if (jest < 0 || Math.abs(r) < .0004 || spokojnie) { jest = cel; rysuj(jest); chodzi = false; return; }
    jest += r * .16; rysuj(jest); requestAnimationFrame(krok);
  };
  const ruszaj = () => { const r = spacer.getBoundingClientRect(); cel = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); if (stany && !chodzi && (cel !== jest)) { chodzi = true; requestAnimationFrame(krok); } };

  new IntersectionObserver((w, o) => { if (!w.some(x => x.isIntersecting)) return; o.disconnect(); Promise.all(zdj.map(z => { z.src = z.dataset.src; return z.decode().catch(() => {}); })).then(uloz); }, { rootMargin: "150% 0px" }).observe(spacer);
  addEventListener("scroll", ruszaj, { passive: true }); new ResizeObserver(uloz).observe(kadry);
})();
