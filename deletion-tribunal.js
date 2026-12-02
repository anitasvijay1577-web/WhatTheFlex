/* ==========================================================================
   UI-Saster — Department of Task Termination (deletion-tribunal.js)
   5-Stage Abandonment Trial (Separate from Completion & Graveyard)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("deletionModal");
  const backdrop = document.getElementById("deletionBackdrop");
  const dialog = modal?.querySelector(".tribunal-dialog");
  const closeBtn = document.getElementById("deletionCloseBtn");
  const taskTitleEl = document.getElementById("deletionTaskTitle");
  const stageLabelEl = document.getElementById("deletionStageLabel");
  const progressFillEl = document.getElementById("deletionProgressFill");
  const container = document.getElementById("deletionStageContainer");

  if (!modal || !container) return;

  const reasonOptions = [
    {
      value: "I never needed this task.",
      comment: "Then why did you put the clerk through Form 27-B?! Unbelievable.",
    },
    {
      value: "I created it during a moment of ambition.",
      comment: "Ah, midnight motivation strikes again. Classic tragedy.",
    },
    {
      value: "This task is beyond my mortal abilities.",
      comment: "Finally, a realistic self-assessment. Noted in permanent ink.",
    },
    {
      value: "I have changed as a person.",
      comment: "Conveniently right before doing the work, we see.",
    },
    {
      value: "The task knows what it did.",
      comment: "Blaming the task? Bold courtroom strategy.",
    },
    {
      value: "I refuse to discuss this with my lawyer.",
      comment: "The lawyer is insulted, yet legally intrigued.",
    },
  ];

  const lawyerResponses = {
    "Objection!": "Sustained? Overruled? Honestly, neither of us went to law school.",
    "The task is clearly guilty.": "Guilty of existing on your list too long, perhaps!",
    "I would like to settle out of court.": "The court accepts bribes in the form of completed chores.",
    "Please stop making this complicated.": "Sir/Ma'am, this is UI-Saster. Simplicity is illegal here.",
  };

  const consequenceAcks = [
    "I accept that one pending responsibility will vanish without glory.",
    "I am prepared to face the Productivity Police.",
    "I authorize notifying the task's imaginary relatives.",
    "I understand the Supreme Potato will remember this betrayal.",
  ];

  const tribunalState = {
    taskId: null,
    taskTitle: "",
    taskAgeNote: "",
    stage: 1,
    reason: "",
    reasonComment: "",
    lawyerReply: "",
    lawyerComment: "",
    consequenceAck: "",
    confirm1: false,
    confirm2: false,
    confirm3: false,
    typedOath: "",
    deletingConfirmed: false,
  };

  let closeTimer = null;

  function esc(s) {
    return window.UISasterApp?.escapeHtml ? window.UISasterApp.escapeHtml(s) : String(s);
  }

  function updateChrome() {
    const labels = [
      "Deletion Stage 1 of 5: Reason for Termination",
      "Deletion Stage 2 of 5: The Task's Defence Lawyer",
      "Deletion Stage 3 of 5: Consequences Audit",
      "Deletion Stage 4 of 5: Three Confirmations & Oath",
      "Deletion Stage 5 of 5: Final Verdict",
    ];
    if (taskTitleEl) taskTitleEl.textContent = tribunalState.taskTitle;
    if (stageLabelEl) stageLabelEl.textContent = labels[tribunalState.stage - 1] || labels[0];
    if (progressFillEl) progressFillEl.style.width = `${tribunalState.stage * 20}%`;
  }

  function resetState(task) {
    clearTimeout(closeTimer);
    tribunalState.taskId = task.id;
    tribunalState.taskTitle = task.text;
    const days = window.UISasterApp?.calculateDurationDays?.(task.createdAt, new Date().toISOString());
    tribunalState.taskAgeNote =
      days === null || days === undefined
        ? "an untold number of days"
        : `${days} day${days === 1 ? "" : "s"}`;
    tribunalState.stage = 1;
    tribunalState.reason = "";
    tribunalState.reasonComment = "";
    tribunalState.lawyerReply = "";
    tribunalState.lawyerComment = "";
    tribunalState.consequenceAck = "";
    tribunalState.confirm1 = false;
    tribunalState.confirm2 = false;
    tribunalState.confirm3 = false;
    tribunalState.typedOath = "";
    tribunalState.deletingConfirmed = false;
  }

  function renderStage1() {
    container.innerHTML = `
      <h3 class="court-stage-title">Stage 1: Reason for Termination</h3>
      <p class="reg-stage-question">Why are you abandoning “${esc(tribunalState.taskTitle)}” without completing it?</p>

      <div class="court-choices-grid">
        ${reasonOptions
          .map(
            (opt) => `
          <button type="button" class="court-choice-btn ${tribunalState.reason === opt.value ? "selected" : ""}" data-term-reason="${esc(opt.value)}">
            ${esc(opt.value)}
          </button>
        `
          )
          .join("")}
      </div>

      <div class="reg-reaction-bubble" id="termReasonBubble">
        ${tribunalState.reasonComment ? `💬 ${esc(tribunalState.reasonComment)}` : "💬 Choose a confession above."}
      </div>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-cancel" data-term-cancel>Cancel (Keep Task)</button>
        </div>
        <div class="reg-nav-right">
          <button type="button" class="reg-btn-next" id="termStage1Next" ${tribunalState.reason ? "" : "disabled"}>
            Face Defence Lawyer →
          </button>
        </div>
      </div>
    `;

    const nextBtn = document.getElementById("termStage1Next");
    const bubble = document.getElementById("termReasonBubble");

    container.querySelectorAll("[data-term-reason]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.termReason;
        const found = reasonOptions.find((o) => o.value === val);
        tribunalState.reason = val || "";
        tribunalState.reasonComment = found?.comment || "";
        container.querySelectorAll("[data-term-reason]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        if (bubble) bubble.textContent = `💬 ${tribunalState.reasonComment}`;
        if (nextBtn) nextBtn.disabled = false;
      });
    });

    nextBtn?.addEventListener("click", () => {
      if (tribunalState.reason) goToStage(2);
    });
  }

  function renderStage2() {
    container.innerHTML = `
      <h3 class="court-stage-title">Stage 2: The Task's Defence Lawyer</h3>
      <div class="judge-box">
        <div class="judge-avatar" aria-hidden="true">🧑‍💼</div>
        <div class="judge-speech">
          <strong>Task Defence Attorney (Esquire):</strong>
          <p>“Your Honour, my client “${esc(tribunalState.taskTitle)}” has been neglected for ${esc(tribunalState.taskAgeNote)} and deserves justice!”</p>
        </div>
      </div>

      <div class="court-choices-grid">
        ${Object.keys(lawyerResponses)
          .map(
            (choice) => `
          <button type="button" class="court-choice-btn ${tribunalState.lawyerReply === choice ? "selected" : ""}" data-lawyer-choice="${esc(choice)}">
            ${esc(choice)}
          </button>
        `
          )
          .join("")}
      </div>

      <div class="reg-reaction-bubble" id="termLawyerBubble">
        ${tribunalState.lawyerComment ? `⚖️ ${esc(tribunalState.lawyerComment)}` : "⚖️ Respond to opposing counsel."}
      </div>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-term-back>← Back</button>
          <button type="button" class="reg-btn-cancel" data-term-cancel>Cancel</button>
        </div>
        <div class="reg-nav-right">
          <button type="button" class="reg-btn-next" id="termStage2Next" ${tribunalState.lawyerReply ? "" : "disabled"}>
            Proceed to Consequences Audit →
          </button>
        </div>
      </div>
    `;

    const nextBtn = document.getElementById("termStage2Next");
    const bubble = document.getElementById("termLawyerBubble");

    container.querySelectorAll("[data-lawyer-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = btn.dataset.lawyerChoice || "";
        tribunalState.lawyerReply = c;
        tribunalState.lawyerComment = lawyerResponses[c] || "";
        container.querySelectorAll("[data-lawyer-choice]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        if (bubble) bubble.textContent = `⚖️ ${tribunalState.lawyerComment}`;
        if (nextBtn) nextBtn.disabled = false;
      });
    });

    nextBtn?.addEventListener("click", () => {
      if (tribunalState.lawyerReply) goToStage(3);
    });
  }

  function renderStage3() {
    container.innerHTML = `
      <h3 class="court-stage-title">Stage 3: Consequences Audit</h3>
      <p class="reg-stage-question">Review the catastrophic administrative consequences of deleting this task:</p>
      <ul style="margin:0 0 12px;padding-left:20px;font-weight:700;color:#7f1d1d;line-height:1.7">
        <li>One pending responsibility will permanently disappear (NOT completed).</li>
        <li>The Productivity Police may ask questions.</li>
        <li>The task's imaginary relatives will be notified.</li>
        <li>The Supreme Potato will remember this.</li>
      </ul>

      <p style="font-weight:800;font-size:0.86rem;margin-bottom:6px">Select an acknowledgement to proceed:</p>
      <div class="court-choices-grid">
        ${consequenceAcks
          .map(
            (ack) => `
          <button type="button" class="court-choice-btn ${tribunalState.consequenceAck === ack ? "selected" : ""}" data-conseq-ack="${esc(ack)}">
            ${esc(ack)}
          </button>
        `
          )
          .join("")}
      </div>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-term-back>← Back</button>
          <button type="button" class="reg-btn-cancel" data-term-cancel>Cancel</button>
        </div>
        <div class="reg-nav-right">
          <button type="button" class="reg-btn-next" id="termStage3Next" ${tribunalState.consequenceAck ? "" : "disabled"}>
            Proceed to Final Confirmations →
          </button>
        </div>
      </div>
    `;

    const nextBtn = document.getElementById("termStage3Next");
    container.querySelectorAll("[data-conseq-ack]").forEach((btn) => {
      btn.addEventListener("click", () => {
        tribunalState.consequenceAck = btn.dataset.conseqAck || "";
        container.querySelectorAll("[data-conseq-ack]").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        if (nextBtn) nextBtn.disabled = false;
      });
    });

    nextBtn?.addEventListener("click", () => {
      if (tribunalState.consequenceAck) goToStage(4);
    });
  }

  function isStage4Valid() {
    return (
      tribunalState.confirm1 &&
      tribunalState.confirm2 &&
      tribunalState.confirm3 &&
      tribunalState.typedOath.trim().toUpperCase() === "I ABANDON THIS RESPONSIBILITY"
    );
  }

  function renderStage4() {
    container.innerHTML = `
      <h3 class="court-stage-title">Stage 4: Three Confirmations &amp; Permanent Deletion Oath</h3>
      <p style="margin:0 0 8px;font-size:0.86rem;font-weight:700;color:#991b1b">
        Note: Deletion is <strong>permanent</strong> and removes the task from your active list without adding it to The Motivation Graveyard.
      </p>

      <div class="tribunal-checks-list">
        <label class="tribunal-check-label">
          <input type="checkbox" id="termChk1" ${tribunalState.confirm1 ? "checked" : ""} />
          <span>1. I UNDERSTAND THAT THIS IS NOT COMPLETION.</span>
        </label>
        <label class="tribunal-check-label">
          <input type="checkbox" id="termChk2" ${tribunalState.confirm2 ? "checked" : ""} />
          <span>2. I ACCEPT THAT THIS TASK WILL NOT ENTER THE MOTIVATION GRAVEYARD.</span>
        </label>
        <label class="tribunal-check-label">
          <input type="checkbox" id="termChk3" ${tribunalState.confirm3 ? "checked" : ""} />
          <span>3. YES, I REALLY WANT TO DELETE THIS TASK.</span>
        </label>
      </div>

      <div class="court-field">
        <label for="termOathInput">Type <code>I ABANDON THIS RESPONSIBILITY</code> to unlock verdict:</label>
        <input
          type="text"
          id="termOathInput"
          class="court-input"
          value="${esc(tribunalState.typedOath)}"
          placeholder="I ABANDON THIS RESPONSIBILITY"
        />
      </div>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-term-back>← Back</button>
          <button type="button" class="reg-btn-cancel" data-term-cancel>Cancel</button>
        </div>
        <div class="reg-nav-right">
          <button type="button" class="reg-btn-next" id="termStage4Next" ${isStage4Valid() ? "" : "disabled"}>
            Hear Final Verdict →
          </button>
        </div>
      </div>
    `;

    const c1 = document.getElementById("termChk1");
    const c2 = document.getElementById("termChk2");
    const c3 = document.getElementById("termChk3");
    const oath = document.getElementById("termOathInput");
    const nextBtn = document.getElementById("termStage4Next");

    function syncStage4() {
      tribunalState.confirm1 = Boolean(c1?.checked);
      tribunalState.confirm2 = Boolean(c2?.checked);
      tribunalState.confirm3 = Boolean(c3?.checked);
      tribunalState.typedOath = oath?.value || "";
      if (nextBtn) nextBtn.disabled = !isStage4Valid();
    }

    c1?.addEventListener("change", syncStage4);
    c2?.addEventListener("change", syncStage4);
    c3?.addEventListener("change", syncStage4);
    oath?.addEventListener("input", syncStage4);

    nextBtn?.addEventListener("click", () => {
      if (isStage4Valid()) goToStage(5);
    });
  }

  function renderStage5() {
    container.innerHTML = `
      <h3 class="court-stage-title">Stage 5: Final Verdict</h3>
      <div class="tribunal-verdict-box" id="termVerdictBox">
        <h3>⚖️ “THE COURT FINDS THE USER GUILTY OF ABANDONING A RESPONSIBILITY.”</h3>
        <p style="margin:0;font-size:0.88rem;color:#fecaca">
          Target Task: “${esc(tribunalState.taskTitle)}” • Permanent deletion (no graveyard memorial).
        </p>
      </div>

      <button type="button" class="btn-authorize-termination" id="authorizeTerminationBtn">
        AUTHORIZE TASK TERMINATION
      </button>

      <div class="reg-nav-footer">
        <div class="reg-nav-left">
          <button type="button" class="reg-btn-secondary" data-term-back>← Back</button>
          <button type="button" class="reg-btn-cancel" data-term-cancel>Cancel (Spare Task)</button>
        </div>
      </div>
    `;

    const authBtn = document.getElementById("authorizeTerminationBtn");
    const verdictBox = document.getElementById("termVerdictBox");
    authBtn?.focus();

    authBtn?.addEventListener("click", () => {
      if (tribunalState.deletingConfirmed) return;
      tribunalState.deletingConfirmed = true;
      authBtn.disabled = true;

      if (verdictBox) {
        const stamp = document.createElement("div");
        stamp.className = "case-closed-stamp";
        stamp.textContent = "CASE CLOSED — TERMINATED";
        verdictBox.appendChild(stamp);
      }

      window.UISasterApp?.approveTaskDeletion?.(tribunalState.taskId);

      closeTimer = setTimeout(() => {
        closeTermination();
      }, 650);
    });
  }

  function goToStage(num) {
    tribunalState.stage = Math.min(Math.max(num, 1), 5);
    updateChrome();

    if (tribunalState.stage === 1) renderStage1();
    else if (tribunalState.stage === 2) renderStage2();
    else if (tribunalState.stage === 3) renderStage3();
    else if (tribunalState.stage === 4) renderStage4();
    else renderStage5();
  }

  function openTermination(taskId) {
    const task = window.UISasterApp?.getTaskById?.(taskId);
    if (!task) return;
    resetState(task);
    modal.hidden = false;
    goToStage(1);
    dialog?.focus();
  }

  function closeTermination() {
    clearTimeout(closeTimer);
    modal.hidden = true;
  }

  container.addEventListener("click", (e) => {
    if (e.target.closest("[data-term-cancel]")) {
      closeTermination();
      window.UISasterApp?.showToast?.("Termination cancelled. The task survives another day.");
      return;
    }
    if (e.target.closest("[data-term-back]")) {
      goToStage(tribunalState.stage - 1);
    }
  });

  closeBtn?.addEventListener("click", closeTermination);
  backdrop?.addEventListener("click", closeTermination);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeTermination();
  });

  window.UISasterTermination = {
    open: openTermination,
    close: closeTermination,
    getState: () => ({ ...tribunalState }),
  };
});
