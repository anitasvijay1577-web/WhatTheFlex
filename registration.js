/* ==========================================================================
   UI-Saster — Department of Unnecessary Task Registration (registration.js)
   5-Stage Bureaucratic Application Flow + Official Approval Receipt
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("registrationModal");
  const backdrop = document.getElementById("regBackdrop");
  const dialog = modal?.querySelector(".reg-dialog");
  const openBtn = document.getElementById("openRegistrationBtn");
  const closeBtn = document.getElementById("regCloseBtn");
  const soundToggleBtn = document.getElementById("regSoundToggle");
  const appNoEl = document.getElementById("regAppNumber");
  const stageLabelEl = document.getElementById("regStageLabel");
  const fakeStampEl = document.getElementById("regFakeStamp");
  const progressFillEl = document.getElementById("regProgressFill");
  const stepPills = Array.from(document.querySelectorAll("#regStepPills li"));
  const clerkTextEl = document.getElementById("regClerkText");
  const stageContainer = document.getElementById("regStageContainer");

  if (!modal || !stageContainer) return;

  const MAX_TITLE_LEN = 140;

  const openingMessages = [
    "Please take a token. There are 847 people ahead of you.",
    "Your request to become productive has been received.",
    "Warning: this department has a history of unnecessary paperwork.",
  ];

  const stage1ClerkComments = [
    "Oh, another responsibility. Wonderful.",
    "Are you sure you want to ruin your free time?",
    "This task has entered dangerous territory.",
    "Please write clearly. Our handwriting department is on strike.",
    "The department is already disappointed.",
  ];

  const stageMeta = [
    { label: "Stage 1 of 5: Paperwork of Doom", stamp: "HIGHLY UNNECESSARY", pct: 20 },
    { label: "Stage 2 of 5: Interrogation Hour", stamp: "UNDER SUSPICION", pct: 40 },
    { label: "Stage 3 of 5: Excuse Registration", stamp: "REVIEWED BY NOBODY", pct: 60 },
    { label: "Stage 4 of 5: Potato Verification", stamp: "PENDING FOR NO REASON", pct: 80 },
    { label: "Stage 5 of 5: Waiting for Someone Important", stamp: "APPROVED UNDER PROTEST", pct: 100 },
  ];

  const backgroundOptions = [
    {
      value: "Obviously.",
      reaction: "WE HAVE YOUR ENTIRE HISTORY ON RECORD.",
    },
    {
      value: "I plead the fifth.",
      reaction: "Silence is also an admission of guilt.",
    },
    {
      value: "I have changed.",
      reaction: "We will believe it when we see it.",
    },
    {
      value: "My past is none of your business.",
      reaction: "Unfortunately, it is now the department's business.",
    },
  ];

  const excuseOptions = [
    {
      value: "I'll do it tomorrow.",
      reaction: "Tomorrow again?! At this point, tomorrow deserves permanent residency.",
    },
    {
      value: "I work better under pressure.",
      reaction: "Pressure has filed a complaint against you.",
    },
    {
      value: "I forgot.",
      reaction: "Is your memory running on a free trial?",
    },
    {
      value: "I was tired.",
      reaction: "Your scrolling thumb appears to disagree.",
    },
    {
      value: "Mercury is in retrograde.",
      reaction: "The planets have requested that you stop involving them.",
    },
    {
      value: "I have no excuse. I'm just like this.",
      reaction: "Honesty? In this department? Suspicious.",
    },
  ];

  const reviewMessages = [
    "Forwarding application to the Ministry of Productivity...",
    "Consulting 7 highly unemployed officials...",
    "Checking your previous excuses...",
    "Asking the Supreme Potato for permission...",
    "Locating the officer responsible for this unnecessary process...",
    "Stamping documents that nobody will ever read...",
  ];

  const approvalVerdicts = [
    "APPROVED! Against our better judgment.",
    "APPROVED! We expect absolutely nothing.",
    "APPROVED! May your motivation survive longer than five minutes.",
    "APPROVED! The department accepts no responsibility for your future suffering.",
  ];

  const receiptSuccessMessages = [
    "CONGRATULATIONS! YOU HAVE CREATED ANOTHER RESPONSIBILITY!",
    "The task has officially entered your life. Our condolences.",
    "A new burden has been added successfully.",
    "Your productivity journey has been delayed, but not cancelled.",
  ];

  const captchaTypes = ["potato", "typing", "responsible", "easy"];

  // Temporary registration state (kept strictly separate from saved tasks)
  const registration = {
    taskTitle: "",
    priority: "normal",
    backgroundAnswer: "",
    futureExcuse: "",
    captchaCompleted: false,
    captchaChallengeType: "potato",
    captchaStatusMsg: "",
    captchaStatusOk: false,
    currentStage: 1,
    applicationNumber: "",
    approvalStatus: "pending",
    approvalMessage: "",
    submitted: false,
  };

  let reviewTimerIds = [];
  let isSoundMuted = true;

  function escapeHtml(str) {
    if (window.UISasterApp?.escapeHtml) return window.UISasterApp.escapeHtml(str);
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

  function generateAppNumber() {
    if (Math.random() < 0.25) return "TASK-000420";
    const num = Math.floor(100 + Math.random() * 999899);
    return `TASK-${String(num).padStart(6, "0")}`;
  }

  // Optional subtle gavel thud using Web Audio API (muted by default)
  function playGavelSound() {
    if (isSoundMuted) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(160, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.22, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.17);
    } catch {
      // Audio is strictly optional
    }
  }

  function clearReviewTimers() {
    reviewTimerIds.forEach((id) => clearTimeout(id));
    reviewTimerIds = [];
  }

  function resetRegistration(prefill = {}) {
    clearReviewTimers();
    registration.taskTitle = (prefill.title || "").trim().slice(0, MAX_TITLE_LEN);
    registration.priority = prefill.priority || "normal";
    registration.backgroundAnswer = "";
    registration.futureExcuse = "";
    registration.captchaCompleted = false;
    registration.captchaChallengeType = pickRandom(captchaTypes);
    registration.captchaStatusMsg = "";
    registration.captchaStatusOk = false;
    registration.currentStage = 1;
    registration.applicationNumber = generateAppNumber();
    registration.approvalStatus = "pending";
    registration.approvalMessage = "";
    registration.submitted = false;
  }

  function updateChrome() {
    const meta = stageMeta[registration.currentStage - 1] || stageMeta[0];
    if (appNoEl) appNoEl.textContent = registration.applicationNumber;
    if (stageLabelEl) stageLabelEl.textContent = meta.label;
    if (fakeStampEl) fakeStampEl.textContent = meta.stamp;
    if (progressFillEl) progressFillEl.style.width = `${meta.pct}%`;

    stepPills.forEach((pill, idx) => {
      const stepNum = idx + 1;
      pill.classList.toggle("active", stepNum === registration.currentStage);
      pill.classList.toggle("done", stepNum < registration.currentStage);
    });
  }

  function setClerkComment(msg) {
    if (clerkTextEl) clerkTextEl.textContent = msg;
  }

  // ------------------------------------------------------------------------
  // Stage Renderers (Stages 1 to 5 + Receipt)
  // ------------------------------------------------------------------------
  function renderStage1() {
    const len = registration.taskTitle.length;
    stageContainer.innerHTML = `
      <h3 class="reg-stage-heading">FORM 27-B: APPLICATION FOR PERMISSION TO BE PRODUCTIVE</h3>
      <p class="reg-stage-question">
        "What unfortunate responsibility do you wish to add to your already complicated life?"
      </p>
      <form id="regStage1Form" novalidate>
        <label for="regTaskTitle" class="reg-field-label">
          Official Task Title (Required — no vague dreams allowed):
        </label>
        <input
          type="text"
          id="regTaskTitle"
          class="reg-text-input"
          maxlength="${MAX_TITLE_LEN}"
          value="${escapeHtml(registration.taskTitle)}"
          placeholder="e.g. Complete my assignment"
          required
        />
        <div class="reg-input-meta">
          <span class="reg-error-msg" id="regStage1Error" role="alert"></span>
          <span id="regCharCount">${len} / ${MAX_TITLE_LEN} chars</span>
        </div>

        <div class="reg-priority-row">
          <label for="regPrioritySelect" class="reg-field-label" style="margin:0">Drama Level:</label>
          <select id="regPrioritySelect" class="task-priority-select">
            <option value="normal" ${registration.priority === "normal" ? "selected" : ""}>🤷 Casual Panic</option>
            <option value="urgent" ${registration.priority === "urgent" ? "selected" : ""}>🚨 SEND HELP NOW</option>
            <option value="later" ${registration.priority === "later" ? "selected" : ""}>🦥 Maybe Next Century</option>
          </select>
        </div>

        <div class="reg-nav-footer">
          <div class="reg-nav-left">
            <button type="button" class="reg-btn-cancel" data-reg-cancel>Cancel Application</button>
          </div>
          <div class="reg-nav-right">
            <button type="submit" class="reg-btn-next" id="regStage1Next">
              Proceed to Interrogation →
            </button>
          </div>
        </div>
      </form>
    `;

    const titleInput = document.getElementById("regTaskTitle");
    const charCount = document.getElementById("regCharCount");
    const errEl = document.getElementById("regStage1Error");
    const prioSelect = document.getElementById("regPrioritySelect");
    const form = document.getElementById("regStage1Form");

    titleInput?.focus();

    titleInput?.addEventListener("input", () => {
      registration.taskTitle = titleInput.value;
      if (charCount) charCount.textContent = `${titleInput.value.length} / ${MAX_TITLE_LEN} chars`;
      if (errEl && titleInput.value.trim()) errEl.textContent = "";
      if (titleInput.value.length > 0 && titleInput.value.length % 10 === 0) {
        setClerkComment(pickRandom(stage1ClerkComments));
      }
    });

    prioSelect?.addEventListener("change", () => {
      registration.priority = prioSelect.value;
    });

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const trimmed = (titleInput?.value || "").trim();
      if (!trimmed) {
        if (errEl) errEl.textContent = "Nice try! You cannot register an invisible task.";
        setClerkComment("Empty paperwork? Even our shredder refuses that.");
        titleInput?.focus();
        return;
      }
      registration.taskTitle = trimmed;
      registration.priority = prioSelect?.value || registration.priority;
      goToStage(2);
    });
  }

  function renderStage2() {
    const selectedOpt = backgroundOptions.find((o) => o.value === registration.backgroundAnswer);
    stageContainer.innerHTML = `
      <h3 class="reg-stage-heading">YOUR PAST HAS COME BACK TO HAUNT YOU</h3>
      <p class="reg-stage-question">"Have you abandoned similar responsibilities before?"</p>

      <div class="reg-options-grid" role="radiogroup" aria-label="Background Verification">
        ${backgroundOptions
          .map(
            (opt) => `
          <button
            type="button"
            class="reg-option-btn ${registration.backgroundAnswer === opt.value ? "selected" : ""}"
            data-bg-option="${escapeHtml(opt.value)}"
            role="radio"
            aria-checked="${registration.backgroundAnswer === opt.value}"
          >
            ${escapeHtml(opt.value)}
          </button>
        `
          )
          .join("")}
      </div>

      <div class="reg-reaction-bubble" id="regStage2Reaction">
        ${
          selectedOpt
            ? `🕵️ <strong>Department Response:</strong> "${escapeHtml(selectedOpt.reaction)}"`
            : "🕵️ Pick an answer above. Be honest... we already checked your browser tabs."
        }
      </div>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-reg-back>← Back</button>
          <button type="button" class="reg-btn-cancel" data-reg-cancel>Cancel</button>
        </div>
        <div class="reg-nav-right">
          <button type="button" class="reg-btn-next" id="regStage2Next" ${selectedOpt ? "" : "disabled"}>
            Proceed to Excuses →
          </button>
        </div>
      </div>
    `;

    const nextBtn = document.getElementById("regStage2Next");
    const reactionBox = document.getElementById("regStage2Reaction");

    stageContainer.querySelectorAll("[data-bg-option]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.bgOption;
        const found = backgroundOptions.find((o) => o.value === val);
        registration.backgroundAnswer = val || "";
        stageContainer.querySelectorAll("[data-bg-option]").forEach((b) => {
          const isSel = b === btn;
          b.classList.toggle("selected", isSel);
          b.setAttribute("aria-checked", String(isSel));
        });
        if (found && reactionBox) {
          reactionBox.innerHTML = `🕵️ <strong>Department Response:</strong> "${escapeHtml(found.reaction)}"`;
          setClerkComment(found.reaction);
        }
        if (nextBtn) nextBtn.disabled = false;
      });
    });

    nextBtn?.addEventListener("click", () => {
      if (!registration.backgroundAnswer) return;
      goToStage(3);
    });
  }

  function renderStage3() {
    const selectedOpt = excuseOptions.find((o) => o.value === registration.futureExcuse);
    stageContainer.innerHTML = `
      <h3 class="reg-stage-heading">FORM 99-Z: PRE-REGISTER YOUR FUTURE EXCUSE</h3>
      <p class="reg-stage-question">"What will your excuse be when you fail to complete this task?"</p>

      <div class="reg-options-grid" role="radiogroup" aria-label="Future Excuse Declaration">
        ${excuseOptions
          .map(
            (opt) => `
          <button
            type="button"
            class="reg-option-btn ${registration.futureExcuse === opt.value ? "selected" : ""}"
            data-excuse-option="${escapeHtml(opt.value)}"
            role="radio"
            aria-checked="${registration.futureExcuse === opt.value}"
          >
            ${escapeHtml(opt.value)}
          </button>
        `
          )
          .join("")}
      </div>

      <div class="reg-reaction-bubble" id="regStage3Reaction">
        ${
          selectedOpt
            ? `💬 <strong>Selected Excuse:</strong> "${escapeHtml(selectedOpt.value)}" — <em>${escapeHtml(selectedOpt.reaction)}</em>`
            : "💬 Choose your official future alibi so we can file it in advance."
        }
      </div>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-reg-back>← Back</button>
          <button type="button" class="reg-btn-cancel" data-reg-cancel>Cancel</button>
        </div>
        <div class="reg-nav-right">
          <button type="button" class="reg-btn-next" id="regStage3Next" ${selectedOpt ? "" : "disabled"}>
            Proceed to CAPTCHA →
          </button>
        </div>
      </div>
    `;

    const nextBtn = document.getElementById("regStage3Next");
    const reactionBox = document.getElementById("regStage3Reaction");

    stageContainer.querySelectorAll("[data-excuse-option]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.excuseOption;
        const found = excuseOptions.find((o) => o.value === val);
        registration.futureExcuse = val || "";
        stageContainer.querySelectorAll("[data-excuse-option]").forEach((b) => {
          const isSel = b === btn;
          b.classList.toggle("selected", isSel);
          b.setAttribute("aria-checked", String(isSel));
        });
        if (found && reactionBox) {
          reactionBox.innerHTML = `💬 <strong>Selected Excuse:</strong> "${escapeHtml(found.value)}" — <em>${escapeHtml(found.reaction)}</em>`;
          setClerkComment(found.reaction);
        }
        if (nextBtn) nextBtn.disabled = false;
      });
    });

    nextBtn?.addEventListener("click", () => {
      if (!registration.futureExcuse) return;
      goToStage(4);
    });
  }

  function renderCaptchaChallengeBody() {
    const type = registration.captchaChallengeType;
    if (type === "potato") {
      return `
        <p style="margin:0;font-weight:800">Challenge A: Find the Productive Potato 🥔</p>
        <div class="captcha-grid">
          <button type="button" class="captcha-choice-btn" data-captcha-pick="wrong">
            <span class="big-emoji">🥔😴</span><span>Napping Potato</span>
          </button>
          <button type="button" class="captcha-choice-btn" data-captcha-pick="correct">
            <span class="big-emoji">🥔💼</span><span>Briefcase Potato (Working!)</span>
          </button>
          <button type="button" class="captcha-choice-btn" data-captcha-pick="wrong">
            <span class="big-emoji">🥔📱</span><span>Doomscrolling Potato</span>
          </button>
          <button type="button" class="captcha-choice-btn" data-captcha-pick="wrong">
            <span class="big-emoji">🍟🛋️</span><span>Couch Fries</span>
          </button>
        </div>
      `;
    }
    if (type === "typing") {
      return `
        <p style="margin:0 0 8px;font-weight:800">
          Challenge B: Type exactly: <code>I SHALL NOT PROCRASTINATE</code>
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input type="text" id="captchaPhraseInput" class="reg-text-input" style="flex:1 1 220px" placeholder="Type oath here..." />
          <button type="button" class="reg-btn-next" id="captchaPhraseBtn">Verify Oath</button>
        </div>
      `;
    }
    if (type === "responsible") {
      return `
        <p style="margin:0;font-weight:800">Challenge C: Spot the Responsible Person</p>
        <div class="captcha-grid">
          <button type="button" class="captcha-choice-btn" data-captcha-pick="wrong">
            <span class="big-emoji">🛌</span><span>12-Hour Nap</span>
          </button>
          <button type="button" class="captcha-choice-btn" data-captcha-pick="wrong">
            <span class="big-emoji">🎮</span><span>"Just One More Match"</span>
          </button>
          <button type="button" class="captcha-choice-btn" data-captcha-pick="correct">
            <span class="big-emoji">📚💻</span><span>Actually Doing Work</span>
          </button>
          <button type="button" class="captcha-choice-btn" data-captcha-pick="wrong">
            <span class="big-emoji">🍿</span><span>Watching 6 Trailers</span>
          </button>
        </div>
      `;
    }
    return `
      <p style="margin:0;font-weight:800">Challenge D: The Suspiciously Easy Test</p>
      <button type="button" class="captcha-easy-btn" id="captchaEasyBtn">
        I AM DEFINITELY PRODUCTIVE
      </button>
    `;
  }

  function renderStage4() {
    stageContainer.innerHTML = `
      <h3 class="reg-stage-heading">PRODUCTIVITY VERIFICATION: PROVE YOU ARE HUMAN(ISH)</h3>
      <p class="reg-stage-question">"Before we allow another task, pass our scientifically dubious security check."</p>

      <div class="captcha-box">
        ${renderCaptchaChallengeBody()}
        ${
          registration.captchaStatusMsg
            ? `<div class="captcha-status ${registration.captchaStatusOk ? "ok" : "err"}" role="status">${escapeHtml(registration.captchaStatusMsg)}</div>`
            : ""
        }
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <button type="button" class="btn-skip-captcha" id="skipCaptchaBtn">
          SKIP THIS NONSENSE
        </button>
        <button type="button" class="btn-skip-captcha" id="switchCaptchaBtn">
          🎲 Try Another Silly Test
        </button>
      </div>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-reg-back>← Back</button>
          <button type="button" class="reg-btn-cancel" data-reg-cancel>Cancel</button>
        </div>
        <div class="reg-nav-right">
          <button type="button" class="reg-btn-next" id="regStage4Next" ${registration.captchaCompleted ? "" : "disabled"}>
            Submit to Government Review →
          </button>
        </div>
      </div>
    `;

    const nextBtn = document.getElementById("regStage4Next");

    function passCaptcha(msg) {
      registration.captchaCompleted = true;
      registration.captchaStatusOk = true;
      registration.captchaStatusMsg = msg;
      setClerkComment(msg);
      renderStage4();
      document.getElementById("regStage4Next")?.focus();
    }

    function failCaptcha(msg) {
      registration.captchaCompleted = false;
      registration.captchaStatusOk = false;
      registration.captchaStatusMsg = msg;
      setClerkComment(msg);
      renderStage4();
    }

    stageContainer.querySelectorAll("[data-captcha-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.captchaPick === "correct") {
          passCaptcha("Verification successful. We have lowered our standards.");
        } else {
          failCaptcha("Incorrect. Even the potato is disappointed. Try again!");
        }
      });
    });

    document.getElementById("captchaPhraseBtn")?.addEventListener("click", () => {
      const val = (document.getElementById("captchaPhraseInput")?.value || "")
        .trim()
        .replace(/\s+/g, " ")
        .toUpperCase();
      if (val === "I SHALL NOT PROCRASTINATE") {
        passCaptcha("Human detected. Productivity remains unverified.");
      } else {
        failCaptcha("Incorrect spelling! Clearly your fingers are already procrastinating.");
      }
    });

    document.getElementById("captchaEasyBtn")?.addEventListener("click", () => {
      passCaptcha("Your confidence is admirable. Your evidence is questionable.");
    });

    document.getElementById("skipCaptchaBtn")?.addEventListener("click", () => {
      passCaptcha("Close enough. The department is tired.");
    });

    document.getElementById("switchCaptchaBtn")?.addEventListener("click", () => {
      const others = captchaTypes.filter((t) => t !== registration.captchaChallengeType);
      registration.captchaChallengeType = pickRandom(others);
      registration.captchaCompleted = false;
      registration.captchaStatusMsg = "";
      renderStage4();
    });

    nextBtn?.addEventListener("click", () => {
      if (!registration.captchaCompleted) return;
      goToStage(5);
    });
  }

  function renderStage5() {
    clearReviewTimers();
    if (registration.approvalStatus === "approved") {
      renderOfficialReceipt();
      return;
    }

    stageContainer.innerHTML = `
      <h3 class="reg-stage-heading">YOUR APPLICATION IS UNDER REVIEW</h3>
      <div class="review-loader-box">
        <div class="review-spinner" aria-hidden="true">🥔⚖️</div>
        <p class="review-step-msg" id="regReviewMsg">${escapeHtml(reviewMessages[0])}</p>
        <div class="reg-progress-track" style="max-width:440px;margin:10px auto">
          <div class="reg-progress-fill" id="regReviewFill" style="width:15%"></div>
        </div>
      </div>
      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-reg-back>← Back</button>
          <button type="button" class="reg-btn-cancel" data-reg-cancel>Cancel</button>
        </div>
        <div class="reg-nav-right">
          <button type="button" class="reg-btn-secondary" id="skipReviewWaitBtn">Skip Bureaucracy Wait →</button>
        </div>
      </div>
    `;

    const msgEl = document.getElementById("regReviewMsg");
    const fillEl = document.getElementById("regReviewFill");

    reviewMessages.forEach((msg, index) => {
      const t = setTimeout(() => {
        if (msgEl) msgEl.textContent = msg;
        if (fillEl) fillEl.style.width = `${Math.round(((index + 1) / reviewMessages.length) * 100)}%`;
        setClerkComment(msg);
      }, index * 320);
      reviewTimerIds.push(t);
    });

    const finishTimer = setTimeout(() => {
      registration.approvalStatus = "approved";
      registration.approvalMessage = pickRandom(approvalVerdicts);
      playGavelSound();
      renderOfficialReceipt();
    }, reviewMessages.length * 320 + 250);
    reviewTimerIds.push(finishTimer);

    document.getElementById("skipReviewWaitBtn")?.addEventListener("click", () => {
      clearReviewTimers();
      registration.approvalStatus = "approved";
      registration.approvalMessage = pickRandom(approvalVerdicts);
      playGavelSound();
      renderOfficialReceipt();
    });
  }

  function renderOfficialReceipt() {
    setClerkComment(registration.approvalMessage || "APPROVED! Against our better judgment.");

    stageContainer.innerHTML = `
      <div class="receipt-certificate" aria-label="Official Approval Receipt">
        <div class="receipt-header">
          <h3>GOVERNMENT OF PROCRASTINATION</h3>
          <p>DEPARTMENT OF UNNECESSARY RESPONSIBILITIES</p>
          <div class="receipt-stamp-approved">APPLICATION APPROVED!</div>
          <p style="color:#166534;font-weight:800">${escapeHtml(registration.approvalMessage)}</p>
        </div>

        <div class="receipt-rows">
          <div><strong>Application No.:</strong><span>${escapeHtml(registration.applicationNumber)}</span></div>
          <div><strong>Task:</strong><span>${escapeHtml(registration.taskTitle)}</span></div>
          <div><strong>Background Check:</strong><span>QUESTIONABLE (${escapeHtml(registration.backgroundAnswer || "N/A")})</span></div>
          <div><strong>Excuse Declaration:</strong><span>HIGHLY SUSPICIOUS (${escapeHtml(registration.futureExcuse || "N/A")})</span></div>
          <div><strong>Productivity Test:</strong><span>BARELY PASSED</span></div>
          <div><strong>Approval Authority:</strong><span>SUPREME POTATO 🥔</span></div>
        </div>

        <div class="receipt-footer-note">
          This task is now legally allowed to exist.
        </div>

        <button type="button" class="btn-final-confirm" id="regFinalConfirmBtn">
          [ ADD TO MY TASK LIST ]
        </button>
      </div>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-reg-back>← Edit Something</button>
          <button type="button" class="reg-btn-cancel" data-reg-cancel>Cancel</button>
        </div>
      </div>
    `;

    const confirmBtn = document.getElementById("regFinalConfirmBtn");
    confirmBtn?.focus();

    confirmBtn?.addEventListener("click", () => {
      if (registration.submitted) return;
      registration.submitted = true;
      confirmBtn.disabled = true;

      const successMsg = pickRandom(receiptSuccessMessages);
      if (window.UISasterApp?.addTask) {
        window.UISasterApp.addTask(registration.taskTitle, registration.priority, successMsg);
        window.UISasterApp.clearDraftInput?.();
        window.UISasterApp.launchConfetti?.(90);
      }

      closeRegistration();
    });
  }

  function goToStage(stageNum) {
    clearReviewTimers();
    registration.currentStage = Math.min(Math.max(stageNum, 1), 5);
    if (registration.currentStage < 5) {
      registration.approvalStatus = "pending";
    }
    updateChrome();

    if (registration.currentStage === 1) renderStage1();
    else if (registration.currentStage === 2) renderStage2();
    else if (registration.currentStage === 3) renderStage3();
    else if (registration.currentStage === 4) renderStage4();
    else renderStage5();
  }

  function openRegistration(prefill = {}) {
    resetRegistration(prefill);
    updateChrome();
    setClerkComment(pickRandom(openingMessages));
    modal.hidden = false;
    goToStage(1);
    dialog?.focus();
  }

  function closeRegistration() {
    clearReviewTimers();
    modal.hidden = true;
    resetRegistration();
  }

  // Delegated Back & Cancel actions inside stage container
  stageContainer.addEventListener("click", (e) => {
    if (e.target.closest("[data-reg-cancel]")) {
      closeRegistration();
      window.UISasterApp?.showToast?.("Application shredded. Zero tasks added.");
      return;
    }
    if (e.target.closest("[data-reg-back]")) {
      goToStage(registration.currentStage - 1);
    }
  });

  openBtn?.addEventListener("click", () => {
    const draftInput = document.getElementById("taskInput");
    const draftPriority = document.getElementById("taskPriority");
    openRegistration({
      title: draftInput ? draftInput.value : "",
      priority: draftPriority ? draftPriority.value : "normal",
    });
  });

  closeBtn?.addEventListener("click", closeRegistration);
  backdrop?.addEventListener("click", closeRegistration);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) {
      closeRegistration();
    }
  });

  soundToggleBtn?.addEventListener("click", () => {
    isSoundMuted = !isSoundMuted;
    soundToggleBtn.setAttribute("aria-pressed", String(!isSoundMuted));
    soundToggleBtn.textContent = isSoundMuted ? "🔇 Gavel: Muted" : "🔊 Gavel: ON";
    if (!isSoundMuted) playGavelSound();
  });

  // Expose public registration API
  window.UISasterRegistration = {
    open: openRegistration,
    close: closeRegistration,
    getState: () => ({ ...registration }),
  };
});
