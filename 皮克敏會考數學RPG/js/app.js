/**
 * 皮克敏會考數學 RPG — 主應用程式引擎
 */
(function () {
  const CFG = window.APP_CONFIG;
  const ART = window.PIKMIN_ART;
  const STORE = window.StorageService;
  const BANK = window.QUIZ_BANK || [];
  const BANK_BY_ID = {};
  BANK.forEach(q => { BANK_BY_ID[q.id] = q; });

  const state = {
    role: null, // 'student' | 'teacher'
    student: null, // { school, className, seatNo }
    studentData: { records: [], wrongs: [], activeWrongs: [], cloudOk: false },
    teacherCreds: null, // { user, pass }
    teacherCache: null,
    activeQuiz: null,
    lastResultRecord: null,
    timerId: null
  };

  const $ = id => document.getElementById(id);

  // ==================== Initialization ====================
  function init() {
    renderDecorativeArt();
    updateSyncPill();
    bindEvents();
    populateTopicFilter();

    const last = STORE.getLastStudent();
    if (last) {
      $("inpSchool").value = last.school || "";
      $("inpClass").value = last.className || "";
      $("inpSeat").value = last.seatNo || "";
    }
  }

  function renderDecorativeArt() {
    $("brandPikminIcon").innerHTML = ART.pikminSprite("#ef4444", "flower");
    $("brandPikminIcon").querySelector("svg").style.width = "36px";
    $("brandPikminIcon").querySelector("svg").style.height = "46px";

    $("loginSquadArt").innerHTML = [
      ART.pikminSprite("#ef4444", "leaf", "d1"),
      ART.pikminSprite("#f59e0b", "bud", "d2"),
      ART.pikminSprite("#3b82f6", "flower", "d3"),
      CFG.SPEAKERS.oatchi.svg.replace('class="avatar-svg"', 'style="width:54px;height:54px;"'),
      ART.pikminSprite("#8b5cf6", "flower", "d1")
    ].join("");
  }

  function updateSyncPill() {
    const pill = $("syncStatusPill");
    if (STORE.isCloudEnabled()) {
      pill.className = "sync-pill cloud";
      pill.textContent = "☁️ Google 試算表已連線";
    } else {
      pill.className = "sync-pill local";
      pill.textContent = "💾 本機模式（可於老師後台設定 GAS）";
    }
  }

  function populateTopicFilter() {
    const sel = $("tFilterTopic");
    CFG.TOPICS.forEach(t => {
      const opt = document.createElement("option");
      opt.value = String(t.id);
      opt.textContent = `主題 ${String(t.id).padStart(2, "0")}：${t.name}`;
      sel.appendChild(opt);
    });
  }

  function showView(viewId) {
    ["viewLogin", "viewStudent", "viewQuiz", "viewResult", "viewTeacher"].forEach(v => {
      $(v).classList.toggle("hidden", v !== viewId);
    });
    document.body.classList.toggle("battle-mode", viewId === "viewQuiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function formatDuration(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function scoreClass(sc) {
    return sc >= 80 ? "hi" : sc >= 60 ? "mid" : "lo";
  }

  // ==================== Event Bindings ====================
  function bindEvents() {
    // Role switch on login
    $("tabRoleStudent").addEventListener("click", () => {
      $("tabRoleStudent").classList.add("active");
      $("tabRoleTeacher").classList.remove("active");
      $("formStudentLogin").classList.remove("hidden");
      $("formTeacherLogin").classList.add("hidden");
    });
    $("tabRoleTeacher").addEventListener("click", () => {
      $("tabRoleTeacher").classList.add("active");
      $("tabRoleStudent").classList.remove("active");
      $("formTeacherLogin").classList.remove("hidden");
      $("formStudentLogin").classList.add("hidden");
    });

    // Student login
    $("formStudentLogin").addEventListener("submit", async e => {
      e.preventDefault();
      const school = $("inpSchool").value.trim();
      const className = $("inpClass").value.trim();
      const seatNo = $("inpSeat").value.trim();
      if (!school || !className || !seatNo) {
        $("studentLoginErr").textContent = "請完整填寫學校、班級與座號！";
        return;
      }
      $("studentLoginErr").textContent = "";
      state.role = "student";
      state.student = { school, className, seatNo };
      STORE.saveLastStudent(state.student);
      $("userIdentityChip").textContent = `🌱 ${school} ${className} ${seatNo}號`;
      $("userIdentityChip").classList.remove("hidden");
      $("sparkliumChip").classList.remove("hidden");
      $("btnLogout").classList.remove("hidden");
      $("welcomeStudentName").textContent = `${school} ${className} ${seatNo}號`;

      await refreshStudentHub();
      switchStudentTab("map");
      showView("viewStudent");
    });

    // Teacher login
    $("formTeacherLogin").addEventListener("submit", async e => {
      e.preventDefault();
      const user = $("inpTeacherUser").value.trim();
      const pass = $("inpTeacherPass").value;
      if (user !== CFG.TEACHER_USER || pass !== CFG.TEACHER_PASS) {
        $("teacherLoginErr").textContent = "❌ 帳號或密碼錯誤，請重新確認！";
        return;
      }
      $("teacherLoginErr").textContent = "";
      state.role = "teacher";
      state.teacherCreds = { user, pass };
      $("userIdentityChip").textContent = `🎓 教師管理員 (${user})`;
      $("userIdentityChip").classList.remove("hidden");
      $("sparkliumChip").classList.add("hidden");
      $("btnLogout").classList.remove("hidden");

      showView("viewTeacher");
      await loadTeacherDashboard();
    });

    // Logout
    $("btnLogout").addEventListener("click", () => {
      stopQuizTimer();
      state.role = null;
      state.student = null;
      state.teacherCreds = null;
      $("userIdentityChip").classList.add("hidden");
      $("sparkliumChip").classList.add("hidden");
      $("btnLogout").classList.add("hidden");
      showView("viewLogin");
    });

    // Student sub-tabs
    $("navMap").addEventListener("click", () => switchStudentTab("map"));
    $("navHistory").addEventListener("click", () => switchStudentTab("history"));
    $("navWrongs").addEventListener("click", () => switchStudentTab("wrongs"));
    $("btnRefreshStudent").addEventListener("click", refreshStudentHub);
    $("btnStartAllWrongs").addEventListener("click", () => startWrongReview(null));

    // Quiz controls
    $("btnQuitQuiz").addEventListener("click", async () => {
      if (confirm("確定要中斷目前的探險並返回營地嗎？（未完成的測驗不會記錄成績）")) {
        stopQuizTimer();
        await refreshStudentHub();
        showView("viewStudent");
      }
    });
    $("btnNextStep").addEventListener("click", revealNextStep);
    $("btnRevealAllSteps").addEventListener("click", revealAllSteps);
    $("btnToggleSolImg").addEventListener("click", () => {
      $("solImgBox").classList.toggle("hidden");
    });
    $("btnNextQuestion").addEventListener("click", goNextQuestion);

    // Result controls
    $("btnResViewSheet").addEventListener("click", () => {
      if (state.lastResultRecord) openFullSheetModal(state.lastResultRecord);
    });
    $("btnResReviewWrongs").addEventListener("click", () => {
      if (!state.lastResultRecord) return;
      const wrongQids = state.lastResultRecord.answers.filter(a => !a.isCorrect).map(a => a.qid);
      if (wrongQids.length) startCustomReview("本次錯題即時救援", wrongQids);
    });
    $("btnResBackMap").addEventListener("click", async () => {
      await refreshStudentHub();
      switchStudentTab("map");
      showView("viewStudent");
    });

    // Teacher filters & tools
    ["tFilterSchool", "tFilterClass", "tFilterTopic", "tSortBy"].forEach(id => {
      $(id).addEventListener("change", renderTeacherTable);
    });
    $("tFilterKw").addEventListener("input", renderTeacherTable);
    $("btnTeacherRefresh").addEventListener("click", loadTeacherDashboard);
    $("btnExportCsv").addEventListener("click", exportTeacherCsv);
    $("btnOpenGasModal").addEventListener("click", () => {
      $("inpGasUrl").value = STORE.getGasUrl();
      $("gasTestResult").textContent = "";
      $("modalGas").classList.remove("hidden");
    });
    $("btnCloseGas").addEventListener("click", () => $("modalGas").classList.add("hidden"));
    $("btnTestSaveGas").addEventListener("click", async () => {
      const url = $("inpGasUrl").value.trim();
      $("gasTestResult").style.color = "#2563eb";
      $("gasTestResult").textContent = "⏳ 正在連線測試 Google Apps Script...";
      const res = await STORE.pingGas(url);
      if (res && res.ok) {
        STORE.setGasUrl(url);
        updateSyncPill();
        $("gasTestResult").style.color = "#15803d";
        $("gasTestResult").textContent = "✅ 連線成功！已自動建立試算表工作表並啟用雲端同步！";
        await loadTeacherDashboard();
      } else {
        $("gasTestResult").style.color = "#dc2626";
        $("gasTestResult").textContent = "❌ " + (res.error || "連線失敗，請確認部署權限為「所有人」且網址以 /exec 結尾");
      }
    });
    $("btnClearGas").addEventListener("click", () => {
      STORE.setGasUrl("");
      $("inpGasUrl").value = "";
      updateSyncPill();
      $("gasTestResult").style.color = "#92400e";
      $("gasTestResult").textContent = "💾 已切換回本機離線模式。";
    });

    // Sheet modal close
    $("btnCloseSheet").addEventListener("click", () => $("modalSheet").classList.add("hidden"));
    $("modalSheet").addEventListener("click", e => {
      if (e.target === $("modalSheet")) $("modalSheet").classList.add("hidden");
    });
    $("modalGas").addEventListener("click", e => {
      if (e.target === $("modalGas")) $("modalGas").classList.add("hidden");
    });
  }

  // ==================== Student Hub ====================
  function switchStudentTab(tab) {
    ["map", "history", "wrongs"].forEach(k => {
      const btnId = "nav" + k[0].toUpperCase() + k.slice(1);
      const divId = "studentTab" + k[0].toUpperCase() + k.slice(1);
      $(btnId).classList.toggle("active", k === tab);
      $(divId).classList.toggle("hidden", k !== tab);
    });
  }

  async function refreshStudentHub() {
    if (!state.student) return;
    state.studentData = await STORE.getStudentData(state.student);
    const { records, activeWrongs } = state.studentData;

    // Sparklium calculation: each correct answer gives 100 Sparklium
    const totalCorrect = records.reduce((acc, r) => acc + (Number(r.correctCount) || 0), 0);
    $("sparkliumChip").textContent = `✨ ${totalCorrect * 100} 閃閃能量`;
    $("wrongBadge").textContent = String(activeWrongs.length);

    // Best score per topic
    const bestByTopic = {};
    const attemptsByTopic = {};
    records.forEach(r => {
      if (r.mode === "normal" && r.topicId >= 1 && r.topicId <= 21) {
        bestByTopic[r.topicId] = Math.max(bestByTopic[r.topicId] || 0, r.score);
        attemptsByTopic[r.topicId] = (attemptsByTopic[r.topicId] || 0) + 1;
      }
    });

    const clearedCount = Object.values(bestByTopic).filter(sc => sc >= 60).length;
    $("statClearedTopics").textContent = `${clearedCount} / 21`;
    $("statTotalAttempts").textContent = String(records.length);
    $("statAvgScore").textContent = records.length
      ? `${Math.round(records.reduce((a, r) => a + r.score, 0) / records.length)} 分`
      : "--";

    renderTopicGrid(bestByTopic, attemptsByTopic);
    renderStudentHistory(records);
    renderStudentWrongs(activeWrongs);
  }

  function renderTopicGrid(bestByTopic, attemptsByTopic) {
    const grid = $("topicGrid");
    grid.innerHTML = CFG.TOPICS.map(t => {
      const best = bestByTopic[t.id];
      const tries = attemptsByTopic[t.id] || 0;
      const stars = best === undefined ? "☆☆☆" : best >= 90 ? "★★★" : best >= 75 ? "★★☆" : best >= 60 ? "★☆☆" : "☆☆☆";
      const cleared = best !== undefined && best >= 60;
      const supTag = t.sup > 0
        ? `<span class="meta-tag sup">含補充類似題 ${t.sup} 題</span>`
        : `<span class="meta-tag">全會考原題</span>`;
      return `
        <div class="topic-card ${cleared ? "cleared" : ""}">
          <div>
            <div class="topic-top">
              <span class="topic-num" style="background:${t.color};">主題 ${String(t.id).padStart(2, "0")}</span>
              <span class="topic-stars">${stars}</span>
            </div>
            <div class="topic-name">${t.name}</div>
            <div class="topic-zone">📍 ${t.zone} ・ 搭檔：${t.pikmin}</div>
          </div>
          <div>
            <div class="topic-meta" style="margin-bottom:8px;">
              <span class="meta-tag">共 ${t.total} 題</span>
              ${supTag}
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span class="topic-best">${best !== undefined ? `最高 ${best} 分 (${tries}次)` : "尚未探險"}</span>
              <button class="pk-btn pk-btn-green pk-btn-sm" data-start-topic="${t.id}" type="button">
                ${ART.leafIcon} 開始測驗
              </button>
            </div>
          </div>
        </div>
      `;
    }).join("");

    grid.querySelectorAll("[data-start-topic]").forEach(btn => {
      btn.addEventListener("click", () => startTopicQuiz(Number(btn.dataset.startTopic)));
    });
  }

  function renderStudentHistory(records) {
    const box = $("studentHistoryContainer");
    if (!records.length) {
      box.innerHTML = `<div style="text-align:center;padding:34px;color:#556b5d;">🌱 還沒有探險紀錄喔！快到「21主題探險地圖」挑選一個主題開始吧！</div>`;
      return;
    }
    box.innerHTML = `
      <div class="table-scroll">
        <table class="pk-table">
          <thead>
            <tr>
              <th>作答時間</th>
              <th>主題 / 模式</th>
              <th>得分</th>
              <th>答對題數</th>
              <th>耗時</th>
              <th>作答完整卷</th>
            </tr>
          </thead>
          <tbody>
            ${records.map((r, idx) => `
              <tr>
                <td>${r.timestamp || ""}</td>
                <td><b>${r.topicName || ("主題 " + r.topicId)}</b> ${r.mode === "review" ? '<span class="meta-tag sup">錯題複習</span>' : ""}</td>
                <td><span class="score-pill ${scoreClass(r.score)}">${r.score} 分</span></td>
                <td>${r.correctCount} / ${r.totalCount}</td>
                <td>${formatDuration(r.durationSec || 0)}</td>
                <td><button class="pk-btn pk-btn-blue pk-btn-sm" data-open-student-sheet="${idx}" type="button">📄 查看完整卷</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
    box.querySelectorAll("[data-open-student-sheet]").forEach(btn => {
      btn.addEventListener("click", () => {
        const rec = records[Number(btn.dataset.openStudentSheet)];
        if (rec) openFullSheetModal(rec);
      });
    });
  }

  function renderStudentWrongs(activeWrongs) {
    const box = $("studentWrongsContainer");
    $("btnStartAllWrongs").disabled = activeWrongs.length === 0;
    if (!activeWrongs.length) {
      box.innerHTML = `<div style="text-align:center;padding:34px;color:#15803d;font-weight:800;">🎉 汪汪！目前沒有待複習的錯題，歐慶給你一個大大的讚！</div>`;
      return;
    }
    // Group active wrongs by topic
    const byTopic = {};
    activeWrongs.forEach(w => {
      const q = BANK_BY_ID[w.qid];
      const tid = w.topicId || (q ? q.topicId : 0);
      if (!byTopic[tid]) byTopic[tid] = [];
      byTopic[tid].push(w);
    });

    const cards = Object.keys(byTopic).sort((a, b) => Number(a) - Number(b)).map(tid => {
      const t = CFG.TOPICS.find(x => x.id === Number(tid)) || { id: tid, name: "綜合主題", color: "#ef4444" };
      const list = byTopic[tid];
      return `
        <div class="topic-card" style="border-color:#fca5a5;">
          <div>
            <div class="topic-top">
              <span class="topic-num" style="background:${t.color};">主題 ${String(t.id).padStart(2, "0")}</span>
              <span class="badge-count">待複習 ${list.length} 題</span>
            </div>
            <div class="topic-name">${t.name}</div>
            <div class="topic-zone">包含題號：${list.map(x => x.qid).slice(0, 6).join("、")}${list.length > 6 ? "…" : ""}</div>
          </div>
          <button class="pk-btn pk-btn-red pk-btn-sm" data-review-topic="${t.id}" type="button">🐾 複習此主題錯題</button>
        </div>
      `;
    }).join("");

    box.innerHTML = `<div class="topic-grid">${cards}</div>`;
    box.querySelectorAll("[data-review-topic]").forEach(btn => {
      btn.addEventListener("click", () => startWrongReview(Number(btn.dataset.reviewTopic)));
    });
  }

  // ==================== RPG Battle Quiz Engine ====================
  function startTopicQuiz(topicId) {
    const topic = CFG.TOPICS.find(t => t.id === topicId);
    const qs = BANK.filter(q => q.topicId === topicId);
    if (!topic || !qs.length) return;
    launchQuiz({
      mode: "normal",
      topicId: topic.id,
      topicName: `主題 ${String(topic.id).padStart(2, "0")}：${topic.name}`,
      accentColor: topic.color,
      questions: qs
    });
  }

  function startWrongReview(topicIdFilter) {
    const list = state.studentData.activeWrongs.filter(w =>
      topicIdFilter ? Number(w.topicId) === Number(topicIdFilter) : true
    );
    const qids = list.map(w => w.qid).filter(id => Boolean(BANK_BY_ID[id]));
    if (!qids.length) return;
    const t = topicIdFilter ? CFG.TOPICS.find(x => x.id === topicIdFilter) : null;
    const title = t ? `錯題複習｜主題 ${String(t.id).padStart(2, "0")}：${t.name}` : "錯題複習｜全主題綜合特訓";
    startCustomReview(title, qids, topicIdFilter || 0);
  }

  function startCustomReview(title, qids, topicId = 0) {
    const qs = qids.map(id => BANK_BY_ID[id]).filter(Boolean);
    if (!qs.length) return;
    launchQuiz({
      mode: "review",
      topicId,
      topicName: title,
      accentColor: "#dc2626",
      questions: qs
    });
  }

  function launchQuiz({ mode, topicId, topicName, accentColor, questions }) {
    stopQuizTimer();
    state.activeQuiz = {
      mode,
      topicId,
      topicName,
      accentColor,
      questions,
      index: 0,
      answers: [],
      combo: 0,
      correctCount: 0,
      startTime: Date.now(),
      revealedSteps: 0,
      answeredCurrent: false
    };

    $("quizTopicTitle").textContent = topicName;
    $("battleSquad").innerHTML = [
      ART.pikminSprite("#ef4444", "leaf", "d1"),
      ART.pikminSprite("#f59e0b", "bud", "d2"),
      ART.pikminSprite("#3b82f6", "flower", "d3")
    ].join("");

    state.timerId = setInterval(() => {
      if (!state.activeQuiz) return;
      const sec = Math.floor((Date.now() - state.activeQuiz.startTime) / 1000);
      $("quizTimerText").textContent = `⏱️ ${formatDuration(sec)}`;
    }, 1000);

    showView("viewQuiz");
    renderCurrentQuestion();
  }

  function stopQuizTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function renderCurrentQuestion() {
    const quiz = state.activeQuiz;
    const q = quiz.questions[quiz.index];
    quiz.answeredCurrent = false;
    quiz.revealedSteps = 0;

    // Progress & HUD
    const pct = Math.round(((quiz.index + 1) / quiz.questions.length) * 100);
    $("quizProgressText").textContent = `第 ${quiz.index + 1} / ${quiz.questions.length} 題`;
    $("quizProgressFill").style.width = `${pct}%`;
    $("quizComboChip").textContent = `🔥 Combo ${quiz.combo}`;
    $("quizScoreChip").textContent = `🎯 答對 ${quiz.correctCount}`;

    // Monster stage
    $("battleMonsterArt").innerHTML = ART.monsterSprite(quiz.accentColor || "#ef4444");
    $("battleMonsterName").textContent = `遭遇：${q.monster || "紅點恰比"}`;
    $("battleMonsterHp").style.width = "100%";
    $("battleMonsterBox").classList.remove("hit");
    $("battleSquad").classList.remove("attack");
    $("stageCallout").textContent = "歐利瑪：仔細讀題，選出正確選項擊退阻礙吧！";

    // Badges
    const badges = [`<span class="q-badge">📌 ${q.source}</span>`];
    if (q.isSupplement) {
      badges.push(`<span class="q-badge sup">🌿 ${q.supplementNote}</span>`);
    }
    if (q.isNonChoiceAdapted) {
      badges.push(`<span class="q-badge nc">✨ 會考非選擇題改編單選</span>`);
    }
    $("qBadges").innerHTML = badges.join("");

    // Shared 題組 stem
    if (q.stemImg) {
      $("qStemImg").src = q.stemImg;
      $("qStemBox").classList.remove("hidden");
    } else {
      $("qStemBox").classList.add("hidden");
    }

    // Question image / HTML + SVG
    if (q.qImg) {
      $("qImg").src = q.qImg;
      $("qImageBox").classList.remove("hidden");
    } else {
      $("qImageBox").classList.add("hidden");
    }

    if (q.qHtml || q.svg) {
      $("qTextBox").innerHTML = (q.qHtml || "") + (q.svg || "");
      $("qTextBox").classList.remove("hidden");
    } else {
      $("qTextBox").classList.add("hidden");
    }

    // Options
    $("optionsGrid").innerHTML = q.options.map(opt => `
      <button class="opt-btn" data-opt="${opt.key}" type="button">
        <span class="opt-key k${opt.key}">${opt.key}</span>
        <span>${opt.text}</span>
      </button>
    `).join("");
    $("optionsGrid").querySelectorAll(".opt-btn").forEach(btn => {
      btn.addEventListener("click", () => handleAnswer(btn.dataset.opt));
    });

    // Reset feedback panel
    $("feedbackPanel").classList.add("hidden");
    $("solImgBox").classList.add("hidden");
    $("btnNextQuestion").textContent = (quiz.index + 1 === quiz.questions.length)
      ? "🏆 查看探險結算"
      : "🌱 前進下一題 ▶";
  }

  function handleAnswer(chosenKey) {
    const quiz = state.activeQuiz;
    if (!quiz || quiz.answeredCurrent) return;
    quiz.answeredCurrent = true;

    const q = quiz.questions[quiz.index];
    const isCorrect = (chosenKey === q.answer);

    if (isCorrect) {
      quiz.correctCount += 1;
      quiz.combo += 1;
      $("battleSquad").classList.add("attack");
      $("battleMonsterBox").classList.add("hit");
      $("battleMonsterHp").style.width = "0%";
      $("stageCallout").textContent = `ピキッ！命中弱點！獲得 +100 閃閃能量 (Combo x${quiz.combo})！`;
      // If review mode & correct, immediately resolve wrong question!
      if (quiz.mode === "review" && state.student) {
        STORE.resolveWrong(state.student, q.id);
      }
    } else {
      quiz.combo = 0;
      $("stageCallout").textContent = "歐慶：汪汪！別緊張，我們一步步來看怎麼解！";
    }

    $("quizComboChip").textContent = `🔥 Combo ${quiz.combo}`;
    $("quizScoreChip").textContent = `🎯 答對 ${quiz.correctCount}`;

    quiz.answers.push({
      qid: q.id,
      topicId: q.topicId,
      chosen: chosenKey,
      correct: q.answer,
      isCorrect
    });

    // Lock option buttons & highlight correct/wrong
    $("optionsGrid").querySelectorAll(".opt-btn").forEach(btn => {
      btn.disabled = true;
      const k = btn.dataset.opt;
      if (k === q.answer) btn.classList.add("correct");
      else if (k === chosenKey && !isCorrect) btn.classList.add("wrong");
    });

    // Show progressive step-by-step Pikmin feedback!
    const fb = $("feedbackPanel");
    fb.classList.remove("hidden", "is-wrong");
    if (!isCorrect) fb.classList.add("is-wrong");

    const banner = $("fbBanner");
    banner.className = "fb-banner " + (isCorrect ? "ok" : "no");
    banner.textContent = isCorrect
      ? `🎉 ピキッ！答對了（答案 ${q.answer}）！皮克敏小隊成功搬回數學寶物！來看看救援隊的逐步解析確認觀念：`
      : `🐾 汪汪！這題你選了 (${chosenKey})，正確答案是 (${q.answer})！別灰心，讓救援隊一步一步陪你破解：`;

    $("stepList").innerHTML = "";
    quiz.revealedSteps = 0;

    if (q.solImg) {
      $("solImg").src = q.solImg;
      $("btnToggleSolImg").classList.remove("hidden");
    } else {
      $("btnToggleSolImg").classList.add("hidden");
    }

    // Automatically reveal Step 1 first!
    revealNextStep();
    fb.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function renderStepCardHtml(st) {
    const sp = CFG.SPEAKERS[st.speaker] || CFG.SPEAKERS.olimar;
    return `
      <div class="step-card" style="border-left-color:${sp.color};background:${sp.bg};">
        ${sp.svg}
        <div>
          <div class="step-speaker" style="color:${sp.color};">${sp.name}・${sp.role}</div>
          <div class="step-title">${st.title}</div>
          <div class="step-text">${st.text}</div>
        </div>
      </div>
    `;
  }

  function revealNextStep() {
    const quiz = state.activeQuiz;
    if (!quiz) return;
    const q = quiz.questions[quiz.index];
    if (quiz.revealedSteps >= q.steps.length) return;
    const st = q.steps[quiz.revealedSteps];
    quiz.revealedSteps += 1;
    $("stepList").insertAdjacentHTML("beforeend", renderStepCardHtml(st));
    updateStepButtons(q);
  }

  function revealAllSteps() {
    const quiz = state.activeQuiz;
    if (!quiz) return;
    const q = quiz.questions[quiz.index];
    while (quiz.revealedSteps < q.steps.length) {
      const st = q.steps[quiz.revealedSteps];
      quiz.revealedSteps += 1;
      $("stepList").insertAdjacentHTML("beforeend", renderStepCardHtml(st));
    }
    if (q.solImg) $("solImgBox").classList.remove("hidden");
    updateStepButtons(q);
  }

  function updateStepButtons(q) {
    const quiz = state.activeQuiz;
    const rem = q.steps.length - quiz.revealedSteps;
    if (rem > 0) {
      $("btnNextStep").disabled = false;
      $("btnNextStep").textContent = `👉 下一步解析 (${quiz.revealedSteps}/${q.steps.length})`;
      $("btnRevealAllSteps").classList.remove("hidden");
    } else {
      $("btnNextStep").disabled = true;
      $("btnNextStep").textContent = `✅ 已顯示全部 ${q.steps.length} 步驟`;
      $("btnRevealAllSteps").classList.add("hidden");
    }
  }

  async function goNextQuestion() {
    const quiz = state.activeQuiz;
    if (!quiz) return;
    if (quiz.index + 1 < quiz.questions.length) {
      quiz.index += 1;
      renderCurrentQuestion();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      await finishQuiz();
    }
  }

  async function finishQuiz() {
    stopQuizTimer();
    const quiz = state.activeQuiz;
    const durationSec = Math.max(1, Math.floor((Date.now() - quiz.startTime) / 1000));
    const total = quiz.questions.length;
    const correct = quiz.correctCount;
    const score = Math.round((correct / total) * 100);

    const submitRes = await STORE.submitAttempt({
      school: state.student.school,
      className: state.student.className,
      seatNo: state.student.seatNo,
      topicId: quiz.topicId,
      topicName: quiz.topicName,
      score,
      correctCount: correct,
      totalCount: total,
      durationSec,
      mode: quiz.mode,
      answers: quiz.answers
    });

    state.lastResultRecord = submitRes.record;

    // Render Result Screen
    const rank = score >= 90 ? "S" : score >= 80 ? "A" : score >= 60 ? "B" : "C";
    $("resRankCircle").textContent = rank;
    $("resTitle").textContent = score >= 80 ? "🎉 太棒了！皮克敏探險大成功！" : score >= 60 ? "🌿 順利通過關卡！" : "🐾 歐慶陪你再接再厲！";
    $("resSubtitle").textContent = `${quiz.topicName} ・ ${state.student.school} ${state.student.className} ${state.student.seatNo}號`;
    $("resScore").textContent = `${score} 分`;
    $("resCorrect").textContent = `${correct} / ${total}`;
    $("resTime").textContent = formatDuration(durationSec);

    if (submitRes.cloudSynced) {
      $("resSyncNote").textContent = "☁️ 成績與完整作答卷已同步登錄至 Google 試算表！";
    } else if (STORE.isCloudEnabled()) {
      $("resSyncNote").textContent = `⚠️ 已先保存於本機（Google 試算表暫時無法連線：${submitRes.cloudError}）`;
    } else {
      $("resSyncNote").textContent = "💾 成績與完整作答卷已儲存（若老師已設定 GAS 網址將同步至 Google 試算表）";
    }

    const quotes = {
      S: "歐利瑪隊長：「探險日誌紀錄最高評價 S！你的數學實力就像滿開花朵的皮克敏一樣閃耀！」",
      A: "謝帕德隊長：「非常出色的表現！再把少數幾題小失誤複習一下就無敵了！」",
      B: "通訊官柯林：「表現穩健！點擊『查看本次作答完整卷』複習錯題，下次一定直衝 S 級！」",
      C: "歐慶：「汪汪！別氣餒，錯題都幫你收進錯題本囉，跟我一起做錯題複習一定會變超強！」"
    };
    $("resPikminQuote").textContent = quotes[rank];

    const hasWrong = quiz.answers.some(a => !a.isCorrect);
    $("btnResReviewWrongs").classList.toggle("hidden", !hasWrong);

    showView("viewResult");
  }

  // ==================== Full Answer Sheet Modal ====================
  function openFullSheetModal(rec) {
    $("sheetModalTitle").textContent = `📄 作答完整卷 — ${rec.topicName || ("主題 " + rec.topicId)}`;
    $("sheetModalSub").textContent = `${rec.school} ${rec.className} ${rec.seatNo}號 ｜ 得分 ${rec.score} 分（${rec.correctCount}/${rec.totalCount}）｜ ${rec.timestamp}`;

    const answers = rec.answers || [];
    if (!answers.length) {
      $("sheetModalBody").innerHTML = `<p style="text-align:center;color:#64748b;">此筆紀錄沒有逐題作答明細。</p>`;
    } else {
      $("sheetModalBody").innerHTML = answers.map((a, idx) => {
        const q = BANK_BY_ID[a.qid];
        if (!q) {
          return `<div class="sheet-item ${a.isCorrect ? "ok" : "no"}"><b>第 ${idx + 1} 題 (${a.qid})</b>：作答 (${a.chosen}) ／ 正解 (${a.correct})</div>`;
        }
        const stepsHtml = (q.steps || []).map(renderStepCardHtml).join("");
        return `
          <div class="sheet-item ${a.isCorrect ? "ok" : "no"}">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;margin-bottom:8px;">
              <div>
                <b>第 ${idx + 1} 題</b>
                <span class="q-badge" style="margin-left:6px;">${q.source}</span>
                ${q.isSupplement ? `<span class="q-badge sup" style="margin-left:4px;">🌿 ${q.supplementNote}</span>` : ""}
              </div>
              <div style="font-weight:900;color:${a.isCorrect ? "#15803d" : "#dc2626"};">
                ${a.isCorrect ? "✅ 答對" : "❌ 答錯"} ｜ 你的答案：(${a.chosen || "-"}) ｜ 正確答案：(${a.correct})
              </div>
            </div>
            ${q.stemImg ? `<div class="stem-box"><div class="stem-box-title">📖 題組選文</div><img src="${q.stemImg}" style="max-width:100%;" /></div>` : ""}
            ${q.qImg ? `<div class="q-img-wrap"><img src="${q.qImg}" alt="${q.id}" /></div>` : ""}
            ${(q.qHtml || q.svg) ? `<div class="q-text-box">${q.qHtml || ""}${q.svg || ""}</div>` : ""}
            ${q.isSupplement || q.isNonChoiceAdapted ? `<div style="font-size:13.5px;margin-bottom:10px;color:#334155;">${q.options.map(o => `<span style="margin-right:12px;${o.key===q.answer?'font-weight:900;color:#15803d;':''}">(${o.key}) ${o.text}</span>`).join("")}</div>` : ""}
            <details ${a.isCorrect ? "" : "open"}>
              <summary style="cursor:pointer;font-weight:800;color:#1f4d2b;margin-bottom:8px;">🌱 展開皮克敏逐步解析與圖解</summary>
              <div class="step-list">${stepsHtml}</div>
              ${q.solImg ? `<div class="sol-img-box"><img src="${q.solImg}" alt="官方解析" /></div>` : ""}
            </details>
          </div>
        `;
      }).join("");
    }
    $("modalSheet").classList.remove("hidden");
  }

  // ==================== Teacher Dashboard ====================
  async function loadTeacherDashboard() {
    if (!state.teacherCreds) return;
    $("teacherTableContainer").innerHTML = `<div style="padding:28px;text-align:center;color:#556b5d;">⏳ 正在讀取成績資料...</div>`;
    const res = await STORE.teacherQuery(state.teacherCreds.user, state.teacherCreds.pass, {});
    if (!res.ok) {
      $("teacherTableContainer").innerHTML = `<div class="error-msg">${res.error}</div>`;
      return;
    }
    state.teacherCache = res;

    // Populate School & Class dropdowns
    const prevSchool = $("tFilterSchool").value;
    const prevClass = $("tFilterClass").value;

    $("tFilterSchool").innerHTML = `<option value="">全部學校 (${res.schools.length})</option>` +
      res.schools.map(s => `<option value="${s}">${s}</option>`).join("");
    $("tFilterClass").innerHTML = `<option value="">全部班級 (${res.classes.length})</option>` +
      res.classes.map(c => `<option value="${c}">${c}</option>`).join("");

    if (res.schools.includes(prevSchool)) $("tFilterSchool").value = prevSchool;
    if (res.classes.includes(prevClass)) $("tFilterClass").value = prevClass;

    renderTeacherClassChips(res.allRecords);
    renderTeacherTable();
  }

  function renderTeacherClassChips(allRecs) {
    const box = $("teacherClassChips");
    const byClass = {};
    allRecs.forEach(r => {
      const k = r.className || "未填班級";
      if (!byClass[k]) byClass[k] = [];
      byClass[k].push(r.score);
    });
    const keys = Object.keys(byClass).sort();
    const curCls = $("tFilterClass").value;
    if (!keys.length) {
      box.innerHTML = `<span style="font-size:13.5px;color:#64748b;">尚無班級作答紀錄（學生完成測驗後將自動顯示各班卡片）</span>`;
      return;
    }
    box.innerHTML = `<div class="class-chip ${!curCls ? "active" : ""}" data-cls=""><b>全部班級</b><div style="font-size:12px;">共 ${allRecs.length} 筆</div></div>` +
      keys.map(k => {
        const arr = byClass[k];
        const avg = Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
        return `<div class="class-chip ${curCls === k ? "active" : ""}" data-cls="${k}"><b>${k} 班</b><div style="font-size:12px;">${arr.length} 筆｜均分 ${avg}</div></div>`;
      }).join("");

    box.querySelectorAll(".class-chip").forEach(ch => {
      ch.addEventListener("click", () => {
        $("tFilterClass").value = ch.dataset.cls;
        renderTeacherClassChips(allRecs);
        renderTeacherTable();
      });
    });
  }

  function getFilteredTeacherRecords() {
    if (!state.teacherCache) return [];
    let list = [...state.teacherCache.allRecords];
    const school = $("tFilterSchool").value;
    const cls = $("tFilterClass").value;
    const topic = $("tFilterTopic").value;
    const kw = $("tFilterKw").value.trim().toLowerCase();
    const sort = $("tSortBy").value;

    if (school) list = list.filter(r => r.school === school);
    if (cls) list = list.filter(r => r.className === cls);
    if (topic) list = list.filter(r => String(r.topicId) === topic);
    if (kw) {
      list = list.filter(r =>
        String(r.seatNo).toLowerCase().includes(kw) ||
        String(r.className).toLowerCase().includes(kw) ||
        String(r.school).toLowerCase().includes(kw) ||
        String(r.topicName).toLowerCase().includes(kw)
      );
    }

    if (sort === "seat_asc") {
      list.sort((a, b) => (a.className || "").localeCompare(b.className || "") || (Number(a.seatNo) || 0) - (Number(b.seatNo) || 0));
    } else if (sort === "score_desc") {
      list.sort((a, b) => b.score - a.score);
    } else if (sort === "score_asc") {
      list.sort((a, b) => a.score - b.score);
    } else {
      list.sort((a, b) => (b.timestamp || "").localeCompare(a.timestamp || ""));
    }
    return list;
  }

  function renderTeacherTable() {
    const list = getFilteredTeacherRecords();
    $("tStatCount").textContent = String(list.length);
    if (list.length) {
      const avg = Math.round((list.reduce((a, r) => a + r.score, 0) / list.length) * 10) / 10;
      const passRate = Math.round((list.filter(r => r.score >= 60).length / list.length) * 100);
      const maxScore = Math.max(...list.map(r => r.score));
      $("tStatAvg").textContent = `${avg} 分`;
      $("tStatPass").textContent = `${passRate}%`;
      $("tStatMax").textContent = `${maxScore} 分`;
    } else {
      $("tStatAvg").textContent = "--";
      $("tStatPass").textContent = "--";
      $("tStatMax").textContent = "--";
    }

    if (state.teacherCache) {
      // keep chip active state synced with dropdown
      const curCls = $("tFilterClass").value;
      $("teacherClassChips").querySelectorAll(".class-chip").forEach(el => {
        el.classList.toggle("active", el.dataset.cls === curCls);
      });
    }

    const box = $("teacherTableContainer");
    if (!list.length) {
      box.innerHTML = `<div style="text-align:center;padding:34px;color:#64748b;">尚無符合條件的測驗成績紀錄。</div>`;
      return;
    }

    box.innerHTML = `
      <table class="pk-table">
        <thead>
          <tr>
            <th>提交時間</th>
            <th>學校</th>
            <th>班級</th>
            <th>座號</th>
            <th>測驗主題</th>
            <th>得分</th>
            <th>答對題數</th>
            <th>耗時</th>
            <th>檢視</th>
          </tr>
        </thead>
        <tbody>
          ${list.map((r, idx) => `
            <tr>
              <td>${r.timestamp || ""}</td>
              <td>${r.school}</td>
              <td><b>${r.className}</b></td>
              <td>${r.seatNo} 號</td>
              <td>${r.topicName || ("主題 " + r.topicId)} ${r.mode === "review" ? '<span class="meta-tag sup">複習</span>' : ""}</td>
              <td><span class="score-pill ${scoreClass(r.score)}">${r.score} 分</span></td>
              <td>${r.correctCount} / ${r.totalCount}</td>
              <td>${formatDuration(r.durationSec || 0)}</td>
              <td><button class="pk-btn pk-btn-blue pk-btn-sm" data-open-teacher-sheet="${idx}" type="button">📄 完整卷</button></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
    box.querySelectorAll("[data-open-teacher-sheet]").forEach(btn => {
      btn.addEventListener("click", () => {
        const rec = list[Number(btn.dataset.openTeacherSheet)];
        if (rec) openFullSheetModal(rec);
      });
    });
  }

  function exportTeacherCsv() {
    const list = getFilteredTeacherRecords();
    if (!list.length) {
      alert("目前沒有可匯出的成績資料！");
      return;
    }
    const headers = ["提交時間", "學校", "班級", "座號", "主題編號", "主題名稱", "模式", "得分", "答對題數", "總題數", "耗時(秒)"];
    const rows = list.map(r => [
      r.timestamp, r.school, r.className, r.seatNo, r.topicId, r.topicName,
      r.mode === "review" ? "錯題複習" : "正式測驗", r.score, r.correctCount, r.totalCount, r.durationSec
    ]);
    const csv = "\uFEFF" + [headers, ...rows]
      .map(row => row.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    const cls = $("tFilterClass").value || "全校";
    a.download = `皮克敏會考數學成績_${cls}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
