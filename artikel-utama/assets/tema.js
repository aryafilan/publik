"use strict";
/* Dipasang di <head> supaya tema benar sebelum halaman tampil. */
(() => {
  const root = document.documentElement, kunci = "artikel-utama:tema";
  const baca = () => { try { return localStorage.getItem(kunci); } catch { return null; } };
  const simpan = v => { try { localStorage.setItem(kunci, v); } catch { /* tema tetap berlaku pada sesi ini */ } };
  function pasang(tema, ingat) {
    root.dataset.theme = tema;
    if (ingat) simpan(tema);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = tema === "dark" ? "#161919" : "#f7fcfc";
    document.querySelectorAll("[data-tema]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tema === tema)));
  }
  const awal = baca();
  pasang(awal === "dark" || awal === "light" ? awal : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  document.addEventListener("DOMContentLoaded", () => {
    pasang(root.dataset.theme);
    document.querySelectorAll("[data-tema]").forEach(b => b.addEventListener("click", () => pasang(b.dataset.tema, true)));
  });
})();
