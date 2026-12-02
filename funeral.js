/* ==========================================================================
   UI-Saster — The Grand Funeral Ceremony (funeral.js)
   9-Scene Full-Screen Cartoon Mourning Experience
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const overlay = document.getElementById("funeralOverlay");
  const sceneIndicator = document.getElementById("funeralSceneIndicator");
  const sceneBody = document.getElementById("funeralSceneBody");
  const bellToggleBtn = document.getElementById("funeralBellToggle");
  const skipEulogyBtn = document.getElementById("funeralSkipEulogyBtn");
  const closeBtn = document.getElementById("funeralCloseBtn");
  const petalsEl = document.getElementById("funeralPetals");

  if (!overlay || !sceneBody) return;

  const announcements = [
    "Gone, but finally done.",
    "After weeks of suffering, this responsibility has found peace.",
    "It fought bravely against procrastination.",
    "It survived 17 postponements. It could not survive productivity.",
    "The deadline was its greatest enemy.",
  ];

  const crowdLines = [
    "WHY DID YOU WAIT SO LONG?",
    "IT HAD SO MUCH POTENTIAL!",
    "AT LEAST IT DIDN'T DIE PENDING!",
    "WHO WILL TAKE ITS PLACE?",
    "I STILL HAVE THREE TASKS LEFT.",
    "PLEASE REMEMBER ITS UNFINISHED SIBLINGS.",
  ];

  let activeGrave = null;
  let currentScene = 1;
  let bellMuted = true;
  let activeAnnouncement = announcements[0];
  let crowdIndex = 0;
  let ghostReply = "";
  let reviewResult = "";

  function esc(s) {
    return window.UISasterApp?.escapeHtml ? window.UISasterApp.escapeHtml(s) : String(s);
  }

  function playFuneralBell() {
    if (bellMuted) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.9);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.95);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.96);
    } catch {
      // Optional sound only
    }
  }

  function seedPetals() {
    if (!petalsEl || petalsEl.childElementCount > 0) return;
    const icons = ["🥀", "🌸", "💧", "🕯️", "🍂"];
    for (let i = 0; i < 12; i++) {
      const span = document.createElement("span");
      span.textContent = icons[i % icons.length];
      span.style.left = `${(i * 8.5 + 3) % 96}%`;
      span.style.animationDelay = `${(i * 0.55).toFixed(2)}s`;
      petalsEl.appendChild(span);
    }
  }

  function getDurationTone(days) {
    if (days === null || days === undefined) return "Its origins remain a mystery, but its completion is confirmed.";
    if (days === 0) return "A brief life. A remarkably efficient ending.";
    if (days <= 7) return "It suffered, but it persevered.";
    if (days <= 30) return "A long and unnecessarily dramatic journey.";
    return "We had begun to consider it a permanent resident.";
  }

  function buildEulogy(grave) {
    const createdStr = grave.createdAt
      ? window.UISasterApp.formatDisplayDate(grave.createdAt)
      : "an unrecorded date in ancient history";
    const durText =
      grave.durationDays === null || grave.durationDays === undefined
        ? "an unknown number of days"
        : grave.durationDays === 0
        ? "less than a single calendar day"
        : `${grave.durationDays} long day${grave.durationDays === 1 ? "" : "s"}`;
    const tone = getDurationTone(grave.durationDays);

    return `We are gathered here today to remember <strong>${esc(grave.title)}</strong>. Born on ${esc(
      createdStr
    )}, it spent ${esc(
      durText
    )} waiting for its owner. It survived false promises, suspicious browser tabs, and the legendary phrase “I'll do it tomorrow.” ${esc(
      tone
    )} Today, it has finally achieved peace. May it never return as an unfinished responsibility.`;
  }

  function renderNavButtons(prevScene, nextScene, nextLabel = "Continue Ceremony →") {
    return `
      <div class="funeral-nav-row">
        <div>
          ${
            prevScene
              ? `<button type="button" class="funeral-secondary-btn" data-funeral-goto="${prevScene}">← Previous Scene</button>`
              : ""
          }
        </div>
        <div>
          ${
            nextScene
              ? `<button type="button" class="funeral-primary-btn" data-funeral-goto="${nextScene}">${esc(nextLabel)}</button>`
              : ""
          }
        </div>
      </div>
    `;
  }

  function renderScene(sceneNum) {
    if (!activeGrave) return;
    currentScene = Math.min(Math.max(sceneNum, 1), 9);
    if (sceneIndicator) sceneIndicator.textContent = `Scene ${currentScene} of 9`;

    const createdDisplay = activeGrave.createdAt
      ? window.UISasterApp.formatDisplayDate(activeGrave.createdAt)
      : "Creation date unavailable";
    const completedDisplay = window.UISasterApp.formatDisplayDate(activeGrave.completedAt);
    const durationDisplay = window.UISasterApp.formatDurationLabel(activeGrave.durationDays);

    if (currentScene === 1) {
      sceneBody.innerHTML = `
        <div class="funeral-bell-wrap"><span class="funeral-bell" aria-hidden="true">🔔</span></div>
        <h2 class="funeral-headline" id="funeralHeadline">BREAKING NEWS: A TASK HAS PASSED AWAY.</h2>
        <div class="funeral-deceased-banner">⚰️ ${esc(activeGrave.title)}</div>
        <p class="funeral-caption">“${esc(activeAnnouncement)}”</p>
        ${renderNavButtons(null, 2, "Scene 2: Summon the Mourners →")}
      `;
      return;
    }

    if (currentScene === 2) {
      sceneBody.innerHTML = `
        <h2 class="funeral-headline" id="funeralHeadline">Scene 2: The Mourners Enter</h2>
        <p class="funeral-caption">Distinguished guests gather solemnly around the coffin of <strong>${esc(activeGrave.title)}</strong>.</p>
        <div class="mourners-grid">
          <div class="mourner-card">
            <div class="mourner-top"><span class="mourner-emoji">🎩</span><strong>Mr. Undertaker</strong></div>
            <p>“Please maintain silence. The deceased has finally stopped demanding attention.”</p>
          </div>
          <div class="mourner-card" style="animation-delay:0.08s">
            <div class="mourner-top"><span class="mourner-emoji">😭</span><strong>The Crying Relative</strong></div>
            <p>“It was so young. It had so many unfinished siblings.”</p>
          </div>
          <div class="mourner-card" style="animation-delay:0.16s">
            <div class="mourner-top"><span class="mourner-emoji">🥔</span><strong>The Supreme Potato</strong></div>
            <p>“I hereby grant this task eternal rest in the Motivation Graveyard.”</p>
          </div>
          <div class="mourner-card" style="animation-delay:0.24s">
            <div class="mourner-top"><span class="mourner-emoji">👻</span><strong>Procrastination Ghost</strong></div>
            <p>“I tried to save it. The user finally did the work.”</p>
          </div>
          <div class="mourner-card" style="animation-delay:0.32s">
            <div class="mourner-top"><span class="mourner-emoji">📋</span><strong>Task's Pending Sibling</strong></div>
            <p>“Please don't forget about me too.”</p>
          </div>
        </div>
        ${renderNavButtons(1, 3, "Scene 3: The Hearse Arrives →")}
      `;
      return;
    }

    if (currentScene === 3) {
      sceneBody.innerHTML = `
        <h2 class="funeral-headline" id="funeralHeadline">Scene 3: The Tiny Coffin &amp; Hearse</h2>
        <p class="funeral-caption">🕯️ Candles lit. Flowers falling. An unnecessarily slow procession begins.</p>
        <div class="hearse-road">
          <div class="hearse-parade">
            <div class="hearse-vehicle">
              <span>🚐</span>
              <span>⚰️</span>
              <span class="coffin-label-tag">${esc(activeGrave.title)}</span>
            </div>
            <span style="font-size:1.5rem">🎩 😭 🥔</span>
          </div>
        </div>
        <div style="text-align:center">
          <button type="button" class="funeral-secondary-btn" data-funeral-goto="4">⏭️ SKIP TO THE EULOGY</button>
        </div>
        ${renderNavButtons(2, 4, "Scene 4: Read Personalized Eulogy →")}
      `;
      return;
    }

    if (currentScene === 4) {
      sceneBody.innerHTML = `
        <h2 class="funeral-headline" id="funeralHeadline">Scene 4: Personalized Eulogy</h2>
        <div class="eulogy-parchment">${buildEulogy(activeGrave)}</div>
        ${renderNavButtons(3, 5, "Scene 5: Hear the Crying Crowd →")}
      `;
      return;
    }

    if (currentScene === 5) {
      const line = crowdLines[crowdIndex % crowdLines.length];
      sceneBody.innerHTML = `
        <h2 class="funeral-headline" id="funeralHeadline">Scene 5: The Crying Crowd</h2>
        <p class="funeral-caption">The audience reacts with unhinged grief:</p>
        <div class="crowd-bubble" id="crowdBubble">😭 “${esc(line)}”</div>
        <div style="text-align:center">
          <button type="button" class="funeral-secondary-btn" id="nextCrowdQuoteBtn">🗣️ Hear Another Mourner</button>
        </div>
        ${renderNavButtons(4, 6, "Scene 6: Lower the Coffin →")}
      `;
      document.getElementById("nextCrowdQuoteBtn")?.addEventListener("click", () => {
        crowdIndex += 1;
        const b = document.getElementById("crowdBubble");
        if (b) b.textContent = `😭 “${crowdLines[crowdIndex % crowdLines.length]}”`;
      });
      return;
    }

    if (currentScene === 6) {
      sceneBody.innerHTML = `
        <h2 class="funeral-headline" id="funeralHeadline">Scene 6: The Burial</h2>
        <div class="burial-pit">
          <div class="lowering-coffin" aria-hidden="true">⚰️ 💐 🕯️</div>
          <div class="ceremony-tombstone">
            <h4>R.I.P.</h4>
            <div class="tombstone-task-name">${esc(activeGrave.title)}</div>
            <div class="tombstone-meta">
              <div><strong>Created:</strong> ${esc(createdDisplay)}</div>
              <div><strong>Completed:</strong> ${esc(completedDisplay)}</div>
              <div><strong>Survived:</strong> ${esc(durationDisplay)}</div>
            </div>
            <p class="tombstone-epitaph">
              “Created with ambition. Delayed with dedication. Completed against all odds.”
            </p>
            <strong style="color:#fde047;letter-spacing:0.08em">FINALLY AT PEACE.</strong>
          </div>
        </div>
        ${renderNavButtons(5, 7, "Scene 7: Ghost's Final Interview →")}
      `;
      return;
    }

    if (currentScene === 7) {
      const waitNote =
        activeGrave.durationDays === null || activeGrave.durationDays === undefined
          ? "ages"
          : `${activeGrave.durationDays} day${activeGrave.durationDays === 1 ? "" : "s"}`;
      const ghostReplies = {
        happy: "I knew you could do it. Eventually.",
        suffer: `I spent ${waitNote} waiting for this moment.`,
        forgive: "I forgive you, but I remember everything.",
        comeback: "Please tell my unfinished siblings I love them. I finally escaped your task list.",
      };
      sceneBody.innerHTML = `
        <h2 class="funeral-headline" id="funeralHeadline">Scene 7: The Ghost's Final Interview</h2>
        <div class="ghost-float" aria-hidden="true">👻</div>
        <p class="funeral-caption"><strong>“Would you like to hear the deceased's final words?”</strong></p>
        <div class="funeral-choice-row">
          <button type="button" class="funeral-choice-btn" data-ghost-q="happy">Were you happy?</button>
          <button type="button" class="funeral-choice-btn" data-ghost-q="suffer">Did you suffer?</button>
          <button type="button" class="funeral-choice-btn" data-ghost-q="forgive">Do you forgive me?</button>
          <button type="button" class="funeral-choice-btn" data-ghost-q="comeback">Would you come back?</button>
        </div>
        <div class="crowd-bubble" id="ghostAnswerBox">
          ${ghostReply ? `👻 “${esc(ghostReply)}”` : "👻 Ask the floating task ghost a question above."}
        </div>
        ${renderNavButtons(6, 8, "Scene 8: Rate This Funeral →")}
      `;
      sceneBody.querySelectorAll("[data-ghost-q]").forEach((btn) => {
        btn.addEventListener("click", () => {
          ghostReply = ghostReplies[btn.dataset.ghostQ] || ghostReplies.happy;
          const box = document.getElementById("ghostAnswerBox");
          if (box) box.textContent = `👻 “${ghostReply}”`;
        });
      });
      return;
    }

    if (currentScene === 8) {
      const reviews = [
        "Absolutely heartbreaking.",
        "Beautifully unnecessary.",
        "The potato priest was incredible.",
        "The hearse was underfunded.",
        "10/10. Would complete another task.",
      ];
      const durText =
        activeGrave.durationDays === null || activeGrave.durationDays === undefined
          ? "an eternity"
          : `${activeGrave.durationDays} day(s)`;
      sceneBody.innerHTML = `
        <h2 class="funeral-headline" id="funeralHeadline">Scene 8: Official Funeral Review</h2>
        <p class="funeral-caption">Please rate today's ceremony for quality assurance:</p>
        <div class="funeral-choice-row">
          ${reviews
            .map((r) => `<button type="button" class="funeral-choice-btn" data-funeral-rate="${esc(r)}">${esc(r)}</button>`)
            .join("")}
        </div>
        <div class="eulogy-parchment" id="funeralReviewOutput">
          ${
            reviewResult
              ? esc(reviewResult)
              : "⭐⭐⭐⭐⭐ Select a rating above to publish your official review."
          }
        </div>
        ${renderNavButtons(7, 9, "Scene 9: Final Farewell →")}
      `;
      sceneBody.querySelectorAll("[data-funeral-rate]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const rating = btn.dataset.funeralRate;
          reviewResult = `“${rating}” — Verified critic report: The funeral was unnecessarily dramatic, the priest was a potato, and the deceased had been around for ${durText}. Five stars.`;
          const out = document.getElementById("funeralReviewOutput");
          if (out) out.textContent = reviewResult;
        });
      });
      return;
    }

    // Scene 9: Final Farewell
    sceneBody.innerHTML = `
      <div class="funeral-bell-wrap"><span style="font-size:3rem" aria-hidden="true">⚰️🕯️</span></div>
      <h2 class="funeral-headline" id="funeralHeadline">THE TASK IS DEAD. YOUR RESPONSIBILITIES LIVE ON.</h2>
      <p class="funeral-caption">
        “${esc(activeGrave.title)}” has been permanently enshrined in The Motivation Graveyard.
      </p>
      <div class="funeral-choice-row">
        <button type="button" class="funeral-primary-btn" id="funeralVisitGraveyardBtn">⚰️ VISIT THE GRAVEYARD</button>
        <button type="button" class="funeral-secondary-btn" id="funeralReturnListBtn">📋 RETURN TO THE TASK LIST</button>
      </div>
      ${renderNavButtons(8, null, "")}
    `;

    document.getElementById("funeralVisitGraveyardBtn")?.addEventListener("click", () => {
      closeFuneral();
      document.getElementById("motivation-graveyard")?.scrollIntoView({ behavior: "smooth" });
    });
    document.getElementById("funeralReturnListBtn")?.addEventListener("click", () => {
      closeFuneral();
      document.getElementById("task-manager")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  function openFuneral(graveRecordId) {
    const grave = window.UISasterApp?.getGraveRecordById?.(graveRecordId);
    if (!grave) return;
    activeGrave = grave;
    activeAnnouncement = announcements[Math.floor(Math.random() * announcements.length)];
    crowdIndex = Math.floor(Math.random() * crowdLines.length);
    ghostReply = "";
    reviewResult = "";
    seedPetals();
    document.body.classList.add("is-mourning");
    overlay.hidden = false;
    renderScene(1);
    playFuneralBell();
  }

  function closeFuneral() {
    document.body.classList.remove("is-mourning");
    overlay.hidden = true;
    activeGrave = null;
  }

  sceneBody.addEventListener("click", (e) => {
    const navBtn = e.target.closest("[data-funeral-goto]");
    if (!navBtn) return;
    renderScene(Number(navBtn.dataset.funeralGoto || 1));
  });

  skipEulogyBtn?.addEventListener("click", () => renderScene(4));
  closeBtn?.addEventListener("click", closeFuneral);

  bellToggleBtn?.addEventListener("click", () => {
    bellMuted = !bellMuted;
    bellToggleBtn.setAttribute("aria-pressed", String(!bellMuted));
    bellToggleBtn.textContent = bellMuted ? "🔇 Bell: Muted" : "🔊 Bell: ON";
    if (!bellMuted) playFuneralBell();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !overlay.hidden) closeFuneral();
  });

  window.UISasterFuneral = {
    open: openFuneral,
    close: closeFuneral,
    renderScene,
  };
});
