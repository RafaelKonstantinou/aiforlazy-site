// falling snow + Christmas countdown, shared by every page
(() => {
  const s = document.getElementById("snow");
  if (s && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (let i = 0; i < 36; i++) {
      const f = document.createElement("i");
      const z = 2 + Math.random() * 5;
      f.style.cssText = `left:${Math.random() * 100}%;width:${z}px;height:${z}px;animation-duration:${8 + Math.random() * 10}s;animation-delay:${-Math.random() * 18}s`;
      s.appendChild(f);
    }
  }
  const c = document.getElementById("count");
  if (c) {
    const t = new Date(), y = t.getFullYear();
    const d = Math.round((new Date(y, 11, 25) - new Date(y, t.getMonth(), t.getDate())) / 864e5);
    if (d >= 0 && d <= 40) {
      c.querySelector("strong").textContent = d;
      c.querySelector("span").textContent = d === 0 ? "It's Christmas! Last-minute ideas inside" : d === 1 ? "day left to find the perfect gift" : "days left to find the perfect gift";
      c.hidden = false;
    }
  }
})();
