/* ==========================================================================
   State Portal | Government of Uttar Pradesh — Interactive Logic & Animations
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // ------------------------------------------------------------------------
  // 1. Toast Helper
  // ------------------------------------------------------------------------
  const toastEl = document.getElementById("portalToast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3000);
  }

  // ------------------------------------------------------------------------
  // 2. Hero Carousel with Progress Bar & Pause/Play
  // ------------------------------------------------------------------------
  const slides = Array.from(document.querySelectorAll(".hero-slide"));
  const dots = Array.from(document.querySelectorAll(".slide-dot"));
  const prevBtn = document.getElementById("prevSlideBtn");
  const nextBtn = document.getElementById("nextSlideBtn");
  const pauseBtn = document.getElementById("pauseSlideBtn");
  const progressBar = document.getElementById("carouselProgressBar");

  let currentSlide = 0;
  let isPaused = false;
  let elapsed = 0;
  const SLIDE_DURATION = 7500;
  const TICK_MS = 100;

  function goToSlide(index) {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;
    elapsed = 0;

    slides.forEach((slide, i) => {
      const active = i === currentSlide;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === currentSlide);
    });

    if (progressBar) progressBar.style.width = "0%";
  }

  function togglePause() {
    isPaused = !isPaused;
    if (!pauseBtn) return;
    pauseBtn.setAttribute("aria-pressed", String(isPaused));
    const pauseIcon = pauseBtn.querySelector(".icon-pause");
    const playIcon = pauseBtn.querySelector(".icon-play");
    if (pauseIcon && playIcon) {
      pauseIcon.hidden = isPaused;
      playIcon.hidden = !isPaused;
    }
    showToast(isPaused ? "Slideshow paused" : "Slideshow resumed");
  }

  prevBtn?.addEventListener("click", () => goToSlide(currentSlide - 1));
  nextBtn?.addEventListener("click", () => goToSlide(currentSlide + 1));
  pauseBtn?.addEventListener("click", togglePause);
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      goToSlide(Number(dot.dataset.goto || 0));
    });
  });

  // Auto-advance timer
  setInterval(() => {
    if (isPaused || slides.length <= 1) return;
    elapsed += TICK_MS;
    if (progressBar) {
      progressBar.style.width = `${Math.min((elapsed / SLIDE_DURATION) * 100, 100)}%`;
    }
    if (elapsed >= SLIDE_DURATION) {
      goToSlide(currentSlide + 1);
    }
  }, TICK_MS);

  // Utility & Initiative Slide Shortcuts
  document.getElementById("plantationBtn")?.addEventListener("click", () => {
    goToSlide(1);
    document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
  });

  document.querySelectorAll("[data-goto-slide]").forEach((btn) => {
    btn.addEventListener("click", () => {
      goToSlide(Number(btn.dataset.gotoSlide || 0));
      document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  // ------------------------------------------------------------------------
  // 3. Scroll Reveal & Animated Stat Counters
  // ------------------------------------------------------------------------
  const revealItems = document.querySelectorAll(".reveal-on-scroll");
  const statNumbers = document.querySelectorAll(".stat-number[data-count]");
  let statsAnimated = false;

  function animateCounter(el) {
    const target = Number(el.dataset.count || 0);
    const duration = 1300;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      el.textContent = value.toLocaleString("en-IN");
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString("en-IN");
      }
    }
    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          if (!statsAnimated && entry.target.closest("#overview")) {
            statsAnimated = true;
            statNumbers.forEach(animateCounter);
          }
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  revealItems.forEach((item) => observer.observe(item));

  // ------------------------------------------------------------------------
  // 4. Overview Tabs & Service Category Filters
  // ------------------------------------------------------------------------
  const tabPills = document.querySelectorAll(".tab-pill");
  const tabPanels = document.querySelectorAll(".overview-panel");

  tabPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const targetId = `tab-${pill.dataset.tab}`;
      tabPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      tabPanels.forEach((panel) => {
        const match = panel.id === targetId;
        panel.hidden = !match;
        panel.classList.toggle("active", match);
      });
    });
  });

  const filterChips = document.querySelectorAll(".filter-chip");
  const serviceCards = document.querySelectorAll(".service-card");

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const filter = chip.dataset.filter;
      filterChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      serviceCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  // ------------------------------------------------------------------------
  // 5. Bilingual Toggle (English <-> हिन्दी संस्करण)
  // ------------------------------------------------------------------------
  const translations = {
    en: {
      govTag: "Official State Portal • Uttar Pradesh",
      portalTitle: "STATE PORTAL",
      portalSub: "GOVERNMENT OF UTTAR PRADESH",
      navHome: "HOME",
      navAbout: "ABOUT US",
      navGov: "GOVERNMENT",
      navServices: "CITIZEN SERVICES",
      navInvest: "INVEST",
      navNotice: "NOTICE BOARD",
      navKanoon: "UP KANOON",
      navContact: "CONTACT US",
      janMan: "जन-मन का संदेश",
      noticesLabel: "Notices",
      overviewTitle: "Overview of Uttar Pradesh",
      servicesTitle: "Citizen Services",
      initiativesTitle: "Key State Initiatives",
      langBtn: "हिन्दी संस्करण",
    },
    hi: {
      govTag: "आधिकारिक राज्य पोर्टल • उत्तर प्रदेश",
      portalTitle: "राज्य पोर्टल",
      portalSub: "उत्तर प्रदेश सरकार",
      navHome: "मुख्य पृष्ठ",
      navAbout: "हमारे बारे में",
      navGov: "शासन",
      navServices: "नागरिक सेवाएं",
      navInvest: "निवेश",
      navNotice: "सूचना पट्ट",
      navKanoon: "यूपी कानून",
      navContact: "संपर्क करें",
      janMan: "जन-मन का संदेश",
      noticesLabel: "सूचनाएं",
      overviewTitle: "उत्तर प्रदेश का परिचय",
      servicesTitle: "नागरिक सेवाएं",
      initiativesTitle: "प्रमुख राज्य पहल",
      langBtn: "English Version",
    },
  };

  let currentLang = "en";
  const langToggleBtn = document.getElementById("langToggleBtn");

  function applyLanguage(lang) {
    currentLang = lang;
    const dict = translations[lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) {
        if (key === "govTag") {
          el.innerHTML = `<span class="tricolor-dot" aria-hidden="true"></span> ${dict[key]}`;
        } else {
          el.textContent = dict[key];
        }
      }
    });
    if (langToggleBtn) langToggleBtn.textContent = dict.langBtn;
    document.documentElement.lang = lang;
  }

  langToggleBtn?.addEventListener("click", () => {
    const next = currentLang === "en" ? "hi" : "en";
    applyLanguage(next);
    showToast(next === "hi" ? "हिन्दी संस्करण सक्रिय किया गया" : "Switched to English Version");
  });

  document.getElementById("bhashiniBtn")?.addEventListener("click", () => {
    showToast("Bhashini AI Multilingual Voice & Text Translation Ready");
  });

  // ------------------------------------------------------------------------
  // 6. Accessibility Controls (Font Size, High Contrast, Audio, Sitemap)
  // ------------------------------------------------------------------------
  const a11yToggle = document.getElementById("a11yToggle");
  const a11yPopover = document.getElementById("a11yPopover");
  const contrastToggle = document.getElementById("contrastToggle");

  a11yToggle?.addEventListener("click", () => {
    if (!a11yPopover) return;
    const open = !a11yPopover.hidden;
    a11yPopover.hidden = open;
    a11yToggle.setAttribute("aria-expanded", String(!open));
  });

  document.querySelectorAll("[data-font]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.documentElement.setAttribute("data-font", btn.dataset.font || "md");
      document.querySelectorAll("[data-font]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  contrastToggle?.addEventListener("click", () => {
    const isHigh = document.documentElement.getAttribute("data-contrast") === "high";
    document.documentElement.setAttribute("data-contrast", isHigh ? "normal" : "high");
    contrastToggle.classList.toggle("active", !isHigh);
    contrastToggle.textContent = isHigh ? "Off" : "On";
  });

  document.getElementById("skipBtn")?.addEventListener("click", () => {
    document.getElementById("main-content")?.scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("audioBtn")?.addEventListener("click", () => {
    showToast("Screen Reader Access: Official State Portal, Government of Uttar Pradesh");
  });

  document.getElementById("sitemapBtn")?.addEventListener("click", () => {
    openModal(
      "Portal Sitemap",
      `<ul style="padding-left:18px;line-height:1.9">
        <li><a href="#top">Home &amp; Featured Campaigns</a></li>
        <li><a href="#overview">Overview of Uttar Pradesh</a></li>
        <li><a href="#leadership">State &amp; National Leadership</a></li>
        <li><a href="#services">Citizen Services (e-District, Bhulekh, FCS)</a></li>
        <li><a href="#initiatives">Key Initiatives (Yogi Ki Paati, ODOP)</a></li>
        <li><a href="#notices-section">E-Sandesh &amp; Notices</a></li>
      </ul>`
    );
  });

  // ------------------------------------------------------------------------
  // 7. Interactive Search across Portal Items
  // ------------------------------------------------------------------------
  const searchForm = document.getElementById("portalSearchForm");
  const searchInput = document.getElementById("portalSearchInput");
  const searchDropdown = document.getElementById("searchDropdown");

  const searchableItems = [
    { title: "Yogi Ki Paati (50+ Weeks)", desc: "Message to students & citizens", target: "#top" },
    { title: "CM Helpline 1076", desc: "24x7 grievance & citizen support", target: "#helpline-card" },
    { title: "Income, Caste & Domicile", desc: "e-District citizen certificates", target: "#services" },
    { title: "Bhulekh Land Records", desc: "Khatauni & Khasra verification", target: "#services" },
    { title: "Food & Ration Card (FCS)", desc: "NFSA & Ration Card status", target: "#services" },
    { title: "UP Scholarship Portal", desc: "Student scholarship registration", target: "#services" },
    { title: "UP Kanoon & e-Gazette", desc: "State Acts & notifications", target: "#kanoon" },
    { title: "Vriksharopan Maha Abhiyan 2025", desc: "35+ Crore plantation drive", target: "#initiatives" },
    { title: "E-Sandesh Notices", desc: "Latest weekly official newsletters", target: "#notices-section" },
  ];

  function renderSearch(query) {
    if (!searchDropdown) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      searchDropdown.hidden = true;
      return;
    }
    const matches = searchableItems.filter(
      (item) => item.title.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q)
    );
    if (!matches.length) {
      searchDropdown.innerHTML = `<div class="search-result-item"><strong>No matching services</strong><span>Try "Bhulekh", "1076", or "Paati"</span></div>`;
    } else {
      searchDropdown.innerHTML = matches
        .slice(0, 5)
        .map(
          (m) =>
            `<button type="button" class="search-result-item" data-target="${m.target}"><strong>${m.title}</strong><span>${m.desc}</span></button>`
        )
        .join("");
    }
    searchDropdown.hidden = false;
  }

  searchInput?.addEventListener("input", (e) => renderSearch(e.target.value));
  searchForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    renderSearch(searchInput?.value || "");
  });

  searchDropdown?.addEventListener("click", (e) => {
    const btn = e.target.closest(".search-result-item[data-target]");
    if (!btn) return;
    searchDropdown.hidden = true;
    document.querySelector(btn.dataset.target)?.scrollIntoView({ behavior: "smooth" });
  });

  document.addEventListener("click", (e) => {
    if (searchDropdown && !e.target.closest("#portalSearchForm")) {
      searchDropdown.hidden = true;
    }
    if (a11yPopover && !e.target.closest(".a11y-dropdown-wrap")) {
      a11yPopover.hidden = true;
    }
  });

  // ------------------------------------------------------------------------
  // 8. Mobile Navigation & Dropdowns
  // ------------------------------------------------------------------------
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mainNav = document.getElementById("mainNav");

  mobileMenuBtn?.addEventListener("click", () => {
    const open = mainNav?.classList.toggle("open");
    mobileMenuBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });

  document.querySelectorAll(".dropdown-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const parent = trigger.closest(".nav-item");
      const wasOpen = parent?.classList.contains("open");
      document.querySelectorAll(".nav-item.open").forEach((el) => el.classList.remove("open"));
      if (parent && !wasOpen) parent.classList.add("open");
    });
  });

  // ------------------------------------------------------------------------
  // 9. Reusable Modal (Yogi Ki Paati / E-Sandesh Notices / CM Helpline 1076)
  // ------------------------------------------------------------------------
  const modal = document.getElementById("portalModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalContent = document.getElementById("modalContent");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalBackdrop = document.getElementById("modalBackdrop");

  function openModal(title, html) {
    if (!modal || !modalTitle || !modalContent) return;
    modalTitle.textContent = title;
    modalContent.innerHTML = html;
    modal.hidden = false;
    modalCloseBtn?.focus();
  }

  function closeModal() {
    if (modal) modal.hidden = true;
  }

  modalCloseBtn?.addEventListener("click", closeModal);
  modalBackdrop?.addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  const paatiLetterHTML = `
    <p style="font-family:var(--font-hi);font-weight:700;color:#c2410c;margin-top:0">
      संकल्प • संवाद • संवेदना (50+ सप्ताह विशेष)
    </p>
    <p style="font-family:var(--font-hi);font-size:1.04rem;line-height:1.75;background:#fff7ed;padding:14px 16px;border-left:4px solid #ea580c;border-radius:8px;">
      “बच्चों, मोबाइल आपका मूल्यवान समय चुरा लेता है और आपको पता ही नहीं चलता। इसके स्थान पर कोई रुचि विकसित करें। पुस्तकों से मित्रता करें।”
    </p>
    <p style="color:#475569;font-size:0.92rem;line-height:1.65;">
      In this 50+ week edition of <strong>Yogi Ki Paati</strong>, Hon'ble Chief Minister Shri Yogi Adityanath encourages students and young citizens across Uttar Pradesh to reduce excessive screen time, cultivate creative hobbies, and build lifelong friendships with books.
    </p>
    <p style="font-family:var(--font-hi);font-weight:800;text-align:right;margin-bottom:0">— योगी आदित्यनाथ</p>
  `;

  document.getElementById("openPaatiModal")?.addEventListener("click", () => {
    openModal("योगी की पाती • जन-मन का संदेश", paatiLetterHTML);
  });
  document.getElementById("openPaatiFromCard")?.addEventListener("click", () => {
    openModal("योगी की पाती • जन-मन का संदेश", paatiLetterHTML);
  });

  document.querySelectorAll(".ticker-item").forEach((item) => {
    item.addEventListener("click", () => {
      const noticeName = item.dataset.notice || item.textContent;
      openModal(
        noticeName,
        `<p style="color:#334155;line-height:1.7">
          Official weekly bulletin published by the <strong>Department of Information &amp; Public Relations (DIPR), Government of Uttar Pradesh</strong>.
        </p>
        <p style="color:#475569;font-size:0.9rem">
          Highlights include state cabinet decisions, citizen welfare updates, district development milestones, and public notices for <strong>${noticeName}</strong>.
        </p>`
      );
    });
  });

  document.getElementById("cmHelplineBtn")?.addEventListener("click", () => {
    openModal(
      "CM Helpline — 1076",
      `<p style="font-size:1rem;font-weight:700;color:#ea580c;margin-top:0">Toll-Free 24×7 Citizen Grievance Support</p>
       <p style="color:#334155;line-height:1.65">
         Citizens of Uttar Pradesh can register complaints, track grievance resolution status, and receive direct departmental follow-up by dialing <strong>1076</strong> from any mobile or landline.
       </p>
       <div style="background:#fff7ed;border:1px solid #fed7aa;padding:12px 14px;border-radius:10px;font-size:0.88rem">
         <strong>Helpline Number:</strong> 1076 (Toll Free)<br/>
         <strong>Portal Integration:</strong> Jan Sunwai (IGRS) • Real-Time SMS Alerts
       </div>`
    );
  });

  // ------------------------------------------------------------------------
  // 10. Scroll-to-Top Floating Button
  // ------------------------------------------------------------------------
  const scrollTopBtn = document.getElementById("scrollTopBtn");
  window.addEventListener("scroll", () => {
    if (!scrollTopBtn) return;
    scrollTopBtn.hidden = window.scrollY < 320;
  });
  scrollTopBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});
