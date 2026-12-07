// Student Hub visual effects. Loaded automatically by auth.js on every page.
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;
const $ = (s, r = document) => r.querySelector(s);
const add = (tag, id) => { const e = document.createElement(tag); if (id) e.id = id; document.body.appendChild(e); return e; };

// Toast message
const toast = add("div", "toast");
function say(msg) { toast.textContent = msg; toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 2600); }

// 1. Code rain background (matrix mode with the Konami code)
let matrix = false;
if (!calm) {
  const c = document.createElement("canvas"); c.id = "rain"; document.body.prepend(c);
  const x = c.getContext("2d"); let w, h, cols, drops;
  const chars = "01{}<>/;=+*$#ABCDEF".split("");
  const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; cols = Math.ceil(w / 18); drops = Array.from({ length: cols }, () => Math.random() * h / 18); };
  size(); addEventListener("resize", size);
  setInterval(() => {
    if (document.hidden) return;
    x.fillStyle = "rgba(5,7,13,.12)"; x.fillRect(0, 0, w, h); x.font = "14px monospace";
    for (let i = 0; i < cols; i++) {
      x.fillStyle = matrix ? "#39ff88" : "#00e5ff";
      x.fillText(chars[Math.random() * chars.length | 0], i * 18, drops[i] * 18);
      if (drops[i] * 18 > h && Math.random() > .975) drops[i] = 0;
      drops[i]++;
    }
  }, 60);
}

// 2. Scroll progress bar and back-to-top button
const bar = add("div", "progress");
const top = add("button", "totop"); top.textContent = "↑"; top.title = "Back to top";
top.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
  top.classList.toggle("show", scrollY > 400);
}, { passive: true });

// 3. Cursor glow
if (fine && !calm) {
  const g = add("div", "glow");
  addEventListener("mousemove", e => { g.style.left = e.clientX + "px"; g.style.top = e.clientY + "px"; });
}

// 4. Typing hero title and rotating terminal commands (home page)
const hero = $(".hero");
if (hero && !calm) {
  const h1 = $("h1", hero), full = h1.textContent; h1.textContent = ""; h1.classList.add("typing");
  let i = 0; const t = setInterval(() => { h1.textContent = full.slice(0, ++i); if (i >= full.length) { clearInterval(t); h1.classList.remove("typing"); } }, 55);
  const line = document.createElement("p"); line.className = "term"; $("p", hero).after(line);
  const cmds = ["ls study-notes/", "git push origin main", "python learn.py --daily", "ping success.com", "sudo make me-pass-exams", "cd ~/assignments && ./start-early.sh"];
  let c = 0, k = 0, del = false;
  setInterval(() => {
    const s = cmds[c];
    if (!del) { line.textContent = s.slice(0, ++k); if (k === s.length) del = true; }
    else { line.textContent = s.slice(0, --k); if (k === 0) { del = false; c = (c + 1) % cmds.length; } }
  }, 70);
}

// 5. Reveal on scroll (also catches posts and comments loaded later)
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .08 });
function scan() { document.querySelectorAll(".card,.tile,.definition,.safety,.example,.toc,.table-wrap,.engage,.comment,main h2,main h3,pre").forEach(el => { if (!el.dataset.fx) { el.dataset.fx = 1; if (!calm) { el.classList.add("reveal"); io.observe(el); } } }); }
scan(); let tm; new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(scan, 100); }).observe(document.body, { childList: true, subtree: true });

// 6. 3D tilt on home tiles
if (fine && !calm) document.querySelectorAll(".tile").forEach(t => {
  t.addEventListener("mousemove", e => { const r = t.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; t.style.transform = `rotateY(${px * 14}deg) rotateX(${-py * 14}deg) translateY(-4px)`; });
  t.addEventListener("mouseleave", () => t.style.transform = "");
});

// 7. Copy buttons on code blocks
document.querySelectorAll("pre").forEach(p => {
  const b = document.createElement("button"); b.className = "copy-btn"; b.textContent = "copy";
  b.onclick = () => navigator.clipboard.writeText(p.innerText.replace(/copy$/, "").trim()).then(() => say("Code copied to clipboard"));
  p.appendChild(b);
});

// 8. Live system clock in the footer
const foot = $(".site-footer");
if (foot) { const ck = document.createElement("span"); ck.className = "clock"; foot.appendChild(ck);
  const tick = () => ck.textContent = "> system online | " + new Date().toLocaleString(); tick(); setInterval(tick, 1000); }

// 9. Easter egg: Konami code (up up down down left right left right b a)
const seq = "ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a".split(","); let pos = 0;
addEventListener("keydown", e => {
  pos = (e.key === seq[pos]) ? pos + 1 : (e.key === seq[0] ? 1 : 0);
  if (pos === seq.length) { pos = 0; matrix = !matrix; document.documentElement.style.filter = matrix ? "hue-rotate(-100deg)" : ""; say(matrix ? "ACCESS GRANTED: matrix mode on" : "Matrix mode off"); }
});
console.log("%cStudent Hub", "color:#00e5ff;font-size:20px;font-weight:bold", "\nCurious how this works? That's the best way to learn. Try the Konami code!");
