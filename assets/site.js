// Seasonal Gift Genie strip: shows automatically before gift seasons, hides itself afterwards.
(() => {
  const el = document.getElementById("season");
  if (!el) return;
  const now = new Date(), y = now.getFullYear(), day = new Date(y, now.getMonth(), now.getDate());
  const until = (m, d) => Math.round((new Date(y, m, d) - day) / 864e5);
  const seasons = [
    { m: 11, d: 25, from: 40, msg: (n) => n === 0 ? "Merry Christmas! Still need a gift?" : `${n} day${n === 1 ? "" : "s"} to Christmas. Gift Genie finds 5 gift ideas in 10 seconds.` },
    { m: 1, d: 14, from: 14, msg: (n) => n === 0 ? "It's Valentine's Day. Need a last-minute gift?" : `${n} day${n === 1 ? "" : "s"} to Valentine's Day. Let Gift Genie pick.` },
  ];
  for (const s of seasons) {
    const n = until(s.m, s.d);
    if (n >= 0 && n <= s.from) {
      document.getElementById("season-text").textContent = s.msg(n);
      el.hidden = false;
      return;
    }
  }
})();

// "Copy prompt" buttons on guides
document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
  const el = document.getElementById(b.dataset.copy);
  try { await navigator.clipboard.writeText(el.textContent); b.textContent = "Copied ✓"; }
  catch { getSelection().selectAllChildren(el); b.textContent = "Selected: press copy"; }
}));
