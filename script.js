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
      govTag: "Official Dept. of Questionable Productivity • UI-Saster",
      portalTitle: "UI-Saster 🤡",
      portalSub: "Making productivity unnecessarily complicated since today.",
      navHome: "HOME",
      navAbout: "TASK VAULT",
      navGov: "PANIC DEPT",
      navServices: "QUICK EXCUSES",
      navNotice: "NOTICE BOARD",
      navKanoon: "TASK LAWS",
      navContact: "HELP!!",
      janMan: "जन-मन का टास्क संदेश",
      noticesLabel: "Notices",
      overviewTitle: "🔥 THE TASK DISASTER ZONE 🔥",
      servicesTitle: "🏛️ Department of Instant Chores (Click to Add!)",
      initiativesTitle: "📜 Sacred Laws of UI-Saster",
      langBtn: "हिन्दी संस्करण",
    },
    hi: {
      govTag: "संदिग्ध उत्पादकता विभाग • UI-Saster",
      portalTitle: "UI-Saster 🤡",
      portalSub: "आज से उत्पादकता को अनावश्यक रूप से जटिल बनाते हुए।",
      navHome: "मुख्य पृष्ठ",
      navAbout: "टास्क तिजोरी",
      navGov: "हड़कंप विभाग",
      navServices: "तुरंत बहाने",
      navNotice: "सूचना पट्ट",
      navKanoon: "टास्क कानून",
      navContact: "बचाओ!!",
      janMan: "जन-मन का टास्क संदेश",
      noticesLabel: "सूचनाएं",
      overviewTitle: "🔥 कार्य आपदा क्षेत्र 🔥",
      servicesTitle: "🏛️ तुरंत काम विभाग (जोड़ने के लिए क्लिक करें!)",
      initiativesTitle: "📜 UI-Saster के पवित्र नियम",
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
    { title: "Task Disaster Zone (Add / Filter Tasks)", desc: "Manage your doomed tasks", target: "#task-manager" },
    { title: "Productivity Meter™", desc: "Check how much you're avoiding work", target: "#leadership" },
    { title: "GIVE ME MOTIVATION", desc: "Questionable pep talks on demand", target: "#motivationBtn" },
    { title: "SURPRISE ME", desc: "Harmless UI chaos button", target: "#surpriseBtn" },
    { title: "CM Panic Helpline 1076", desc: "24x7 emotional task support", target: "#helpline-card" },
    { title: "Department of Instant Chores", desc: "One-click funny preset tasks", target: "#services" },
    { title: "Sacred Laws of UI-Saster", desc: "Comic Sans & localStorage decrees", target: "#initiatives" },
    { title: "Chaos Notices Ticker", desc: "Official procrastination bulletins", target: "#notices-section" },
  ];

  function renderSearch(query) {
    if (!searchDropdown) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      searchDropdown.hidden = true;
      return;
    }
    const taskMatches = (typeof tasks !== "undefined" ? tasks : [])
      .filter((t) => t.text.toLowerCase().includes(q))
      .map((t) => ({
        title: `Task: ${t.text}`,
        desc: t.completed ? "Completed miracle" : "Still panicking (Pending)",
        target: "#task-manager",
      }));
    const matches = [...taskMatches, ...searchableItems].filter(
      (item) => item.title.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q)
    );
    if (!matches.length) {
      searchDropdown.innerHTML = `<div class="search-result-item"><strong>Nothing found (just like your motivation)</strong><span>Try "task", "motivation", or "1076"</span></div>`;
    } else {
      searchDropdown.innerHTML = matches
        .slice(0, 6)
        .map(
          (m) =>
            `<button type="button" class="search-result-item" data-target="${m.target}"><strong>${escapeHtml(m.title)}</strong><span>${escapeHtml(m.desc)}</span></button>`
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
      संकल्प • टालमटोल • संवेदना (UI-Saster Official Decree)
    </p>
    <p style="font-family:var(--font-hi);font-size:1.04rem;line-height:1.75;background:#fff7ed;padding:14px 16px;border-left:4px solid #ea580c;border-radius:8px;">
      “बच्चों, टालमटोल आपका मूल्यवान समय चुरा लेता है... पर ठीक है, कम से कम यहाँ एक टास्क तो लिख ही दो।”
    </p>
    <p style="color:#475569;font-size:0.92rem;line-height:1.65;">
      <strong>Official Order #420-UI:</strong> Every citizen visiting <strong>UI-Saster</strong> must add at least one task, celebrate excessively with confetti upon completion, and accept that Comic Sans is legally binding here.
    </p>
    <p style="font-family:var(--font-hi);font-weight:800;text-align:right;margin-bottom:0">— श्री टास्क अधिकारी (UI-Saster)</p>
  `;

  document.getElementById("openPaatiModal")?.addEventListener("click", () => {
    openModal("UI-Saster की पाती • Official Chaos Decree", paatiLetterHTML);
  });
  document.getElementById("openPaatiFromCard")?.addEventListener("click", () => {
    openModal("UI-Saster की पाती • Official Chaos Decree", paatiLetterHTML);
  });

  document.querySelectorAll(".ticker-item").forEach((item) => {
    item.addEventListener("click", () => {
      const noticeName = item.dataset.notice || item.textContent;
      openModal(
        "🚨 Official Chaos Bulletin",
        `<p style="color:#334155;line-height:1.7;font-family:'Comic Sans MS',cursive">
          <strong>${escapeHtml(noticeName)}</strong>
        </p>
        <p style="color:#475569;font-size:0.9rem">
          Issued by the <strong>Department of Questionable Productivity (UI-Saster)</strong>. Please return to your task list immediately or press "GIVE ME MOTIVATION" for unsolicited advice.
        </p>`
      );
    });
  });

  document.getElementById("cmHelplineBtn")?.addEventListener("click", () => {
    openModal(
      "📞 CM Panic Helpline — 1076",
      `<p style="font-size:1rem;font-weight:700;color:#ea580c;margin-top:0;font-family:'Comic Sans MS',cursive">Toll-Free 24×7 Deadline Emotional Support</p>
       <p style="color:#334155;line-height:1.65">
         Staring at 19 overdue tasks? Our trained procrastination officers advise:
       </p>
       <div style="background:#fff7ed;border:2px dashed #ea580c;padding:12px 14px;border-radius:10px;font-size:0.9rem">
         1. Pick the easiest task.<br/>
         2. Finish it.<br/>
         3. Watch the confetti and pretend you're productive!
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

  // ------------------------------------------------------------------------
  // 11. UI-Saster Task Management System (localStorage + Funny Interactions)
  // ------------------------------------------------------------------------
  const STORAGE_KEY = "ui_saster_tasks_v1";

  const addMessages = [
    "Another victim has entered the list!",
    "Your productivity era begins... maybe.",
    "Task successfully added. Your problems remain.",
    "Bold of you to assume you'll do this today.",
    "Added! Future-you is already sighing.",
  ];

  const completeMessages = [
    "WOW! YOU ACTUALLY DID IT!",
    "PRODUCTIVITY DETECTED!",
    "ONE LESS REASON TO PANIC!",
    "LEGENDARY BEHAVIOUR!",
    "SOMEONE CALL THE PRESS! A TASK WAS COMPLETED!",
  ];

  const undoMessages = [
    "Wait, you didn't actually finish it? Un-completed!",
    "Plot twist: the task has returned from the dead.",
    "Sneaky undo detected. Back to the panic pile!",
  ];

  const deleteMessages = [
    "Task eliminated.",
    "Gone. Just like your motivation.",
    "We don't ask questions here.",
    "Deleted! If you can't see it, it doesn't exist.",
  ];

  const motivationQuotes = [
    "You can do it. Probably.",
    "Dream big. Start tomorrow.",
    "Your future self is judging you.",
    "Stop scrolling. Oh wait, you're using this app.",
    "Due tomorrow? Sounds like a problem for tomorrow-you.",
    "Even a broken clock finishes two things a day.",
    "Do one tiny task and then reward yourself with 4 hours of rest.",
  ];

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        const starter = [
          {
            id: "seed-1",
            text: "Add my first real task (and feel proud)",
            priority: "normal",
            completed: false,
            createdAt: "Today",
          },
          {
            id: "seed-2",
            text: "Stare at this terribly awesome UI",
            priority: "later",
            completed: true,
            createdAt: "Today",
          },
        ];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(starter));
        return starter;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      showToast("Could not save to localStorage (storage full or disabled)");
    }
  }

  let tasks = loadTasks();
  let currentFilter = "all";
  let lastCelebratedId = null;

  const taskForm = document.getElementById("taskForm");
  const taskInput = document.getElementById("taskInput");
  const taskPriority = document.getElementById("taskPriority");
  const taskListEl = document.getElementById("taskList");
  const emptyStateEl = document.getElementById("taskEmptyState");
  const emptyStateMsg = document.getElementById("emptyStateMsg");
  const clearCompletedBtn = document.getElementById("clearCompletedBtn");
  const filterTabBtns = document.querySelectorAll("[data-task-filter]");

  const reactionBanner = document.getElementById("reactionBanner");
  const reactionEmoji = document.getElementById("reactionEmoji");
  const reactionText = document.getElementById("reactionText");

  const totalEl = document.getElementById("totalTasksCount");
  const pendingEl = document.getElementById("pendingTasksCount");
  const completedEl = document.getElementById("completedTasksCount");
  const percentEl = document.getElementById("productivityPercent");
  const rankEl = document.getElementById("productivityRank");
  const fillEl = document.getElementById("productivityFill");
  const filterAllEl = document.getElementById("filterCountAll");
  const filterPendingEl = document.getElementById("filterCountPending");
  const filterCompletedEl = document.getElementById("filterCountCompleted");

  function setReaction(emoji, message) {
    if (reactionEmoji) reactionEmoji.textContent = emoji;
    if (reactionText) reactionText.textContent = message;
    if (reactionBanner) {
      reactionBanner.classList.remove("pop");
      void reactionBanner.offsetWidth;
      reactionBanner.classList.add("pop");
    }
    showToast(`${emoji} ${message}`);
  }

  // Confetti Animation (Canvas-based, non-blocking)
  const confettiCanvas = document.getElementById("confettiCanvas");
  const confettiCtx = confettiCanvas ? confettiCanvas.getContext("2d") : null;
  let confettiParticles = [];
  let confettiAnimId = null;

  function resizeConfettiCanvas() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfettiCanvas();
  window.addEventListener("resize", resizeConfettiCanvas);

  function launchConfetti(count = 75) {
    if (!confettiCtx || !confettiCanvas) return;
    const colors = ["#ea580c", "#facc15", "#22c55e", "#ec4899", "#3b82f6", "#ffffff"];
    for (let i = 0; i < count; i++) {
      confettiParticles.push({
        x: Math.random() * confettiCanvas.width,
        y: -10 - Math.random() * 80,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 6,
        vx: (Math.random() - 0.5) * 6,
        vy: 3 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        color: colors[i % colors.length],
        life: 110 + Math.random() * 40,
      });
    }
    if (!confettiAnimId) {
      confettiAnimId = requestAnimationFrame(stepConfetti);
    }
  }

  function stepConfetti() {
    if (!confettiCtx || !confettiCanvas) return;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiParticles = confettiParticles.filter((p) => p.life > 0 && p.y < confettiCanvas.height + 20);
    confettiParticles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      p.life -= 1;
      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      confettiCtx.restore();
    });
    if (confettiParticles.length > 0) {
      confettiAnimId = requestAnimationFrame(stepConfetti);
    } else {
      confettiAnimId = null;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  function updateProductivityCounter() {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

    if (totalEl) totalEl.textContent = String(total);
    if (pendingEl) pendingEl.textContent = String(pending);
    if (completedEl) completedEl.textContent = String(completed);
    if (percentEl) percentEl.textContent = `${pct}%`;
    if (fillEl) fillEl.style.width = `${pct}%`;

    if (filterAllEl) filterAllEl.textContent = String(total);
    if (filterPendingEl) filterPendingEl.textContent = String(pending);
    if (filterCompletedEl) filterCompletedEl.textContent = String(completed);

    let rank = "🤡 Certified Couch Potato";
    if (total === 0) rank = "🦥 Suspiciously Empty List";
    else if (pct === 100) rank = "🧙‍♂️ Supreme Task Wizard!";
    else if (pct >= 70) rank = "🔥 Dangerous Levels of Focus";
    else if (pct >= 40) rank = "⚡ Trying Their Best™";
    else if (pct > 0) rank = "🐢 Moving at Glacial Speed";

    if (rankEl) rankEl.textContent = rank;
  }

  function getPriorityLabel(priority) {
    if (priority === "urgent") return `<span class="priority-pill priority-urgent">🚨 SEND HELP</span>`;
    if (priority === "later") return `<span class="priority-pill priority-later">🦥 Someday</span>`;
    return `<span class="priority-pill priority-normal">🤷 Casual Panic</span>`;
  }

  function renderTasks() {
    if (!taskListEl) return;
    updateProductivityCounter();

    const filtered = tasks.filter((task) => {
      if (currentFilter === "pending") return !task.completed;
      if (currentFilter === "completed") return task.completed;
      return true;
    });

    if (!filtered.length) {
      taskListEl.innerHTML = "";
      if (emptyStateEl) {
        emptyStateEl.hidden = false;
        if (emptyStateMsg) {
          emptyStateMsg.textContent =
            currentFilter === "completed"
              ? "Zero completed tasks. Not even one? Click a circle above when you finish something!"
              : currentFilter === "pending"
              ? "Zero pending tasks! Either you are a superhero or you deleted everything."
              : "No tasks yet! Add a doomed responsibility above.";
        }
      }
      return;
    }

    if (emptyStateEl) emptyStateEl.hidden = true;

    taskListEl.innerHTML = filtered
      .map((task) => {
        const celebrated = task.id === lastCelebratedId ? "just-celebrated" : "";
        return `
          <li class="task-card ${task.completed ? "is-completed" : ""} ${celebrated}" data-id="${escapeHtml(task.id)}">
            <div class="task-left">
              <button
                type="button"
                class="task-toggle-btn"
                data-action="toggle"
                aria-label="${task.completed ? "Undo completion for" : "Mark completed"} ${escapeHtml(task.text)}"
                title="${task.completed ? "Undo completion" : "Mark completed"}"
              >
                ${task.completed ? "✓" : ""}
              </button>
              <div class="task-meta-wrap">
                <span class="task-title">${escapeHtml(task.text)}</span>
                <div class="task-badges">
                  ${getPriorityLabel(task.priority)}
                  <span class="task-time">Added: ${escapeHtml(task.createdAt || "Today")}</span>
                </div>
              </div>
            </div>
            <div class="task-actions">
              ${
                task.completed
                  ? `<button type="button" class="task-undo-label" data-action="toggle" aria-label="Undo ${escapeHtml(task.text)}">↩ Undo</button>`
                  : ""
              }
              <button type="button" class="task-delete-btn" data-action="delete" aria-label="Delete ${escapeHtml(task.text)}">
                🗑️ Eliminate
              </button>
            </div>
          </li>
        `;
      })
      .join("");

    lastCelebratedId = null;
  }

  function addTask(text, priority = "normal", customMessage = "") {
    const cleaned = text.trim();
    if (!cleaned) return null;
    const newTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: cleaned,
      priority,
      completed: false,
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
    setReaction("🤡", customMessage || pickRandom(addMessages));
    return newTask;
  }

  function toggleTask(id) {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    target.completed = !target.completed;
    saveTasks();
    if (target.completed) {
      lastCelebratedId = target.id;
      launchConfetti(80);
      setReaction("🎉", pickRandom(completeMessages));
    } else {
      setReaction("↩️", pickRandom(undoMessages));
    }
    renderTasks();
  }

  function deleteTask(id) {
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) return;
    tasks.splice(idx, 1);
    saveTasks();
    renderTasks();
    setReaction("💀", pickRandom(deleteMessages));
  }

  function clearCompletedTasks() {
    const completedCount = tasks.filter((t) => t.completed).length;
    if (!completedCount) {
      setReaction("🧐", "Nothing completed to purge! Finish a task first.");
      return;
    }
    tasks = tasks.filter((t) => !t.completed);
    saveTasks();
    renderTasks();
    setReaction("🧹", `Purged ${completedCount} completed miracle(s)! Evidence destroyed.`);
  }

  taskForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const draftText = taskInput ? taskInput.value : "";
    const priority = taskPriority ? taskPriority.value : "normal";
    if (window.UISasterRegistration?.open) {
      window.UISasterRegistration.open({ title: draftText, priority });
    } else if (draftText.trim()) {
      addTask(draftText, priority);
      if (taskInput) taskInput.value = "";
    }
  });

  taskListEl?.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;
    const card = actionBtn.closest(".task-card");
    const id = card?.dataset.id;
    if (!id) return;

    if (actionBtn.dataset.action === "toggle") {
      toggleTask(id);
    } else if (actionBtn.dataset.action === "delete") {
      deleteTask(id);
    }
  });

  filterTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.taskFilter || "all";
      filterTabBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (taskListEl) {
        taskListEl.classList.add("is-switching");
        setTimeout(() => {
          renderTasks();
          taskListEl.classList.remove("is-switching");
        }, 120);
      } else {
        renderTasks();
      }
    });
  });

  clearCompletedBtn?.addEventListener("click", clearCompletedTasks);

  // Preset Chore Buttons (Opens Form 27-B pre-filled with chosen chore)
  document.querySelectorAll(".preset-task-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = btn.dataset.preset;
      if (!preset) return;
      if (window.UISasterRegistration?.open) {
        window.UISasterRegistration.open({ title: preset, priority: "normal" });
      } else {
        addTask(preset, "normal");
        document.getElementById("task-manager")?.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // D. Random Motivation Generator ("GIVE ME MOTIVATION")
  const motivationBtn = document.getElementById("motivationBtn");
  const motivationQuoteText = document.getElementById("motivationQuoteText");

  motivationBtn?.addEventListener("click", () => {
    const quote = pickRandom(motivationQuotes);
    if (motivationQuoteText) {
      motivationQuoteText.textContent = `"${quote}"`;
    }
    setReaction("🎤", quote);
  });

  // F. Random Fun Element ("SURPRISE ME")
  const surpriseBtn = document.getElementById("surpriseBtn");
  const brandEmblem = document.getElementById("brandEmblem");

  surpriseBtn?.addEventListener("click", () => {
    const effects = [
      () => {
        launchConfetti(110);
        setReaction("🎊", "SURPRISE! Free confetti even though you didn't finish anything!");
      },
      () => {
        document.body.classList.add("chaos-disco");
        setTimeout(() => document.body.classList.remove("chaos-disco"), 1450);
        setReaction("🕺", "SURPRISE! Brief disco hue party activated!");
      },
      () => {
        if (brandEmblem) {
          brandEmblem.classList.remove("barrel-roll");
          void brandEmblem.offsetWidth;
          brandEmblem.classList.add("barrel-roll");
        }
        setReaction("🌀", "SURPRISE! The official UI-Saster seal did a barrel roll!");
      },
      () => {
        const active = document.body.classList.toggle("chaos-comic");
        setReaction(
          "🤡",
          active
            ? "SURPRISE! MAXIMUM COMIC SANS OVERDRIVE ENABLED!"
            : "SURPRISE! Returned to mildly less chaotic fonts!"
        );
      },
      () => {
        openModal(
          "🚨 BREAKING PRODUCTIVITY ALERT",
          `<p style="font-family:'Comic Sans MS',cursive;font-size:1.05rem;color:#c2410c">
            Scientists just confirmed that staring at your to-do list does NOT count as completing it.
          </p>
          <p style="color:#334155">Go check off one tiny task to earn some real confetti!</p>`
        );
      },
    ];
    pickRandom(effects)();
  });

  // Expose shared bridge for Department of Unnecessary Task Registration
  window.UISasterApp = {
    addTask,
    showToast,
    setReaction,
    launchConfetti,
    escapeHtml,
    pickRandom,
    clearDraftInput: () => {
      if (taskInput) taskInput.value = "";
    },
  };

  // Initial task render
  renderTasks();
});
