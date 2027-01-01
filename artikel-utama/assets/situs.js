"use strict";
/* Daftar artikel (akar) dan halaman riwayat (folder artikel). Datanya dari artikel.json dan riwayat.json.
   Teks dari data selalu di-escape; yang dikenali hanya `kode`, **tebal**, *miring*, tautan https, dan rumus $...$. */
const AKAR = new URL("..", document.currentScript.src);
const JENIS = {bukti: "Bukti", telaah: "Review", koreksi: "Koreksi", literatur: "Literatur", uji: "Uji", naskah: "Naskah", keputusan: "Keputusan"};
const STATUS = {selesai: "selesai", berjalan: "sedang dikerjakan", menunggu: "perlu diputuskan", belum: "belum dimulai"};
const isi = document.getElementById("isi");

/* Nama yang tampil untuk label rincian; label pada data tidak berubah. */
const LABEL = {Telaah: "Review", Pendahulu: "Prior work", Berikutnya: "Selanjutnya", Kurasi: "Seleksi", Keberatan: "Catatan kritis"};
function el(tag, teks, kelas) {
  const n = document.createElement(tag);
  if (teks != null) n.textContent = teks;
  if (kelas) n.className = kelas;
  return n;
}
function esc(s) { return s.replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c])); }
function sebaris(t) {
  const simpan = [], titip = h => "\u0000" + (simpan.push(h) - 1) + "\u0000";
  t = t.replace(/`([^`]+)`/g, (m, c) => titip("<code>" + esc(c) + "</code>"));
  t = t.replace(/\$\$[^$]+\$\$|\$[^$\n]+\$/g, m => titip(esc(m)));
  t = t.replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, (m, l, u) => titip('<a href="' + esc(u) + '">' + esc(l) + "</a>"));
  t = esc(t).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, "$1<em>$2</em>");
  return t.replace(/\u0000(\d+)\u0000/g, (m, i) => simpan[Number(i)]);
}
function kaya(tag, teks, kelas) { const n = el(tag, null, kelas); n.innerHTML = sebaris(teks); return n; }
function butirDaftar(daftar) { const u = el("ul"); daftar.forEach(x => u.append(kaya("li", x))); return u; }
function rumus(n) {
  if (typeof window.renderMathInElement === "function") window.renderMathInElement(n, {throwOnError: false,
    delimiters: [{left: "$$", right: "$$", display: true}, {left: "$", right: "$", display: false}]});
}
/* Istilah asing dimiringkan saat ditampilkan; imbuhan seperti "-nya" tetap tegak. Istilah baru ditambahkan di sini. */
const ISTILAH = ["European Journal of Operational Research", "polynomial approximation factor", "normalized range voting", "computer-assisted proof", "irrelevant alternatives", "min-max normalization", "vector normalization", "computer certificate", "rational certificate", "approximation factor", "Information Sciences", "global optimization", "phantom alternative", "randomized rounding", "relative closeness", "linear programming", "polynomial factor", "convex relaxation", "inapproximability", "additive scoring", "two-sided radius", "branch and bound", "robustness check", "one-sided radius", "strongly NP-hard", "possible winner", "polynomial time", "decision matrix", "bounded domain", "Sturm sequence", "inapproximable", "Closest String", "linear program", "rank reversal", "cover bidding", "approximation", "decoy radius", "running time", "winning gap", "upper bound", "lower bound", "open access", "robustness", "prior work", "relaxation", "constraint", "benchmark", "two-sided", "reduction", "heuristic", "Euclidean", "one-sided", "deadline", "hardness", "supplier", "instance", "appendix", "preprint", "NP-hard", "min-max", "setting", "dataset", "robust", "solver", "anchor", "review", "filler", "paper", "draft", "fuzzy", "crisp", "range", "decoy", "repo", "gap"];
const POLA = new RegExp("(?<![\\p{L}\\p{N}-])(" + [...ISTILAH].sort((a, b) => b.length - a.length).join("|") + ")(?![\\p{L}\\p{N}])", "giu");
function miring(n) {
  const jalan = document.createTreeWalker(n, NodeFilter.SHOW_TEXT, {acceptNode: x => x.parentElement.closest("em, code, .katex, [lang=en]") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  const daftar = []; while (jalan.nextNode()) daftar.push(jalan.currentNode);
  daftar.forEach(x => {
    const bagian = x.data.split(POLA); if (bagian.length === 1) return;
    const f = document.createDocumentFragment();
    bagian.forEach((s, i) => { if (i % 2) { const e = el("em", s); e.lang = "en"; f.append(e); } else if (s) f.append(s); });
    const induk = x.parentElement;
    if (getComputedStyle(induk).display === "flex") { const s = el("span"); s.append(f); x.replaceWith(s); } else x.replaceWith(f);
  });
}
function tanggal(t, pilihan) { return new Date(t.slice(0, 10) + "T12:00:00Z").toLocaleDateString("id-ID", {timeZone: "UTC", ...(pilihan || {day: "numeric", month: "long", year: "numeric"})}); }
function kemajuan(a) { return a.langkah.filter(x => x.status === "selesai").length + " dari " + a.langkah.length + " langkah selesai"; }
/* Pada halaman berkode, data berasal dari isi yang sudah dibuka dan perpindahan halaman memakai #nama-folder. */
let terbuka = null;
const alamatArtikel = f => terbuka ? "#" + f : new URL(f + "/", AKAR);
async function ambil(alamat) {
  const r = await fetch(alamat, {cache: "no-cache"});
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
}
function galat(pesan) { const p = el("p", pesan, "galat"); p.setAttribute("role", "alert"); return p; }

async function halamanDaftar() {
  const {artikel} = terbuka || await ambil(new URL("artikel.json", AKAR));
  const hasil = await Promise.allSettled(artikel.map(f => terbuka ? terbuka.riwayat[f] : ambil(new URL(f + "/riwayat.json", AKAR))));
  const wadah = document.getElementById("daftar"); wadah.replaceChildren();
  hasil.forEach((h, i) => {
    if (h.status !== "fulfilled") { wadah.append(galat("Data " + artikel[i] + " tidak dapat dimuat.")); return; }
    const a = h.value.artikel, b = h.value.butir, k = el("article", null, "kartu"), j = el("h2"), t = kaya("a", a.judul);
    t.href = alamatArtikel(artikel[i]); j.append(t);
    const baris = el("div", null, "papan-baris");
    baris.append(el("strong", a.tahap), el("span", kemajuan(a)));
    k.append(j, kaya("p", a.ringkas), baris);
    if (b.length) { const x = b[b.length - 1]; k.append(kaya("p", "Terbaru, " + tanggal(x.waktu) + ": " + x.temuan, "terbaru")); }
    wadah.append(k);
  });
  rumus(wadah); miring(wadah);
}

function butirLinimasa(b) {
  const li = el("li", null, "tl-butir"), w = el("time", b.waktu.slice(11).replace(":", ".")), d = el("div"), k = el("div", null, "tl-ket");
  li.dataset.jenis = b.jenis; w.dateTime = b.waktu + "+07:00";
  k.append(el("span", JENIS[b.jenis] || b.jenis, "tl-jenis"));
  if (b.tahap) k.append(el("span", b.tahap));
  if (b.asal) k.append(el("span", "Disalin dari " + b.asal));
  d.append(kaya("h4", b.temuan), k, kaya("p", b.penjelasan));
  if (b.rincian.length) {
    const r = el("details", null, "rinci"), dl = el("dl"); let lalu = "";
    b.rincian.forEach(x => { if (x.label !== lalu) dl.append(el("dt", LABEL[x.label] || x.label)); lalu = x.label; dl.append(kaya("dd", x.text)); });
    r.append(el("summary", "Rincian"), dl); d.append(r);
  }
  li.append(w, d); return li;
}
async function halamanRiwayat(folder) {
  const {artikel: a, butir} = terbuka ? terbuka.riwayat[folder] : await ambil("riwayat.json");
  document.title = a.judul.replace(/\$/g, "") + " | Artikel Utama";
  isi.replaceChildren();
  const jalur = el("p", null, "jalur"), balik = el("a", "‹ Semua artikel"); balik.href = terbuka ? "#" : AKAR; jalur.append(balik);
  const awam = el("div", null, "awam"); a.awam.forEach(x => awam.append(kaya("p", x)));
  const papan = el("section", null, "papan"), baris = el("div", null, "papan-baris"), langkah = el("ol", null, "langkah");
  papan.setAttribute("aria-label", "Tahap dan kemajuan");
  baris.append(el("strong", "Tahap sekarang: " + a.tahap), el("span", kemajuan(a) + ", diperbarui " + tanggal(a.diperbarui)));
  a.langkah.forEach(x => {
    const li = el("li"), t = el("span", x.nama); li.dataset.status = x.status;
    if (x.status !== "belum") t.append(el("small", " (" + STATUS[x.status] + ")")); else li.title = STATUS.belum;
    li.append(t); langkah.append(li);
  });
  papan.append(baris, langkah);
  isi.append(jalur, kaya("h1", a.judul), kaya("p", a.ringkas, "ringkas"), awam, papan);
  const tunggu = el("section", null, "tunggu"), dt = butirDaftar(a.menunggu.length ? a.menunggu : ["Tidak ada."]);
  if (a.menunggu.length < 2) dt.className = "tunggal";
  tunggu.append(el("h2", "Yang perlu diputuskan"), dt); isi.append(tunggu);
  if (a.batasan.length || a.terbuka.length) {
    const l = el("details", null, "lipat"); l.append(el("summary", "Batasan, pertanyaan terbuka, dan sasaran jurnal"));
    [["Batasan", a.batasan], ["Belum terjawab", a.terbuka], ["Sasaran jurnal", a.sasaran]].forEach(([j, x]) => { if (x.length) l.append(el("h3", j), butirDaftar(x)); });
    isi.append(l);
  }

  const kepala = el("div", null, "linimasa-kepala"), urut = el("button", null, "tombol"), saring = el("div", null, "saring"), garis = el("div");
  let terbaru = false, pilih = "semua"; urut.type = "button";
  kepala.append(el("h2", "Riwayat"), urut);
  saring.setAttribute("role", "group"); saring.setAttribute("aria-label", "Saring menurut jenis");
  const ada = Object.keys(JENIS).filter(j => butir.some(b => b.jenis === j));
  ["semua", ...ada].forEach(j => {
    const b = el("button", j === "semua" ? "Semua " + butir.length : JENIS[j] + " " + butir.filter(x => x.jenis === j).length, "tombol");
    b.type = "button"; b.addEventListener("click", () => { pilih = j; gambar(); }); b.dataset.jenis = j; saring.append(b);
  });
  function gambar() {
    urut.textContent = terbaru ? "Urutkan dari awal" : "Urutkan dari terbaru";
    saring.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.jenis === pilih)));
    const tampil = butir.filter(b => pilih === "semua" || b.jenis === pilih); if (terbaru) tampil.reverse();
    garis.replaceChildren(); let hari = "", ol = null;
    tampil.forEach(b => {
      const h = b.waktu.slice(0, 10);
      if (h !== hari) { hari = h; ol = el("ol", null, "tl"); garis.append(el("h3", tanggal(h, {weekday: "long", day: "numeric", month: "long", year: "numeric"}), "hari"), ol); }
      ol.append(butirLinimasa(b));
    });
    if (!tampil.length) garis.append(el("p", "Belum ada catatan.", "catatan"));
    rumus(garis); miring(garis);
  }
  urut.addEventListener("click", () => { terbaru = !terbaru; gambar(); });
  isi.append(kepala, el("p", "Setiap catatan menggambarkan keadaan pada waktu itu dan dapat dikoreksi oleh catatan sesudahnya. Waktu dalam WIB. Nomor teorema pada catatan salinan mengikuti sumbernya.", "catatan"), saring, garis);
  gambar(); [...isi.children].forEach(n => { if (n !== garis) { rumus(n); miring(n); } });
}

/* Halaman berkode: kunci diturunkan dari kode dengan PBKDF2, isinya AES-256-GCM berisi gzip. */
const SANDI = new URL("isi.json", location.href), INGAT = "artikel-utama:kode";
const bait = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function buka(kode) {
  const d = await ambil(SANDI), dasar = await crypto.subtle.importKey("raw", new TextEncoder().encode(kode.trim().toLowerCase()), "PBKDF2", false, ["deriveKey"]);
  const kunci = await crypto.subtle.deriveKey({name: "PBKDF2", hash: "SHA-256", salt: bait(d.garam), iterations: d.putaran}, dasar, {name: "AES-GCM", length: 256}, false, ["decrypt"]);
  const isiGzip = await crypto.subtle.decrypt({name: "AES-GCM", iv: bait(d.iv), additionalData: new TextEncoder().encode("artikel-utama:v1")}, kunci, bait(d.isi));
  return new Response(new Blob([isiGzip]).stream().pipeThrough(new DecompressionStream("gzip"))).json();
}
function arahkan() {
  const f = decodeURIComponent(location.hash.slice(1));
  if (Object.hasOwn(terbuka.riwayat, f)) { halamanRiwayat(f); }
  else {
    document.title = "Artikel Utama | M. Nafie Jauhari";
    const w = el("div"); w.id = "daftar";
    isi.replaceChildren(el("h1", "Artikel yang sedang dikerjakan"), el("p", "Setiap artikel mempunyai catatan perjalanan sendiri: bukti, review, kegagalan, dan keputusan.", "ringkas"), w);
    halamanDaftar();
  }
  scrollTo(0, 0);
}
function halamanGerbang() {
  const form = document.getElementById("gerbang"), kotak = document.getElementById("kode"), pesan = document.getElementById("pesan"), tombol = form.querySelector("button");
  async function coba(kode, diam) {
    tombol.disabled = true; pesan.textContent = "";
    try {
      terbuka = await buka(kode);
      try { sessionStorage.setItem(INGAT, kode); } catch { /* kode diminta lagi saat dimuat ulang */ }
      addEventListener("hashchange", arahkan); arahkan();
    } catch (e) {
      tombol.disabled = false;
      if (!diam) { pesan.textContent = e.name === "OperationError" ? "Kode tidak cocok. Coba lagi." : "Halaman tidak dapat dibuka. Muat ulang, lalu coba lagi."; kotak.select(); }
    }
  }
  form.addEventListener("submit", ev => { ev.preventDefault(); if (kotak.value.trim()) coba(kotak.value, false); });
  let lama = null; try { lama = sessionStorage.getItem(INGAT); } catch { /* lanjut tanpa ingatan */ }
  if (lama) coba(lama, true);
}
if (document.body.dataset.halaman === "gerbang") halamanGerbang();
else (document.body.dataset.halaman === "daftar" ? halamanDaftar() : halamanRiwayat()).catch(() => {
  const w = document.getElementById("daftar") || isi;
  w.replaceChildren(galat("Data tidak dapat dimuat. Muat ulang halaman ini, atau baca riwayatnya di GitHub."));
});
