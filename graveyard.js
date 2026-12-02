/* ==========================================================================
   UI-Saster — The Motivation Graveyard & Mr. Undertaker (graveyard.js)
   Permanent Memorial Records, Search, Sort & Undertaker Commentary
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const gridEl = document.getElementById("tombstonesGrid");
  const emptyEl = document.getElementById("graveyardEmpty");
  const searchInput = document.getElementById("graveSearchInput");
  const sortSelect = document.getElementById("graveSortSelect");

  const totalEl = document.getElementById("graveTotalCount");
  const oldestEl = document.getElementById("graveOldestVal");
  const fastestEl = document.getElementById("graveFastestVal");
  const avgEl = document.getElementById("graveAvgVal");
  const undertakerEl = document.getElementById("undertakerDialogue");

  if (!gridEl) return;

  function esc(s) {
    return window.UISasterApp?.escapeHtml ? window.UISasterApp.escapeHtml(s) : String(s);
  }

  function updateUndertakerDialogue(records) {
    if (!undertakerEl) return;
    const tasks = window.UISasterApp?.getTasksSnapshot?.() || [];
    const pendingCount = tasks.filter((t) => !t.completed).length;
    const totalBuried = records.length;

    let line = "“It has been quiet here. Suspiciously quiet.”";
    if (totalBuried === 0) {
      line = "“It has been quiet here. Suspiciously quiet.”";
    } else if (records.some((r) => typeof r.durationDays === "number" && r.durationDays > 30)) {
      line = "“We had almost listed that oldest task as a historical monument.”";
    } else if (totalBuried === 1) {
      line = "“MY FIRST CUSTOMER! I mean… congratulations.”";
    } else if (totalBuried >= 10) {
      line = "“At this rate, I shall need a larger cemetery.”";
    } else if (totalBuried >= 5) {
      line = "“Business is booming. I am concerned about your workload.”";
    } else if (pendingCount === 0) {
      line = "“WAIT. WHAT AM I SUPPOSED TO DO NOW?”";
    } else {
      line = `“${totalBuried} responsibilities peacefully laid to rest. Keep them coming.”`;
    }

    undertakerEl.textContent = line;
  }

  function updateSummaryStats(records) {
    if (totalEl) totalEl.textContent = String(records.length);

    const knownDurations = records
      .map((r) => r.durationDays)
      .filter((d) => typeof d === "number" && !Number.isNaN(d));

    if (!knownDurations.length) {
      if (oldestEl) oldestEl.textContent = "—";
      if (fastestEl) fastestEl.textContent = "—";
      if (avgEl) avgEl.textContent = "—";
      return;
    }

    const maxDays = Math.max(...knownDurations);
    const minDays = Math.min(...knownDurations);
    const avgDays = (knownDurations.reduce((a, b) => a + b, 0) / knownDurations.length).toFixed(1);

    if (oldestEl) oldestEl.textContent = `${maxDays}d`;
    if (fastestEl) fastestEl.textContent = minDays === 0 ? "Same day" : `${minDays}d`;
    if (avgEl) avgEl.textContent = `${avgDays}d`;
  }

  function sortRecords(records, mode) {
    const copy = [...records];
    if (mode === "oldest") {
      return copy.sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt));
    }
    if (mode === "longest") {
      return copy.sort((a, b) => {
        const da = typeof a.durationDays === "number" ? a.durationDays : -1;
        const db = typeof b.durationDays === "number" ? b.durationDays : -1;
        return db - da;
      });
    }
    if (mode === "shortest") {
      return copy.sort((a, b) => {
        const da = typeof a.durationDays === "number" ? a.durationDays : Number.MAX_SAFE_INTEGER;
        const db = typeof b.durationDays === "number" ? b.durationDays : Number.MAX_SAFE_INTEGER;
        return da - db;
      });
    }
    // newest burial default
    return copy.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
  }

  function openRecordModal(graveId) {
    const record = window.UISasterApp?.getGraveRecordById?.(graveId);
    if (!record || !window.UISasterApp?.openModal) return;

    const created = record.createdAt
      ? window.UISasterApp.formatDisplayDate(record.createdAt)
      : "Creation date unavailable";
    const completed = window.UISasterApp.formatDisplayDate(record.completedAt);
    const duration = window.UISasterApp.formatDurationLabel(record.durationDays);

    window.UISasterApp.openModal(
      `⚰️ Memorial Record: ${record.title}`,
      `
        <div style="background:#0f172a;color:#f8fafc;border:3px solid #fde047;border-radius:12px;padding:18px;font-family:'Times New Roman',serif;text-align:center">
          <div style="font-size:1.6rem">⚰️ 🕯️</div>
          <h4 style="margin:6px 0;color:#fde047;letter-spacing:0.08em">HERE LIES A RESPONSIBILITY</h4>
          <p style="font-size:1.15rem;font-weight:800;margin:6px 0 12px">${esc(record.title)}</p>
          <div style="text-align:left;background:rgba(255,255,255,0.06);padding:10px 12px;border-radius:8px;font-family:Arial,sans-serif;font-size:0.86rem;line-height:1.7">
            <div><strong>Born:</strong> ${esc(created)}</div>
            <div><strong>Passed:</strong> ${esc(completed)}</div>
            <div><strong>Time Alive:</strong> ${esc(duration)}</div>
            <div><strong>Cause of Death:</strong> ${esc(record.causeOfDeath || "Excessive productivity.")}</div>
            <div><strong>Final Status:</strong> Laid to Rest (Completed)</div>
          </div>
          <p style="font-style:italic;color:#cbd5e1;margin:12px 0">
            “It was postponed. It was neglected. But in the end, it was completed.”
          </p>
          <button type="button" id="rewatchFuneralBtn" class="btn-add-task" style="width:100%">
            🔔 Rewatch Full Funeral Ceremony
          </button>
        </div>
      `
    );

    document.getElementById("rewatchFuneralBtn")?.addEventListener("click", () => {
      window.UISasterApp.closeModal?.();
      window.UISasterFuneral?.open?.(record.id);
    });
  }

  function renderGraveyard() {
    const allRecords = window.UISasterApp?.getGraveyardRecords?.() || [];
    updateSummaryStats(allRecords);
    updateUndertakerDialogue(allRecords);

    if (!allRecords.length) {
      gridEl.innerHTML = "";
      if (emptyEl) emptyEl.hidden = false;
      return;
    }
    if (emptyEl) emptyEl.hidden = true;

    const query = (searchInput?.value || "").trim().toLowerCase();
    const sortMode = sortSelect?.value || "newest";
    const filtered = sortRecords(
      allRecords.filter((r) => r.title.toLowerCase().includes(query)),
      sortMode
    );

    if (!filtered.length) {
      gridEl.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:#cbd5e1;font-family:'Comic Sans MS',cursive">No tombstones match “${esc(query)}”.</p>`;
      return;
    }

    gridEl.innerHTML = filtered
      .map((rec) => {
        const created = rec.createdAt
          ? window.UISasterApp.formatDisplayDate(rec.createdAt)
          : "Creation date unavailable";
        const completed = window.UISasterApp.formatDisplayDate(rec.completedAt);
        const duration = window.UISasterApp.formatDurationLabel(rec.durationDays);

        return `
          <button type="button" class="tombstone-card" data-grave-id="${esc(rec.id)}" aria-label="View memorial for ${esc(rec.title)}">
            <div class="tomb-cross-row" aria-hidden="true">✝️ ⚰️</div>
            <div class="tomb-kicker">HERE LIES A RESPONSIBILITY</div>
            <div class="tomb-title">${esc(rec.title)}</div>
            <div class="tomb-details">
              <div><strong>Born:</strong> ${esc(created)}</div>
              <div><strong>Passed:</strong> ${esc(completed)}</div>
              <div><strong>Time alive:</strong> ${esc(duration)}</div>
              <div><strong>Cause:</strong> ${esc(rec.causeOfDeath || "Excessive productivity.")}</div>
            </div>
            <span class="tomb-status-pill">Laid to Rest</span>
            <div class="tomb-decor" aria-hidden="true">🕯️ 🥀 🕯️</div>
          </button>
        `;
      })
      .join("");
  }

  gridEl.addEventListener("click", (e) => {
    const card = e.target.closest(".tombstone-card[data-grave-id]");
    if (!card) return;
    openRecordModal(card.dataset.graveId);
  });

  searchInput?.addEventListener("input", renderGraveyard);
  sortSelect?.addEventListener("change", renderGraveyard);

  window.UISasterGraveyard = {
    render: renderGraveyard,
    openRecordModal,
  };

  renderGraveyard();
});
