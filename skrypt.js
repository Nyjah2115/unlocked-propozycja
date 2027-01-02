// Góra strony: Jagoda i Kuba na zmianę co 7 s. Klik w nazwisko albo przesunięcie palcem od razu zmienia osobę.
(() => {
  const hero = document.querySelector(".hero"); if (!hero) return;
  const foto = [...hero.querySelectorAll(".foto")], cyt = [...hero.querySelectorAll("blockquote")];
  const kto = [...hero.querySelectorAll(".kto button")];
  const spokojnie = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let teraz = 0;
  const pokaz = n => {
    teraz = (n + foto.length) % foto.length;
    [foto, cyt, kto].forEach(l => l.forEach((e, i) => e.classList.toggle("jest", i === teraz)));
    kto.forEach((e, i) => e.setAttribute("aria-pressed", i === teraz));
  };
  hero.addEventListener("animationend", e => e.animationName === "czas" && pokaz(teraz + 1));
  kto.forEach((b, i) => b.addEventListener("click", () => pokaz(i)));
  let x = null;
  hero.addEventListener("touchstart", e => { x = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 60) pokaz(teraz + (d < 0 ? 1 : -1)); }, { passive: true });
  const druga = foto[1].querySelector("img");
  const start = () => requestAnimationFrame(() => { hero.classList.add("ruch"); hero.classList.toggle("gra", !spokojnie); });
  druga.complete ? start() : ["load", "error"].forEach(z => druga.addEventListener(z, start, { once: true }));
})();

// Menu na cały ekran.
(() => {
  const menu = document.querySelector(".menu");
  document.querySelectorAll(".otworz").forEach(b => b.addEventListener("click", () => menu.showModal()));
  menu.addEventListener("click", e => { if (e.target.closest("a,.zamknij")) menu.close(); });
})();

// Pasek z menu: wraca, gdy przewijasz w górę.
(() => {
  const pasek = document.querySelector(".pasek"), hero = document.querySelector(".hero, .glowa"); let bylo = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY; if (Math.abs(y - bylo) < 6) return;
    const widac = y < bylo && y > Math.max(300, hero.offsetHeight); bylo = y;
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
