// Rendering + interactions. Content lives in js/data.js — you rarely need to edit this file.
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const here = location.pathname.split("/").pop() || "index.html";

  const NAV = [
    ["index.html", "Home"], ["research.html", "Research"], ["publications.html", "Publications"],
    ["people.html", "People"], ["news.html", "News"], ["join.html", "Join Us"],
  ];

  const doiUrl = d => `https://doi.org/${d}`;
  const boldMe = s => s.replace(/Liu Z([#*]*)/g, "<b>Liu Z$1</b>");
  const initials = n => n.replace(/,.*$/, "").split(/\s+/).map(w => w[0]).slice(0, 2).join("");
  const GRADS = [["#c2512a", "#e39b5b"], ["#1d6b73", "#4fb0a5"], ["#6a3d7a", "#b06aa8"], ["#2f4f8f", "#5d8fd6"], ["#8a6a1d", "#d1a843"]];
  const grad = n => { const g = GRADS[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % GRADS.length]; return `linear-gradient(135deg, ${g[0]}, ${g[1]})`; };
  const fmtDate = d => {
    const [y, m, day] = d.split("-");
    if (!m) return y;
    const mon = new Date(2000, +m - 1).toLocaleString("en", { month: "short" });
    return day ? `${mon} ${+day}, ${y}` : `${mon} ${y}`;
  };

  // ---------- Header ----------
  const header = $("#site-header");
  if (header) {
    header.className = "site-header" + (document.body.dataset.dark === "true" ? " on-dark" : "");
    header.innerHTML = `
      <div class="container nav">
        <a class="brand" href="index.html">
          <span class="brand-mark">ZL</span>
          <span class="brand-text">${LAB.name}<small>Vanderbilt University</small></span>
        </a>
        <button class="nav-toggle" aria-label="Menu"><span></span><span></span><span></span></button>
        <ul class="nav-links">
          ${NAV.map(([h, l]) => `<li><a href="${h}" class="${h === here ? "active" : ""}">${l}</a></li>`).join("")}
        </ul>
      </div>`;
    $(".nav-toggle", header).addEventListener("click", () => $(".nav-links", header).classList.toggle("open"));
    const onScroll = () => header.classList.toggle("solid", scrollY > 40);
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  // ---------- Footer ----------
  const footer = $("#site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="container">
        <div class="foot-grid">
          <div>
            <div class="foot-brand">${LAB.name}</div>
            <div>${LAB.tagline}.</div>
            <div style="margin-top:14px">${LAB.affiliation}<br>${LAB.address}</div>
          </div>
          <div><h4>Explore</h4><ul>${NAV.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul></div>
          <div><h4>Connect</h4><ul>
            <li><a href="join.html#apply" data-mail="office" data-mail-show></a></li>
            <li><a href="${LAB.links.scholar}" target="_blank" rel="noopener">Google Scholar</a></li>
            <li><a href="${LAB.links.orcid}" target="_blank" rel="noopener">ORCID</a></li>
            <li><a href="${LAB.links.linkedin}" target="_blank" rel="noopener">LinkedIn</a></li>
            <li><a href="${LAB.links.researchgate}" target="_blank" rel="noopener">ResearchGate</a></li>
          </ul></div>
        </div>
        <div class="foot-bottom"><span>© ${new Date().getFullYear()} ${LAB.name}</span><span>${LAB.affiliation}</span></div>
        <div class="foot-bottom credit"><span>Home animation made from BodyParts3D, © The Database Center for Life Science, licensed under <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener">CC Attribution-Share Alike 2.1 Japan</a>.</span></div>
      </div>`;
  }

  // ---------- Hero network animation ----------
  const canvas = $("#hero-canvas");
  if (canvas && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const ctx = canvas.getContext("2d");
    let W, H, pts, dpr = Math.min(devicePixelRatio || 1, 2);
    const COLORS = ["243,162,126", "92,192,199", "238,240,244"];
    const init = () => {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(110, W * H / 14000));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25,
        r: Math.random() * 1.8 + .6, c: COLORS[Math.random() < .45 ? 0 : Math.random() < .6 ? 1 : 2],
      }));
    };
    let mx = -1e4, my = -1e4;
    canvas.parentElement.addEventListener("mousemove", e => { const b = canvas.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; });
    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
        if (d < 120 && d > 0) { p.x += dx / d * .8; p.y += dy / d * .8; }
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) { ctx.strokeStyle = `rgba(${a.c},${(1 - d / 130) * .22})`; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      for (const p of pts) { ctx.fillStyle = `rgba(${p.c},.85)`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      requestAnimationFrame(tick);
    };
    init(); tick(); addEventListener("resize", init);
  }

  // ---------- Count-up stats ----------
  $$("[data-count]").forEach(el => {
    const target = +el.dataset.count, suffix = el.dataset.suffix || "";
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))) + suffix; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    io.observe(el);
  });

  // ---------- Home: research triptych ----------
  const tri = $("#triptych");
  if (tri) tri.innerHTML = DIRECTIONS.map((d, i) => `
    <a class="dir-card reveal" style="transition-delay:${i * 120}ms" href="research.html#dir-${d.num}">
      <img src="${d.img}" alt="${d.title}" loading="lazy">
      <div class="inner"><div class="num">DIRECTION ${d.num}</div><h3>${d.title}</h3><p>${d.summary}</p><span class="more">Explore →</span></div>
    </a>`).join("");

  // ---------- Interest chips ----------
  const chips = $("#chips");
  if (chips) chips.innerHTML = INTERESTS.map(t => `<span class="chip">${t}</span>`).join("");

  // ---------- Home: featured pubs ----------
  const fp = $("#featured-pubs");
  if (fp) fp.innerHTML = PUBS.filter(p => p.featured).slice(0, 3).map((p, i) => `
    <a class="fp reveal" style="transition-delay:${i * 100}ms" href="${p.doi ? doiUrl(p.doi) : p.url}" target="_blank" rel="noopener">
      <div class="thumb"><img src="${p.img}" alt="" loading="lazy"></div>
      <div class="body"><span class="venue-tag">${p.venue.split(/\s\d/)[0]} · ${p.year}</span><h3>${p.title}</h3></div>
    </a>`).join("");

  // ---------- News ----------
  const renderNews = (el, items) => el.innerHTML = items.map(n => `
    <li class="reveal in"><span class="date">${fmtDate(n.date)}</span><span class="tag ${n.type}">${n.type}</span><span class="text">${n.text}</span></li>`).join("");
  // Every paper in PUBS with a date becomes a news item, so papers are entered only once.
  const paperNews = PUBS.filter(p => p.date).map(p => {
    const venue = p.venue.split(/\s\d/)[0].replace(" (preprint)", "");
    const verb = p.kind === "preprint" ? "is now on" : venue.startsWith("NeurIPS") ? "is presented at" : "is online in";
    const links = (p.extra || []).map(([a, u]) => ` <a href="${u}" target="_blank" rel="noopener">${a}</a>`).join(" ·");
    return { date: p.date, type: "paper", text: `<a href="${doiUrl(p.doi)}" target="_blank" rel="noopener">${p.title}</a> ${verb} <b>${venue}</b>.${links}` };
  });
  const allNews = [...NEWS, ...paperNews].filter(n => n.date >= NEWS_SINCE).sort((a, b) => b.date.localeCompare(a.date));
  const newsHome = $("#news-home");
  if (newsHome) renderNews(newsHome, allNews.slice(0, 6));
  const newsAll = $("#news-all");
  if (newsAll) {
    renderNews(newsAll, allNews);
    $$("#news-seg button").forEach(b => b.addEventListener("click", () => {
      $$("#news-seg button").forEach(x => x.classList.toggle("on", x === b));
      renderNews(newsAll, b.dataset.f === "all" ? allNews : allNews.filter(n => n.type === b.dataset.f));
    }));
  }

  // ---------- Research page ----------
  const rp = $("#research-blocks");
  if (rp) rp.innerHTML = DIRECTIONS.map(d => `
    <article class="dir-block" id="dir-${d.num}">
      <div class="head reveal">
        <div class="big-num">${d.num}</div>
        <h2>${d.title}</h2>
        <p class="summary">${d.summary}</p>
      </div>
      <div class="reveal">
        ${d.points.map((p, i) => `<div class="point"><span class="i">${d.num}.${i + 1}</span><div><h4>${p[0]}</h4><p>${p[1]}</p></div></div>`).join("")}
      </div>
    </article>`).join("");

  // ---------- Publications page ----------
  const pubYears = items => [...new Set(items.map(p => p.year))].sort((a, b) => b - a).map(y => `
        <div class="year-group"><div class="year-label">${y}</div><div>
          ${items.filter(p => p.year === y).map(p => `
            <div class="pub">
              <div class="title">${p.title}</div>
              <div class="authors">${boldMe(p.authors)}</div>
              <div class="venue">${p.venue}</div>
              <div class="row">
                ${p.kind === "review" ? `<span class="pill status">Review</span>` : ""}
                ${p.doi ? `<a class="pill" href="${doiUrl(p.doi)}" target="_blank" rel="noopener">DOI</a>` : ""}
                ${p.url ? `<a class="pill" href="${p.url}" target="_blank" rel="noopener">Paper</a>` : ""}
                ${(p.extra || []).map(([l, u]) => `<a class="pill" href="${u}" target="_blank" rel="noopener">${l}</a>`).join("")}
              </div>
            </div>`).join("")}
        </div></div>`).join("");
  const pubSel = $("#pub-selected");
  if (pubSel) pubSel.innerHTML = pubYears(PUBS.filter(p => p.selected));
  const pubList = $("#pub-list");
  if (pubList) {
    let mode = "all", q = "";
    const draw = () => {
      const items = PUBS.filter(p => (mode === "all" || (mode === "first" ? p.first : p.kind === mode)) &&
        (!q || `${p.title} ${p.authors} ${p.venue} ${p.year}`.toLowerCase().includes(q)));
      pubList.innerHTML = pubYears(items) || `<p style="color:var(--muted);padding:40px 0">No matching papers.</p>`;
    };
    $$("#pub-seg button").forEach(b => b.addEventListener("click", () => {
      mode = b.dataset.f; $$("#pub-seg button").forEach(x => x.classList.toggle("on", x === b)); draw();
    }));
    $("#pub-search").addEventListener("input", e => { q = e.target.value.toLowerCase().trim(); draw(); });
    draw();
  }

  // ---------- People page ----------
  const pi = $("#pi");
  if (pi) pi.innerHTML = `
    <div class="pi-card reveal">
      <div class="portrait">${PI.photo ? `<img src="${PI.photo}" alt="${PI.name}">` : "ZL"}</div>
      <div>
        <h2>${PI.name}</h2>
        <div class="role">${PI.title}</div>
        ${PI.bio.map(p => `<p>${p}</p>`).join("")}
        <p class="aff-at">${PI.affiliationsAt}</p>
        <ul class="edu">${PI.affiliations.map(a => `<li style="display:block">${a}</li>`).join("")}</ul>
        <div class="social">
          <a class="pill" href="join.html#apply" data-mail="office">Email</a>
          <a class="pill" href="${LAB.links.scholar}" target="_blank" rel="noopener">Google Scholar</a>
          <a class="pill" href="${LAB.links.orcid}" target="_blank" rel="noopener">ORCID</a>
          <a class="pill" href="${LAB.links.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
        </div>
      </div>
    </div>`;
  const team = $("#team");
  if (team) team.innerHTML = TEAM.map(g => `
    <div class="team-group"><h3>${g.group}</h3>${g.note ? `<p class="section-lead" style="font-size:1rem;margin:-8px 0 22px">${g.note}</p>` : ""}<div class="team-grid">
      ${g.members.map(m => `
        <div class="member reveal">
          <div class="avatar" style="background:${grad(m.name)}">${m.photo ? `<img src="${m.photo}" alt="${m.name}">` : initials(m.name)}</div>
          <h4>${m.name}</h4>${m.from ? `<div class="r">${m.from}</div>` : ""}${m.work ? `<div class="f">${m.work}</div>` : ""}${m.mentor ? `<div class="mentor f">${m.mentor}</div>` : ""}
        </div>`).join("")}
    </div></div>`).join("");

  // ---------- Email links (kept from spam bots) ----------
  // The page shows "name [at] site [dot] edu"; the real mailto link is built only
  // when a visitor points at, focuses or clicks it.
  const unmail = k => [...atob(LAB.mail[k])].reverse().join("");
  $$("[data-mail]").forEach(a => {
    const k = a.dataset.mail;
    if ("mailShow" in a.dataset) {
      const [user, site] = unmail(k).split("@"), i = site.lastIndexOf(".");
      a.textContent = `${user} [at] ${site.slice(0, i)} [dot] ${site.slice(i + 1)}`;
    }
    const arm = () => { a.href = "mailto:" + unmail(k) + (k === "apply" ? "?subject=" + encodeURIComponent(LAB.applySubject) : ""); };
    ["pointerenter", "touchstart", "focus", "click"].forEach(e => a.addEventListener(e, arm, { passive: true }));
  });

  // ---------- Reveal on scroll ----------
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
  $$(".reveal").forEach(el => io.observe(el));
})();
