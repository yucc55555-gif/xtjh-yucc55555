// ============================================================================
// 小叮噹卡通 RPG《一元一次方程式大冒險》主控制邏輯
// 特色：每完成任何一個學習單項，立即施放全螢幕煙花恭喜並提供一鍵前往下一關攻略！
// ============================================================================

(() => {
  const SAVE_KEY = "ch3_doraemon_rpg_save_v2";

  function createDefaultState() {
    return {
      heroName: "小叮噹",
      heroClassId: "doraemon",
      exp: 0,
      hp: 120,
      mp: 70,
      selectedRealm: "3-1",
      completedScrolls: [],
      solvedSimplify: [],
      solvedBalance: [],
      solvedModeling: [],
      clearedRealms: [],
      solvedThinking: [],
      records: {},
      mistakes: []
    };
  }

  let state = loadState();
  let worldMap = null;
  let battleCanvas = null;
  let balanceCanvas = null;
  let fireworks = null;

  let battle = null;
  let simIdx = 0;
  let simStepCount = 1;
  let balIdx = 0;
  let balState = null;
  let modIdx = 0;
  let modCelebratedThisLoad = false;
  let currentCaseIdx = 0;
  let mockExam = null;
  let tempClassId = state.heroClassId;
  let nextStageCallback = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultState();
      return { ...createDefaultState(), ...JSON.parse(raw) };
    } catch {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {}
  }

  function getHeroClass() {
    return CH3_DATA.heroClasses.find((c) => c.id === state.heroClassId) || CH3_DATA.heroClasses[0];
  }

  function getLevelInfo(exp) {
    const lvls = CH3_DATA.levels;
    let cur = lvls[0];
    let next = lvls[1] || lvls[0];
    for (let i = 0; i < lvls.length; i++) {
      if (exp >= lvls[i].exp) {
        cur = lvls[i];
        next = lvls[i + 1] || null;
      }
    }
    return { cur, next };
  }

  function addExp(amount, reason = "") {
    const beforeLv = getLevelInfo(state.exp).cur.lv;
    state.exp += amount;
    const afterInfo = getLevelInfo(state.exp);
    if (afterInfo.cur.lv > beforeLv) {
      const cls = getHeroClass();
      state.hp = cls.maxHp;
      state.mp = cls.maxMp;
      RPGAudio.levelUp();
      showToast(`🔔 升級啦！Lv.${afterInfo.cur.lv}【${afterInfo.cur.title}】銅鑼燒體力全滿！`);
    } else if (reason) {
      showToast(`⭐ +${amount} 經驗值｜${reason}`);
    }
    saveState();
    renderHUD();
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("rpgToast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  // -------------------- 全螢幕煙花恭喜通過 + 建議下一關攻略 --------------------
  function triggerItemFireworks({ itemTitle, doraQuote, expGain = 0, nextTitle, nextDesc, onNext }) {
    if (fireworks) fireworks.launchShow(4600);
    RPGAudio.fireworks();

    // 繪製慶祝頭像（小叮噹或小叮鈴）
    const av = document.getElementById("celebAvatarCanvas");
    if (av) {
      const ctx = av.getContext("2d");
      ctx.clearRect(0, 0, av.width, av.height);
      RPGEngine.drawMiniDoraemonHead(ctx, 38, 40, 30, state.heroClassId === "dorami");
    }

    document.getElementById("celebTitle").textContent = `🎉 恭喜通過「${itemTitle}」！`;
    document.getElementById("celebMessage").textContent =
      doraQuote || "太棒了！連大雄都拍手叫好，快拿出任意門繼續往下一關邁進吧！";

    const rewardEl = document.getElementById("celebRewardBadge");
    if (expGain > 0) {
      rewardEl.style.display = "inline-block";
      rewardEl.textContent = `🥞 獲得通關獎勵：+${expGain} 經驗值！`;
    } else {
      rewardEl.style.display = "inline-block";
      rewardEl.textContent = `⭐ 溫故知新完成！熟練度大提升！`;
    }

    document.getElementById("celebNextTitle").textContent = nextTitle || "繼續探索 CH3 下一關！";
    document.getElementById("celebNextDesc").textContent = nextDesc || "點擊下方粉紅任意門立即前往下一關攻略！";

    nextStageCallback = onNext || null;
    const goBtn = document.getElementById("btnCelebGoNext");
    goBtn.style.display = nextStageCallback ? "inline-flex" : "none";

    document.getElementById("celebrationModal").classList.add("open");
  }

  function closeCelebrationModal() {
    document.getElementById("celebrationModal").classList.remove("open");
  }

  // -------------------- 1. HUD 與導覽切換 --------------------
  function renderHUD() {
    const cls = getHeroClass();
    const { cur, next } = getLevelInfo(state.exp);
    const maxHp = cls.maxHp;
    const maxMp = cls.maxMp;
    state.hp = Math.min(state.hp, maxHp);
    state.mp = Math.min(state.mp, maxMp);

    document.getElementById("hudLevel").textContent = `Lv.${cur.lv}`;
    document.getElementById("hudHeroName").textContent =
      state.heroName === cls.name ? cls.name : `${state.heroName}（${cls.name}）`;
    document.getElementById("hudHeroTitle").textContent = cur.title;

    document.getElementById("hudHpText").textContent = `${state.hp}/${maxHp}`;
    document.getElementById("hudHpBar").style.width = `${(state.hp / maxHp) * 100}%`;

    document.getElementById("hudMpText").textContent = `${state.mp}/${maxMp}`;
    document.getElementById("hudMpBar").style.width = `${(state.mp / maxMp) * 100}%`;

    if (next) {
      const gained = state.exp - cur.exp;
      const needed = next.exp - cur.exp;
      document.getElementById("hudExpText").textContent = `${gained}/${needed}`;
      document.getElementById("hudExpBar").style.width = `${Math.min(100, (gained / needed) * 100)}%`;
    } else {
      document.getElementById("hudExpText").textContent = `MAX`;
      document.getElementById("hudExpBar").style.width = `100%`;
    }
  }

  function switchView(viewId) {
    RPGAudio.click();
    document.querySelectorAll(".nav-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.view === viewId);
    });
    document.querySelectorAll(".view-section").forEach((s) => {
      s.classList.toggle("active", s.id === `view-${viewId}`);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (viewId === "battle" && !battle) {
      startBattle(state.selectedRealm, "all");
    }
    if (viewId === "exam") {
      renderReport();
    }
  }

  // -------------------- 2. 冒險地圖與知識卷軸（含單項煙花） --------------------
  function initWorldMap() {
    const canvas = document.getElementById("worldMapCanvas");
    worldMap = new RPGEngine.WorldMapCanvas(canvas, (realmId) => {
      selectRealm(realmId);
    });
    selectRealm(state.selectedRealm);

    document.querySelectorAll("[data-quick-realm]").forEach((btn) => {
      btn.addEventListener("click", () => {
        RPGAudio.click();
        selectRealm(btn.dataset.quickRealm);
      });
    });
  }

  function selectRealm(realmId) {
    state.selectedRealm = realmId;
    saveState();
    if (worldMap) {
      worldMap.setState({
        selectedId: realmId,
        clearedRealms: state.clearedRealms,
        heroClassId: state.heroClassId
      });
    }
    const realm = CH3_DATA.realms.find((r) => r.id === realmId) || CH3_DATA.realms[0];
    const isCleared = state.clearedRealms.includes(realm.id);
    const qs = CH3_DATA.questions.filter((q) => q.realm === realm.id);
    const mastered = qs.filter((q) => state.records[q.id]?.correct > 0).length;

    const detail = document.getElementById("realmDetailPanel");
    detail.innerHTML = `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <span class="badge badge-gold">${realm.code} 冒險關卡</span>
          <span class="badge ${isCleared ? "badge-emerald" : "badge-cyan"}">${isCleared ? "★ 已擊敗對手" : `精熟度 ${mastered}/${qs.length} 題`}</span>
        </div>
        <h2 style="font-size:1.42rem;color:${realm.themeColor};margin-bottom:4px;font-weight:900;">${realm.name}｜${realm.subtitle}</h2>
        <p style="font-size:0.94rem;color:#334155;margin-bottom:14px;font-weight:600;">${realm.story}</p>

        <div class="boss-preview-box">
          <h4>😈 守關對手：${realm.boss.name}（體力 ${realm.boss.hp}）</h4>
          <p style="font-size:0.86rem;color:#475569;font-weight:600;">${realm.boss.subtitle}</p>
          <p style="font-size:0.86rem;color:#be123c;margin-top:6px;font-weight:700;">「${realm.boss.taunt}」</p>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:8px;">
        <button class="btn btn-gold" id="btnJumpBattle">💥 空氣砲挑戰：${realm.boss.name}（${qs.length} 題）</button>
        ${
          realm.labId
            ? `<button class="btn btn-door" id="btnJumpLab">🎒 前往 ${realm.code} 秘密道具實驗室</button>`
            : `<button class="btn btn-door" id="btnJumpMock">📝 參加 12 題記憶吐司段考模擬</button>`
        }
      </div>
    `;

    document.getElementById("btnJumpBattle").addEventListener("click", () => {
      document.getElementById("battleRealmSelect").value = realm.id;
      switchView("battle");
      startBattle(realm.id, "all");
    });

    const labBtn = document.getElementById("btnJumpLab");
    if (labBtn) {
      labBtn.addEventListener("click", () => {
        switchView("labs");
        switchLabTab(realm.labId);
      });
    }
    const mockBtn = document.getElementById("btnJumpMock");
    if (mockBtn) {
      mockBtn.addEventListener("click", () => {
        switchView("exam");
        startMockExam("full");
      });
    }

    // 渲染秘密道具知識筆記卡片（每張皆有獨立過關煙花按鈕！）
    document.getElementById("scrollsSectionTitle").textContent = `📘 ${realm.code} ${realm.name}・秘密道具筆記（點選完成領煙花！）`;
    const scrollsWrap = document.getElementById("scrollsContainer");
    scrollsWrap.innerHTML = realm.scrolls
      .map((sc, sIdx) => {
        const done = state.completedScrolls.includes(sc.id);
        return `
          <div class="scroll-card ${done ? "completed" : ""}" id="card-${sc.id}">
            <div>
              <h3><span>${sc.title}</span><span class="badge ${done ? "badge-emerald" : "badge-cyan"}">${done ? "✅ 已學會" : sc.badge}</span></h3>
              <ul>
                ${sc.points.map((p) => `<li>${p}</li>`).join("")}
              </ul>
              <div class="scroll-example">
                <strong>🌟 課本／試卷精選例題：</strong>${sc.example.q}
                ${sc.example.steps.map((st, idx) => `<div class="step-line">Step ${idx + 1}. ${st}</div>`).join("")}
              </div>
            </div>
            <div class="scroll-footer">
              <span style="font-size:0.82rem;color:#64748b;font-weight:700;">${done ? "🎆 已獲得本單項煙花勳章" : "讀懂上面重點與例題了嗎？"}</span>
              <button class="btn ${done ? "btn-emerald" : "btn-gold"} btn-sm" data-complete-scroll="${sc.id}" data-scroll-idx="${sIdx}">
                ${done ? "🎆 重放過關煙花＆看下一關" : "✅ 我懂了！完成本單項放煙花"}
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    scrollsWrap.querySelectorAll("[data-complete-scroll]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const scId = btn.dataset.completeScroll;
        const sIdx = Number(btn.dataset.scrollIdx);
        completeScrollItem(realm, sIdx, scId);
      });
    });
  }

  function completeScrollItem(realm, sIdx, scId) {
    const sc = realm.scrolls[sIdx];
    const isFirst = !state.completedScrolls.includes(scId);
    let expGain = 0;
    if (isFirst) {
      state.completedScrolls.push(scId);
      expGain = 25;
      addExp(expGain);
      selectRealm(realm.id);
    }

    // 決定建議的下一關攻略！
    const nextScroll = realm.scrolls[sIdx + 1];
    if (nextScroll) {
      triggerItemFireworks({
        itemTitle: `${realm.code} ${sc.title}`,
        doraQuote: "好厲害！這個單項的秘密道具心法你已經完全掌握了，快趁勝追擊下一個主題吧！",
        expGain,
        nextTitle: `📘 ${nextScroll.title}`,
        nextDesc: `繼續閱讀 ${realm.name} 的下一個重點單項，集滿所有筆記就能啟動秘密道具實驗室！`,
        onNext: () => {
          const target = document.getElementById(`card-${nextScroll.id}`);
          if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    } else if (realm.labId) {
      const labNames = {
        "lab-3-1": "🔎 3-1 縮小燈化簡實驗室",
        "lab-3-2": "⚖️ 3-2 等量平衡天平機",
        "lab-3-3": "🕰️ 3-3 時光機應用模擬台"
      };
      triggerItemFireworks({
        itemTitle: `${realm.code} 全部筆記單項`,
        doraQuote: `太棒了！你把【${realm.name}】的所有重點都讀通了！現在小叮噹從四次元口袋拿出互動道具讓你親手實驗！`,
        expGain,
        nextTitle: labNames[realm.labId],
        nextDesc: "動手操作互動道具驗證觀念，過關一樣有專屬煙花獎勵喔！",
        onNext: () => {
          switchView("labs");
          switchLabTab(realm.labId);
        }
      });
    } else {
      triggerItemFireworks({
        itemTitle: "段考 5 大失分紅燈區攻略",
        doraQuote: "記憶吐司吃下肚了！準備好進場用空氣砲把 0 分考卷大魔王轟成 100 分吧！",
        expGain,
        nextTitle: "💥 挑戰最終對手：0 分考卷大魔王",
        nextDesc: "進入 22 世紀考場，迎戰 108 會考與段考魔王題！",
        onNext: () => {
          document.getElementById("battleRealmSelect").value = "exam";
          switchView("battle");
          startBattle("exam", "all");
        }
      });
    }
  }

  // -------------------- 3. 秘密道具互動實驗室（每項完成放煙花！） --------------------
  function switchLabTab(labId) {
    document.querySelectorAll(".lab-tab-btn").forEach((b) => {
      const active = b.dataset.lab === labId;
      b.classList.toggle("btn-primary", active);
      b.classList.toggle("btn-ghost", !active);
    });
    document.querySelectorAll(".lab-panel").forEach((p) => {
      p.classList.toggle("active", p.id === labId);
    });
  }

  function initLabs() {
    document.querySelectorAll(".lab-tab-btn").forEach((b) => {
      b.addEventListener("click", () => {
        RPGAudio.click();
        switchLabTab(b.dataset.lab);
      });
    });

    // --- Lab 3-1 縮小燈化簡顯微鏡 ---
    renderSimPresetButtons();
    document.getElementById("btnSimNextStep").addEventListener("click", () => {
      const lab = CH3_DATA.simplifyLabs[simIdx];
      if (simStepCount < lab.steps.length) {
        simStepCount++;
        RPGAudio.spell();
        renderSimLab();
        if (simStepCount === lab.steps.length) {
          completeSimplifyLab(simIdx);
        }
      }
    });
    document.getElementById("btnSimShowAll").addEventListener("click", () => {
      simStepCount = CH3_DATA.simplifyLabs[simIdx].steps.length;
      renderSimLab();
      completeSimplifyLab(simIdx);
    });
    document.getElementById("btnSimReset").addEventListener("click", () => {
      simStepCount = 1;
      RPGAudio.click();
      renderSimLab();
    });
    document.getElementById("simProbeSlider").addEventListener("input", renderSimProbe);
    renderSimLab();

    // --- Lab 3-2 秘密道具等量平衡天平 ---
    balanceCanvas = new RPGEngine.BalanceScaleCanvas(document.getElementById("balanceScaleCanvas"));
    renderBalPresetButtons();
    document.getElementById("btnBalAdd").addEventListener("click", () => applyBalanceOp("add"));
    document.getElementById("btnBalSub").addEventListener("click", () => applyBalanceOp("sub"));
    document.getElementById("btnBalMul").addEventListener("click", () => applyBalanceOp("mul"));
    document.getElementById("btnBalDiv").addEventListener("click", () => applyBalanceOp("div"));
    document.getElementById("btnBalReset").addEventListener("click", () => {
      RPGAudio.click();
      loadBalancePuzzle(balIdx);
    });
    document.getElementById("btnBalUnfair").addEventListener("click", () => {
      RPGAudio.error();
      balanceCanvas.setState(balState.left, balState.right, balState.targetX, -0.28);
      appendBalLog("⚠️ 禁忌測試：只幫左盤 +2、右盤沒加 → 天平瞬間傾斜！等號不再成立！（已自動復原）", true);
      setTimeout(() => balanceCanvas.setState(balState.left, balState.right, balState.targetX), 1400);
    });
    document.getElementById("btnBalDivZero").addEventListener("click", () => {
      RPGAudio.error();
      balanceCanvas.setState(balState.left, balState.right, balState.targetX, 0.3);
      appendBalLog("🚫 違反等量除法公理：除數絕不能是 0！（解 6x=2x 也絕不能同除以 x！）", true);
      setTimeout(() => balanceCanvas.setState(balState.left, balState.right, balState.targetX), 1400);
    });
    loadBalancePuzzle(0);

    // --- Lab 3-3 時光機應用模擬台 ---
    renderModPresetButtons();
    document.getElementById("modSlider").addEventListener("input", updateModelingView);
    loadModelingLab(0);
  }

  function renderSimPresetButtons() {
    const simBtns = document.getElementById("simPresetBtns");
    simBtns.innerHTML = CH3_DATA.simplifyLabs
      .map((lab, i) => {
        const done = state.solvedSimplify.includes(lab.id);
        return `<button class="btn ${i === simIdx ? "btn-gold" : "btn-ghost"} btn-sm" data-sim-idx="${i}">${done ? "✅ " : ""}${lab.title}</button>`;
      })
      .join("");
    simBtns.querySelectorAll("button").forEach((b) => {
      b.addEventListener("click", () => {
        RPGAudio.click();
        simIdx = Number(b.dataset.simIdx);
        simStepCount = 1;
        renderSimPresetButtons();
        renderSimLab();
      });
    });
  }

  function completeSimplifyLab(idx) {
    const lab = CH3_DATA.simplifyLabs[idx];
    const isFirst = !state.solvedSimplify.includes(lab.id);
    let expGain = 0;
    if (isFirst) {
      state.solvedSimplify.push(lab.id);
      expGain = 30;
      addExp(expGain);
      renderSimPresetButtons();
    }
    const nextLab = CH3_DATA.simplifyLabs[idx + 1];
    if (nextLab) {
      triggerItemFireworks({
        itemTitle: `3-1 ${lab.title}`,
        doraQuote: "縮小燈照得一清二楚！別忘了拖動下方滑桿看看 x 不論代多少，化簡前後都完全相等喔！",
        expGain,
        nextTitle: `🔎 ${nextLab.title}`,
        nextDesc: "繼續體驗下一個 3-1 化簡秘密道具實驗，避開所有段考陷阱！",
        onNext: () => {
          simIdx = idx + 1;
          simStepCount = 1;
          renderSimPresetButtons();
          renderSimLab();
        }
      });
    } else {
      triggerItemFireworks({
        itemTitle: "3-1 縮小燈化簡實驗室全破",
        doraQuote: "3-1 三大化簡實驗全部通過！現在就拿著空氣砲，去空地水管阻止胖虎的走音括號攻擊吧！",
        expGain,
        nextTitle: "💥 3-1 空氣砲挑戰：胖虎的走音括號怪",
        nextDesc: "用剛剛練好的化簡絕招，把胖虎的體力歸零！",
        onNext: () => {
          document.getElementById("battleRealmSelect").value = "3-1";
          switchView("battle");
          startBattle("3-1", "all");
        }
      });
    }
  }

  function renderSimLab() {
    const lab = CH3_DATA.simplifyLabs[simIdx];
    document.getElementById("simTitleBadge").textContent = lab.title;
    document.getElementById("simMainExpr").textContent = `化簡目標：${lab.expr}`;
    const list = document.getElementById("simStepList");
    const visible = lab.steps.slice(0, simStepCount);
    list.innerHTML = visible
      .map(
        (st, i) => `
      <div class="step-item ${i === visible.length - 1 ? "latest" : ""}">
        <div>
          <span class="badge badge-cyan" style="margin-bottom:4px;">Step ${i + 1}｜${st.label}</span>
          <div class="step-math">${st.math}</div>
        </div>
        <div style="font-size:0.88rem;color:#334155;max-width:440px;font-weight:600;">🔔 ${st.note}</div>
      </div>
    `
      )
      .join("");
    document.getElementById("btnSimNextStep").disabled = simStepCount >= lab.steps.length;
    renderSimProbe();
  }

  function renderSimProbe() {
    const lab = CH3_DATA.simplifyLabs[simIdx];
    const x = Number(document.getElementById("simProbeSlider").value);
    document.getElementById("simProbeXVal").textContent = x;
    const vOrig = Math.round(lab.evalOriginal(x) * 1000) / 1000;
    const vSimp = Math.round(lab.evalSimplified(x) * 1000) / 1000;
    let html = `
      <div class="probe-metric">
        <div style="font-size:0.82rem;color:#475569;font-weight:700;">原代數式的值</div>
        <div class="val" style="color:#0096e0;">${vOrig}</div>
      </div>
      <div class="probe-metric">
        <div style="font-size:0.82rem;color:#475569;font-weight:700;">正確化簡 (${lab.simplifiedText})</div>
        <div class="val" style="color:#059669;">${vSimp} ✅</div>
      </div>
    `;
    if (lab.evalWrongNoDenom) {
      const vWrong = Math.round(lab.evalWrongNoDenom(x) * 1000) / 1000;
      html += `
        <div class="probe-metric" style="border-color:#ef4444;background:#fff1f2;">
          <div style="font-size:0.82rem;color:#be123c;font-weight:800;">❌ 錯誤去分母 (x - 7)</div>
          <div class="val" style="color:#dc2626;">${vWrong}</div>
          <div style="font-size:0.75rem;color:#be123c;font-weight:700;">數值被放大 6 倍，不等於原式！</div>
        </div>
      `;
    }
    document.getElementById("simProbeMetrics").innerHTML = html;
  }

  function fmtSide(s) {
    const xVal = Math.round(s.x * 100) / 100;
    const cVal = Math.round(s.c * 100) / 100;
    const parts = [];
    if (Math.abs(xVal) > 0.001) parts.push(xVal === 1 ? "x" : xVal === -1 ? "-x" : `${xVal}x`);
    if (Math.abs(cVal) > 0.001 || parts.length === 0) {
      if (parts.length > 0 && cVal > 0) parts.push(`+ ${cVal}`);
      else if (parts.length > 0 && cVal < 0) parts.push(`- ${Math.abs(cVal)}`);
      else parts.push(`${cVal}`);
    }
    return parts.join(" ");
  }

  function renderBalPresetButtons() {
    const balBtns = document.getElementById("balPresetBtns");
    balBtns.innerHTML = CH3_DATA.balancePuzzles
      .map((p, i) => {
        const done = state.solvedBalance.includes(p.id);
        return `<button class="btn ${i === balIdx ? "btn-gold" : "btn-ghost"} btn-sm" data-bal-idx="${i}">${done ? "✅ " : ""}${p.title}</button>`;
      })
      .join("");
    balBtns.querySelectorAll("button").forEach((b) => {
      b.addEventListener("click", () => {
        RPGAudio.click();
        loadBalancePuzzle(Number(b.dataset.balIdx));
      });
    });
  }

  function loadBalancePuzzle(idx) {
    balIdx = idx;
    const p = CH3_DATA.balancePuzzles[idx];
    balState = {
      id: p.id,
      title: p.title,
      left: { ...p.left },
      right: { ...p.right },
      targetX: p.targetX,
      solved: false
    };
    renderBalPresetButtons();
    document.getElementById("balGuideText").innerHTML = `🔔 <strong>${p.title}</strong>：${p.guide}`;
    document.getElementById("balLogBox").innerHTML = `<div>📌 初始方程式：<strong>${p.equationText}</strong></div>`;
    updateBalanceUI();
  }

  function appendBalLog(html, isWarn = false) {
    const box = document.getElementById("balLogBox");
    const div = document.createElement("div");
    div.style.color = isWarn ? "#dc2626" : "#0f172a";
    div.style.fontWeight = isWarn ? "800" : "600";
    div.innerHTML = html;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function applyBalanceOp(op) {
    const rawVal = Number(document.getElementById("balOpValue").value);
    const term = document.getElementById("balOpTerm").value;
    if (Number.isNaN(rawVal) || rawVal === 0) {
      RPGAudio.error();
      appendBalLog("⚠️ 請輸入不為 0 的數字！（乘除 0 會破壞天平！）", true);
      return;
    }

    if ((op === "mul" || op === "div") && term === "x") {
      RPGAudio.error();
      balanceCanvas.setState(balState.left, balState.right, balState.targetX, 0.25);
      appendBalLog("🚫 禁止兩邊同乘或同除以未知數 x（可能除以 0 遺失解）！請改選「純數字（鈴鐺常數）」。", true);
      setTimeout(() => balanceCanvas.setState(balState.left, balState.right, balState.targetX), 1200);
      return;
    }

    let opLabel = "";
    if (op === "add") {
      balState.left[term] += rawVal;
      balState.right[term] += rawVal;
      opLabel = `兩邊同加 ${rawVal}${term === "x" ? "x" : ""}`;
    } else if (op === "sub") {
      balState.left[term] -= rawVal;
      balState.right[term] -= rawVal;
      opLabel = `兩邊同減 ${rawVal}${term === "x" ? "x" : ""}`;
    } else if (op === "mul") {
      balState.left.x *= rawVal;
      balState.left.c *= rawVal;
      balState.right.x *= rawVal;
      balState.right.c *= rawVal;
      opLabel = `放大燈兩邊同乘 ${rawVal}`;
    } else if (op === "div") {
      balState.left.x /= rawVal;
      balState.left.c /= rawVal;
      balState.right.x /= rawVal;
      balState.right.c /= rawVal;
      opLabel = `縮小燈兩邊同除以 ${rawVal}`;
    }

    RPGAudio.balance();
    updateBalanceUI();
    appendBalLog(`⚖️ ${opLabel} ⇒ <strong>${fmtSide(balState.left)} = ${fmtSide(balState.right)}</strong>`);

    const lSolved =
      Math.abs(balState.left.x - 1) < 0.001 &&
      Math.abs(balState.left.c) < 0.001 &&
      Math.abs(balState.right.x) < 0.001;
    const rSolved =
      Math.abs(balState.right.x - 1) < 0.001 &&
      Math.abs(balState.right.c) < 0.001 &&
      Math.abs(balState.left.x) < 0.001;

    if ((lSolved || rSolved) && !balState.solved) {
      balState.solved = true;
      balanceCanvas.burstSparkles();
      appendBalLog(`🎉 <strong style="color:#059669;">完美平衡！成功解出 x = ${balState.targetX}！</strong>`);

      const isFirst = !state.solvedBalance.includes(balState.id);
      let expGain = 0;
      if (isFirst) {
        state.solvedBalance.push(balState.id);
        expGain = 35;
        addExp(expGain);
        renderBalPresetButtons();
      }

      const nextPuzzle = CH3_DATA.balancePuzzles[balIdx + 1];
      if (nextPuzzle) {
        triggerItemFireworks({
          itemTitle: `3-2 ${balState.title}（x = ${balState.targetX}）`,
          doraQuote: "叮咚！天平完美水平，你把等量公理操作得像 22 世紀的科學家一樣精準！",
          expGain,
          nextTitle: `⚖️ ${nextPuzzle.title}（${nextPuzzle.equationText}）`,
          nextDesc: "下一關的天平更有挑戰性，準備好繼續攻略嗎？",
          onNext: () => loadBalancePuzzle(balIdx + 1)
        });
      } else {
        triggerItemFireworks({
          itemTitle: "3-2 等量平衡天平機全關卡制霸",
          doraQuote: "太厲害了！四道天平謎題全部破解！現在就去任意門館教訓小夫的失衡機器人吧！",
          expGain,
          nextTitle: "💥 3-2 空氣砲對決：小夫的炫耀失衡機器人",
          nextDesc: "用等量公理與移項法則實戰打敗小夫的玩具機器人！",
          onNext: () => {
            document.getElementById("battleRealmSelect").value = "3-2";
            switchView("battle");
            startBattle("3-2", "all");
          }
        });
      }
    }
  }

  function updateBalanceUI() {
    document.getElementById("balCurrentEq").textContent = `${fmtSide(balState.left)} = ${fmtSide(balState.right)}`;
    balanceCanvas.setState(balState.left, balState.right, balState.targetX);
  }

  function renderModPresetButtons() {
    const modBtns = document.getElementById("modPresetBtns");
    modBtns.innerHTML = CH3_DATA.modelingLabs
      .map((m, i) => {
        const done = state.solvedModeling.includes(m.id);
        return `<button class="btn ${i === modIdx ? "btn-gold" : "btn-ghost"} btn-sm" data-mod-idx="${i}">${done ? "✅ " : ""}${m.title}</button>`;
      })
      .join("");
    modBtns.querySelectorAll("button").forEach((b) => {
      b.addEventListener("click", () => {
        RPGAudio.click();
        loadModelingLab(Number(b.dataset.modIdx));
      });
    });
  }

  function loadModelingLab(idx) {
    modIdx = idx;
    modCelebratedThisLoad = false;
    const m = CH3_DATA.modelingLabs[idx];
    renderModPresetButtons();
    document.getElementById("modSourceBadge").textContent = m.source;
    document.getElementById("modTitle").textContent = m.title;
    document.getElementById("modProblem").textContent = m.problem;
    document.getElementById("modVarLabel").textContent = m.varLabel;

    const slider = document.getElementById("modSlider");
    slider.min = m.min;
    slider.max = m.max;
    const mid = Math.round((m.min + m.max) / 2);
    slider.value = mid === m.answerX ? m.min + 2 : mid;
    updateModelingView();
  }

  function updateModelingView() {
    const m = CH3_DATA.modelingLabs[modIdx];
    const x = Number(document.getElementById("modSlider").value);
    document.getElementById("modSliderVal").textContent = x;
    const lv = m.calcLeft(x);
    const rv = m.calcRight(x);
    const maxVal = Math.max(Math.abs(lv), Math.abs(rv), 10) * 1.12;
    const isMatch = lv === rv;

    document.getElementById("modCompareBars").innerHTML = `
      <div class="cbar-row">
        <div style="display:flex;justify-content:space-between;font-size:0.92rem;font-weight:700;">
          <span>${m.eqLeftLabel}</span><strong style="color:#0096e0;">${lv} ${m.unit}</strong>
        </div>
        <div class="cbar-track">
          <div class="cbar-fill" style="width:${Math.max(12, (Math.max(0, lv) / maxVal) * 100)}%;background:linear-gradient(90deg,#38bdf8,#0096e0);">${lv}</div>
        </div>
      </div>
      <div class="cbar-row">
        <div style="display:flex;justify-content:space-between;font-size:0.92rem;font-weight:700;">
          <span>${m.eqRightLabel}</span><strong style="color:#db2777;">${rv} ${m.unit}</strong>
        </div>
        <div class="cbar-track">
          <div class="cbar-fill" style="width:${Math.max(12, (Math.max(0, rv) / maxVal) * 100)}%;background:linear-gradient(90deg,#f472b6,#ec4899);">${rv}</div>
        </div>
      </div>
    `;

    const status = document.getElementById("modStatusBox");
    if (isMatch) {
      status.style.background = "#d1fae5";
      status.style.border = "2px solid #10b981";
      status.style.color = "#065f46";
      status.innerHTML = `🎯 等量達成！（左式 = 右式 = ${lv} ${m.unit}）<br><span style="font-weight:600;color:#0f172a;">${m.insight}</span>`;

      if (!modCelebratedThisLoad) {
        modCelebratedThisLoad = true;
        const isFirst = !state.solvedModeling.includes(m.id);
        let expGain = 0;
        if (isFirst) {
          state.solvedModeling.push(m.id);
          expGain = 35;
          addExp(expGain);
          renderModPresetButtons();
        }
        const nextMod = CH3_DATA.modelingLabs[modIdx + 1];
        if (nextMod) {
          triggerItemFireworks({
            itemTitle: `3-3 ${m.title}`,
            doraQuote: "找到完美平衡點了！原來應用問題的方程式就是在找左右兩邊完全相等的那個神奇數字！",
            expGain,
            nextTitle: `🕰️ ${nextMod.title}`,
            nextDesc: "繼續啟動時光機，體驗下一個經典生活應用題模型！",
            onNext: () => loadModelingLab(modIdx + 1)
          });
        } else {
          triggerItemFireworks({
            itemTitle: "3-3 時光機應用模擬全破",
            doraQuote: "露營帳篷、時光機年齡差、折繩測井深全都難不倒你！現在去修復時光悖論亂碼怪吧！",
            expGain,
            nextTitle: "💥 3-3 空氣砲對決：時光悖論亂碼怪",
            nextDesc: "用『設→列→解→驗』四步心法迎戰 3-3 應用問題守關對手！",
            onNext: () => {
              document.getElementById("battleRealmSelect").value = "3-3";
              switchView("battle");
              startBattle("3-3", "all");
            }
          });
        }
      }
    } else {
      const diff = Math.abs(lv - rv);
      status.style.background = "#fff1f2";
      status.style.border = "2px solid #fda4af";
      status.style.color = "#be123c";
      status.innerHTML = `⚖️ 尚未相等！左右兩式相差 <strong>${diff} ${m.unit}</strong>，再往${x < m.answerX ? "右（調大）" : "左（調小）"}滑動看看！`;
    }
  }

  // -------------------- 4. 小叮噹空氣砲 RPG 戰鬥系統 --------------------
  function initBattle() {
    battleCanvas = new RPGEngine.BattleArenaCanvas(document.getElementById("battleArenaCanvas"));
    document.getElementById("btnStartBattle").addEventListener("click", () => {
      RPGAudio.spell();
      const realmId = document.getElementById("battleRealmSelect").value;
      const diff = document.getElementById("battleDiffSelect").value;
      startBattle(realmId, diff);
    });
  }

  function startBattle(realmId, diff = "all") {
    const realm = CH3_DATA.realms.find((r) => r.id === realmId) || CH3_DATA.realms[0];
    const cls = getHeroClass();
    state.hp = cls.maxHp;
    state.mp = cls.maxMp;
    renderHUD();

    let pool = CH3_DATA.questions.filter((q) => q.realm === realm.id);
    if (diff !== "all" && realm.id !== "exam") {
      const filtered = pool.filter((q) => q.difficulty === diff);
      if (filtered.length > 0) pool = filtered;
    }
    pool = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(6, pool.length));

    battle = {
      realm,
      queue: pool,
      idx: 0,
      bossMaxHp: realm.boss.hp,
      bossHp: realm.boss.hp,
      combo: 0,
      answered: false,
      hintUsed: false,
      correctCount: 0
    };

    battleCanvas.configure({
      realmId: realm.id,
      heroClass: cls,
      bossType: realm.boss.type,
      heroHpPct: 1,
      bossHpPct: 1
    });

    document.getElementById("battleHeroName").textContent =
      state.heroName === cls.name ? cls.name : `${state.heroName}（${cls.name}）`;
    document.getElementById("battleBossName").textContent = realm.boss.name;
    document.getElementById("battleDialogue").innerHTML = `😈 <strong>${realm.boss.name}</strong>：「${realm.boss.taunt}」`;
    updateBattleBars();
    renderBattleQuestion();
  }

  function updateBattleBars() {
    const cls = getHeroClass();
    document.getElementById("battleHeroHpText").textContent = `${state.hp}/${cls.maxHp}`;
    document.getElementById("battleHeroHpBar").style.width = `${(state.hp / cls.maxHp) * 100}%`;
    document.getElementById("battleBossHpText").textContent = `${Math.max(0, battle.bossHp)}/${battle.bossMaxHp}`;
    document.getElementById("battleBossHpBar").style.width = `${(Math.max(0, battle.bossHp) / battle.bossMaxHp) * 100}%`;

    const comboEl = document.getElementById("battleComboBadge");
    if (battle.combo >= 2) {
      comboEl.style.display = "inline-block";
      comboEl.textContent = `🔥 連擊 ×${battle.combo}`;
    } else {
      comboEl.style.display = "none";
    }
    battleCanvas.configure({
      heroHpPct: state.hp / cls.maxHp,
      bossHpPct: Math.max(0, battle.bossHp) / battle.bossMaxHp
    });
    renderHUD();
  }

  function renderBattleQuestion() {
    const stage = document.getElementById("battleQuestionStage");
    if (!battle) return;

    if (battle.bossHp <= 0 || battle.idx >= battle.queue.length || state.hp <= 0) {
      const won = battle.bossHp <= 0 || (state.hp > 0 && battle.correctCount >= Math.ceil(battle.queue.length * 0.6));
      if (won) {
        battle.bossHp = 0;
        updateBattleBars();
        battleCanvas.triggerVictory();
        const isFirst = !state.clearedRealms.includes(battle.realm.id);
        let expGain = isFirst ? 80 : 35;
        if (isFirst) state.clearedRealms.push(battle.realm.id);
        addExp(expGain);
        if (worldMap) worldMap.setState({ clearedRealms: state.clearedRealms });
        selectRealm(state.selectedRealm);

        // 依關卡推薦下一關並施放盛大慶祝煙花！
        const nextMap = {
          "3-1": {
            nextTitle: "🚪 前往 3-2 任意門天平館（一元一次方程式）",
            nextDesc: "空地水管樂園制霸成功！打開粉紅任意門學習等量公理與解方程式吧！",
            onNext: () => {
              switchView("world");
              selectRealm("3-2");
            }
          },
          "3-2": {
            nextTitle: "🕰️ 前往 3-3 時光機實境小鎮（應用問題）",
            nextDesc: "任意門天平館制霸成功！搭上時光機挑戰露營帳篷、年齡與行程應用題！",
            onNext: () => {
              switchView("world");
              selectRealm("3-3");
            }
          },
          "3-3": {
            nextTitle: "🕵️ 前往記憶吐司偵探社（五大思辨破案）",
            nextDesc: "三大章節全部擊破！進段考場前，先去抓出 5 個最容易失分的陷阱！",
            onNext: () => switchView("thinking")
          },
          exam: {
            nextTitle: "📝 挑戰 12 題記憶吐司全真段考模擬",
            nextDesc: "連 0 分考卷大魔王都被你轟成 100 分了！來測驗你的五大能力雷達圖吧！",
            onNext: () => {
              switchView("exam");
              startMockExam("full");
            }
          }
        };
        const nxt = nextMap[battle.realm.id] || nextMap["exam"];
        triggerItemFireworks({
          itemTitle: `${battle.realm.code} ${battle.realm.name}・擊敗${battle.realm.boss.name}`,
          doraQuote: `「${battle.realm.boss.defeatQuote}」大獲全勝！小叮噹請你吃銅鑼燒配大煙花！`,
          expGain,
          nextTitle: nxt.nextTitle,
          nextDesc: nxt.nextDesc,
          onNext: nxt.onNext
        });
      }

      stage.innerHTML = `
        <div class="rpg-card" style="text-align:center;border-color:${won ? "#10b981" : "#ef4444"};background:${won ? "#ecfdf5" : "#fff1f2"};">
          <h2 style="color:${won ? "#047857" : "#be123c"};margin-bottom:8px;">
            ${won ? `🏆 滿分勝利！擊敗【${battle.realm.boss.name}】！` : `💦 體力耗盡！先吃銅鑼燒休息再戰！`}
          </h2>
          <p style="color:#334155;margin-bottom:12px;font-weight:600;">
            ${won ? `「${battle.realm.boss.defeatQuote}」` : "別灰心！答錯的題目已自動存進「錯題診斷本」，看完四層解析再挑戰一次就能贏！"}
          </p>
          <p style="margin-bottom:16px;font-weight:800;">本場答對率：<strong>${battle.correctCount} / ${battle.queue.length} 題</strong></p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button class="btn btn-gold" id="btnBattleAgain">💥 再戰一場</button>
            <button class="btn btn-primary" id="btnBattleToMap">🗺️ 返回任意門地圖</button>
            <button class="btn btn-door" id="btnBattleToReport">📊 查看雷達圖與錯題本</button>
          </div>
        </div>
      `;
      document.getElementById("btnBattleAgain").addEventListener("click", () => {
        startBattle(battle.realm.id, document.getElementById("battleDiffSelect").value);
      });
      document.getElementById("btnBattleToMap").addEventListener("click", () => switchView("world"));
      document.getElementById("btnBattleToReport").addEventListener("click", () => switchView("exam"));
      return;
    }

    const q = battle.queue[battle.idx];
    const cls = getHeroClass();
    const diffLabel = q.difficulty === "basic" ? "基礎特訓" : q.difficulty === "advanced" ? "進階挑戰" : "會考魔王";
    const keys = ["A", "B", "C", "D"];

    stage.innerHTML = `
      <div class="q-meta">
        <span class="badge badge-gold">回合 ${battle.idx + 1} / ${battle.queue.length}</span>
        <span class="badge badge-cyan">${q.concept}</span>
        <span class="badge badge-rose">${diffLabel}</span>
        <span style="font-size:0.82rem;color:#64748b;font-weight:700;">出處：${q.source}</span>
      </div>
      <div class="q-prompt">${q.prompt}</div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <button class="btn btn-primary btn-sm" id="btnUseHint">💡 拿出翻譯蒟蒻提示（-15 口袋能量）</button>
        <button class="btn btn-emerald btn-sm" id="btnUseHeal">🥞 吃銅鑼燒補血（-20 能量，+35 體力）</button>
      </div>
      <div id="battleHintArea" style="display:none;margin-bottom:12px;padding:10px 14px;background:#fef9c3;border:2px solid #facc15;border-radius:12px;font-size:0.92rem;font-weight:700;"></div>

      <div class="options-grid" id="battleOptions">
        ${q.options
          .map(
            (opt, i) => `
          <button class="opt-btn" data-opt-idx="${i}">
            <span class="opt-key">${keys[i]}</span>
            <span>${opt}</span>
          </button>
        `
          )
          .join("")}
      </div>
      <div id="battleSolutionArea"></div>
    `;

    document.getElementById("btnUseHint").addEventListener("click", () => {
      if (battle.hintUsed) return;
      if (state.mp < 15) {
        RPGAudio.error();
        showToast("四次元口袋能量不足 15！答對題目就會充能喔！");
        return;
      }
      state.mp -= 15;
      battle.hintUsed = true;
      RPGAudio.spell();
      renderHUD();
      const box = document.getElementById("battleHintArea");
      box.style.display = "block";
      box.innerHTML = `🔔 <strong>小叮噹翻譯蒟蒻提示：</strong>${q.hint}`;
    });

    document.getElementById("btnUseHeal").addEventListener("click", () => {
      if (state.mp < 20) {
        RPGAudio.error();
        showToast("口袋能量不足 20！");
        return;
      }
      state.mp -= 20;
      state.hp = Math.min(cls.maxHp, state.hp + 35);
      RPGAudio.balance();
      updateBattleBars();
      showToast("🥞 咬下香甜銅鑼燒，回復 35 點體力！");
    });

    document.querySelectorAll("#battleOptions .opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => handleBattleAnswer(Number(btn.dataset.optIdx)));
    });
  }

  function recordAttempt(qId, isCorrect) {
    if (!state.records[qId]) state.records[qId] = { attempts: 0, correct: 0, lastWrong: false };
    state.records[qId].attempts += 1;
    if (isCorrect) {
      state.records[qId].correct += 1;
      state.records[qId].lastWrong = false;
      state.mistakes = state.mistakes.filter((id) => id !== qId);
    } else {
      state.records[qId].lastWrong = true;
      if (!state.mistakes.includes(qId)) state.mistakes.push(qId);
    }
    saveState();
  }

  function buildSolutionHTML(q, isCorrect) {
    const keys = ["A", "B", "C", "D"];
    return `
      <div class="solution-drawer">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
          <strong style="font-size:1rem;color:${isCorrect ? "#047857" : "#be123c"};">
            ${isCorrect ? "✅ 答對了！秘密道具精準命中！" : `❌ 差一點！正確答案是 (${keys[q.answer]}) ${q.options[q.answer]}`}
          </strong>
          <span class="badge badge-cyan">記憶吐司四層詳解</span>
        </div>
        <div class="sol-layer">
          <h5>📐 ① 標準逐行詳解</h5>
          ${q.solution.map((s) => `<div style="font-family:var(--font-mono);font-size:0.9rem;color:#1e293b;font-weight:600;">• ${s}</div>`).join("")}
        </div>
        <div class="sol-layer warn">
          <h5>🚨 ② 常見迷思診斷</h5>
          <div style="font-size:0.9rem;color:#be123c;font-weight:600;">${q.misconception}</div>
        </div>
        <div class="sol-layer tip">
          <h5>🔔 ③ 小叮噹速解秘技</h5>
          <div style="font-size:0.9rem;color:#b45309;font-weight:700;">${q.proTip}</div>
        </div>
      </div>
    `;
  }

  function handleBattleAnswer(chosenIdx) {
    if (battle.answered) return;
    battle.answered = true;
    const q = battle.queue[battle.idx];
    const cls = getHeroClass();
    const isCorrect = chosenIdx === q.answer;
    recordAttempt(q.id, isCorrect);

    document.querySelectorAll("#battleOptions .opt-btn").forEach((b, i) => {
      b.disabled = true;
      if (i === q.answer) b.classList.add("correct");
      else if (i === chosenIdx && !isCorrect) b.classList.add("wrong");
    });

    if (isCorrect) {
      battle.combo += 1;
      battle.correctCount += 1;
      const isCrit = battle.combo >= 2;
      const baseDmg = Math.ceil(battle.bossMaxHp / Math.max(4, battle.queue.length - 1));
      const dmg = isCrit ? Math.round(baseDmg * 1.35) : baseDmg;
      battle.bossHp = Math.max(0, battle.bossHp - dmg);
      state.mp = Math.min(cls.maxMp, state.mp + 12);

      if (isCrit) RPGAudio.crit();
      else RPGAudio.hit();
      battleCanvas.triggerHeroAttack(dmg, isCrit);
      addExp(isCrit ? 30 : 20, isCrit ? `連擊暴擊！【${cls.skillName}】` : `命中【${cls.skillName}】`);
      document.getElementById("battleDialogue").innerHTML = `💥 <strong>${state.heroName}</strong> 發射【${cls.skillName}】造成 <strong>${dmg}</strong> 點${isCrit ? "暴擊" : ""}傷害！（口袋充能 +12）`;
    } else {
      battle.combo = 0;
      const bossDmg = 28;
      state.hp = Math.max(0, state.hp - bossDmg);
      RPGAudio.damage();
      battleCanvas.triggerBossAttack(bossDmg);
      document.getElementById("battleDialogue").innerHTML = `💫 <strong>${battle.realm.boss.name}</strong> 反擊造成 <strong>${bossDmg}</strong> 點傷害！看看下方記憶吐司詳解，馬上就能反擊！`;
    }

    updateBattleBars();

    const solArea = document.getElementById("battleSolutionArea");
    solArea.innerHTML =
      buildSolutionHTML(q, isCorrect) +
      `<div style="margin-top:12px;text-align:right;">
        <button class="btn btn-gold" id="btnNextTurn">${battle.bossHp <= 0 || state.hp <= 0 || battle.idx + 1 >= battle.queue.length ? "🏁 查看對戰結算＆領煙花" : "下一回合 ➔"}</button>
      </div>`;

    document.getElementById("btnNextTurn").addEventListener("click", () => {
      RPGAudio.click();
      battle.idx += 1;
      battle.answered = false;
      battle.hintUsed = false;
      renderBattleQuestion();
    });
  }

  // -------------------- 5. 記憶吐司偵探社（每件卷宗破案放煙花！） --------------------
  function initThinkingMode() {
    renderThinkingTabs();
    renderThinkingCase(0);
  }

  function renderThinkingTabs() {
    const wrap = document.getElementById("thinkingCaseTabs");
    wrap.innerHTML = CH3_DATA.thinkingCases
      .map((c, i) => {
        const solved = state.solvedThinking.includes(c.id);
        return `<button class="btn ${i === currentCaseIdx ? "btn-gold" : "btn-ghost"} btn-sm" data-case-idx="${i}">
          ${solved ? "✅" : "🔎"} 卷宗 #${i + 1}：${c.title}
        </button>`;
      })
      .join("");
    wrap.querySelectorAll("button").forEach((b) => {
      b.addEventListener("click", () => {
        RPGAudio.click();
        currentCaseIdx = Number(b.dataset.caseIdx);
        renderThinkingTabs();
        renderThinkingCase(currentCaseIdx);
      });
    });
  }

  function renderThinkingCase(idx) {
    const c = CH3_DATA.thinkingCases[idx];
    const body = document.getElementById("thinkingCaseBody");
    body.innerHTML = `
      <div class="rpg-card" style="background:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h3 style="color:#0369a1;font-size:1.18rem;font-weight:900;">🕵️ 偵探卷宗 #${idx + 1}：${c.title}</h3>
          <span class="badge badge-cyan">${c.tag}</span>
        </div>
        <p style="font-size:0.96rem;color:#1e293b;font-weight:600;">${c.story}</p>

        <div class="detective-steps" id="detStepsBox">
          ${c.steps
            .map(
              (s) => `
            <div class="detective-step-row" data-step-num="${s.num}">
              <span class="step-num-pill">步驟 ${s.num}</span>
              <span style="font-family:var(--font-mono);font-size:0.94rem;font-weight:700;color:#0f172a;">${s.text}</span>
            </div>
          `
            )
            .join("")}
        </div>

        <p style="font-weight:900;color:#0096e0;margin:12px 0 10px;">❓ ${c.question}</p>
        <div class="options-grid" id="thinkingOpts">
          ${c.options
            .map(
              (o, i) => `
            <button class="opt-btn" data-think-id="${o.id}">
              <span class="opt-key">${["A", "B", "C", "D"][i]}</span>
              <span>${o.label}</span>
            </button>
          `
            )
            .join("")}
        </div>
        <div id="thinkingResultArea"></div>
      </div>
    `;

    body.querySelectorAll("#thinkingOpts .opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = Number(btn.dataset.thinkId);
        const ok = picked === c.correctOption;
        body.querySelectorAll("#thinkingOpts .opt-btn").forEach((b) => {
          b.disabled = true;
          const oid = Number(b.dataset.thinkId);
          if (oid === c.correctOption) b.classList.add("correct");
          else if (oid === picked && !ok) b.classList.add("wrong");
        });

        if (c.wrongStep > 0) {
          const suspect = body.querySelector(`.detective-step-row[data-step-num="${c.wrongStep}"]`);
          if (suspect) suspect.classList.add("suspect-highlight");
        }

        if (ok) {
          const isFirst = !state.solvedThinking.includes(c.id);
          let expGain = 0;
          if (isFirst) {
            state.solvedThinking.push(c.id);
            expGain = 50;
            addExp(expGain);
            renderThinkingTabs();
          }

          const nextCase = CH3_DATA.thinkingCases[idx + 1];
          if (nextCase) {
            triggerItemFireworks({
              itemTitle: `偵探卷宗 #${idx + 1}：${c.title}`,
              doraQuote: "真相只有一個！小叮噹超佩服你的觀察力，這個段考大陷阱以後再也騙不到你啦！",
              expGain,
              nextTitle: `🔎 卷宗 #${idx + 2}：${nextCase.title}`,
              nextDesc: "乘勝追擊下一個迷思陷阱，成為 22 世紀邏輯大偵探！",
              onNext: () => {
                currentCaseIdx = idx + 1;
                renderThinkingTabs();
                renderThinkingCase(currentCaseIdx);
              }
            });
          } else {
            triggerItemFireworks({
              itemTitle: "記憶吐司偵探社 5 大卷宗全破",
              doraQuote: "太神啦！CH3 五大段考陷阱全部被你識破！現在就進軍 22 世紀考場迎戰 0 分考卷大魔王！",
              expGain,
              nextTitle: "💥 22世紀記憶吐司考場：0 分考卷大魔王",
              nextDesc: "帶著思辨神功，迎戰會考素養與段考魔王題！",
              onNext: () => {
                document.getElementById("battleRealmSelect").value = "exam";
                switchView("battle");
                startBattle("exam", "all");
              }
            });
          }
        } else {
          RPGAudio.error();
        }

        document.getElementById("thinkingResultArea").innerHTML = `
          <div class="solution-drawer">
            <div class="sol-layer">
              <h5 style="color:${ok ? "#047857" : "#be123c"};">${ok ? "🎉 破案成功！22世紀神級偵探！" : "🔍 差一點就抓到破綻了！看看小叮噹的真相解析："}</h5>
              <div style="font-size:0.93rem;color:#1e293b;font-weight:600;">${c.explanation}</div>
            </div>
            <div class="sol-layer tip">
              <h5>🧠 深度思辨延伸</h5>
              <div style="font-size:0.9rem;color:#b45309;font-weight:700;">${c.deepThinkPrompt}</div>
            </div>
            <div style="text-align:right;margin-top:8px;">
              <button class="btn btn-gold btn-sm" id="btnNextThinkCase">${idx + 1 < CH3_DATA.thinkingCases.length ? "偵辦下一件卷宗 ➔" : "🎉 回到卷宗一重溫"}</button>
            </div>
          </div>
        `;
        document.getElementById("btnNextThinkCase").addEventListener("click", () => {
          RPGAudio.click();
          currentCaseIdx = (idx + 1) % CH3_DATA.thinkingCases.length;
          renderThinkingTabs();
          renderThinkingCase(currentCaseIdx);
        });
      });
    });
  }

  // -------------------- 6. 滿分考場模擬、雷達圖與 36 題詳解寶典 --------------------
  function initExamAndReport() {
    document.getElementById("btnStartMockExam").addEventListener("click", () => {
      RPGAudio.spell();
      startMockExam("full");
    });
    document.getElementById("btnPracticeMistakes").addEventListener("click", () => {
      if (state.mistakes.length === 0) {
        showToast("🎉 太棒了！你目前沒有待複習的錯題！");
        return;
      }
      RPGAudio.spell();
      startMockExam("mistakes");
    });
    document.getElementById("btnPrintReport").addEventListener("click", () => window.print());

    document.querySelectorAll("[data-bank-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        RPGAudio.click();
        document.querySelectorAll("[data-bank-filter]").forEach((b) => {
          b.classList.toggle("btn-primary", b === btn);
          b.classList.toggle("btn-ghost", b !== btn);
        });
        renderQuestionBank(btn.dataset.bankFilter);
      });
    });

    renderReport();
    renderQuestionBank("all");
  }

  function startMockExam(mode) {
    let qs = [];
    if (mode === "mistakes") {
      qs = CH3_DATA.questions.filter((q) => state.mistakes.includes(q.id));
    } else {
      ["3-1", "3-2", "3-3", "exam"].forEach((r) => {
        const sub = CH3_DATA.questions.filter((q) => q.realm === r).sort(() => Math.random() - 0.5);
        qs.push(...sub.slice(0, 3));
      });
    }
    mockExam = {
      mode,
      questions: qs,
      answers: {},
      submitted: false
    };
    renderMockExam();
  }

  function renderMockExam() {
    const area = document.getElementById("mockExamArea");
    if (!mockExam) {
      area.style.display = "none";
      return;
    }
    area.style.display = "block";
    const keys = ["A", "B", "C", "D"];

    if (!mockExam.submitted) {
      area.innerHTML = `
        <div class="rpg-card" style="background:#f0f9ff;border-color:var(--dora-blue);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:8px;">
            <h3 style="color:#0369a1;font-weight:900;">${mockExam.mode === "mistakes" ? `🩹 錯題本專攻重練（共 ${mockExam.questions.length} 題）` : "📝 115 CH3 記憶吐司段考全真模擬卷（12 題）"}</h3>
            <button class="btn btn-ghost btn-sm" id="btnCancelMock">✕ 收起試卷</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:14px;">
            ${mockExam.questions
              .map(
                (q, idx) => `
              <div style="background:#ffffff;padding:14px;border-radius:14px;border:2px solid #bae6fd;">
                <div style="margin-bottom:8px;">
                  <span class="badge badge-cyan">第 ${idx + 1} 題</span>
                  <span class="badge badge-gold">${q.realm === "exam" ? "會考/段考" : q.realm}</span>
                  <span style="font-size:0.82rem;color:#64748b;margin-left:6px;font-weight:700;">${q.concept}（${q.source}）</span>
                </div>
                <div style="margin-bottom:10px;font-size:0.98rem;font-weight:600;">${q.prompt}</div>
                <div class="options-grid">
                  ${q.options
                    .map(
                      (opt, oi) => `
                    <button class="opt-btn" data-mock-qid="${q.id}" data-mock-oi="${oi}" style="${mockExam.answers[q.id] === oi ? "border-color:#0096e0;background:#e0f2fe;box-shadow:0 3px 0 #0096e0;" : ""}">
                      <span class="opt-key">${keys[oi]}</span><span>${opt}</span>
                    </button>
                  `
                    )
                    .join("")}
                </div>
              </div>
            `
              )
              .join("")}
          </div>
          <div style="margin-top:16px;text-align:center;">
            <button class="btn btn-gold" id="btnSubmitMock">📨 交卷閱卷並放慶功煙花！</button>
          </div>
        </div>
      `;

      document.getElementById("btnCancelMock").addEventListener("click", () => {
        mockExam = null;
        renderMockExam();
      });
      area.querySelectorAll("[data-mock-qid]").forEach((btn) => {
        btn.addEventListener("click", () => {
          RPGAudio.click();
          mockExam.answers[btn.dataset.mockQid] = Number(btn.dataset.mockOi);
          renderMockExam();
        });
      });
      document.getElementById("btnSubmitMock").addEventListener("click", () => {
        let correctCnt = 0;
        mockExam.questions.forEach((q) => {
          const ok = mockExam.answers[q.id] === q.answer;
          if (ok) correctCnt++;
          recordAttempt(q.id, ok);
        });
        mockExam.submitted = true;
        mockExam.correctCnt = correctCnt;
        const score = Math.round((correctCnt / mockExam.questions.length) * 100);
        const expGain = correctCnt * 15 + 25;
        addExp(expGain);
        renderMockExam();
        renderReport();

        // 交卷立刻放慶功煙花並推薦下一步攻略！
        const hasMistakes = state.mistakes.length > 0;
        triggerItemFireworks({
          itemTitle:
            mockExam.mode === "mistakes"
              ? `錯題本專攻重練（得分 ${score} 分）`
              : `CH3 段考全真模擬考（得分 ${score} 分）`,
          doraQuote:
            score >= 90
              ? "哇賽！根本是 22 世紀的天才滿分考卷，連小叮鈴都要向你請教了！"
              : score >= 60
              ? "很棒喔！已經順利達標，把答錯的幾題看完四層解析再挑戰一次就能拿 100 分！"
              : "勇敢完成模擬考最值得鼓勵！先看四層解析與能力雷達圖，小叮噹陪你一題一題補起來！",
          expGain,
          nextTitle: hasMistakes ? `🩹 專攻錯題本重練（還有 ${state.mistakes.length} 題待征服）` : "🏆 回到任意門地圖或列印滿分學習診斷單",
          nextDesc: hasMistakes
            ? "把剛才答錯的題目一次消滅，讓五大能力雷達圖衝上 100%！"
            : "你的錯題本已經清空！可以列印診斷單留念，或挑戰更高難度的空氣砲對戰！",
          onNext: hasMistakes
            ? () => startMockExam("mistakes")
            : () => {
                mockExam = null;
                renderMockExam();
              }
        });
      });
    } else {
      const score = Math.round((mockExam.correctCnt / mockExam.questions.length) * 100);
      area.innerHTML = `
        <div class="rpg-card" style="background:#f8fafc;border-color:${score >= 80 ? "#10b981" : "#f59e0b"};">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
            <div>
              <h3 style="color:#0369a1;font-size:1.3rem;font-weight:900;">🏆 閱卷完成！得分：${score} 分（答對 ${mockExam.correctCnt} / ${mockExam.questions.length} 題）</h3>
              <p style="font-size:0.89rem;color:#475569;font-weight:600;">以下為逐題記憶吐司四層解析，錯題已自動收錄至錯題診斷本！</p>
            </div>
            <button class="btn btn-ghost btn-sm" id="btnCloseMockResult">✕ 收起解析</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            ${mockExam.questions
              .map((q, idx) => {
                const picked = mockExam.answers[q.id];
                const ok = picked === q.answer;
                return `
                  <div style="background:#ffffff;padding:14px;border-radius:14px;border:2px solid ${ok ? "#10b981" : "#ef4444"};">
                    <div style="margin-bottom:6px;">
                      <span class="badge ${ok ? "badge-emerald" : "badge-rose"}">第 ${idx + 1} 題 ${ok ? "✓ 正確" : "✗ 錯誤"}</span>
                      <span style="font-size:0.85rem;color:#475569;margin-left:8px;font-weight:700;">你的作答：${picked !== undefined ? `(${keys[picked]})` : "未作答"} ｜ 正解：(${keys[q.answer]})</span>
                    </div>
                    <div style="margin-bottom:8px;font-weight:600;">${q.prompt}</div>
                    ${buildSolutionHTML(q, ok)}
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      `;
      document.getElementById("btnCloseMockResult").addEventListener("click", () => {
        mockExam = null;
        renderMockExam();
      });
    }
  }

  function renderReport() {
    const totalQs = CH3_DATA.questions.length;
    let totalAttempts = 0;
    let totalCorrect = 0;
    let masteredQs = 0;

    const abStats = {
      symbol: { c: 0, a: 0 },
      simplify: { c: 0, a: 0 },
      equation: { c: 0, a: 0 },
      modeling: { c: 0, a: 0 },
      reasoning: { c: 0, a: 0 }
    };

    CH3_DATA.questions.forEach((q) => {
      const rec = state.records[q.id];
      if (rec && rec.attempts > 0) {
        totalAttempts += rec.attempts;
        totalCorrect += rec.correct;
        if (rec.correct > 0 && !rec.lastWrong) masteredQs++;
        if (abStats[q.ability]) {
          abStats[q.ability].a += rec.attempts;
          abStats[q.ability].c += rec.correct;
        }
      }
    });

    const acc = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

    document.getElementById("reportKpiRow").innerHTML = `
      <div class="kpi-card"><div class="num">${acc}%</div><div class="lbl">總作答正確率</div></div>
      <div class="kpi-card"><div class="num">${masteredQs}/${totalQs}</div><div class="lbl">已精熟題數</div></div>
      <div class="kpi-card"><div class="num">${state.clearedRealms.length}/4</div><div class="lbl">已通關冒險境</div></div>
      <div class="kpi-card"><div class="num">${state.solvedThinking.length}/5</div><div class="lbl">偵探社破案數</div></div>
    `;

    const scores = {};
    const names = {
      symbol: "符號列式",
      simplify: "代數化簡",
      equation: "等量移項",
      modeling: "應用建模",
      reasoning: "觀念思辨"
    };
    let weakestKey = null;
    let weakestVal = 101;
    Object.keys(abStats).forEach((k) => {
      scores[k] = abStats[k].a > 0 ? Math.round((abStats[k].c / abStats[k].a) * 100) : 0;
      if (abStats[k].a > 0 && scores[k] < weakestVal) {
        weakestVal = scores[k];
        weakestKey = k;
      }
    });
    RPGEngine.drawRadarChart(document.getElementById("radarChartCanvas"), scores);

    const adviceBox = document.getElementById("radarAdviceBox");
    if (totalAttempts === 0) {
      adviceBox.innerHTML = "🔔 尚未有作答紀錄！快去「💥 空氣砲 RPG 戰鬥」或點上方「🎯 開始 12 題段考模擬」建立你的專屬能力雷達圖吧！";
    } else if (weakestVal >= 85) {
      adviceBox.innerHTML = `🌟 <strong>22世紀段考滿分水準！</strong>你的五大能力都非常穩健，建議挑戰「🕵️ 記憶吐司偵探社」與「22世紀考場」衝刺 100 分！`;
    } else {
      const tips = {
        symbol: "建議回到【3-1 空地水管筆記】，複習乘除簡記與二位數 10x+y 位值規則。",
        simplify: "建議多玩【3-1 縮小燈化簡實驗】，特別留意負數去括號變號與「化簡不能去分母」！",
        equation: "建議前往【3-2 等量平衡天平機】，體會兩邊同乘除與移項變號，並牢記不可同除以 x！",
        modeling: "建議進入【3-3 時光機應用模擬】，熟悉帳篷盈虧、年齡差不變與速率距離列式。",
        reasoning: "建議挑戰【🕵️ 記憶吐司偵探社】，把五大經典段考陷阱一次看透！"
      };
      adviceBox.innerHTML = `🎯 <strong>小叮噹補強建議：</strong>目前最需要加油的維度是 <strong style="color:#be123c;">【${names[weakestKey]}（${weakestVal}%）】</strong>。<br>${tips[weakestKey]}`;
    }

    const mQs = CH3_DATA.questions.filter((q) => state.mistakes.includes(q.id));
    document.getElementById("mistakeCountBadge").textContent = `${mQs.length} 題待複習`;
    const mWrap = document.getElementById("mistakeBookContainer");
    if (mQs.length === 0) {
      mWrap.innerHTML = `<div style="padding:26px;text-align:center;color:#64748b;font-weight:700;">✨ 目前沒有錯題！繼續保持，答錯的題目會自動收到這裡幫你複習喔！</div>`;
    } else {
      mWrap.innerHTML = mQs
        .map(
          (q) => `
        <div class="mistake-item">
          <div style="margin-bottom:6px;">
            <span class="badge badge-rose">${q.realm === "exam" ? "段考魔王" : q.realm}</span>
            <span class="badge badge-cyan">${q.concept}</span>
            <span style="font-size:0.78rem;color:#64748b;margin-left:4px;font-weight:700;">${q.source}</span>
          </div>
          <div style="font-size:0.93rem;margin-bottom:8px;font-weight:600;">${q.prompt}</div>
          <div style="font-size:0.86rem;color:#047857;font-weight:800;margin-bottom:4px;">✅ 正解：${q.options[q.answer]}</div>
          <div style="font-size:0.85rem;color:#be123c;font-weight:600;">🚨 迷思提醒：${q.misconception}</div>
          <div style="font-size:0.85rem;color:#b45309;font-weight:700;margin-top:4px;">🔔 秘技：${q.proTip}</div>
        </div>
      `
        )
        .join("");
    }
  }

  function renderQuestionBank(filter) {
    const list = document.getElementById("questionBankList");
    const qs = filter === "all" ? CH3_DATA.questions : CH3_DATA.questions.filter((q) => q.realm === filter);
    const keys = ["A", "B", "C", "D"];
    list.innerHTML = qs
      .map(
        (q, i) => `
      <details style="background:#f8fafc;border:2px solid #bae6fd;border-radius:14px;padding:12px 16px;">
        <summary style="cursor:pointer;font-weight:800;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;color:#0f172a;">
          <span>
            <span class="badge badge-gold" style="margin-right:6px;">#${i + 1}｜${q.realm === "exam" ? "會考/段考" : q.realm}</span>
            <span>${q.concept}</span>
          </span>
          <span style="font-size:0.82rem;color:#0284c7;">${q.source} ▾ 點擊展開題目與四層詳解</span>
        </summary>
        <div style="margin-top:12px;padding-top:10px;border-top:1.5px dashed #cbd5e1;">
          <div style="margin-bottom:8px;font-weight:600;">${q.prompt}</div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:10px;font-size:0.9rem;color:#334155;">
            ${q.options.map((o, oi) => `<span style="${oi === q.answer ? "color:#047857;font-weight:900;" : ""}">(${keys[oi]}) ${o}</span>`).join("　")}
          </div>
          ${buildSolutionHTML(q, true)}
        </div>
      </details>
    `
      )
      .join("");
  }

  // -------------------- 7. 角色選擇 & 慶祝彈窗控制 --------------------
  function initModalsAndControls() {
    document.querySelectorAll("#mainNavTabs .nav-tab").forEach((t) => {
      t.addEventListener("click", () => switchView(t.dataset.view));
    });

    document.getElementById("btnMuteToggle").addEventListener("click", (e) => {
      const muted = RPGAudio.toggleMute();
      e.target.textContent = muted ? "🔇 靜音中" : "🔊 音效開";
    });

    document.getElementById("btnResetProgress").addEventListener("click", () => {
      if (confirm("確定要重置所有小叮噹冒險等級、單項過關紀錄與錯題本嗎？")) {
        localStorage.removeItem(SAVE_KEY);
        state = createDefaultState();
        battle = null;
        mockExam = null;
        renderHUD();
        selectRealm("3-1");
        renderSimPresetButtons();
        renderBalPresetButtons();
        renderModPresetButtons();
        renderThinkingTabs();
        renderThinkingCase(0);
        renderReport();
        showToast("↺ 冒險進度已重置，重新戴上竹蜻蜓出發！");
      }
    });

    // 煙花慶祝 Modal 按鈕
    document.getElementById("btnCelebStay").addEventListener("click", () => {
      RPGAudio.click();
      closeCelebrationModal();
    });
    document.getElementById("btnCelebGoNext").addEventListener("click", () => {
      RPGAudio.spell();
      closeCelebrationModal();
      if (typeof nextStageCallback === "function") {
        const cb = nextStageCallback;
        nextStageCallback = null;
        cb();
      }
    });

    // 夥伴角色選擇 Modal
    const modal = document.getElementById("heroModal");
    const openModal = () => {
      tempClassId = state.heroClassId;
      document.getElementById("heroNameInput").value = state.heroName;
      renderClassGrid();
      modal.classList.add("open");
    };
    const renderClassGrid = () => {
      const grid = document.getElementById("heroClassGrid");
      grid.innerHTML = CH3_DATA.heroClasses
        .map(
          (c) => `
        <div class="class-card ${c.id === tempClassId ? "selected" : ""}" data-cls-id="${c.id}">
          <div style="font-weight:900;color:${c.color};font-size:1.1rem;">${c.name}</div>
          <div style="font-size:0.79rem;color:#b45309;font-weight:800;margin:3px 0;">必殺：${c.skillName}</div>
          <div style="font-size:0.81rem;color:#475569;margin-bottom:6px;">${c.desc}</div>
          <div style="font-size:0.78rem;font-family:var(--font-mono);color:#0369a1;font-weight:700;">體力 ${c.maxHp} ｜ 口袋 ${c.maxMp}</div>
        </div>
      `
        )
        .join("");
      grid.querySelectorAll(".class-card").forEach((card) => {
        card.addEventListener("click", () => {
          RPGAudio.click();
          tempClassId = card.dataset.clsId;
          const chosen = CH3_DATA.heroClasses.find((x) => x.id === tempClassId);
          if (chosen) document.getElementById("heroNameInput").value = chosen.name;
          renderClassGrid();
        });
      });
    };

    document.getElementById("btnOpenHeroModal").addEventListener("click", openModal);
    document.getElementById("btnCloseHeroModal").addEventListener("click", () => modal.classList.remove("open"));
    document.getElementById("btnSaveHero").addEventListener("click", () => {
      const cls = CH3_DATA.heroClasses.find((c) => c.id === tempClassId) || CH3_DATA.heroClasses[0];
      const name = document.getElementById("heroNameInput").value.trim() || cls.name;
      state.heroName = name;
      state.heroClassId = tempClassId;
      state.hp = cls.maxHp;
      state.mp = cls.maxMp;
      saveState();
      renderHUD();
      if (worldMap) worldMap.setState({ heroClassId: state.heroClassId });
      if (battleCanvas) battleCanvas.configure({ heroClass: cls });
      RPGAudio.levelUp();
      modal.classList.remove("open");
      showToast(`🔔 【${state.heroName}】戴上竹蜻蜓準備出發！`);
    });
  }

  function boot() {
    fireworks = new RPGEngine.FireworksOverlay(document.getElementById("fireworksCanvas"));
    renderHUD();
    initModalsAndControls();
    initWorldMap();
    initLabs();
    initBattle();
    initThinkingMode();
    initExamAndReport();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
