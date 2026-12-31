/* ==========================================================================
   sōl — IN THE ABSENCE OF
   Interactive Digital Lookbook Engine (Single / Spread / Scroll / Grid)
   ========================================================================== */

(function () {
  const state = {
    manifest: null,
    mode: "single", // single | spread | scroll | grid
    pageIndex: 0,   // 0-indexed into manifest.pages
    showBrief: false,
    assetBase: ""   // optional prefix when embedded in another site
  };

  function resolveAsset(path) {
    if (!path) return "";
    if (/^https?:\/\//i.test(path) || path.startsWith("/")) return path;
    return state.assetBase + encodeURI(path);
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function renderPageElement(pageData, manifest) {
    const frame = document.createElement("article");
    frame.className = `page-frame page-${pageData.type}`;
    frame.dataset.page = pageData.page;

    switch (pageData.type) {
      case "cover":
      case "backcover": {
        const img = document.createElement("img");
        img.src = resolveAsset(pageData.image);
        img.alt = pageData.title;
        img.loading = "eager";
        frame.appendChild(img);
        break;
      }

      case "endpaper": {
        frame.style.backgroundImage = `url("${resolveAsset(pageData.image)}")`;
        break;
      }

      case "blank": {
        // Pure white breathing page — intentionally empty
        break;
      }

      case "editorial_split": {
        (pageData.images || []).forEach((src, i) => {
          const half = document.createElement("div");
          half.className = "split-half";
          const img = document.createElement("img");
          img.src = resolveAsset(src);
          img.alt = pageData.title || "";
          if (pageData.positions && pageData.positions[i]) {
            img.style.objectPosition = pageData.positions[i];
          }
          half.appendChild(img);
          frame.appendChild(half);
        });
        break;
      }

      case "editorial_full": {
        const img = document.createElement("img");
        img.src = resolveAsset(pageData.image);
        img.alt = pageData.title || "";
        if (pageData.position) {
          img.style.objectPosition = pageData.position;
        }
        frame.appendChild(img);
        break;
      }

      case "render": {
        const img = document.createElement("img");
        img.src = resolveAsset(pageData.image);
        img.alt = pageData.caption || pageData.ref || "";
        frame.appendChild(img);
        appendArtworkMeta(frame, pageData);
        break;
      }

      case "chapter":
      case "chapter_verso": {
        const wall = manifest.wordWalls[pageData.letterKey];
        const wordsEl = document.createElement("div");
        wordsEl.className = "chapter-words";
        wordsEl.textContent = wall.words;
        frame.appendChild(wordsEl);

        const cutout = document.createElement("div");
        cutout.className = "chapter-letter-cutout";
        const span = document.createElement("span");
        span.textContent = wall.letter;
        cutout.appendChild(span);
        frame.appendChild(cutout);
        break;
      }

      case "hero":
      case "mark": {
        const img = document.createElement("img");
        img.src = resolveAsset(pageData.images[0]);
        img.alt = pageData.caption || pageData.ref || "";
        frame.appendChild(img);
        appendArtworkMeta(frame, pageData);
        break;
      }

      case "diptych":
      case "triptych":
      case "quad":
      case "archive":
      case "archive-10": {
        (pageData.images || []).forEach((src) => {
          const slot = document.createElement("div");
          slot.className = "art-slot";
          const img = document.createElement("img");
          img.src = resolveAsset(src);
          img.alt = pageData.caption || "";
          slot.appendChild(img);
          frame.appendChild(slot);
        });
        appendArtworkMeta(frame, pageData);
        break;
      }
    }

    return frame;
  }

  function appendArtworkMeta(frame, pageData) {
    if (pageData.ref) {
      const ref = document.createElement("div");
      ref.className = "page-ref";
      ref.textContent = pageData.ref;
      frame.appendChild(ref);
    }
    if (pageData.caption) {
      const cap = document.createElement("div");
      cap.className = "page-caption";
      cap.textContent = pageData.caption;
      frame.appendChild(cap);
    }
    const folio = document.createElement("div");
    folio.className = "page-folio";
    folio.textContent = pad2(pageData.page);
    frame.appendChild(folio);
  }

  function renderStage() {
    const stage = document.getElementById("reader-stage");
    if (!stage || !state.manifest) return;
    stage.innerHTML = "";

    const pages = state.manifest.pages;

    if (state.mode === "single") {
      const wrap = document.createElement("div");
      wrap.className = "stage-single";
      wrap.appendChild(renderPageElement(pages[state.pageIndex], state.manifest));
      stage.appendChild(wrap);
    } else if (state.mode === "spread") {
      const wrap = document.createElement("div");
      wrap.className = "stage-spread";
      if (state.pageIndex === 0) {
        // Solo front cover
        wrap.appendChild(renderPageElement(pages[0], state.manifest));
      } else {
        // Pair even-odd (e.g., pages 2+3 -> indices 1+2)
        const leftIdx = state.pageIndex % 2 === 1 ? state.pageIndex : state.pageIndex - 1;
        const rightIdx = leftIdx + 1;
        if (pages[leftIdx]) wrap.appendChild(renderPageElement(pages[leftIdx], state.manifest));
        if (pages[rightIdx]) {
          const gutter = document.createElement("div");
          gutter.className = "spread-gutter";
          wrap.appendChild(gutter);
          wrap.appendChild(renderPageElement(pages[rightIdx], state.manifest));
        }
      }
      stage.appendChild(wrap);
    } else if (state.mode === "scroll") {
      const wrap = document.createElement("div");
      wrap.className = "stage-scroll";
      pages.forEach((p) => wrap.appendChild(renderPageElement(p, state.manifest)));
      stage.appendChild(wrap);
    } else if (state.mode === "grid") {
      const wrap = document.createElement("div");
      wrap.className = "stage-grid";
      pages.forEach((p, idx) => {
        const card = document.createElement("div");
        card.className = "grid-card";
        card.addEventListener("click", () => {
          state.pageIndex = idx;
          state.mode = "single";
          updateUI();
        });
        card.appendChild(renderPageElement(p, state.manifest));
        const meta = document.createElement("div");
        meta.className = "grid-meta";
        const left = document.createElement("span");
        left.textContent = `${pad2(p.page)} · ${p.caption || p.title || p.type}`;
        const right = document.createElement("span");
        if (p.isCenter) {
          right.className = "is-center-badge";
          right.textContent = "CENTER";
        } else {
          right.textContent = p.section || "";
        }
        meta.appendChild(left);
        meta.appendChild(right);
        card.appendChild(meta);
        wrap.appendChild(card);
      });
      stage.appendChild(wrap);
    }

    updatePhase2Brief();
  }

  function updatePhase2Brief() {
    const drawer = document.getElementById("phase2-drawer");
    if (!drawer || !state.manifest) return;
    drawer.classList.toggle("open", state.showBrief);
    if (!state.showBrief) return;

    const p = state.manifest.pages[state.pageIndex];
    const p2 = p.phase2 || {};
    drawer.innerHTML = `
      <div class="phase2-tag">Phase 2 Render Spec · Page ${pad2(p.page)} of ${state.manifest.totalPages}</div>
      ${p2.medium ? `<div class="phase2-row"><strong>Medium</strong>${p2.medium}</div>` : ""}
      ${p2.scale ? `<div class="phase2-row"><strong>Scale</strong>${p2.scale}</div>` : ""}
      ${p2.finish ? `<div class="phase2-row"><strong>Finish</strong>${p2.finish}</div>` : ""}
      ${p2.setting ? `<div class="phase2-row"><strong>Setting</strong>${p2.setting}</div>` : ""}
      ${p2.treatment ? `<div class="phase2-row"><strong>Notes</strong>${p2.treatment}</div>` : ""}
    `;
  }

  function updateUI() {
    document.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === state.mode);
    });
    const briefBtn = document.getElementById("btn-brief");
    if (briefBtn) briefBtn.classList.toggle("active", state.showBrief);

    const status = document.getElementById("nav-status");
    if (status && state.manifest) {
      const p = state.manifest.pages[state.pageIndex];
      const total = state.manifest.totalPages;
      const centerTag = p.isCenter ? " · CENTER" : "";
      status.textContent = `${pad2(p.page)} / ${total}${centerTag} — ${p.section || ""}`;
    }

    document.querySelectorAll("[data-jump]").forEach((pill) => {
      const target = Number(pill.dataset.jump);
      pill.classList.toggle("active", state.pageIndex + 1 === target);
    });

    renderStage();
  }

  function step(delta) {
    if (!state.manifest) return;
    if (state.mode === "scroll" || state.mode === "grid") {
      state.mode = "single";
    }
    const maxIdx = state.manifest.pages.length - 1;
    if (state.mode === "spread") {
      if (delta > 0) {
        state.pageIndex = state.pageIndex === 0 ? 1 : Math.min(maxIdx, state.pageIndex + 2);
      } else {
        state.pageIndex = state.pageIndex <= 1 ? 0 : Math.max(0, state.pageIndex - 2);
      }
    } else {
      state.pageIndex = Math.max(0, Math.min(maxIdx, state.pageIndex + delta));
    }
    updateUI();
  }

  function renderPrintBook(manifest) {
    const container = document.getElementById("print-book");
    if (!container) return;
    container.innerHTML = "";
    manifest.pages.forEach((p) => {
      container.appendChild(renderPageElement(p, manifest));
    });
  }

  async function init() {
    const configEl = document.getElementById("lookbook-config");
    const manifestUrl = configEl?.dataset.manifest || "data/lookbook-manifest.json";
    state.assetBase = configEl?.dataset.assetBase || "";

    const res = await fetch(manifestUrl);
    state.manifest = await res.json();

    // Always populate hidden print-book container so Ctrl+P / Print button outputs all 37 pages cleanly
    renderPrintBook(state.manifest);

    // If this is print.html (no interactive stage), stop here
    if (!document.getElementById("reader-stage")) {
      window.__SOL_LOOKBOOK_READY__ = true;
      return;
    }

    // Wire mode controls
    document.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.mode;
        updateUI();
      });
    });

    // Wire chapter jumps
    document.querySelectorAll("[data-jump]").forEach((pill) => {
      pill.addEventListener("click", () => {
        const targetPage = Number(pill.dataset.jump);
        state.pageIndex = Math.max(0, Math.min(state.manifest.pages.length - 1, targetPage - 1));
        if (state.mode === "grid" || state.mode === "scroll") state.mode = "single";
        updateUI();
      });
    });

    document.getElementById("btn-prev")?.addEventListener("click", () => step(-1));
    document.getElementById("btn-next")?.addEventListener("click", () => step(1));
    document.getElementById("btn-brief")?.addEventListener("click", () => {
      state.showBrief = !state.showBrief;
      updateUI();
    });
    document.getElementById("btn-print")?.addEventListener("click", () => window.print());

    // Keyboard navigation
    window.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        if (state.mode === "single" || state.mode === "spread") {
          e.preventDefault();
          step(1);
        }
      } else if (e.key === "ArrowLeft") {
        if (state.mode === "single" || state.mode === "spread") {
          e.preventDefault();
          step(-1);
        }
      }
    });

    updateUI();
    window.__SOL_LOOKBOOK_READY__ = true;
  }

  document.addEventListener("DOMContentLoaded", init);
})();
