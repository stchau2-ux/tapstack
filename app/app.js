/* Tapstack — visual mini-site / link-in-bio builder (local) */
(function () {
  const STORE = "tapstack.v2";
  const STORE_LEGACY = "tapstack.v1";
  const HISTORY_MAX = 50;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const uid = (p) => (p || "b") + "_" + Math.random().toString(36).slice(2, 9);

  const FONTS = {
    system: "system-ui,-apple-system,Segoe UI,sans-serif",
    serif: "Georgia,Times New Roman,serif",
    mono: "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace",
    rounded: "ui-rounded,Nunito,Segoe UI,sans-serif",
  };

  const THEMES = {
    midnight: { bg: "#0a0c10", text: "#f8fafc", muted: "#94a3b8", button: "#7c5cff", buttonText: "#ffffff", radius: "14px" },
    sand: { bg: "#f6f1ea", text: "#1c1917", muted: "#78716c", button: "#0f172a", buttonText: "#fff7ed", radius: "18px" },
    mint: { bg: "#041f1a", text: "#ecfdf5", muted: "#6ee7b7", button: "#34d399", buttonText: "#064e3b", radius: "12px" },
    rose: { bg: "#1a0b12", text: "#fff1f2", muted: "#fb7185", button: "#fb7185", buttonText: "#4c0519", radius: "999px" },
    ocean: { bg: "#0b1220", text: "#e2e8f0", muted: "#7dd3fc", button: "#38bdf8", buttonText: "#0c4a6e", radius: "12px" },
    ink: { bg: "#111111", text: "#fafafa", muted: "#a3a3a3", button: "#fafafa", buttonText: "#111111", radius: "8px" },
    peach: { bg: "#fff7ed", text: "#7c2d12", muted: "#c2410c", button: "#ea580c", buttonText: "#fff7ed", radius: "16px" },
    custom: null,
  };

  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function escAttr(s) { return esc(s).replace(/'/g, "&#39;"); }

  function safeUrl(raw, fallback) {
    const fb = fallback == null ? "#" : fallback;
    const s = String(raw || "").trim();
    if (!s) return fb;
    const lower = s.toLowerCase();
    if (/^(javascript|data|vbscript|file):/i.test(lower)) return fb;
    if (/^[a-z][a-z0-9+.-]*:/i.test(s)) {
      if (/^(https?|mailto|tel):/i.test(s)) return s;
      return fb;
    }
    if (s.startsWith("//")) return fb;
    if (s.startsWith("#") || s.startsWith("/") || s.startsWith("./") || s.startsWith("../")) return s;
    // bare domain-ish → assume https
    if (/^[\w.-]+\.[a-z]{2,}([\/?#].*)?$/i.test(s)) return "https://" + s;
    return s;
  }

  function youtubeId(url) {
    const s = String(url || "").trim();
    let m = s.match(/(?:youtube\.com\/watch\?[^#]*v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([\w-]{6,})/i);
    if (m) return m[1];
    if (/^[\w-]{6,}$/.test(s)) return s;
    return "";
  }

  function contactHref(kind, value) {
    const v = String(value || "").trim();
    if (!v) return "#";
    if (kind === "email") return safeUrl(v.includes("mailto:") ? v : "mailto:" + v, "#");
    if (kind === "phone") {
      const num = v.replace(/[^\d+]/g, "");
      return num ? "tel:" + num : "#";
    }
    if (kind === "whatsapp") {
      const digits = v.replace(/\D/g, "");
      return digits ? "https://wa.me/" + digits : "#";
    }
    return safeUrl(v, "#");
  }

  function blankProject(partial) {
    const p = {
      id: uid("p"),
      name: "Untitled page",
      theme: "midnight",
      font: "system",
      customColors: { bg: "#0a0c10", text: "#f8fafc", muted: "#94a3b8", button: "#7c5cff", buttonText: "#ffffff", radius: "14px" },
      profile: {
        title: "Your Name",
        bio: "One line about what you do.",
        avatarDataUrl: "",
        pageTitle: "",
        pageDescription: "",
      },
      blocks: [],
      updatedAt: new Date().toISOString(),
    };
    if (partial) {
      Object.assign(p, partial);
      if (partial.profile) p.profile = Object.assign({}, p.profile, partial.profile);
    }
    return p;
  }

  function sampleCreator() {
    return blankProject({
      name: "Sample — Creator",
      theme: "rose",
      font: "rounded",
      profile: {
        title: "Maya Chen",
        bio: "Short videos · recipes · weekly drops",
        pageTitle: "Maya Chen — links",
        pageDescription: "Latest videos, merch, and ways to say hi.",
        avatarDataUrl: "",
      },
      blocks: [
        { id: uid(), type: "heading", level: 2, text: "Start here" },
        { id: uid(), type: "link", label: "Watch the latest video", url: "https://youtube.com", emphasize: true },
        { id: uid(), type: "video", youtubeUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ" },
        { id: uid(), type: "offer", title: "Recipe pack", price: "USD 9", description: "12 printable cards for weeknight dinners.", buttonLabel: "Get the pack", buttonUrl: "https://example.com/pack", imageDataUrl: "" },
        { id: uid(), type: "social", items: [
          { label: "Instagram", url: "https://instagram.com" },
          { label: "TikTok", url: "https://tiktok.com" },
          { label: "YouTube", url: "https://youtube.com" },
        ]},
        { id: uid(), type: "contact", kind: "email", label: "Email me", value: "hello@example.com" },
        { id: uid(), type: "faq", items: [
          { q: "How often do you post?", a: "New videos every Tuesday and Friday." },
          { q: "Do you take brand deals?", a: "Yes — email with your brief and timeline." },
        ]},
      ],
    });
  }

  function sampleShop() {
    return blankProject({
      name: "Sample — Small shop",
      theme: "sand",
      font: "serif",
      profile: {
        title: "North Clay Studio",
        bio: "Handmade ceramics · ships worldwide",
        pageTitle: "North Clay Studio",
        pageDescription: "Shop cups, bowls, and custom orders.",
        avatarDataUrl: "",
      },
      blocks: [
        { id: uid(), type: "heading", level: 2, text: "Shop" },
        { id: uid(), type: "offer", title: "Everyday mug", price: "HKD 280", description: "Matte glaze, dishwasher safe.", buttonLabel: "Buy mug", buttonUrl: "https://example.com/mug", imageDataUrl: "" },
        { id: uid(), type: "offer", title: "Pour-over set", price: "HKD 620", description: "Dripper + two cups.", buttonLabel: "Buy set", buttonUrl: "https://example.com/set", imageDataUrl: "" },
        { id: uid(), type: "divider" },
        { id: uid(), type: "link", label: "Full catalog", url: "https://example.com/shop", emphasize: true },
        { id: uid(), type: "contact", kind: "whatsapp", label: "Order on WhatsApp", value: "85290000000" },
        { id: uid(), type: "text", text: "Pickup in Sai Ying Pun · custom colors on request." },
        { id: uid(), type: "faq", items: [
          { q: "Shipping time?", a: "Hong Kong 2–4 days; worldwide 7–14 days." },
          { q: "Returns?", a: "Unused items within 14 days — message us first." },
        ]},
      ],
    });
  }

  function sampleFreelancer() {
    return blankProject({
      name: "Sample — Freelancer",
      theme: "ocean",
      font: "system",
      profile: {
        title: "Alex Ng",
        bio: "Product design for early-stage teams",
        pageTitle: "Alex Ng — design",
        pageDescription: "Book a call, see case studies, and get a quote.",
        avatarDataUrl: "",
      },
      blocks: [
        { id: uid(), type: "heading", level: 2, text: "Work with me" },
        { id: uid(), type: "link", label: "Book a 20-min intro", url: "https://example.com/book", emphasize: true },
        { id: uid(), type: "link", label: "Case studies", url: "https://example.com/work", emphasize: false },
        { id: uid(), type: "offer", title: "Landing page sprint", price: "From USD 1,800", description: "One week: wireframes, UI, and handoff.", buttonLabel: "Request a quote", buttonUrl: "https://example.com/quote", imageDataUrl: "" },
        { id: uid(), type: "divider" },
        { id: uid(), type: "contact", kind: "email", label: "Email", value: "alex@example.com" },
        { id: uid(), type: "contact", kind: "phone", label: "Call / SMS", value: "+852 9000 0000" },
        { id: uid(), type: "social", items: [
          { label: "LinkedIn", url: "https://linkedin.com" },
          { label: "Dribbble", url: "https://dribbble.com" },
        ]},
        { id: uid(), type: "faq", items: [
          { q: "Do you work remotely?", a: "Yes — Asia / Europe time zones preferred." },
          { q: "Typical kickoff?", a: "1–2 weeks after we agree scope." },
        ]},
      ],
    });
  }

  function defaultProject() {
    return blankProject({
      name: "My Tapstack",
      theme: "midnight",
      profile: {
        title: "Your Name",
        bio: "One line about what you do.",
        pageTitle: "",
        pageDescription: "",
        avatarDataUrl: "",
      },
      blocks: [
        { id: uid(), type: "link", label: "My shop", url: "https://example.com", emphasize: true },
        { id: uid(), type: "link", label: "Book a call", url: "https://example.com/book", emphasize: false },
        { id: uid(), type: "text", text: "New projects and updates land here first." },
        { id: uid(), type: "social", items: [
          { label: "X", url: "https://x.com" },
          { label: "YouTube", url: "https://youtube.com" },
        ]},
      ],
    });
  }

  function normalizeProject(raw) {
    const base = blankProject();
    if (!raw || typeof raw !== "object") return defaultProject();
    const p = Object.assign(base, raw);
    p.id = raw.id || uid("p");
    p.profile = Object.assign({}, base.profile, raw.profile || {});
    p.customColors = Object.assign({}, base.customColors, raw.customColors || {});
    p.blocks = Array.isArray(raw.blocks) ? raw.blocks.map(normalizeBlock) : [];
    p.font = FONTS[raw.font] ? raw.font : (raw.font || "system");
    if (!FONTS[p.font]) p.font = "system";
    return p;
  }

  function normalizeBlock(b) {
    if (!b || typeof b !== "object") return { id: uid(), type: "text", text: "" };
    const id = b.id || uid();
    const t = b.type || "text";
    if (t === "link") return { id, type: "link", label: b.label || "Link", url: b.url || "", emphasize: !!b.emphasize };
    if (t === "text") return { id, type: "text", text: b.text || "" };
    if (t === "divider") return { id, type: "divider" };
    if (t === "social") return { id, type: "social", items: Array.isArray(b.items) ? b.items.map((it) => ({ label: (it && it.label) || "", url: (it && it.url) || "" })) : [] };
    if (t === "heading") return { id, type: "heading", level: b.level === 3 ? 3 : 2, text: b.text || "Heading" };
    if (t === "image") return { id, type: "image", dataUrl: b.dataUrl || "", alt: b.alt || "", linkUrl: b.linkUrl || "" };
    if (t === "video") {
      let youtubeUrl = b.youtubeUrl || "";
      // Rick Astley sample embed shows "This video is unavailable" in a normal browser.
      if (youtubeId(youtubeUrl) === "dQw4w9WgXcQ") youtubeUrl = "https://www.youtube.com/watch?v=aqz-KE-bpKQ";
      return { id, type: "video", youtubeUrl };
    }
    if (t === "contact") return { id, type: "contact", kind: ["email", "phone", "whatsapp"].includes(b.kind) ? b.kind : "email", label: b.label || "", value: b.value || "" };
    if (t === "faq") return { id, type: "faq", items: Array.isArray(b.items) ? b.items.map((it) => ({ q: (it && it.q) || "", a: (it && it.a) || "" })) : [{ q: "Question?", a: "Answer." }] };
    if (t === "offer") return { id, type: "offer", title: b.title || "Offer", price: b.price || "", description: b.description || "", buttonLabel: b.buttonLabel || "Learn more", buttonUrl: b.buttonUrl || "", imageDataUrl: b.imageDataUrl || "" };
    return { id, type: "text", text: String(b.text || "") };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const data = JSON.parse(raw);
        if (data && Array.isArray(data.projects)) {
          const projects = data.projects.map(normalizeProject);
          let activeId = data.activeId;
          if (!projects.find((p) => p.id === activeId)) activeId = projects[0] && projects[0].id;
          if (!projects.length) {
            const d = defaultProject();
            return { projects: [d], activeId: d.id };
          }
          return { projects, activeId };
        }
      }
    } catch (_) {}
    // migrate v1
    try {
      const legacy = localStorage.getItem(STORE_LEGACY);
      if (legacy) {
        const one = normalizeProject(JSON.parse(legacy));
        const store = { projects: [one], activeId: one.id };
        localStorage.setItem(STORE, JSON.stringify(store));
        return store;
      }
    } catch (_) {}
    const d = defaultProject();
    return { projects: [d], activeId: d.id };
  }

  function persist() {
    const active = getActive();
    if (active) active.updatedAt = new Date().toISOString();
    localStorage.setItem(STORE, JSON.stringify({ projects: state.projects, activeId: state.activeId }));
  }

  function getActive() {
    return state.projects.find((p) => p.id === state.activeId) || state.projects[0] || null;
  }

  function themeOf(project) {
    if (project.theme === "custom") {
      return Object.assign({}, THEMES.midnight, project.customColors || {});
    }
    return THEMES[project.theme] || THEMES.midnight;
  }

  function fontOf(project) {
    return FONTS[project.font] || FONTS.system;
  }

  let state = {
    projects: [],
    activeId: null,
    selectedId: null,
    history: [],
    future: [],
    publishOpen: false,
    publishBusy: false,
    publishError: "",
    publishResult: null, // { url, id, at, projectId }
  };

  (function init() {
    const store = loadStore();
    state.projects = store.projects;
    state.activeId = store.activeId;
  })();

  function snapshot() {
    return JSON.stringify(getActive());
  }

  function pushHistory() {
    state.history.push(snapshot());
    if (state.history.length > HISTORY_MAX) state.history.shift();
    state.future = [];
  }

  function undo() {
    if (!state.history.length) return;
    state.future.push(snapshot());
    const prev = JSON.parse(state.history.pop());
    replaceActive(prev, false);
    state.selectedId = null;
    render();
    toast("Undo");
  }

  function redo() {
    if (!state.future.length) return;
    state.history.push(snapshot());
    const next = JSON.parse(state.future.pop());
    replaceActive(next, false);
    state.selectedId = null;
    render();
    toast("Redo");
  }

  function replaceActive(project, doPersist) {
    const i = state.projects.findIndex((p) => p.id === state.activeId);
    const normalized = normalizeProject(project);
    if (i >= 0) state.projects[i] = normalized;
    else {
      state.projects.push(normalized);
      state.activeId = normalized.id;
    }
    state.activeId = normalized.id;
    if (doPersist !== false) persist();
  }

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2400);
  }

  function select(id) {
    state.selectedId = id;
    render();
  }

  function withHistory(fn) {
    pushHistory();
    fn();
    persist();
    render();
  }

  function updateProfile(patch, opts) {
    const p = getActive();
    if (!p) return;
    if (opts && opts.history) pushHistory();
    Object.assign(p.profile, patch);
    persist();
    if (opts && opts.full) render();
    else refreshPreview();
  }

  function updateProjectMeta(patch, opts) {
    const p = getActive();
    if (!p) return;
    if (opts && opts.history) pushHistory();
    Object.assign(p, patch);
    persist();
    if (opts && opts.full) render();
    else refreshPreview();
  }

  function updateBlock(id, patch, opts) {
    const p = getActive();
    const b = p && p.blocks.find((x) => x.id === id);
    if (!b) return;
    if (opts && opts.history) pushHistory();
    Object.assign(b, patch);
    persist();
    if (opts && opts.full) render();
    else refreshPreview();
  }

  function newBlock(type) {
    if (type === "link") return { id: uid(), type: "link", label: "New link", url: "https://", emphasize: false };
    if (type === "text") return { id: uid(), type: "text", text: "Write something short." };
    if (type === "divider") return { id: uid(), type: "divider" };
    if (type === "social") return { id: uid(), type: "social", items: [{ label: "Instagram", url: "https://instagram.com" }, { label: "X", url: "https://x.com" }] };
    if (type === "heading") return { id: uid(), type: "heading", level: 2, text: "Section title" };
    if (type === "image") return { id: uid(), type: "image", dataUrl: "", alt: "", linkUrl: "" };
    if (type === "video") return { id: uid(), type: "video", youtubeUrl: "" };
    if (type === "contact") return { id: uid(), type: "contact", kind: "email", label: "Email me", value: "" };
    if (type === "faq") return { id: uid(), type: "faq", items: [{ q: "Frequently asked question?", a: "Your answer here." }] };
    if (type === "offer") return { id: uid(), type: "offer", title: "Product or offer", price: "", description: "Short description.", buttonLabel: "Buy / Learn more", buttonUrl: "https://", imageDataUrl: "" };
    return null;
  }

  function addBlock(type) {
    const block = newBlock(type);
    if (!block) return;
    withHistory(() => {
      getActive().blocks.push(block);
      state.selectedId = block.id;
    });
    toast("Added " + type);
  }

  function duplicateBlock(id) {
    const p = getActive();
    const i = p.blocks.findIndex((b) => b.id === id);
    if (i < 0) return;
    const copy = normalizeBlock(JSON.parse(JSON.stringify(p.blocks[i])));
    copy.id = uid();
    withHistory(() => {
      p.blocks.splice(i + 1, 0, copy);
      state.selectedId = copy.id;
    });
    toast("Block duplicated");
  }

  function removeBlock(id) {
    withHistory(() => {
      const p = getActive();
      p.blocks = p.blocks.filter((b) => b.id !== id);
      if (state.selectedId === id) state.selectedId = null;
    });
  }

  function moveBlock(id, dir) {
    const p = getActive();
    const i = p.blocks.findIndex((b) => b.id === id);
    if (i < 0) return;
    const j = i + dir;
    if (j < 0 || j >= p.blocks.length) return;
    withHistory(() => {
      const arr = p.blocks;
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    });
  }

  function createProject() {
    const p = blankProject({ name: "New page" });
    pushHistory(); // keep undo of previous active edits only; new project is separate
    state.projects.push(p);
    state.activeId = p.id;
    state.selectedId = null;
    state.history = [];
    state.future = [];
    persist();
    render();
    toast("New project created");
  }

  function switchProject(id) {
    if (id === state.activeId) return;
    state.activeId = id;
    state.selectedId = null;
    state.history = [];
    state.future = [];
    persist();
    render();
  }

  function duplicateProject() {
    const cur = getActive();
    if (!cur) return;
    const copy = normalizeProject(JSON.parse(JSON.stringify(cur)));
    copy.id = uid("p");
    copy.name = (cur.name || "Page") + " (copy)";
    copy.updatedAt = new Date().toISOString();
    state.projects.push(copy);
    state.activeId = copy.id;
    state.selectedId = null;
    state.history = [];
    state.future = [];
    persist();
    render();
    toast("Project duplicated");
  }

  function renameProject() {
    const cur = getActive();
    if (!cur) return;
    const name = prompt("Project name", cur.name || "");
    if (name == null) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    pushHistory();
    cur.name = trimmed;
    persist();
    render();
  }

  function deleteProject() {
    if (state.projects.length <= 1) {
      toast("Keep at least one project");
      return;
    }
    const cur = getActive();
    if (!cur || !confirm('Delete project "' + (cur.name || "Untitled") + '"? This cannot be undone.')) return;
    state.projects = state.projects.filter((p) => p.id !== cur.id);
    state.activeId = state.projects[0].id;
    state.selectedId = null;
    state.history = [];
    state.future = [];
    persist();
    render();
    toast("Project deleted");
  }

  function loadSample(kind) {
    let sample;
    if (kind === "creator") sample = sampleCreator();
    else if (kind === "shop") sample = sampleShop();
    else sample = sampleFreelancer();
    if (!confirm("Load sample \"" + sample.name + "\" as a new project? Your other projects stay.")) return;
    state.projects.push(sample);
    state.activeId = sample.id;
    state.selectedId = null;
    state.history = [];
    state.future = [];
    persist();
    render();
    toast("Sample loaded");
  }

  function renderBlockHTML(b, th, opts) {
    opts = opts || {};
    const linkTargetAttrs = opts.publicHost
      ? ' rel="noopener noreferrer"'
      : ' target="_blank" rel="noopener noreferrer"';
    if (b.type === "link") {
      const style = b.emphasize
        ? "background:" + th.button + ";color:" + th.buttonText + ";"
        : "background:transparent;color:" + th.text + ";border-color:rgba(127,127,127,.35);";
      return '<a class="plink" href="' + escAttr(safeUrl(b.url)) + '"' + linkTargetAttrs + ' style="' + style + "border-radius:" + th.radius + '">' + esc(b.label || "Link") + "</a>";
    }
    if (b.type === "text") return '<p class="ptext" style="color:' + th.muted + '">' + esc(b.text || "") + "</p>";
    if (b.type === "divider") return '<div class="pdiv"></div>';
    if (b.type === "heading") {
      const lvl = b.level === 3 ? 3 : 2;
      return '<div class="pheading h' + lvl + '" style="color:' + th.text + '">' + esc(b.text || "") + "</div>";
    }
    if (b.type === "image") {
      if (!b.dataUrl) return '<p class="ptext" style="color:' + th.muted + '">[Add an image]</p>';
      const img = '<img class="pimg" src="' + escAttr(b.dataUrl) + '" alt="' + escAttr(b.alt || "") + '"/>';
      const href = safeUrl(b.linkUrl, "");
      if (href && href !== "#") return '<div class="pimg-wrap"><a href="' + escAttr(href) + '"' + linkTargetAttrs + '>' + img + "</a></div>";
      return '<div class="pimg-wrap">' + img + "</div>";
    }
    if (b.type === "video") {
      const id = youtubeId(b.youtubeUrl);
      if (!id) return '<p class="ptext" style="color:' + th.muted + '">[Paste a YouTube link]</p>';
      // Cordium CSP sandbox blocks YouTube iframes (no allow-same-origin) and target=_blank popups.
      // Public-host pages use a thumbnail that opens YouTube in the same tab.
      if (opts.publicHost) {
        return (
          '<a class="pvideo-link" href="https://www.youtube.com/watch?v=' + escAttr(id) + '" rel="noopener noreferrer">' +
            '<img src="https://i.ytimg.com/vi/' + escAttr(id) + '/hqdefault.jpg" alt="Watch on YouTube" loading="lazy"/>' +
            '<span class="pvideo-play">Watch on YouTube</span>' +
          "</a>"
        );
      }
      return '<div class="pvideo"><iframe src="https://www.youtube-nocookie.com/embed/' + escAttr(id) + '" title="YouTube video" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture" allowfullscreen loading="lazy"></iframe></div>';
    }
    if (b.type === "social") {
      const links = (b.items || []).filter((it) => it.label || it.url).map((it) =>
        '<a class="psocial" href="' + escAttr(safeUrl(it.url)) + '"' + linkTargetAttrs + '>' + esc(it.label || "Link") + "</a>"
      ).join("");
      return '<div class="socials">' + links + "</div>";
    }
    if (b.type === "contact") {
      const label = b.label || (b.kind === "phone" ? "Call" : b.kind === "whatsapp" ? "WhatsApp" : "Email");
      return '<a class="pcontact" href="' + escAttr(contactHref(b.kind, b.value)) + '" style="border-radius:' + th.radius + ';color:' + th.text + '">' + esc(label) + "</a>";
    }
    if (b.type === "faq") {
      const items = (b.items || []).map((it) =>
        "<details><summary style=\"color:" + th.text + '\">' + esc(it.q || "Question") + '</summary><div class="ans" style="color:' + th.muted + '">' + esc(it.a || "") + "</div></details>"
      ).join("");
      return '<div class="faq">' + items + "</div>";
    }
    if (b.type === "offer") {
      const img = b.imageDataUrl ? '<img src="' + escAttr(b.imageDataUrl) + '" alt=""/>' : "";
      const btnStyle = "background:" + th.button + ";color:" + th.buttonText + ";border-radius:" + th.radius + ";";
      return '<div class="poffer" style="color:' + th.text + '">' + img +
        "<h4>" + esc(b.title || "Offer") + "</h4>" +
        (b.price ? '<div class="price" style="color:' + th.muted + '">' + esc(b.price) + "</div>" : "") +
        '<p style="color:' + th.muted + '">' + esc(b.description || "") + "</p>" +
        '<a class="plink" href="' + escAttr(safeUrl(b.buttonUrl)) + '"' + linkTargetAttrs + ' style="' + btnStyle + '">' + esc(b.buttonLabel || "Learn more") + "</a></div>";
    }
    return "";
  }

  function renderPreviewHTML(project, opts) {
    opts = opts || {};
    const th = themeOf(project);
    const font = fontOf(project);
    const standalone = !!opts.standalone;
    const avatar = project.profile.avatarDataUrl
      ? '<img class="avatar" src="' + escAttr(project.profile.avatarDataUrl) + '" alt=""/>'
      : '<div class="avatar" aria-hidden="true"></div>';
    const blocks = project.blocks.map((b) => renderBlockHTML(b, th, opts)).join("");
    const inner =
      '<div class="preview-header" style="color:' + th.text + '">' +
      avatar +
      "<h3>" + esc(project.profile.title || "") + "</h3>" +
      '<p style="color:' + th.muted + '">' + esc(project.profile.bio || "") + "</p>" +
      "</div>" + blocks;

    if (!standalone) return inner;

    const pageTitle = project.profile.pageTitle || project.profile.title || project.name || "Tapstack";
    const pageDesc = project.profile.pageDescription || project.profile.bio || "";
    const favicon = project.profile.avatarDataUrl
      ? '<link rel="icon" href="' + escAttr(project.profile.avatarDataUrl) + '"/>'
      : "";

    return "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\"/>" +
      '<meta name="viewport" content="width=device-width, initial-scale=1"/>' +
      "<title>" + esc(pageTitle) + "</title>" +
      (pageDesc ? '<meta name="description" content="' + escAttr(pageDesc) + '"/>' : "") +
      favicon +
      "<style>" +
      "body{margin:0;font-family:" + font + ";background:" + th.bg + ";color:" + th.text + ";}" +
      ".wrap{max-width:420px;margin:0 auto;padding:36px 18px 48px;}" +
      ".avatar{width:84px;height:84px;border-radius:50%;object-fit:cover;background:#222;margin:0 auto 10px;display:block;}" +
      ".preview-header{text-align:center;margin-bottom:18px}" +
      ".preview-header h3{margin:0 0 4px;font-size:1.2rem}" +
      ".preview-header p{margin:0;font-size:.92rem;white-space:pre-wrap}" +
      ".plink{display:block;text-align:center;text-decoration:none;padding:14px 12px;margin:0 0 10px;font-weight:700;border:1px solid transparent;word-break:break-word}" +
      ".ptext{margin:0 0 12px;font-size:.92rem;line-height:1.45;white-space:pre-wrap}" +
      ".pheading{margin:4px 0 12px;font-weight:800;line-height:1.25}.pheading.h2{font-size:1.25rem}.pheading.h3{font-size:1.05rem}" +
      ".pdiv{height:1px;background:rgba(127,127,127,.25);margin:8px 0 16px}" +
      ".pimg{display:block;width:100%;border-radius:14px;margin:0 0 12px;object-fit:cover;max-height:220px}" +
      ".pimg-wrap{margin:0 0 12px}.pimg-wrap a{display:block}" +
      ".pvideo{position:relative;width:100%;padding-bottom:56.25%;margin:0 0 12px;border-radius:14px;overflow:hidden;background:#000}" +
      ".pvideo iframe{position:absolute;inset:0;width:100%;height:100%;border:0}" +
      ".pvideo-link{position:relative;display:block;width:100%;margin:0 0 12px;border-radius:14px;overflow:hidden;background:#000;text-decoration:none;color:#fff}" +
      ".pvideo-link img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;opacity:.92}" +
      ".pvideo-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.72);border:1px solid rgba(255,255,255,.35);padding:10px 14px;border-radius:999px;font-weight:700;font-size:.9rem;white-space:nowrap}" +
      ".socials{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:8px 0 14px}" +
      ".socials a,.psocial{display:inline-flex;align-items:center;justify-content:center;color:inherit;text-decoration:none;border:1px solid rgba(127,127,127,.35);padding:8px 12px;border-radius:999px;font-size:.82rem;font-weight:600;white-space:nowrap;line-height:1.2}" +
      ".pcontact{display:block;text-align:center;text-decoration:none;color:inherit;padding:12px;margin:0 0 10px;font-weight:700;border:1px solid rgba(127,127,127,.35)}" +
      ".poffer{border:1px solid rgba(127,127,127,.28);border-radius:16px;padding:14px;margin:0 0 12px}" +
      ".poffer img{width:100%;border-radius:12px;max-height:160px;object-fit:cover;margin:0 0 10px;display:block}" +
      ".poffer h4{margin:0 0 4px;font-size:1.05rem}.poffer .price{font-weight:800;margin:0 0 6px}.poffer p{margin:0 0 10px;font-size:.88rem;line-height:1.4;white-space:pre-wrap}" +
      ".faq{margin:0 0 12px}.faq details{border:1px solid rgba(127,127,127,.28);border-radius:12px;padding:10px 12px;margin:0 0 8px}" +
      ".faq summary{cursor:pointer;font-weight:700;list-style:none}.faq summary::-webkit-details-marker{display:none}" +
      '.faq summary::before{content:"+ ";opacity:.7}.faq details[open] summary::before{content:"− "}' +
      ".faq .ans{margin:8px 0 0;font-size:.88rem;line-height:1.45;white-space:pre-wrap}" +
      ".credit{margin-top:28px;text-align:center;opacity:.45;font-size:.75rem}" +
      "</style></head><body><div class=\"wrap\">" + inner +
      '<div class="credit">Built with Tapstack</div></div></body></html>';
  }

  function downloadText(filename, text, mime) {
    const blob = new Blob([text], { type: mime || "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function filenameFor(project) {
    const base = (project.profile.pageTitle || project.profile.title || project.name || "tapstack")
      .replace(/[^\w\u4e00-\u9fff-]+/g, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase() || "tapstack";
    return base + ".html";
  }

  function openLiveSite() {
    const html = renderPreviewHTML(getActive(), { standalone: true });
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  function downloadSite() {
    const p = getActive();
    downloadText(filenameFor(p), renderPreviewHTML(p, { standalone: true }), "text/html");
    toast("HTML site downloaded");
  }

  function exportProject() {
    const p = getActive();
    downloadText("tapstack-" + (p.name || "project").replace(/\s+/g, "-").toLowerCase() + ".json", JSON.stringify(p, null, 2), "application/json");
    toast("Project exported");
  }

  function importProjectFile(file, mode) {
    return file.text().then((text) => {
      const data = JSON.parse(text);
      let incoming = [];
      if (data && Array.isArray(data.projects)) incoming = data.projects.map(normalizeProject);
      else if (data && data.profile && Array.isArray(data.blocks)) incoming = [normalizeProject(data)];
      else throw new Error("bad project");
      if (!incoming.length) throw new Error("empty");
      if (mode === "replace") {
        state.projects = incoming;
        state.activeId = incoming[0].id;
      } else {
        // add
        incoming.forEach((p) => {
          p.id = uid("p");
          state.projects.push(p);
        });
        state.activeId = incoming[incoming.length - 1].id;
      }
      state.selectedId = null;
      state.history = [];
      state.future = [];
      persist();
      render();
      toast(mode === "replace" ? "Replaced with import" : "Added imported project(s)");
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function refreshPreview() {
    const phone = $("#phone");
    const p = getActive();
    if (!phone || !p) return;
    const th = themeOf(p);
    phone.style.background = th.bg;
    phone.style.color = th.text;
    phone.style.fontFamily = fontOf(p);
    phone.innerHTML = renderPreviewHTML(p, { standalone: false });
  }

  function blockSummary(b) {
    if (b.type === "link") return b.label || "Link";
    if (b.type === "text") return "Text";
    if (b.type === "social") return "Social";
    if (b.type === "heading") return b.text || "Heading";
    if (b.type === "image") return b.alt || "Image";
    if (b.type === "video") return "Video";
    if (b.type === "contact") return b.label || b.kind || "Contact";
    if (b.type === "faq") return "FAQ";
    if (b.type === "offer") return b.title || "Offer";
    if (b.type === "divider") return "Divider";
    return b.type;
  }

  function inspectorHTML(selected) {
    if (!selected) return '<div class="editor-empty">Select a block to edit it. Changes apply as you type.</div>';
    let html = "";
    if (selected.type === "link") {
      html =
        '<label>Label</label><input id="f-label" value="' + escAttr(selected.label || "") + '"/>' +
        '<label>URL</label><input id="f-url" value="' + escAttr(selected.url || "") + '"/>' +
        '<label class="inline"><input type="checkbox" id="f-emp" ' + (selected.emphasize ? "checked" : "") + '/> Emphasize button</label>';
    } else if (selected.type === "text") {
      html = '<label>Text</label><textarea id="f-text">' + esc(selected.text || "") + "</textarea>";
    } else if (selected.type === "social") {
      html =
        '<label>Social buttons (Label | URL per line)</label><textarea id="f-social" style="min-height:110px">' +
        esc((selected.items || []).map(function (it) { return (it.label || "") + " | " + (it.url || ""); }).join("\n")) +
        '</textarea><p class="hint">Each line becomes a labeled pill button in the preview.</p>';
    } else if (selected.type === "heading") {
      html =
        '<label>Heading text</label><input id="f-htext" value="' + escAttr(selected.text || "") + '"/>' +
        '<label>Size</label><select id="f-hlevel">' +
        '<option value="2"' + (selected.level !== 3 ? " selected" : "") + ">Large (H2)</option>" +
        '<option value="3"' + (selected.level === 3 ? " selected" : "") + ">Medium (H3)</option>" +
        "</select>";
    } else if (selected.type === "image") {
      html =
        '<label>Image file</label><input id="f-img" type="file" accept="image/*"/>' +
        (selected.dataUrl
          ? '<p class="hint">Image attached (embedded in download).</p>'
          : '<p class="hint">Choose an image to embed.</p>') +
        '<label>Alt text</label><input id="f-alt" value="' + escAttr(selected.alt || "") + '"/>' +
        '<label>Optional link URL</label><input id="f-ilink" value="' + escAttr(selected.linkUrl || "") + '"/>';
    } else if (selected.type === "video") {
      html =
        '<label>YouTube URL or video ID</label><input id="f-yt" value="' +
        escAttr(selected.youtubeUrl || "") +
        '" placeholder="https://www.youtube.com/watch?v=..."/>';
    } else if (selected.type === "contact") {
      html =
        '<label>Type</label><select id="f-ckind">' +
        '<option value="email"' + (selected.kind === "email" ? " selected" : "") + ">Email</option>" +
        '<option value="phone"' + (selected.kind === "phone" ? " selected" : "") + ">Phone</option>" +
        '<option value="whatsapp"' + (selected.kind === "whatsapp" ? " selected" : "") + ">WhatsApp</option>" +
        "</select>" +
        '<label>Button label</label><input id="f-clabel" value="' + escAttr(selected.label || "") + '"/>' +
        '<label>Value</label><input id="f-cval" value="' + escAttr(selected.value || "") +
        '" placeholder="email, phone, or WhatsApp number with country code"/>';
    } else if (selected.type === "faq") {
      html =
        '<label>FAQ items (Question || Answer per line)</label><textarea id="f-faq" style="min-height:140px">' +
        esc((selected.items || []).map(function (it) { return (it.q || "") + " || " + (it.a || ""); }).join("\n")) +
        '</textarea><p class="hint">Use two pipes || between question and answer.</p>';
    } else if (selected.type === "offer") {
      html =
        '<label>Title</label><input id="f-otitle" value="' + escAttr(selected.title || "") + '"/>' +
        '<label>Price</label><input id="f-oprice" value="' + escAttr(selected.price || "") + '"/>' +
        '<label>Description</label><textarea id="f-odesc">' + esc(selected.description || "") + "</textarea>" +
        '<label>Button label</label><input id="f-obtn" value="' + escAttr(selected.buttonLabel || "") + '"/>' +
        '<label>Button URL</label><input id="f-ourl" value="' + escAttr(selected.buttonUrl || "") + '"/>' +
        '<label>Product image</label><input id="f-oimg" type="file" accept="image/*"/>' +
        (selected.imageDataUrl
          ? '<p class="hint">Image attached.</p><button type="button" class="btn btn-sm" id="f-oclear">Remove image</button>'
          : "");
    } else if (selected.type === "divider") {
      html = '<p class="muted">Divider has no settings.</p>';
    } else {
      html = '<p class="muted">Unknown block.</p>';
    }
    html += '<p class="inspector-note">Live edit — preview updates as you type.</p>';
    return html;
  }

  function bindInspector(selected) {
    if (!selected) return;
    const live = (fn) => {
      fn();
    };
    if (selected.type === "link") {
      $("#f-label").oninput = (e) => live(() => updateBlock(selected.id, { label: e.target.value }));
      $("#f-url").oninput = (e) => live(() => updateBlock(selected.id, { url: e.target.value }));
      $("#f-emp").onchange = (e) => { pushHistory(); updateBlock(selected.id, { emphasize: e.target.checked }); };
    } else if (selected.type === "text") {
      $("#f-text").oninput = (e) => live(() => updateBlock(selected.id, { text: e.target.value }));
    } else if (selected.type === "social") {
      $("#f-social").oninput = (e) => {
        const items = e.target.value.split("\n").map((line) => {
          const parts = line.split("|");
          return { label: (parts[0] || "").trim(), url: (parts.slice(1).join("|") || "").trim() };
        }).filter((it) => it.label || it.url);
        updateBlock(selected.id, { items });
      };
    } else if (selected.type === "heading") {
      $("#f-htext").oninput = (e) => updateBlock(selected.id, { text: e.target.value });
      $("#f-hlevel").onchange = (e) => { pushHistory(); updateBlock(selected.id, { level: Number(e.target.value) === 3 ? 3 : 2 }); };
    } else if (selected.type === "image") {
      $("#f-alt").oninput = (e) => updateBlock(selected.id, { alt: e.target.value });
      $("#f-ilink").oninput = (e) => updateBlock(selected.id, { linkUrl: e.target.value });
      $("#f-img").onchange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        pushHistory();
        const dataUrl = await readFileAsDataUrl(file);
        updateBlock(selected.id, { dataUrl }, { full: true });
        toast("Image added");
      };
    } else if (selected.type === "video") {
      $("#f-yt").oninput = (e) => updateBlock(selected.id, { youtubeUrl: e.target.value });
    } else if (selected.type === "contact") {
      $("#f-ckind").onchange = (e) => { pushHistory(); updateBlock(selected.id, { kind: e.target.value }, { full: true }); };
      $("#f-clabel").oninput = (e) => updateBlock(selected.id, { label: e.target.value });
      $("#f-cval").oninput = (e) => updateBlock(selected.id, { value: e.target.value });
    } else if (selected.type === "faq") {
      $("#f-faq").oninput = (e) => {
        const items = e.target.value.split("\n").map((line) => {
          const parts = line.split("||");
          return { q: (parts[0] || "").trim(), a: (parts.slice(1).join("||") || "").trim() };
        }).filter((it) => it.q || it.a);
        updateBlock(selected.id, { items });
      };
    } else if (selected.type === "offer") {
      $("#f-otitle").oninput = (e) => updateBlock(selected.id, { title: e.target.value });
      $("#f-oprice").oninput = (e) => updateBlock(selected.id, { price: e.target.value });
      $("#f-odesc").oninput = (e) => updateBlock(selected.id, { description: e.target.value });
      $("#f-obtn").oninput = (e) => updateBlock(selected.id, { buttonLabel: e.target.value });
      $("#f-ourl").oninput = (e) => updateBlock(selected.id, { buttonUrl: e.target.value });
      const oimg = $("#f-oimg");
      if (oimg) oimg.onchange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        pushHistory();
        const dataUrl = await readFileAsDataUrl(file);
        updateBlock(selected.id, { imageDataUrl: dataUrl }, { full: true });
        toast("Offer image added");
      };
      const clr = $("#f-oclear");
      if (clr) clr.onclick = () => { pushHistory(); updateBlock(selected.id, { imageDataUrl: "" }, { full: true }); };
    }
  }

  function publishPanelHTML() {
    if (!state.publishOpen) return "";
    const res = state.publishResult;
    const busy = state.publishBusy;
    const err = state.publishError || "";
    const resultHTML = res && res.url
      ? (
          '<div class="publish-result" style="margin-top:12px;padding:12px;border:1px solid rgba(124,92,255,.45);border-radius:12px;background:rgba(124,92,255,.08)">' +
            '<p style="margin:0 0 6px;font-weight:700">Public link ready</p>' +
            '<p class="muted" style="margin:0 0 8px;word-break:break-all"><a href="' + escAttr(res.url) + '" target="_blank" rel="noopener noreferrer" id="publish-url-link">' + esc(res.url) + "</a></p>" +
            '<div class="row">' +
              '<button type="button" class="btn btn-primary" id="publish-copy">Copy link</button>' +
              '<button type="button" class="btn" id="publish-open-url">Open link</button>' +
            "</div>" +
            '<p class="hint" style="margin-top:10px">Hosted by an outside service (cordium.best), not by Tapstack. Anyone with the link can open the page. Edits need publishing again and may get a <strong>new</strong> link. Availability is not guaranteed by Tapstack. Pages have no automatic expiry, but uptime is not promised.</p>' +
            '<p class="hint">A private removal code was saved in this browser only. It is not shown again here. Keep a backup if you may need to remove the page later.</p>' +
          "</div>"
        )
      : "";
    const errHTML = err
      ? '<p class="hint" style="color:#fb7185;margin-top:10px">' + esc(err) + "</p>"
      : "";
    return (
      '<div class="panel-box" id="publish-panel">' +
        "<h3>Publish your page</h3>" +
        '<p class="muted" style="margin:0 0 8px">Get a public https link in one click, with no account and no terminal. Or download the HTML file to keep on your computer.</p>' +
        "<ol>" +
          "<li><strong>Get a public link</strong> — Tapstack sends your finished page to cordium.best (free anonymous HTML hosting). You get an https link you can share.</li>" +
          "<li><strong>Download the page</strong> — optional backup: one self-contained HTML file that opens offline.</li>" +
        "</ol>" +
        '<p class="hint">The public link is hosted by cordium.best, not by Tapstack. Anyone with the link can open it. A later edit needs publishing again and may get a new link. Availability is not guaranteed by Tapstack. Cordium pages run in a security sandbox: links open in the same tab, and YouTube shows as a thumbnail that opens YouTube.</p>' +
        '<div class="row" style="margin-top:10px">' +
          '<button type="button" class="btn btn-primary" id="publish-public"' + (busy ? " disabled" : "") + ">" + (busy ? "Publishing…" : "Get a public link") + "</button>" +
          '<button type="button" class="btn" id="publish-dl">Download HTML</button>' +
          '<button type="button" class="btn" id="publish-preview">Preview in new tab</button>' +
          '<button type="button" class="btn btn-ghost" id="publish-close">Close</button>' +
        "</div>" +
        errHTML +
        resultHTML +
      "</div>"
    );
  }

  const PUBLISH_SECRETS_KEY = "tapstack.publishSecrets.v1";

  function loadPublishSecrets() {
    try {
      const raw = localStorage.getItem(PUBLISH_SECRETS_KEY);
      const data = raw ? JSON.parse(raw) : {};
      return data && typeof data === "object" ? data : {};
    } catch (_) {
      return {};
    }
  }

  function savePublishSecret(record) {
    if (!record || !record.id || !record.deletion_secret) return;
    const all = loadPublishSecrets();
    all[record.id] = {
      id: record.id,
      url: record.url || "",
      projectId: record.projectId || "",
      at: record.at || new Date().toISOString(),
      deletion_secret: record.deletion_secret,
    };
    localStorage.setItem(PUBLISH_SECRETS_KEY, JSON.stringify(all));
  }

  function randomIdempotencyKey() {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function waitForPublication(statusUrl, attempt) {
    attempt = attempt || 0;
    if (attempt > 20) throw new Error("Publishing is still queued. Try again in a minute.");
    const res = await fetch(statusUrl, { method: "GET" });
    if (res.status === 429 || res.status === 503) {
      const ra = Number(res.headers.get("Retry-After") || "2");
      await new Promise((r) => setTimeout(r, (ra + Math.random()) * 1000));
      return waitForPublication(statusUrl, attempt + 1);
    }
    if (!res.ok) throw new Error("Could not check publish status (" + res.status + ").");
    const data = await res.json();
    if (data.state === "published") return data;
    if (data.state === "failed" || data.state === "rejected") throw new Error("Publish failed on the host.");
    const ra = Number(res.headers.get("Retry-After") || "1");
    await new Promise((r) => setTimeout(r, (ra + Math.random()) * 1000));
    return waitForPublication(statusUrl, attempt + 1);
  }

  async function publishPublicLink() {
    const p = getActive();
    if (!p || state.publishBusy) return;
    state.publishBusy = true;
    state.publishError = "";
    render();
    const html = renderPreviewHTML(p, { standalone: true, publicHost: true });
    const title = (p.profile && (p.profile.pageTitle || p.profile.title)) || p.name || "Tapstack page";
    const idem = randomIdempotencyKey();
    try {
      let res = await fetch("https://cordium.best/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "X-Project-Title": String(title).slice(0, 120),
          "Idempotency-Key": idem,
          Prefer: "wait=1",
        },
        body: html,
      });
      if (res.status === 429 || res.status === 503) {
        const ra = Number(res.headers.get("Retry-After") || "3");
        await new Promise((r) => setTimeout(r, (ra + Math.random()) * 1000));
        res = await fetch("https://cordium.best/api/projects", {
          method: "POST",
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "X-Project-Title": String(title).slice(0, 120),
            "Idempotency-Key": idem,
            Prefer: "wait=1",
          },
          body: html,
        });
      }
      if (!(res.status === 201 || res.status === 202)) {
        let msg = "Publish failed (" + res.status + ").";
        try {
          const errBody = await res.json();
          if (errBody && errBody.error) msg = String(errBody.error);
          if (errBody && errBody.error_code === "publishing_paused") msg = "Public publishing is temporarily paused on the host. Try again later, or download the HTML file.";
        } catch (_) {}
        throw new Error(msg);
      }
      let data = await res.json();
      if (res.status === 202 || data.state !== "published") {
        const statusUrl = data.status_url || ("https://cordium.best/api/publications/" + data.id);
        data = Object.assign({}, data, await waitForPublication(statusUrl));
      }
      const url = data.url || data.preview_url;
      if (!url || data.state && data.state !== "published") {
        throw new Error("Host accepted the page but did not return a published link.");
      }
      // Verify the public page before calling it success
      let check;
      try {
        check = await fetch(url, { method: "GET", mode: "cors" });
      } catch (_) {
        check = null;
      }
      if (!check || !check.ok) {
        throw new Error("A link was created but the public page did not load (HTTP " + (check && check.status) + "). Not treating this as success.");
      }
      if (data.deletion_secret) {
        savePublishSecret({
          id: data.id,
          url: url,
          projectId: p.id,
          at: new Date().toISOString(),
          deletion_secret: data.deletion_secret,
        });
      }
      state.publishResult = { url: url, id: data.id, at: new Date().toISOString(), projectId: p.id };
      state.publishError = "";
      toast("Public link ready");
    } catch (e) {
      state.publishResult = null;
      state.publishError = (e && e.message) || "Publish failed.";
      toast("Publish failed");
    } finally {
      state.publishBusy = false;
      render();
    }
  }

  function render() {
    const p = getActive();
    if (!p) return;
    const th = themeOf(p);
    const selected = p.blocks.find((b) => b.id === state.selectedId) || null;
    const root = $("#app");

    const projectList = state.projects.map((pr) => {
      const active = pr.id === state.activeId;
      return (
        '<div class="project-item' + (active ? " active" : "") + '" data-switch="' + escAttr(pr.id) + '">' +
          '<div class="meta"><div class="name">' + esc(pr.name || "Untitled") + '</div><div class="sub">' + esc((pr.profile && pr.profile.title) || "") + "</div></div>" +
        "</div>"
      );
    }).join("");

    const blockList = p.blocks.map((b) => {
      return (
        '<div class="block' + (b.id === state.selectedId ? " active" : "") + '" data-select="' + b.id + '">' +
          '<div class="block-top"><span class="block-type">' + esc(b.type) + '</span><span class="chip">' + esc(blockSummary(b)) + "</span></div>" +
          '<div class="block-actions">' +
            '<button type="button" class="btn btn-sm" data-up="' + b.id + '">Up</button>' +
            '<button type="button" class="btn btn-sm" data-down="' + b.id + '">Down</button>' +
            '<button type="button" class="btn btn-sm" data-dup="' + b.id + '">Duplicate</button>' +
            '<button type="button" class="btn btn-sm btn-danger" data-del="' + b.id + '">Delete</button>' +
          "</div></div>"
      );
    }).join("");

    const themeOptions = Object.keys(THEMES).map((k) =>
      '<option value="' + k + '"' + (p.theme === k ? " selected" : "") + ">" + k + "</option>"
    ).join("");
    const fontOptions = Object.keys(FONTS).map((k) =>
      '<option value="' + k + '"' + (p.font === k ? " selected" : "") + ">" + k + "</option>"
    ).join("");

    const customColors = p.theme === "custom"
      ? '<div class="color-row">' +
          '<div><label>Background</label><input type="color" id="c-bg" value="' + escAttr((p.customColors && p.customColors.bg) || "#0a0c10") + '"/></div>' +
          '<div><label>Text</label><input type="color" id="c-text" value="' + escAttr((p.customColors && p.customColors.text) || "#f8fafc") + '"/></div>' +
          '<div><label>Muted</label><input type="color" id="c-muted" value="' + escAttr((p.customColors && p.customColors.muted) || "#94a3b8") + '"/></div>' +
          '<div><label>Button</label><input type="color" id="c-btn" value="' + escAttr((p.customColors && p.customColors.button) || "#7c5cff") + '"/></div>' +
          '<div><label>Button text</label><input type="color" id="c-btnt" value="' + escAttr((p.customColors && p.customColors.buttonText) || "#ffffff") + '"/></div>' +
        "</div>"
      : "";

    root.innerHTML =
      '<aside class="sidebar">' +
        '<div class="brand"><div><h1>Tapstack</h1><span>Mini site builder</span></div><span class="chip">local</span></div>' +
        '<div class="section"><h2>Projects</h2>' +
          '<div class="project-list">' + projectList + "</div>" +
          '<div class="row">' +
            '<button type="button" class="btn btn-sm" id="proj-new">New</button>' +
            '<button type="button" class="btn btn-sm" id="proj-dup">Duplicate</button>' +
            '<button type="button" class="btn btn-sm" id="proj-rename">Rename</button>' +
            '<button type="button" class="btn btn-sm btn-danger" id="proj-del">Delete</button>' +
          "</div>" +
          '<p class="hint">Samples:</p><div class="row">' +
            '<button type="button" class="btn btn-sm" data-sample="creator">Creator</button>' +
            '<button type="button" class="btn btn-sm" data-sample="shop">Small shop</button>' +
            '<button type="button" class="btn btn-sm" data-sample="freelancer">Freelancer</button>' +
          "</div>" +
        "</div>" +
        '<div class="section"><h2>Page</h2>' +
          '<label>Project name</label><input id="proj-name" value="' + escAttr(p.name || "") + '"/>' +
          '<label>Display name</label><input id="prof-title" value="' + escAttr(p.profile.title || "") + '"/>' +
          '<label>Bio</label><textarea id="prof-bio">' + esc(p.profile.bio || "") + "</textarea>" +
          '<label>Browser tab title</label><input id="prof-ptitle" value="' + escAttr(p.profile.pageTitle || "") + '" placeholder="Defaults to display name"/>' +
          '<label>Short page description</label><input id="prof-pdesc" value="' + escAttr(p.profile.pageDescription || "") + '" placeholder="For search / sharing"/>' +
          '<label>Avatar image</label><input id="prof-avatar" type="file" accept="image/*"/>' +
          '<p class="hint">Avatar is also used as the favicon on the downloaded page when set.</p>' +
          '<label>Theme</label><select id="theme">' + themeOptions + "</select>" +
          customColors +
          '<label>Font</label><select id="font">' + fontOptions + "</select>" +
        "</div>" +
        '<div class="section"><h2>Add blocks</h2><div class="add-grid">' +
          ['link','text','heading','image','video','social','contact','faq','offer','divider'].map((t) =>
            '<button type="button" class="btn" data-add="' + t + '">+ ' + t.charAt(0).toUpperCase() + t.slice(1) + "</button>"
          ).join("") +
        "</div></div>" +
        '<div class="section"><h2>Actions</h2>' +
          '<div class="toolbar">' +
            '<button type="button" class="btn btn-sm" id="undo" ' + (!state.history.length ? "disabled" : "") + ">Undo</button>" +
            '<button type="button" class="btn btn-sm" id="redo" ' + (!state.future.length ? "disabled" : "") + ">Redo</button>" +
          "</div>" +
          '<div class="row">' +
            '<button type="button" class="btn btn-primary" id="btn-publish">Publish…</button>' +
            '<button type="button" class="btn" id="open-live">Open live page</button>' +
            '<button type="button" class="btn" id="dl-html">Download HTML</button>' +
            '<button type="button" class="btn" id="dl-json">Export JSON</button>' +
            '<button type="button" class="btn" id="import-json">Import JSON</button>' +
            '<input id="import-file" type="file" accept="application/json,.json" hidden />' +
            '<button type="button" class="btn btn-ghost" id="reset">Reset this page</button>' +
          "</div>" +
          publishPanelHTML() +
          '<p class="muted" style="margin-top:10px">Projects save in this browser. Export JSON to move to another computer. Download HTML embeds your images for offline use.</p>' +
        "</div>" +
      "</aside>" +
      '<main class="editor">' +
        '<div class="section"><h2>Blocks</h2>' + (blockList || '<p class="muted">No blocks yet — add some from the left.</p>') + "</div>" +
        '<div class="section"><h2>Inspector</h2>' + inspectorHTML(selected) + "</div>" +
        '<div class="section"><h2>Download your page</h2>' +
          '<div class="panel-box">' +
            "<h3>What you download</h3>" +
            '<p class="muted" style="margin:0 0 8px">Download saves one self-contained HTML file with your content and images. For a shareable https link, use <strong>Publish…</strong> → <strong>Get a public link</strong> (hosted by cordium.best, not by Tapstack).</p>' +
            "<ol>" +
              "<li>Use <strong>Publish…</strong> to get a public link, or <strong>Download HTML</strong> for a local file.</li>" +
              "<li>Open the link or file to check the page.</li>" +
            "</ol>" +
            '<button type="button" class="btn btn-primary" id="btn-publish-2">Open Publish steps</button>' +
          "</div>" +
        "</div>" +
      "</main>" +
      '<section class="phone-wrap">' +
        '<p class="muted" style="align-self:stretch;margin:0 0 10px">Live preview</p>' +
        '<div class="phone"><div class="phone-scroll" id="phone" style="background:' + th.bg + ";color:" + th.text + ";font-family:" + fontOf(p) + '"></div></div>' +
      "</section>";

    refreshPreview();
    bindEvents(selected);
  }

  function bindEvents(selected) {
    const p = getActive();

    $("#proj-name").onchange = (e) => { pushHistory(); updateProjectMeta({ name: e.target.value }, { full: true }); };
    $("#proj-name").oninput = (e) => { p.name = e.target.value; persist(); };
    $("#prof-title").oninput = (e) => updateProfile({ title: e.target.value });
    $("#prof-bio").oninput = (e) => updateProfile({ bio: e.target.value });
    $("#prof-ptitle").oninput = (e) => updateProfile({ pageTitle: e.target.value });
    $("#prof-pdesc").oninput = (e) => updateProfile({ pageDescription: e.target.value });
    $("#theme").onchange = (e) => { pushHistory(); updateProjectMeta({ theme: e.target.value }, { full: true }); };
    $("#font").onchange = (e) => { pushHistory(); updateProjectMeta({ font: e.target.value }, { full: true }); };

    const bindColor = (id, key) => {
      const el = $(id);
      if (!el) return;
      el.oninput = (e) => {
        p.customColors = Object.assign({}, p.customColors, { [key]: e.target.value });
        persist();
        refreshPreview();
      };
    };
    bindColor("#c-bg", "bg");
    bindColor("#c-text", "text");
    bindColor("#c-muted", "muted");
    bindColor("#c-btn", "button");
    bindColor("#c-btnt", "buttonText");

    $("#prof-avatar").onchange = async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      pushHistory();
      const dataUrl = await readFileAsDataUrl(file);
      updateProfile({ avatarDataUrl: dataUrl }, { full: true });
      toast("Avatar updated");
    };

    $$("[data-add]").forEach((btn) => { btn.onclick = () => addBlock(btn.getAttribute("data-add")); });
    $$("[data-select]").forEach((el) => {
      el.onclick = (ev) => {
        if (ev.target.closest("button")) return;
        select(el.getAttribute("data-select"));
      };
    });
    $$("[data-up]").forEach((btn) => { btn.onclick = (ev) => { ev.stopPropagation(); moveBlock(btn.getAttribute("data-up"), -1); }; });
    $$("[data-down]").forEach((btn) => { btn.onclick = (ev) => { ev.stopPropagation(); moveBlock(btn.getAttribute("data-down"), 1); }; });
    $$("[data-dup]").forEach((btn) => { btn.onclick = (ev) => { ev.stopPropagation(); duplicateBlock(btn.getAttribute("data-dup")); }; });
    $$("[data-del]").forEach((btn) => { btn.onclick = (ev) => { ev.stopPropagation(); removeBlock(btn.getAttribute("data-del")); }; });
    $$("[data-switch]").forEach((el) => { el.onclick = () => switchProject(el.getAttribute("data-switch")); });
    $$("[data-sample]").forEach((btn) => { btn.onclick = () => loadSample(btn.getAttribute("data-sample")); });

    $("#proj-new").onclick = () => createProject();
    $("#proj-dup").onclick = () => duplicateProject();
    $("#proj-rename").onclick = () => renameProject();
    $("#proj-del").onclick = () => deleteProject();
    $("#undo").onclick = () => undo();
    $("#redo").onclick = () => redo();

    const openPublish = () => { state.publishOpen = true; render(); };
    $("#btn-publish").onclick = openPublish;
    const bp2 = $("#btn-publish-2");
    if (bp2) bp2.onclick = openPublish;
    const ppub = $("#publish-public");
    if (ppub) ppub.onclick = () => { publishPublicLink(); };
    const pdl = $("#publish-dl");
    if (pdl) pdl.onclick = () => downloadSite();
    const pcopy = $("#publish-copy");
    if (pcopy && state.publishResult && state.publishResult.url) {
      pcopy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(state.publishResult.url);
          toast("Link copied");
        } catch (_) {
          toast("Copy failed — select the link and copy manually");
        }
      };
    }
    const popen = $("#publish-open-url");
    if (popen && state.publishResult && state.publishResult.url) {
      popen.onclick = () => window.open(state.publishResult.url, "_blank", "noopener,noreferrer");
    }
    const ppv = $("#publish-preview");
    if (ppv) ppv.onclick = () => openLiveSite();
    const pcl = $("#publish-close");
    if (pcl) pcl.onclick = () => { state.publishOpen = false; render(); };

    $("#open-live").onclick = () => { openLiveSite(); toast("Opened live page"); };
    $("#dl-html").onclick = () => downloadSite();
    $("#dl-json").onclick = () => exportProject();
    $("#import-json").onclick = () => $("#import-file").click();
    $("#import-file").onchange = async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!file) return;
      const mode = confirm("OK = Add as new project(s)\nCancel = Replace ALL projects with this file")
        ? "add"
        : (confirm("Replace ALL local projects with the imported file? This cannot be undone.") ? "replace" : null);
      if (!mode) { toast("Import cancelled"); return; }
      try {
        await importProjectFile(file, mode);
      } catch {
        toast("Import failed — need a Tapstack JSON export");
      }
    };
    $("#reset").onclick = () => {
      if (!confirm("Reset this project to a blank starter page?")) return;
      pushHistory();
      const id = p.id;
      const name = p.name;
      const fresh = defaultProject();
      fresh.id = id;
      fresh.name = name || fresh.name;
      replaceActive(fresh);
      state.selectedId = null;
      render();
    };

    bindInspector(selected);

    document.onkeydown = (e) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
      else if (mod && (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey))) { e.preventDefault(); redo(); }
    };
  }

  render();
})();
