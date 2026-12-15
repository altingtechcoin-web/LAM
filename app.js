/* ==========================================================================
   LAM Apparel — Shared Header, Live Overrides, Scroll Reveals & Modals
   ========================================================================== */

(function () {
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const navLinks = document.querySelector("[data-nav-links]");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.addEventListener("click", (e) => {
      if (e.target.closest("a") && navLinks.classList.contains("open")) {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Smooth scrolled header state (RAF-throttled)
  if (header) {
    let scrollTicking = false;
    const syncHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
      scrollTicking = false;
    };
    syncHeader();
    window.addEventListener(
      "scroll",
      () => {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(syncHeader);
        }
      },
      { passive: true }
    );
  }

  // Highlight active page or hash in nav
  const path = window.location.pathname.split("/").pop() || "index.html";
  const initialHash = window.location.hash || "#home";
  document.querySelectorAll("[data-nav-links] a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === path || ((path === "index.html" || path === "") && href === initialHash)) {
      link.classList.add("active");
    }
  });

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  window.escapeLAMHTML = escapeHTML;

  // Sync Admin overrides (every small site text, list, print method & contact detail) onto DOM
  window.applyLAMSiteOverrides = function () {
    if (!window.LAM_DATA || !window.LAM_DATA.site) return;
    const site = window.LAM_DATA.site;

    document.querySelectorAll(".brand-mark__logo").forEach((el) => {
      if (site.brandName) el.textContent = site.brandName;
    });
    document.querySelectorAll(".brand-mark__tag").forEach((el) => {
      if (site.tagline && path !== "admin.html") el.textContent = site.tagline;
    });

    if (path !== "admin.html") {
      const bar = document.querySelector(".announcement-bar");
      if (bar && site.announcement) bar.textContent = site.announcement;
    }

    document.querySelectorAll("[data-site-text]").forEach((el) => {
      const key = el.getAttribute("data-site-text");
      if (key && typeof site[key] === "string") {
        el.textContent = site[key];
      }
    });

    document.querySelectorAll("[data-site-list]").forEach((el) => {
      const key = el.getAttribute("data-site-list");
      if (key && Array.isArray(site[key])) {
        el.innerHTML = site[key].map((item) => `<li>${escapeHTML(item)}</li>`).join("");
      }
    });

    // Update footer Print Capabilities & Studio Contact lists
    document.querySelectorAll(".footer-title").forEach((titleEl) => {
      const heading = titleEl.textContent.trim().toLowerCase();
      const list = titleEl.nextElementSibling;
      if (!list || !list.classList.contains("footer-list")) return;

      if (heading === "print capabilities" && Array.isArray(window.LAM_DATA.printMethods)) {
        list.innerHTML = window.LAM_DATA.printMethods
          .map((m) => `<li>${escapeHTML(m.name)}</li>`)
          .join("");
      }

      if (heading === "studio contact") {
        const cleanPhone = (site.phone || "").replace(/\s+/g, "");
        list.innerHTML = `
          <li>${escapeHTML(site.email)}</li>
          <li><a href="tel:${escapeHTML(cleanPhone)}">${escapeHTML(site.phone)}</a></li>
          <li>${escapeHTML(site.hours)}</li>
        `;
      }
    });

    const footerBlurb = document.querySelector("[data-footer-blurb]");
    if (footerBlurb && site.footerBlurb) {
      footerBlurb.textContent = site.footerBlurb;
    }

    const copyrightEl = document.querySelector("[data-footer-copyright]");
    if (copyrightEl && site.copyrightText) {
      copyrightEl.textContent = site.copyrightText;
    }

    document.querySelectorAll("[data-lets-talk]").forEach((btn) => {
      if (site.letsTalkCta) btn.textContent = site.letsTalkCta;
    });
    document.querySelectorAll("[data-ask-quote]").forEach((btn) => {
      if (site.quoteCta) btn.textContent = site.quoteCta;
    });

    // Visible Admin button in footer bottom (locked behind sign-in at admin.html)
    const footerBottom = document.querySelector(".footer-bottom");
    if (footerBottom && path !== "admin.html" && !footerBottom.querySelector('a[href="admin.html"]')) {
      const adminBtn = document.createElement("a");
      adminBtn.href = "admin.html";
      adminBtn.textContent = "Admin";
      adminBtn.className = "btn btn-outline btn-sm";
      adminBtn.style.color = "#ded9cf";
      adminBtn.style.borderColor = "rgba(255,255,255,0.28)";
      footerBottom.appendChild(adminBtn);
    }
  };

  // Scroll Reveal Observer
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let revealObserver = null;

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -36px 0px" }
    );
  }

  window.refreshLAMReveals = function () {
    const targets = document.querySelectorAll("[data-reveal]:not(.is-revealed)");
    targets.forEach((el, idx) => {
      const customDelay = el.getAttribute("data-reveal-delay");
      if (customDelay) {
        el.style.setProperty("--reveal-delay", `${customDelay}ms`);
      } else if (el.parentElement && el.parentElement.matches(".grid-2, .grid-3, .grid-4")) {
        const siblings = Array.from(el.parentElement.children);
        const siblingIndex = siblings.indexOf(el);
        el.style.setProperty("--reveal-delay", `${Math.min(siblingIndex * 75, 300)}ms`);
      } else {
        el.style.setProperty("--reveal-delay", `${Math.min(idx * 25, 120)}ms`);
      }

      if (revealObserver) {
        revealObserver.observe(el);
      } else {
        el.classList.add("is-revealed");
      }
    });
  };

  window.pulseElement = function (el, className = "garment-pop") {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      window.applyLAMSiteOverrides();
      window.refreshLAMReveals();
    });
  } else {
    window.applyLAMSiteOverrides();
    window.refreshLAMReveals();
  }

  // Reusable modal helper
  window.openLAMModal = function (title, bodyHTML) {
    let backdrop = document.getElementById("lam-modal-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "lam-modal-backdrop";
      backdrop.className = "modal-backdrop";
      backdrop.innerHTML = `
        <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="lam-modal-title">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:1rem;">
            <h3 id="lam-modal-title" class="display-md"></h3>
            <button type="button" class="btn btn-ghost btn-sm" data-modal-close aria-label="Close modal">Close</button>
          </div>
          <div id="lam-modal-body"></div>
        </div>`;
      document.body.appendChild(backdrop);

      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop || e.target.closest("[data-modal-close]")) {
          backdrop.classList.remove("open");
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && backdrop.classList.contains("open")) {
          backdrop.classList.remove("open");
        }
      });
    }

    backdrop.querySelector("#lam-modal-title").textContent = title;
    backdrop.querySelector("#lam-modal-body").innerHTML = bodyHTML;
    requestAnimationFrame(() => backdrop.classList.add("open"));
  };

  window.closeLAMModal = function () {
    const backdrop = document.getElementById("lam-modal-backdrop");
    if (backdrop) backdrop.classList.remove("open");
  };

  // "Get a Quote" header modal handler
  document.addEventListener("click", (e) => {
    const quoteTrigger = e.target.closest("[data-ask-quote]");
    if (!quoteTrigger) return;
    e.preventDefault();

    const data = window.LAM_DATA || {};
    const site = data.site || {};
    const methods = Array.isArray(data.printMethods) ? data.printMethods : [];
    const phone = site.phone || "7019344158";
    const cleanPhone = String(phone).replace(/\s+/g, "");

    const methodOpts = methods
      .map((m) => `<option value="${escapeHTML(m.name)}">${escapeHTML(m.name)}</option>`)
      .join("");

    window.openLAMModal("Ask for a Quote", `
      <p style="color:var(--ink-muted);margin-top:0;">
        Tell us what garments, quantities, and printing method you need, and we'll send your custom quote.
      </p>
      <form id="header-quote-form">
        <div class="form-grid">
          <div class="form-group">
            <label for="hq-name">Your Name</label>
            <input id="hq-name" type="text" class="form-control" placeholder="Full name or brand" required />
          </div>
          <div class="form-group">
            <label for="hq-contact">Phone or Email</label>
            <input id="hq-contact" type="text" class="form-control" placeholder="e.g., 7019344158 or email" required />
          </div>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label for="hq-garment">Type of Garment</label>
            <input id="hq-garment" type="text" class="form-control" placeholder="e.g., Oversized T-shirts, Hoodies, Polos, Uniforms..." required />
          </div>
          <div class="form-group">
            <label for="hq-qty">Quantity</label>
            <input id="hq-qty" type="number" min="1" value="25" class="form-control" required />
          </div>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label for="hq-method">Print / Cutting Method</label>
            <select id="hq-method" class="form-control">
              ${methodOpts}
              <option value="Ready-Made (No Print)">Ready-Made (No Print)</option>
            </select>
          </div>
          <div class="form-group">
            <label for="hq-design">Design Option</label>
            <select id="hq-design" class="form-control">
              <option value="Client Artwork">I will provide my own logo / design</option>
              <option value="LAM Design">Ask LAM to create the design</option>
              <option value="Ready-Made Only">Ready-made only</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label for="hq-notes">Colours, Sizes &amp; Notes</label>
          <textarea id="hq-notes" class="form-control" placeholder="Share garment colours, print placements, or target date..."></textarea>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <a href="tel:${escapeHTML(cleanPhone)}" class="btn btn-outline btn-sm">Call ${escapeHTML(phone)}</a>
          <button type="submit" class="btn btn-accent btn-sm">Request Quote</button>
        </div>
      </form>
    `);

    const qForm = document.getElementById("header-quote-form");
    if (qForm) {
      qForm.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const name = document.getElementById("hq-name").value.trim();
        const contact = document.getElementById("hq-contact").value.trim();
        const garment = document.getElementById("hq-garment").value.trim();
        const qty = document.getElementById("hq-qty").value;
        const method = document.getElementById("hq-method").value;
        const design = document.getElementById("hq-design").value;

        document.getElementById("lam-modal-body").innerHTML = `
          <div class="notice-banner" style="margin-bottom:1rem;">
            <strong>Quote request received, ${escapeHTML(name)}!</strong><br />
            We'll prepare your estimate and reply via <strong>${escapeHTML(contact)}</strong>.
          </div>
          <div class="summary-box">
            <div class="summary-row"><span>Garment</span><strong>${escapeHTML(garment)}</strong></div>
            <div class="summary-row"><span>Quantity</span><strong>${escapeHTML(qty)} pcs</strong></div>
            <div class="summary-row"><span>Method</span><strong>${escapeHTML(method)}</strong></div>
            <div class="summary-row"><span>Design</span><strong>${escapeHTML(design)}</strong></div>
          </div>
          <div style="text-align:right;">
            <button type="button" class="btn btn-primary btn-sm" onclick="window.closeLAMModal()">Done</button>
          </div>`;
      });
    }
  });

  // "Let's Talk" header modal handler
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-lets-talk]");
    if (!trigger) return;
    e.preventDefault();
    const site = (window.LAM_DATA && window.LAM_DATA.site) || {};
    const phone = site.phone || "7019344158";
    const email = site.email || "arjun@lamapparel.in";
    const hours = site.hours || "Mon–Fri · 9:00–18:00";
    const cleanPhone = String(phone).replace(/\s+/g, "");

    window.openLAMModal("Let's Talk", `
      <p style="color:var(--ink-muted);margin-top:0;">
        Reach out directly by phone or email, or leave us a quick message about ready-made pieces or custom printing.
      </p>
      <div class="summary-box">
        <div class="summary-row"><span>Mobile / WhatsApp</span><strong><a href="tel:${escapeHTML(cleanPhone)}" style="text-decoration:underline;color:var(--accent);">${escapeHTML(phone)}</a></strong></div>
        <div class="summary-row"><span>Email</span><strong><a href="mailto:${escapeHTML(email)}" style="text-decoration:underline;">${escapeHTML(email)}</a></strong></div>
        <div class="summary-row"><span>Studio Hours</span><strong>${escapeHTML(hours)}</strong></div>
      </div>
      <form id="lets-talk-form">
        <div class="form-grid">
          <div class="form-group">
            <label for="lt-name">Your Name</label>
            <input id="lt-name" type="text" class="form-control" placeholder="Your name" required />
          </div>
          <div class="form-group">
            <label for="lt-contact">Phone or Email</label>
            <input id="lt-contact" type="text" class="form-control" placeholder="e.g., 7019344158 or email" required />
          </div>
        </div>
        <div class="form-group">
          <label for="lt-topic">What can we help with?</label>
          <select id="lt-topic" class="form-control">
            <option>Custom Printing (Own Logo / Design)</option>
            <option>Custom Design + Printing by LAM</option>
            <option>Ready-Made Collections</option>
            <option>DTF / Vinyl / Sublimation / Screen / Acrylic Laser</option>
          </select>
        </div>
        <div class="form-group">
          <label for="lt-msg">Message</label>
          <textarea id="lt-msg" class="form-control" placeholder="Share what garments, quantities, or ideas you have in mind..." required></textarea>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <a href="tel:${escapeHTML(cleanPhone)}" class="btn btn-outline btn-sm">Call ${escapeHTML(phone)}</a>
          <button type="submit" class="btn btn-accent btn-sm">Send Message</button>
        </div>
      </form>
    `);

    const form = document.getElementById("lets-talk-form");
    if (form) {
      form.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const name = document.getElementById("lt-name").value.trim();
        const contact = document.getElementById("lt-contact").value.trim();
        document.getElementById("lam-modal-body").innerHTML = `
          <div class="notice-banner">
            <strong>Thanks, ${escapeHTML(name)}!</strong><br />
            We've noted your inquiry and will reach back out via <strong>${escapeHTML(contact)}</strong>. For urgent requests, call <a href="tel:${escapeHTML(cleanPhone)}" style="text-decoration:underline;">${escapeHTML(phone)}</a>.
          </div>
          <div style="text-align:right;margin-top:1rem;">
            <button type="button" class="btn btn-primary btn-sm" onclick="window.closeLAMModal()">Done</button>
          </div>`;
      });
    }
  });
})();
