/* scroll atmosphere + reveal */
(function () {
  const grid = document.getElementById("bg-grid");
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        if (grid) {
          grid.style.setProperty("--scroll-y", `${y * -0.12}px`);
        }
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const reveals = document.querySelectorAll(".reveal");

  function revealNearby() {
    const vh = window.innerHeight || 800;
    reveals.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 300) {
        el.classList.add("in");
      }
    });
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "300px 0px 300px 0px", threshold: 0.01 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  revealNearby();
  window.addEventListener("load", revealNearby);
  window.addEventListener("resize", revealNearby, { passive: true });

  const modal = document.getElementById("valor-modal");
  const openBtn = document.getElementById("valor-open");
  const closeBtn = document.getElementById("valor-close");

  function openValor() {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (closeBtn) closeBtn.focus();
  }

  function closeValor() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (openBtn) openBtn.focus();
  }

  if (openBtn) openBtn.addEventListener("click", openValor);
  if (closeBtn) closeBtn.addEventListener("click", closeValor);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeValor();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeValor();
  });

  /* copy button feedback */
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-copy-target");
      const targetEl = targetId ? document.getElementById(targetId) : null;
      const textToCopy = targetEl ? (targetEl.value || targetEl.textContent) : btn.getAttribute("data-copy");
      if (textToCopy) {
        const text = textToCopy.trim();
        const showCopied = () => {
          const original = btn.textContent;
          btn.textContent = "copied!";
          btn.style.background = "#8b5cf6";
          btn.style.color = "#ffffff";
          setTimeout(() => {
            btn.textContent = original;
            btn.style.background = "";
            btn.style.color = "";
          }, 2000);
        };
        const fallbackCopy = () => {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          let ok = false;
          try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
          ta.remove();
          if (ok) showCopied();
          else btn.textContent = "select text";
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(showCopied).catch(fallbackCopy);
        } else {
          fallbackCopy();
        }
      }
    });
  });

  /* hydra interactive tab switcher with ARIA state sync & keyboard navigation */
  const tabBtns = Array.from(document.querySelectorAll('.hydra-tab-btn'));
  const tabPanels = Array.from(document.querySelectorAll('.hydra-tab-panel'));
  if (tabBtns.length > 0 && tabPanels.length > 0) {
    function activateTab(btn, focusBtn) {
      const targetTab = btn.getAttribute('data-tab');
      tabBtns.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('active', isCurrent);
        b.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
        b.setAttribute('tabindex', isCurrent ? '0' : '-1');
      });
      tabPanels.forEach((p) => {
        const isTarget = p.id === targetTab;
        p.classList.toggle('active', isTarget);
        p.hidden = !isTarget;
      });
      if (focusBtn) btn.focus();
    }

    tabBtns.forEach((btn, idx) => {
      const isInitial = btn.classList.contains('active') || idx === 0;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', isInitial ? 'true' : 'false');
      btn.setAttribute('tabindex', isInitial ? '0' : '-1');
      btn.addEventListener('click', () => activateTab(btn, false));
      btn.addEventListener('keydown', (e) => {
        let nextIdx = null;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabBtns.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabBtns.length) % tabBtns.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabBtns.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          activateTab(tabBtns[nextIdx], true);
        }
      });
    });
  }

})();
