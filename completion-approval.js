/* ==========================================================================
   UI-Saster — Department of Completion Approval (completion-approval.js)
   7-Stage "Supreme Court of Completion" Tribunal
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("completionModal");
  const backdrop = document.getElementById("completionBackdrop");
  const dialog = modal?.querySelector(".court-dialog");
  const closeBtn = document.getElementById("completionCloseBtn");
  const caseNoEl = document.getElementById("completionCaseNo");
  const stageLabelEl = document.getElementById("completionStageLabel");
  const stampBadgeEl = document.getElementById("completionStampBadge");
  const progressFillEl = document.getElementById("completionProgressFill");
  const container = document.getElementById("completionStageContainer");

  if (!modal || !container) return;

  const stageInfo = [
    { label: "Stage 1 of 7: Form C-404 Identity Verification", stamp: "CLAIM UNVERIFIED", pct: 14 },
    { label: "Stage 2 of 7: The Interrogation Chamber", stamp: "SUSPECT ON STAND", pct: 28 },
    { label: "Stage 3 of 7: Excuse Audit", stamp: "EXCUSES QUESTIONED", pct: 43 },
    { label: "Stage 4 of 7: Productivity CAPTCHA", stamp: "BOT SUSPICION HIGH", pct: 57 },
    { label: "Stage 5 of 7: Witness Statements", stamp: "POTATO SUMMONED", pct: 72 },
    { label: "Stage 6 of 7: The Approval Committee", stamp: "TRIPLICATE FORMS", pct: 86 },
    { label: "Stage 7 of 7: Final Approval", stamp: "APPROVED FOR COMPLETION", pct: 100 },
  ];

  const interrogationQuestions = [
    "Where were you when this task was being completed?",
    "Why did this take so long?",
    "Did you open another browser tab during the process?",
    "How many times did you say 'I'll do it in five minutes'?",
    "Are you aware that other tasks were waiting while you handled this one?",
  ];

  const interrogationAnswers = [
    { label: "I was fighting for my life.", reaction: "Dramatic. Yet strangely relatable. Recorded." },
    { label: "The circumstances were academically complicated.", reaction: "Ah, the classic scholarly excuse. The Court narrows its eyes." },
    { label: "I plead the fifth.", reaction: "Your silence speaks louder than your incomplete tasks." },
    { label: "My motivation left the country.", reaction: "Interpol has been notified. Please continue." },
    { label: "I was waiting for the correct font.", reaction: "In THIS Comic Sans courtroom? Bold move." },
    { label: "No further questions, Your Honour.", reaction: "Only I say that here! But fine, proceed." },
  ];

  const excuseChoices = [
    "I'll do it tomorrow.",
    "I work better under pressure.",
    "I forgot it existed.",
    "I was tired.",
    "Mercury was in retrograde.",
    "I had to mentally prepare.",
    "I have no excuse. I simply did it.",
  ];

  const committeeSteps = [
    "Judge has reviewed the evidence.",
    "Excuse audit has been forwarded.",
    "Productivity CAPTCHA has been passed.",
    "Supreme Potato has been consulted.",
    "Two imaginary stamps have been obtained.",
    "The task has been declared sufficiently deceased.",
  ];

  const committeeProgressMsgs = [
    "Consulting the Potato…",
    "Checking the user's productivity records…",
    "Locating the missing motivation…",
    "Asking the task if it has any objections…",
    "Printing Form 27-B in triplicate…",
    "Waiting for the clerk to return from lunch…",
  ];

  const captchaVariants = ["gradPotato", "responsible", "phrase", "fiveChecks", "leastBelievable"];

  const approvalState = {
    taskId: null,
    taskTitle: "",
    createdDisplay: "",
    stage: 1,
    confirmedIdentity: false,
    assignedWhen: "Longer ago than I care to admit",
    completionMode: "actually",
    evidence: "My conscience is my witness.",
    interrogationIndex: 0,
    interrogationQuestionsSubset: [],
    judgeReaction: "State your case carefully. The Supreme Potato is watching.",
    excuseSelected: "",
    excuseResult: "",
    captchaType: "gradPotato",
    captchaPassed: false,
    captchaMsg: "",
    captchaOk: false,
    fiveChecksState: [false, false, false, false, false],
    witnessesSummoned: false,
    committeeDone: false,
    committeeStepCount: 0,
    submittingFinal: false,
  };

  let committeeTimers = [];

  function esc(s) {
    return window.UISasterApp?.escapeHtml ? window.UISasterApp.escapeHtml(s) : String(s);
  }

  function clearCommitteeTimers() {
    committeeTimers.forEach((id) => clearTimeout(id));
    committeeTimers = [];
  }

  function updateHeaderChrome() {
    const info = stageInfo[approvalState.stage - 1] || stageInfo[0];
    if (caseNoEl) caseNoEl.textContent = `C404-${String(approvalState.taskId || "").slice(-4).toUpperCase() || "0001"}`;
    if (stageLabelEl) stageLabelEl.textContent = info.label;
    if (stampBadgeEl) stampBadgeEl.textContent = info.stamp;
    if (progressFillEl) progressFillEl.style.width = `${info.pct}%`;
  }

  function resetState(task) {
    clearCommitteeTimers();
    approvalState.taskId = task.id;
    approvalState.taskTitle = task.text;
    approvalState.createdDisplay = window.UISasterApp?.isValidIsoDate(task.createdAt)
      ? window.UISasterApp.formatDisplayDate(task.createdAt)
      : "Creation date unavailable";
    approvalState.stage = 1;
    approvalState.confirmedIdentity = false;
    approvalState.assignedWhen = approvalState.createdDisplay;
    approvalState.completionMode = "actually";
    approvalState.evidence = "My conscience is my witness.";
    approvalState.interrogationIndex = 0;
    approvalState.interrogationQuestionsSubset = interrogationQuestions.slice(0, 3);
    approvalState.judgeReaction = "State your case carefully. The Supreme Potato is watching.";
    approvalState.excuseSelected = "";
    approvalState.excuseResult = "";
    approvalState.captchaType = captchaVariants[Math.floor(Math.random() * captchaVariants.length)];
    approvalState.captchaPassed = false;
    approvalState.captchaMsg = "";
    approvalState.captchaOk = false;
    approvalState.fiveChecksState = [false, false, false, false, false];
    approvalState.witnessesSummoned = false;
    approvalState.committeeDone = false;
    approvalState.committeeStepCount = 0;
    approvalState.submittingFinal = false;
  }

  function renderStage1() {
    container.innerHTML = `
      <h3 class="court-stage-title">Form C-404: Identity Verification</h3>
      <div class="court-task-callout">Task Claimed Completed: "${esc(approvalState.taskTitle)}"</div>

      <div class="court-field">
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
          <input type="checkbox" id="c404ConfirmCheck" ${approvalState.confirmedIdentity ? "checked" : ""} />
          <span>1. I confirm the identity of the task I claim to have completed.</span>
        </label>
      </div>

      <div class="court-field">
        <label for="c404AssignedWhen">2. When was this responsibility first assigned to you?</label>
        <input type="text" id="c404AssignedWhen" class="court-input" value="${esc(approvalState.assignedWhen)}" />
      </div>

      <div class="court-field">
        <label for="c404DidActually">3. Did you actually complete it, or merely stare at it confidently?</label>
        <select id="c404DidActually" class="court-select">
          <option value="actually" ${approvalState.completionMode === "actually" ? "selected" : ""}>I actually did the work (allegedly)</option>
          <option value="stared" ${approvalState.completionMode === "stared" ? "selected" : ""}>Stared confidently until it felt done</option>
          <option value="panic" ${approvalState.completionMode === "panic" ? "selected" : ""}>Panic-finished it 3 minutes ago</option>
        </select>
      </div>

      <div class="court-field">
        <label for="c404Evidence">4. Provide evidence of productivity:</label>
        <select id="c404Evidence" class="court-select">
          <option value="My conscience is my witness." ${approvalState.evidence === "My conscience is my witness." ? "selected" : ""}>My conscience is my witness.</option>
          <option value="The work is done. Trust the process." ${approvalState.evidence === "The work is done. Trust the process." ? "selected" : ""}>The work is done. Trust the process.</option>
          <option value="I have a screenshot, but it is emotionally sensitive." ${approvalState.evidence === "I have a screenshot, but it is emotionally sensitive." ? "selected" : ""}>I have a screenshot, but it is emotionally sensitive.</option>
          <option value="The Supreme Potato has seen everything." ${approvalState.evidence === "The Supreme Potato has seen everything." ? "selected" : ""}>The Supreme Potato has seen everything.</option>
        </select>
      </div>

      <div class="reg-error-msg" id="c404Error" role="alert"></div>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-cancel" data-court-cancel>Cancel (Keep Pending)</button>
        </div>
        <div class="reg-nav-right">
          <button type="button" class="reg-btn-next" id="c404NextBtn">Enter Interrogation Chamber →</button>
        </div>
      </div>
    `;

    const checkEl = document.getElementById("c404ConfirmCheck");
    const assignedEl = document.getElementById("c404AssignedWhen");
    const modeEl = document.getElementById("c404DidActually");
    const evEl = document.getElementById("c404Evidence");
    const errEl = document.getElementById("c404Error");

    document.getElementById("c404NextBtn")?.addEventListener("click", () => {
      if (!checkEl?.checked) {
        if (errEl) errEl.textContent = "Please check box #1 to swear you are looking at the right task.";
        checkEl?.focus();
        return;
      }
      approvalState.confirmedIdentity = true;
      approvalState.assignedWhen = assignedEl?.value.trim() || approvalState.createdDisplay;
      approvalState.completionMode = modeEl?.value || "actually";
      approvalState.evidence = evEl?.value || "My conscience is my witness.";
      goToStage(2);
    });
  }

  function renderStage2() {
    const qIdx = approvalState.interrogationIndex;
    const question = approvalState.interrogationQuestionsSubset[qIdx];
    const isLastQ = qIdx >= approvalState.interrogationQuestionsSubset.length - 1;

    container.innerHTML = `
      <h3 class="court-stage-title">The Interrogation Chamber (Question ${qIdx + 1} of ${approvalState.interrogationQuestionsSubset.length})</h3>
      <div class="judge-box">
        <div class="judge-avatar" aria-hidden="true">👨‍⚖️</div>
        <div class="judge-speech">
          <strong>Hon'ble Judge of Procrastination:</strong>
          <p>“${esc(question)}”</p>
        </div>
      </div>

      <div class="court-choices-grid">
        ${interrogationAnswers
          .map(
            (ans, idx) => `
          <button type="button" class="court-choice-btn" data-judge-ans="${idx}">
            ${esc(ans.label)}
          </button>
        `
          )
          .join("")}
      </div>

      <div class="reg-reaction-bubble" id="judgeReactionBox">
        ⚖️ ${esc(approvalState.judgeReaction)}
      </div>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-court-back>← Back</button>
          <button type="button" class="reg-btn-cancel" data-court-cancel>Cancel</button>
        </div>
        <div class="reg-nav-right">
          <button type="button" class="reg-btn-next" id="stage2NextBtn" disabled>
            ${isLastQ ? "Proceed to Excuse Audit →" : "Next Question →"}
          </button>
        </div>
      </div>
    `;

    const nextBtn = document.getElementById("stage2NextBtn");
    const reactionBox = document.getElementById("judgeReactionBox");

    container.querySelectorAll("[data-judge-ans]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.judgeAns);
        const picked = interrogationAnswers[idx];
        container.querySelectorAll("[data-judge-ans]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        approvalState.judgeReaction = picked.reaction;
        if (reactionBox) reactionBox.textContent = `⚖️ ${picked.reaction}`;
        if (nextBtn) nextBtn.disabled = false;
      });
    });

    nextBtn?.addEventListener("click", () => {
      if (!isLastQ) {
        approvalState.interrogationIndex += 1;
        approvalState.judgeReaction = "Interesting. Let us proceed to the next inquiry.";
        renderStage2();
      } else {
        goToStage(3);
      }
    });
  }

  function renderStage3() {
    container.innerHTML = `
      <h3 class="court-stage-title">Stage 3: Official Excuse Audit</h3>
      <p class="court-stage-question">Select the excuse that best describes this task's journey:</p>

      <div class="court-choices-grid">
        ${excuseChoices
          .map(
            (excuse) => `
          <button type="button" class="court-choice-btn ${approvalState.excuseSelected === excuse ? "selected" : ""}" data-audit-excuse="${esc(excuse)}">
            ${esc(excuse)}
          </button>
        `
          )
          .join("")}
      </div>

      <div class="reg-reaction-bubble" id="excuseAuditResult">
        ${
          approvalState.excuseResult
            ? esc(approvalState.excuseResult)
            : "🧐 Select an excuse above for official audit."
        }
      </div>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-court-back>← Back</button>
          <button type="button" class="reg-btn-cancel" data-court-cancel>Cancel</button>
        </div>
        <div class="reg-nav-right">
          <button type="button" class="reg-btn-next" id="stage3NextBtn" ${approvalState.excuseSelected ? "" : "disabled"}>
            Proceed to Productivity CAPTCHA →
          </button>
        </div>
      </div>
    `;

    const nextBtn = document.getElementById("stage3NextBtn");
    const resEl = document.getElementById("excuseAuditResult");

    container.querySelectorAll("[data-audit-excuse]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.dataset.auditExcuse || "";
        approvalState.excuseSelected = chosen;
        container.querySelectorAll("[data-audit-excuse]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");

        if (chosen.startsWith("I have no excuse")) {
          approvalState.excuseResult = "🤨 Judge looks deeply suspicious: “An honest answer? In THIS economy?”";
        } else {
          approvalState.excuseResult = "📋 “Excuse accepted. It has been forwarded to the Ministry of Unconvincing Explanations.”";
        }
        if (resEl) resEl.textContent = approvalState.excuseResult;
        if (nextBtn) nextBtn.disabled = false;
      });
    });

    nextBtn?.addEventListener("click", () => {
      if (approvalState.excuseSelected) goToStage(4);
    });
  }

  function renderCaptchaChallengeHTML() {
    const t = approvalState.captchaType;
    if (t === "gradPotato") {
      return `
        <p style="margin:0;font-weight:800">Click the potato wearing a graduation hat:</p>
        <div class="captcha-grid">
          <button type="button" class="captcha-choice-btn" data-cap-pick="wrong"><span class="big-emoji">🥔😴</span><span>Sleepy Potato</span></button>
          <button type="button" class="captcha-choice-btn" data-cap-pick="correct"><span class="big-emoji">🥔🎓</span><span>Scholar Potato</span></button>
          <button type="button" class="captcha-choice-btn" data-cap-pick="wrong"><span class="big-emoji">🥔🕶️</span><span>Cool Potato</span></button>
          <button type="button" class="captcha-choice-btn" data-cap-pick="wrong"><span class="big-emoji">🍟</span><span>Unemployed Fries</span></button>
        </div>
      `;
    }
    if (t === "responsible") {
      return `
        <p style="margin:0;font-weight:800">Find the only responsible-looking character:</p>
        <div class="captcha-grid">
          <button type="button" class="captcha-choice-btn" data-cap-pick="wrong"><span class="big-emoji">🤡</span><span>Chaos Clown</span></button>
          <button type="button" class="captcha-choice-btn" data-cap-pick="wrong"><span class="big-emoji">🛋️📱</span><span>Couch Scroller</span></button>
          <button type="button" class="captcha-choice-btn" data-cap-pick="correct"><span class="big-emoji">📚💻</span><span>Diligent Worker</span></button>
          <button type="button" class="captcha-choice-btn" data-cap-pick="wrong"><span class="big-emoji">🎮</span><span>Side-Quest Hero</span></button>
        </div>
      `;
    }
    if (t === "phrase") {
      return `
        <p style="margin:0 0 8px;font-weight:800">Type <code>I SHALL NOT PROCRASTINATE</code> exactly:</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input type="text" id="compCapInput" class="court-input" style="flex:1 1 200px" placeholder="Type here..." />
          <button type="button" class="reg-btn-next" id="compCapVerifyBtn">Verify</button>
        </div>
      `;
    }
    if (t === "fiveChecks") {
      return `
        <p style="margin:0;font-weight:800">Click all five checkboxes labelled “I did the work.”</p>
        <div class="tiny-checks-grid">
          ${approvalState.fiveChecksState
            .map(
              (checked, i) => `
            <label class="tiny-check-item">
              <input type="checkbox" data-five-check="${i}" ${checked ? "checked" : ""} />
              <span>I did the work.</span>
            </label>
          `
            )
            .join("")}
        </div>
      `;
    }
    return `
      <p style="margin:0;font-weight:800">Identify which of these three excuses is LEAST believable:</p>
      <div class="captcha-grid">
        <button type="button" class="captcha-choice-btn" data-cap-pick="wrong"><span>“My Wi-Fi blinked.”</span></button>
        <button type="button" class="captcha-choice-btn" data-cap-pick="correct"><span>“A pigeon stole my laptop and finished my chores.”</span></button>
        <button type="button" class="captcha-choice-btn" data-cap-pick="wrong"><span>“I needed coffee first.”</span></button>
      </div>
    `;
  }

  function renderStage4() {
    container.innerHTML = `
      <h3 class="court-stage-title">Stage 4: Productivity CAPTCHA</h3>
      <p class="court-stage-question">Prove you are not a procrastination bot:</p>

      <div class="captcha-box">
        ${renderCaptchaChallengeHTML()}
        ${
          approvalState.captchaMsg
            ? `<div class="captcha-status ${approvalState.captchaOk ? "ok" : "err"}" role="status">${esc(approvalState.captchaMsg)}</div>`
            : ""
        }
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn-skip-captcha" id="compRetryCaptchaBtn">🔄 Try Different Challenge</button>
      </div>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-court-back>← Back</button>
          <button type="button" class="reg-btn-cancel" data-court-cancel>Cancel</button>
        </div>
        <div class="reg-nav-right">
          <button type="button" class="reg-btn-next" id="stage4NextBtn" ${approvalState.captchaPassed ? "" : "disabled"}>
            Proceed to Witness Box →
          </button>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-cap-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.capPick === "correct") {
          approvalState.captchaPassed = true;
          approvalState.captchaOk = true;
          approvalState.captchaMsg = "✅ Bot suspicion reduced to 42%. You may proceed!";
        } else {
          approvalState.captchaPassed = false;
          approvalState.captchaOk = false;
          approvalState.captchaMsg = "❌ Suspicious choice! Retry or try another challenge.";
        }
        renderStage4();
      });
    });

    document.getElementById("compCapVerifyBtn")?.addEventListener("click", () => {
      const val = (document.getElementById("compCapInput")?.value || "").trim();
      if (val === "I SHALL NOT PROCRASTINATE") {
        approvalState.captchaPassed = true;
        approvalState.captchaOk = true;
        approvalState.captchaMsg = "✅ Exact match! The Court is mildly impressed.";
      } else {
        approvalState.captchaPassed = false;
        approvalState.captchaOk = false;
        approvalState.captchaMsg = "❌ Must match `I SHALL NOT PROCRASTINATE` exactly (all caps)!";
      }
      renderStage4();
    });

    container.querySelectorAll("[data-five-check]").forEach((chk) => {
      chk.addEventListener("change", () => {
        const idx = Number(chk.dataset.fiveCheck);
        approvalState.fiveChecksState[idx] = chk.checked;
        if (approvalState.fiveChecksState.every(Boolean)) {
          approvalState.captchaPassed = true;
          approvalState.captchaOk = true;
          approvalState.captchaMsg = "✅ Five identical oaths accepted!";
          renderStage4();
        }
      });
    });

    document.getElementById("compRetryCaptchaBtn")?.addEventListener("click", () => {
      const others = captchaVariants.filter((c) => c !== approvalState.captchaType);
      approvalState.captchaType = others[Math.floor(Math.random() * others.length)];
      approvalState.captchaPassed = false;
      approvalState.captchaMsg = "";
      approvalState.fiveChecksState = [false, false, false, false, false];
      renderStage4();
    });

    document.getElementById("stage4NextBtn")?.addEventListener("click", () => {
      if (approvalState.captchaPassed) goToStage(5);
    });
  }

  function renderStage5() {
    container.innerHTML = `
      <h3 class="court-stage-title">Stage 5: Witness Statements</h3>
      <p class="court-stage-question">Summon the three official witnesses to testify on your behalf:</p>

      ${
        approvalState.witnessesSummoned
          ? `
          <div class="witness-cards">
            <div class="witness-card">
              <span class="witness-emoji" aria-hidden="true">🥔</span>
              <div>
                <strong>The Supreme Potato</strong>
                <p style="margin:2px 0 0">“I can confirm that the user has, on at least one occasion, demonstrated productivity.”</p>
              </div>
            </div>
            <div class="witness-card" style="animation-delay:0.08s">
              <span class="witness-emoji" aria-hidden="true">📋</span>
              <div>
                <strong>The Pending Task</strong>
                <p style="margin:2px 0 0">“I saw everything. I would like to be completed next.”</p>
              </div>
            </div>
            <div class="witness-card" style="animation-delay:0.16s">
              <span class="witness-emoji" aria-hidden="true">🔮</span>
              <div>
                <strong>The User's Future Self</strong>
                <p style="margin:2px 0 0">“I am shocked. I had already planned to deal with this next week.”</p>
              </div>
            </div>
          </div>
        `
          : `<button type="button" class="btn-apply-permission" id="summonWitnessesBtn">📣 SUMMON THE WITNESSES</button>`
      }

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-court-back>← Back</button>
          <button type="button" class="reg-btn-cancel" data-court-cancel>Cancel</button>
        </div>
        <div class="reg-nav-right">
          <button type="button" class="reg-btn-next" id="stage5NextBtn" ${approvalState.witnessesSummoned ? "" : "disabled"}>
            Convene Approval Committee →
          </button>
        </div>
      </div>
    `;

    document.getElementById("summonWitnessesBtn")?.addEventListener("click", () => {
      approvalState.witnessesSummoned = true;
      renderStage5();
    });

    document.getElementById("stage5NextBtn")?.addEventListener("click", () => {
      if (approvalState.witnessesSummoned) goToStage(6);
    });
  }

  function renderStage6() {
    clearCommitteeTimers();
    container.innerHTML = `
      <h3 class="court-stage-title">Stage 6: The Approval Committee</h3>
      <p class="court-stage-question" id="committeeStatusText">
        ${esc(approvalState.committeeDone ? "All 6 bureaucratic boxes checked!" : committeeProgressMsgs[0])}
      </p>

      <ul class="committee-checklist" id="committeeChecklist">
        ${committeeSteps
          .map(
            (step, idx) => `
          <li class="${idx < approvalState.committeeStepCount ? "checked" : ""}">
            <span>${idx < approvalState.committeeStepCount ? "☑️" : "⬜"}</span>
            <span>${esc(step)}</span>
          </li>
        `
          )
          .join("")}
      </ul>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-court-back>← Back</button>
          <button type="button" class="reg-btn-cancel" data-court-cancel>Cancel</button>
        </div>
        <div class="reg-nav-right">
          ${
            approvalState.committeeDone
              ? `<button type="button" class="reg-btn-next" id="stage6NextBtn">Proceed to Final Verdict →</button>`
              : `<button type="button" class="reg-btn-secondary" id="skipCommitteeWaitBtn">⚡ Fast-Track Committee</button>`
          }
        </div>
      </div>
    `;

    if (!approvalState.committeeDone) {
      committeeSteps.forEach((_, idx) => {
        const t = setTimeout(() => {
          approvalState.committeeStepCount = idx + 1;
          const items = document.querySelectorAll("#committeeChecklist li");
          const statusEl = document.getElementById("committeeStatusText");
          if (statusEl) statusEl.textContent = committeeProgressMsgs[idx] || "Processing...";
          if (items[idx]) {
            items[idx].classList.add("checked");
            items[idx].firstElementChild.textContent = "☑️";
          }
          if (idx === committeeSteps.length - 1) {
            approvalState.committeeDone = true;
            renderStage6();
          }
        }, (idx + 1) * 280);
        committeeTimers.push(t);
      });

      document.getElementById("skipCommitteeWaitBtn")?.addEventListener("click", () => {
        clearCommitteeTimers();
        approvalState.committeeStepCount = committeeSteps.length;
        approvalState.committeeDone = true;
        renderStage6();
      });
    } else {
      document.getElementById("stage6NextBtn")?.addEventListener("click", () => goToStage(7));
    }
  }

  function renderStage7() {
    container.innerHTML = `
      <h3 class="court-stage-title">Stage 7: Final Approval</h3>
      <div class="final-approval-stamp-box">
        <div class="stamp-approved-completion">APPROVED FOR COMPLETION</div>
        <p style="margin:12px 0 4px;font-weight:800">Task: “${esc(approvalState.taskTitle)}”</p>
        <p style="margin:0;font-size:0.86rem;color:#475569">
          Warning: Completing this task will permanently record it in The Motivation Graveyard and initiate a full funeral ceremony.
        </p>
      </div>

      <button type="button" class="btn-accept-consequences" id="acceptConsequencesBtn">
        I ACCEPT THE CONSEQUENCES. COMPLETE THIS TASK.
      </button>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-court-back>← Back</button>
          <button type="button" class="reg-btn-cancel" data-court-cancel>Cancel (Leave Pending)</button>
        </div>
      </div>
    `;

    const finalBtn = document.getElementById("acceptConsequencesBtn");
    finalBtn?.focus();

    finalBtn?.addEventListener("click", () => {
      if (approvalState.submittingFinal) return;
      approvalState.submittingFinal = true;
      finalBtn.disabled = true;

      const graveRecord = window.UISasterApp?.approveTaskCompletion?.(approvalState.taskId, {
        excuse: approvalState.excuseSelected,
        evidence: approvalState.evidence,
      });

      closeCompletion();

      if (graveRecord && window.UISasterFuneral?.open) {
        window.UISasterFuneral.open(graveRecord.id);
      }
    });
  }

  function goToStage(num) {
    clearCommitteeTimers();
    approvalState.stage = Math.min(Math.max(num, 1), 7);
    updateHeaderChrome();

    if (approvalState.stage === 1) renderStage1();
    else if (approvalState.stage === 2) renderStage2();
    else if (approvalState.stage === 3) renderStage3();
    else if (approvalState.stage === 4) renderStage4();
    else if (approvalState.stage === 5) renderStage5();
    else if (approvalState.stage === 6) renderStage6();
    else renderStage7();
  }

  function openCompletion(taskId) {
    const task = window.UISasterApp?.getTaskById?.(taskId);
    if (!task) return;
    if (task.completed) {
      window.UISasterApp?.showToast?.("This task is already completed!");
      return;
    }
    resetState(task);
    modal.hidden = false;
    goToStage(1);
    dialog?.focus();
  }

  function closeCompletion() {
    clearCommitteeTimers();
    modal.hidden = true;
  }

  container.addEventListener("click", (e) => {
    if (e.target.closest("[data-court-cancel]")) {
      closeCompletion();
      window.UISasterApp?.showToast?.("Completion application withdrawn. Task remains pending.");
      return;
    }
    if (e.target.closest("[data-court-back]")) {
      goToStage(approvalState.stage - 1);
    }
  });

  closeBtn?.addEventListener("click", closeCompletion);
  backdrop?.addEventListener("click", closeCompletion);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeCompletion();
  });

  window.UISasterCompletion = {
    open: openCompletion,
    close: closeCompletion,
    getState: () => ({ ...approvalState }),
  };
});
