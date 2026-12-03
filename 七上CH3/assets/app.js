/* ==========================================================================
   偉大航道：一元一次式化簡 RPG 互動教學網頁 - 核心互動引擎
   ========================================================================== */

(function () {
  const STORAGE_KEY = "op_algebra_rpg_v1";

  // --------------------------------------------------------------------------
  // Persistent RPG State
  // --------------------------------------------------------------------------
  const defaultState = {
    pirateName: "草帽數學家",
    bounty: 30000000,
    clearedBosses: [],
    completedLabs: [],
    solvedCases: [],
    bestQuizScore: null,
    selectedIsland: 0
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      return { ...defaultState, ...JSON.parse(raw) };
    } catch {
      return { ...defaultState };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }

  function getRankTitle(bounty) {
    if (bounty >= 1500000000) return "👑 海賊王・代數之神";
    if (bounty >= 800000000) return "🔥 新世界四皇";
    if (bounty >= 400000000) return "⚔️ 王下七武海";
    if (bounty >= 150000000) return "⭐ 極惡世代・超新星";
    return "⚓ 東海見習海賊";
  }

  function formatBounty(num) {
    return "฿ " + Number(num).toLocaleString("en-US");
  }

  function addBounty(amount, reason) {
    state.bounty += amount;
    saveState();
    updateHUD();
    showToast(`💰 懸賞金 +${formatBounty(amount)}！（${reason}）`);
    window.RPGSfx.bountyUp();
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("bountyToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  function updateHUD() {
    const bountyEl = document.getElementById("hudBounty");
    const rankEl = document.getElementById("hudRank");
    const clearEl = document.getElementById("hudClears");
    const posterBounty = document.getElementById("posterBounty");
    const posterRank = document.getElementById("posterRank");
    const nameInput = document.getElementById("pirateNameInput");

    if (bountyEl) bountyEl.textContent = formatBounty(state.bounty);
    if (rankEl) rankEl.textContent = getRankTitle(state.bounty);
    if (clearEl) clearEl.textContent = `${state.clearedBosses.length} / 5 島制霸`;
    if (posterBounty) posterBounty.textContent = formatBounty(state.bounty);
    if (posterRank) posterRank.textContent = getRankTitle(state.bounty);
    if (nameInput && nameInput.value !== state.pirateName) {
      nameInput.value = state.pirateName;
    }
  }

  // --------------------------------------------------------------------------
  // Top-level Tab Navigation
  // --------------------------------------------------------------------------
  function switchView(viewId) {
    window.RPGSfx.click();
    document.querySelectorAll(".view-panel").forEach((p) => p.classList.remove("active"));
    document.querySelectorAll(".nav-tab").forEach((t) => t.classList.remove("active"));
    const panel = document.getElementById("view-" + viewId);
    const tab = document.querySelector(`.nav-tab[data-view="${viewId}"]`);
    if (panel) panel.classList.add("active");
    if (tab) tab.classList.add("active");
    if (viewId === "battle") {
      resizeBattleCanvas();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Expose helper for inline navigation buttons
  window.OPApp = {
    switchView,
    openLab(idx) {
      switchView("labs");
      renderLab(idx);
    },
    openBoss(bossIdx) {
      switchView("battle");
      loadBoss(bossIdx);
    }
  };

  // --------------------------------------------------------------------------
  // VIEW 1: GRAND LINE INTERACTIVE MAP
  // --------------------------------------------------------------------------
  function initMapView() {
    const emblemSlot = document.getElementById("brandEmblem");
    if (emblemSlot) emblemSlot.innerHTML = window.OPArt.emblem();

    const posterPortrait = document.getElementById("posterPortrait");
    if (posterPortrait) posterPortrait.innerHTML = window.OPArt.luffy();

    const crewSlots = [
      { id: "crewLuffy", art: window.OPArt.luffy() },
      { id: "crewZoro", art: window.OPArt.zoro() },
      { id: "crewNami", art: window.OPArt.nami() },
      { id: "crewChopper", art: window.OPArt.chopper() }
    ];
    crewSlots.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) el.innerHTML = c.art;
    });

    const nameInput = document.getElementById("pirateNameInput");
    if (nameInput) {
      nameInput.value = state.pirateName;
      nameInput.addEventListener("input", (e) => {
        state.pirateName = e.target.value.trim() || "草帽數學家";
        saveState();
      });
    }

    renderGrandLineMap();
    selectIsland(state.selectedIsland || 0);
  }

  function renderGrandLineMap() {
    const svg = document.getElementById("grandLineSvg");
    if (!svg) return;
    const islands = window.OPData.islands;

    // Build curved route path through islands
    let routeD = `M ${islands[0].x} ${islands[0].y}`;
    for (let i = 1; i < islands.length; i++) {
      const prev = islands[i - 1];
      const cur = islands[i];
      const mx = (prev.x + cur.x) / 2;
      const my = (prev.y + cur.y) / 2 + (i % 2 === 0 ? 38 : -38);
      routeD += ` Q ${mx} ${my} ${cur.x} ${cur.y}`;
    }

    const islandsMarkup = islands
      .map((isl, idx) => {
        const cleared = state.clearedBosses.includes(isl.bossId);
        return `
          <g class="island-node ${state.selectedIsland === idx ? "selected" : ""}" data-island="${idx}" transform="translate(${isl.x}, ${isl.y})">
            <g class="island-inner">
              <!-- Invisible generous hit area -->
              <rect x="-66" y="-32" width="132" height="84" fill="transparent"/>
              <!-- Shallow Water Halo -->
              <ellipse cx="0" cy="14" rx="44" ry="18" fill="rgba(139, 213, 247, 0.45)"/>
              <!-- Island Landmass -->
              <path d="M-34,12 Q-26,-16 0,-12 Q24,-18 34,12 Q14,22 -14,22 Z" fill="#e6c47a" stroke="#6b4315" stroke-width="2.5"/>
              <path d="M-24,6 Q-12,-24 6,-16 Q20,-22 25,6 Z" fill="#2ecc71" stroke="#186a3b" stroke-width="2.2"/>
              <!-- Stage Number Badge -->
              <circle cx="-26" cy="-16" r="13" fill="${cleared ? "#229954" : "#d92626"}" stroke="#ffd23f" stroke-width="2.5"/>
              <text x="-26" y="-11" text-anchor="middle" fill="#fff" font-size="13" font-weight="900">${cleared ? "✓" : idx + 1}</text>
              <!-- Island Label -->
              <rect x="-64" y="25" width="128" height="24" rx="8" fill="rgba(10, 24, 44, 0.85)" stroke="${isl.color}" stroke-width="1.8"/>
              <text x="0" y="41" text-anchor="middle" fill="#fff8e7" font-size="12" font-weight="800">${isl.name}</text>
            </g>
          </g>
        `;
      })
      .join("");

    const activeIsl = islands[state.selectedIsland || 0];

    svg.innerHTML = `
      <defs>
        <linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#76ccf0"/>
          <stop offset="32%" stop-color="#2a86bd"/>
          <stop offset="100%" stop-color="#134e7a"/>
        </linearGradient>
      </defs>
      <rect width="920" height="410" fill="url(#seaGrad)"/>
      <!-- Decorative Sun & Clouds -->
      <circle cx="835" cy="58" r="34" fill="#ffe66d" opacity="0.9"/>
      <circle cx="835" cy="58" r="46" fill="#ffe66d" opacity="0.22"/>
      <g class="cloud-drift" opacity="0.82">
        <path d="M80,58 Q95,38 118,48 Q138,34 156,52 Q170,56 164,68 L78,68 Z" fill="#fff"/>
        <path d="M470,46 Q486,28 508,36 Q526,24 544,44 Q556,48 550,58 L468,58 Z" fill="#fff"/>
      </g>
      <!-- Compass Rose Watermark -->
      <g transform="translate(82, 74)" opacity="0.32" stroke="#fff" fill="none">
        <circle cx="0" cy="0" r="32" stroke-width="2"/>
        <path d="M0,-38 L6,-6 L38,0 L6,6 L0,38 L-6,6 L-38,0 L-6,-6 Z" fill="#fff" opacity="0.45"/>
        <text x="0" y="-42" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">N</text>
      </g>
      <!-- Subtle Ocean Wave Lines -->
      <g stroke="rgba(255,255,255,0.22)" stroke-width="2" fill="none" stroke-linecap="round">
        <path d="M60,360 Q80,350 100,360 T140,360"/>
        <path d="M320,340 Q340,330 360,340 T400,340"/>
        <path d="M640,365 Q660,355 680,365 T720,365"/>
        <path d="M210,120 Q230,110 250,120"/>
        <path d="M560,110 Q580,100 600,110"/>
      </g>
      <!-- Dashed Sea Route -->
      <path d="${routeD}" fill="none" stroke="#ffe066" stroke-width="4" stroke-dasharray="10 8" stroke-linecap="round" opacity="0.9"/>
      <!-- Islands -->
      ${islandsMarkup}
      <!-- Animated Thousand Sunny Pirate Ship -->
      <g id="mapShip" class="ship-sprite" style="transform: translate(${activeIsl.x}px, ${activeIsl.y - 36}px); pointer-events: none;">
        ${window.OPArt.ship()}
      </g>
    `;

    svg.querySelectorAll(".island-node").forEach((node) => {
      node.addEventListener("click", () => {
        window.RPGSfx.click();
        const idx = Number(node.getAttribute("data-island"));
        selectIsland(idx);
      });
    });
  }

  function selectIsland(idx) {
    state.selectedIsland = idx;
    saveState();
    const isl = window.OPData.islands[idx];
    const ship = document.getElementById("mapShip");
    if (ship) {
      ship.style.transform = `translate(${isl.x}px, ${isl.y - 36}px)`;
    }
    document.querySelectorAll(".island-node").forEach((n) => {
      n.classList.toggle("selected", Number(n.getAttribute("data-island")) === idx);
    });

    const detailEl = document.getElementById("islandDetailStrip");
    if (!detailEl) return;
    const cleared = state.clearedBosses.includes(isl.bossId);

    detailEl.innerHTML = `
      <div style="flex:1;min-width:260px;">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:4px;">
          <span style="background:${isl.color};color:#fff;padding:2px 10px;border-radius:999px;font-size:0.78rem;font-weight:900;">${isl.chapterTag || `第 ${idx + 1} 島`}</span>
          <strong style="font-size:1.18rem;color:#3c1f0c;">${isl.name} — ${isl.subtitle}</strong>
          ${cleared ? `<span style="color:#1e8449;font-weight:900;font-size:0.86rem;">✅ 已制霸</span>` : ""}
        </div>
        <div style="font-size:0.84rem;color:#8a5a18;font-weight:700;margin-bottom:4px;">📖 對應教材：${isl.textbookRef} ｜ 鎮守 Boss：${isl.bossName}</div>
        <p style="font-size:0.95rem;color:#3d352d;">${isl.summary}</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-ocean btn-sm" onclick="OPApp.openLab(${isl.labIndex})">🧪 前往觀念實驗室</button>
        <button class="btn btn-primary btn-sm" onclick="OPApp.openBoss(${idx})">⚔️ 討伐 ${isl.bossName}</button>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // VIEW 2: INTERACTIVE CONCEPT LABS (6 HANDS-ON LABS: 3-1, 3-2, 3-3)
  // --------------------------------------------------------------------------
  let currentLabIdx = 0;
  let sorterState = null;

  function initLabsView() {
    document.querySelectorAll(".lab-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.RPGSfx.click();
        renderLab(Number(btn.getAttribute("data-lab")));
      });
    });
    renderLab(0);
  }

  function markLabVisited(labKey, rewardLabel) {
    if (!state.completedLabs.includes(labKey)) {
      state.completedLabs.push(labKey);
      addBounty(15000000, `完成${rewardLabel}`);
    }
  }

  function renderLab(idx) {
    currentLabIdx = idx;
    document.querySelectorAll(".lab-pill").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.getAttribute("data-lab")) === idx);
    });
    const host = document.getElementById("labWorkspace");
    if (!host) return;

    if (idx === 0) renderForgeLab(host);
    else if (idx === 1) renderChopperLab(host);
    else if (idx === 2) renderZoroBracketLab(host);
    else if (idx === 3) renderNamiFractionLab(host);
    else if (idx === 4) renderBalanceScaleLab(host);
    else renderWordProblemLab(host);
  }

  // --- Lab 1: 簡記鍛造爐 ---
  function renderForgeLab(host) {
    const items = window.OPData.forgeItems;
    host.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div>
          <h3 style="color:#3c1f0c;font-size:1.25rem;">🔥 實驗一：惡魔果實簡記鍛造爐（文字符號簡記規則）</h3>
          <p style="font-size:0.92rem;color:#574b3d;">點選下方算式卡片，觀察「乘號省略、數字在前、除法變分數」的轉換，別錯過紅色的陷阱題！</p>
        </div>
        <span style="background:#ffe8a3;color:#633904;padding:4px 12px;border-radius:999px;font-weight:800;font-size:0.82rem;">課本 P.167 / 習作 P.54</span>
      </div>
      <div class="forge-cards" id="forgeCards">
        ${items
          .map(
            (it, i) => `
          <button class="forge-chip ${i === 0 ? "active" : ""}" data-fi="${i}">
            ${it.isTrap ? "⚠️ " : ""}${it.label}
          </button>
        `
          )
          .join("")}
      </div>
      <div id="forgeStageContainer"></div>
    `;

    const showItem = (i) => {
      const it = items[i];
      host.querySelectorAll(".forge-chip").forEach((c, ci) => c.classList.toggle("active", ci === i));
      const box = document.getElementById("forgeStageContainer");
      box.innerHTML = `
        <div class="forge-stage">
          <div class="forge-box">
            <div style="font-size:0.8rem;color:#6b5c4a;font-weight:800;margin-bottom:6px;">原始算式（${it.source}）</div>
            <div class="math-xl">${it.rawHtml}</div>
          </div>
          <div style="font-size:2rem;text-align:center;color:#ffd13b;font-weight:900;">
            ${it.isTrap ? "💥" : "⚡ 簡記 ➔"}
          </div>
          <div class="forge-box ${it.isTrap ? "trap" : ""}">
            <div style="font-size:0.8rem;color:#6b5c4a;font-weight:800;margin-bottom:6px;">${it.isTrap ? "陷阱警告！" : "標準簡記結果"}</div>
            <div class="math-xl">${it.resultHtml}</div>
          </div>
        </div>
        <div class="step-card ${it.isTrap ? "step-warn" : "step-final"}">
          <div style="font-weight:900;font-size:1.05rem;margin-bottom:8px;color:${it.isTrap ? "#b51717" : "#145a32"};">${it.ruleTitle}</div>
          <ul style="padding-left:20px;display:grid;gap:6px;">
            ${it.steps.map((s) => `<li>${s}</li>`).join("")}
          </ul>
        </div>
      `;
      if (it.isTrap) {
        window.RPGSfx.hurt();
        markLabVisited("lab1", "簡記鍛造爐陷阱檢驗");
      }
    };

    host.querySelectorAll(".forge-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.RPGSfx.click();
        showItem(Number(btn.getAttribute("data-fi")));
      });
    });
    showItem(0);
  }

  // --- Lab 2: 喬巴藍波球代入求值機 ---
  function renderChopperLab(host) {
    host.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
        <div>
          <h3 style="color:#3c1f0c;font-size:1.25rem;">💊 實驗二：喬巴的藍波球代入機（求代數式的值）</h3>
          <p style="font-size:0.92rem;color:#574b3d;">拖動滑桿或點選習作經典數值（含負數、分數、小數），觀察「加防爆括號代入」如何避免正負號失誤！</p>
        </div>
        <span style="background:#ffd6e5;color:#8a1740;padding:4px 12px;border-radius:999px;font-weight:800;font-size:0.82rem;">課本 P.172 / 習作 P.55</span>
      </div>
      <div class="chopper-machine">
        <div class="value-control-panel">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
            <div style="width:68px;height:68px;flex-shrink:0;">${window.OPArt.chopper()}</div>
            <div>
              <strong style="color:#9e224b;font-size:1.05rem;">投入藍波球數值 <span class="math"><var>a</var></span>：</strong>
              <div id="chopperValDisplay" style="font-size:1.6rem;font-weight:900;color:#10345c;">a = −4</div>
            </div>
          </div>
          <label style="font-size:0.86rem;font-weight:800;color:#6e2440;">習作 P.55 經典考題數值（一鍵代入）：</label>
          <div class="preset-vals">
            <button class="val-chip active" data-val="-4">a = −4</button>
            <button class="val-chip" data-val="1.5">a = 3/2 (1.5)</button>
            <button class="val-chip" data-val="-2.5">a = −2.5</button>
            <button class="val-chip" data-val="0">a = 0</button>
            <button class="val-chip" data-val="5">a = 5</button>
          </div>
          <label for="chopperSlider" style="font-size:0.86rem;font-weight:800;color:#6e2440;">或自由拖動數值滑桿 (−10 ~ 10)：</label>
          <input id="chopperSlider" type="range" min="-10" max="10" step="0.5" value="-4" style="width:100%;margin-top:6px;accent-color:#ec5f8b;" />
          <div class="trap-callout" style="margin-top:14px;">
            <strong>🩺 喬巴船醫叮嚀：</strong>代入<strong>負數</strong>時務必加上「防爆括號」！例如 <span class="math">7 − 2<var>a</var></span> 代入 −4 是 <span class="math">7 − 2×(−4) = 7 + 8 = 15</span>，千萬別寫成 7 − 2 − 4！
          </div>
        </div>
        <div>
          <div class="eval-results-grid" id="evalResultsGrid"></div>
          <div style="margin-top:16px;background:#eef8ff;border:2px solid #2185c5;border-radius:14px;padding:14px 16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <strong style="color:#0e436b;">🌡️ 航道氣象應用（習作 P.55）：攝氏轉華氏 <span class="math">${F("9", "5")}<var>x</var> + 32</span></strong>
              <span id="tempOutBadge" style="background:#1c6ea4;color:#fff;padding:3px 12px;border-radius:999px;font-weight:900;">30°C ＝ 86°F</span>
            </div>
            <input id="tempSlider" type="range" min="0" max="50" step="5" value="30" style="width:100%;accent-color:#1c6ea4;" />
            <div id="tempFormulaLine" style="margin-top:6px;font-size:0.92rem;color:#1c3d59;font-weight:700;"></div>
          </div>
        </div>
      </div>
    `;

    const fmtNum = (n) => {
      const r = Math.round(n * 100) / 100;
      return r < 0 ? `−${Math.abs(r)}` : `${r}`;
    };
    const fmtParen = (n) => (n < 0 ? `(${fmtNum(n)})` : fmtNum(n));

    const updateEval = (aVal) => {
      document.getElementById("chopperValDisplay").innerHTML =
        aVal === 1.5
          ? `${M(`<var>a</var> = ${F("3", "2")}`)} <span style="font-size:0.95rem;color:#666;">(1.5)</span>`
          : M(`<var>a</var> = ${fmtNum(aVal)}`);

      const rows = [
        {
          name: M("<var>a</var> + 5"),
          sub: `${fmtParen(aVal)} + 5`,
          val: aVal + 5
        },
        {
          name: M("6<var>a</var> − 1"),
          sub: `6 × ${fmtParen(aVal)} − 1 ＝ ${fmtNum(6 * aVal)} − 1`,
          val: 6 * aVal - 1
        },
        {
          name: M("7 − 2<var>a</var>"),
          sub: `7 − 2 × ${fmtParen(aVal)} ＝ 7 ${-2 * aVal >= 0 ? "+" : "−"} ${Math.abs(Math.round(-2 * aVal * 100) / 100)}`,
          val: 7 - 2 * aVal
        }
      ];

      document.getElementById("evalResultsGrid").innerHTML = rows
        .map(
          (r) => `
          <div class="eval-row-card">
            <div>
              <div style="font-size:1.15rem;margin-bottom:3px;">${r.name}</div>
              <div style="font-size:0.9rem;color:#574b3d;font-weight:700;">代入過程：${r.sub}</div>
            </div>
            <div style="background:#10345c;color:#ffd13b;padding:8px 16px;border-radius:10px;font-size:1.25rem;font-weight:900;min-width:86px;text-align:center;">
              ${fmtNum(r.val)}
            </div>
          </div>
        `
        )
        .join("");
    };

    const updateTemp = (cVal) => {
      const fVal = (9 / 5) * cVal + 32;
      document.getElementById("tempOutBadge").textContent = `${cVal}°C ＝ ${fVal}°F`;
      document.getElementById("tempFormulaLine").innerHTML =
        `將 ${M(`<var>x</var> = ${cVal}`)} 代入：${M(`${F("9", "5")} × ${cVal} + 32 = ${(9 / 5) * cVal} + 32 = ${fVal}°F`)}`;
    };

    host.querySelectorAll(".val-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        window.RPGSfx.click();
        const v = parseFloat(chip.getAttribute("data-val"));
        host.querySelectorAll(".val-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        document.getElementById("chopperSlider").value = v;
        updateEval(v);
        markLabVisited("lab2", "藍波球代入實驗");
      });
    });

    document.getElementById("chopperSlider").addEventListener("input", (e) => {
      const v = parseFloat(e.target.value);
      host.querySelectorAll(".val-chip").forEach((c) => c.classList.remove("active"));
      updateEval(v);
    });

    document.getElementById("tempSlider").addEventListener("input", (e) => {
      updateTemp(parseFloat(e.target.value));
      markLabVisited("lab2", "藍波球代入實驗");
    });

    updateEval(-4);
    updateTemp(30);
  }

  // --- Lab 3: 索隆去括號 & 同類項分類寶箱 ---
  function renderZoroBracketLab(host) {
    const demos = window.OPData.bracketDemos;
    let demoIdx = 0;
    let revealedCount = 0;

    host.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div>
          <h3 style="color:#3c1f0c;font-size:1.25rem;">⚔️ 實驗三：索隆三刀流・去括號與同類項道場</h3>
          <p style="font-size:0.92rem;color:#574b3d;">選擇題目後，按下「斬開下一步」逐層剝開小括號與中括號；下方還有「同類項寶箱分類」互動小遊戲！</p>
        </div>
        <span style="background:#d5f5e3;color:#145a32;padding:4px 12px;border-radius:999px;font-weight:800;font-size:0.82rem;">課本 P.180-181 / 習作 P.56</span>
      </div>
      <div class="forge-cards" id="bracketPickers">
        ${demos.map((d, i) => `<button class="forge-chip ${i === 0 ? "active" : ""}" data-di="${i}">${d.title}</button>`).join("")}
      </div>
      <div class="stepper-stage" id="bracketStepperStage"></div>

      <!-- Interactive Like-Term Sorter Mini-Game -->
      <div class="sorter-arena">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <div>
            <strong style="color:#ffd13b;font-size:1.08rem;">🏴‍☠️ 互動小訓練：同類項寶箱分類賽</strong>
            <div style="font-size:0.86rem;color:#cfe7fa;">先點選一個「散落的項」，再點選要放進「<var>x</var> 惡魔果實寶箱」還是「常數貝里寶箱」，全部歸位後自動合併！</div>
          </div>
          <button class="btn btn-gold btn-sm" id="resetSorterBtn">🔄 重新發牌</button>
        </div>
        <div class="term-pool" id="sorterPool"></div>
        <div class="chest-grid">
          <div class="treasure-chest" id="chestX">
            <div style="font-weight:900;color:#ff8585;margin-bottom:6px;">🍎 含 x 一次項寶箱</div>
            <div id="chestXItems" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;"></div>
          </div>
          <div class="treasure-chest" id="chestC">
            <div style="font-weight:900;color:#7fd4ff;margin-bottom:6px;">💰 純數字常數項寶箱</div>
            <div id="chestCItems" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;"></div>
          </div>
        </div>
        <div id="sorterFeedback" style="margin-top:12px;text-align:center;font-weight:800;min-height:26px;color:#ffd13b;"></div>
      </div>
    `;

    const drawStepper = () => {
      const d = demos[demoIdx];
      const stage = document.getElementById("bracketStepperStage");
      const shownSteps = d.steps.slice(0, revealedCount);
      stage.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
          <div>
            <div style="font-size:0.82rem;color:#7d5a24;font-weight:800;">${d.source}</div>
            <div class="math-lg" style="margin-top:4px;">題目：${d.expr}</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-green btn-sm" id="nextBracketStep" ${revealedCount >= d.steps.length ? "disabled style='opacity:0.55;'" : ""}>
              ⚔️ 索隆斬開下一步 (${revealedCount}/${d.steps.length})
            </button>
            <button class="btn btn-outline btn-sm" id="resetBracketStep">↺ 重看</button>
          </div>
        </div>
        ${
          shownSteps.length === 0
            ? `<div style="padding:14px;background:#fff;border-radius:10px;color:#6b5c4a;font-weight:700;">💡 先在心裡想想下一步該怎麼去括號，再按「索隆斬開下一步」核對喔！</div>`
            : shownSteps
                .map(
                  (st) => `
              <div class="step-card ${st.isFinal ? "step-final" : ""}">
                <span class="step-badge">${st.tag}</span>
                <div class="math-lg" style="margin:4px 0 6px;">＝ ${st.math}</div>
                <div style="font-size:0.9rem;color:#4a4035;">${st.note}</div>
              </div>
            `
                )
                .join("")
        }
      `;

      const nextBtn = document.getElementById("nextBracketStep");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          window.RPGSfx.attack();
          revealedCount = Math.min(d.steps.length, revealedCount + 1);
          drawStepper();
          if (revealedCount === d.steps.length) markLabVisited("lab3", "索隆去括號道場");
        });
      }
      document.getElementById("resetBracketStep").addEventListener("click", () => {
        window.RPGSfx.click();
        revealedCount = 0;
        drawStepper();
      });
    };

    host.querySelectorAll("#bracketPickers .forge-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.RPGSfx.click();
        demoIdx = Number(btn.getAttribute("data-di"));
        revealedCount = 0;
        host.querySelectorAll("#bracketPickers .forge-chip").forEach((b, bi) => b.classList.toggle("active", bi === demoIdx));
        drawStepper();
      });
    });

    drawStepper();
    initLikeTermSorter();
  }

  function initLikeTermSorter() {
    const sets = [
      [
        { text: "+12x", type: "x", val: 12 },
        { text: "+6", type: "c", val: 6 },
        { text: "+1", type: "c", val: 1 },
        { text: "−x", type: "x", val: -1 }
      ],
      [
        { text: "−5x", type: "x", val: -5 },
        { text: "+9", type: "c", val: 9 },
        { text: "+8x", type: "x", val: 8 },
        { text: "−14", type: "c", val: -14 }
      ],
      [
        { text: "4x", type: "x", val: 4 },
        { text: "−3", type: "c", val: -3 },
        { text: "+x", type: "x", val: 1 },
        { text: "−3", type: "c", val: -3 }
      ]
    ];

    const pick = sets[Math.floor(Math.random() * sets.length)];
    sorterState = {
      pool: pick.map((t, i) => ({ ...t, id: i })),
      selectedId: null,
      xBox: [],
      cBox: []
    };

    const renderSorter = () => {
      const poolEl = document.getElementById("sorterPool");
      const xEl = document.getElementById("chestXItems");
      const cEl = document.getElementById("chestCItems");
      const fbEl = document.getElementById("sorterFeedback");
      if (!poolEl) return;

      poolEl.innerHTML = sorterState.pool
        .map(
          (t) => `
          <button class="term-token ${sorterState.selectedId === t.id ? "selected" : ""}" data-tid="${t.id}">
            ${t.text}
          </button>
        `
        )
        .join("");

      xEl.innerHTML = sorterState.xBox
        .map((t) => `<span class="hl-x" style="background:#fff;font-weight:900;">${t.text}</span>`)
        .join("");
      cEl.innerHTML = sorterState.cBox
        .map((t) => `<span class="hl-const" style="background:#fff;font-weight:900;">${t.text}</span>`)
        .join("");

      poolEl.querySelectorAll(".term-token").forEach((btn) => {
        btn.addEventListener("click", () => {
          window.RPGSfx.click();
          sorterState.selectedId = Number(btn.getAttribute("data-tid"));
          fbEl.textContent = "已選取項！請點選下方對應的寶箱放入 ⬇";
          renderSorter();
        });
      });

      if (sorterState.pool.length === 0) {
        const sumX = sorterState.xBox.reduce((s, t) => s + t.val, 0);
        const sumC = sorterState.cBox.reduce((s, t) => s + t.val, 0);
        const xStr = sumX === 1 ? "x" : sumX === -1 ? "−x" : `${sumX}x`;
        const cStr = sumC >= 0 ? `+ ${sumC}` : `− ${Math.abs(sumC)}`;
        fbEl.innerHTML = `🎉 分類完成！同類項合併結果 ＝ <span style="font-size:1.3rem;color:#7dff9b;">${xStr} ${cStr}</span>`;
        window.RPGSfx.victory();
        markLabVisited("lab3_sorter", "同類項分類挑戰");
      }
    };

    const tryDrop = (targetType) => {
      const fbEl = document.getElementById("sorterFeedback");
      if (sorterState.selectedId === null) {
        fbEl.textContent = "👆 請先點選上方一個算式卡片喔！";
        return;
      }
      const idx = sorterState.pool.findIndex((t) => t.id === sorterState.selectedId);
      if (idx === -1) return;
      const item = sorterState.pool[idx];
      if (item.type === targetType) {
        sorterState.pool.splice(idx, 1);
        sorterState.selectedId = null;
        if (targetType === "x") sorterState.xBox.push(item);
        else sorterState.cBox.push(item);
        window.RPGSfx.click();
        fbEl.textContent = "✅ 分類正確！繼續下一個！";
        renderSorter();
      } else {
        window.RPGSfx.hurt();
        fbEl.textContent =
          item.type === "x"
            ? `❌ ${item.text} 含有未知數 x，應該放進「含 x 一次項寶箱」喔！`
            : `❌ ${item.text} 是純數字（不含 x），應該放進「常數項寶箱」喔！`;
      }
    };

    document.getElementById("chestX").onclick = () => tryDrop("x");
    document.getElementById("chestC").onclick = () => tryDrop("c");
    document.getElementById("resetSorterBtn").onclick = () => {
      window.RPGSfx.click();
      initLikeTermSorter();
    };
    renderSorter();
  }

  // --- Lab 4: 娜美分數通分航海儀 ---
  function renderNamiFractionLab(host) {
    const demos = window.OPData.fractionDemos;
    let demoIdx = 0;
    let revealedCount = 0;

    host.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div>
          <h3 style="color:#3c1f0c;font-size:1.25rem;">🌩️ 實驗四：娜美的通分航海儀（分數型一元一次式化簡）</h3>
          <p style="font-size:0.92rem;color:#574b3d;">分數化簡三大鐵則：① 找最小公倍數通分（保留分母！）② 分子多項式必加括號 ③ 負號分配要變號！</p>
        </div>
        <span style="background:#fdebd0;color:#935116;padding:4px 12px;border-radius:999px;font-weight:800;font-size:0.82rem;">課本 P.182 / 習作 P.56</span>
      </div>
      <div class="forge-cards" id="fracPickers">
        ${demos.map((d, i) => `<button class="forge-chip ${i === 0 ? "active" : ""}" data-fi="${i}">${d.title}</button>`).join("")}
      </div>
      <div class="stepper-stage" id="fracStepperStage"></div>
      <div class="compare-grid" style="margin-top:18px;">
        <div class="step-card step-warn" style="margin:0;">
          <strong style="color:#b51717;font-size:1.02rem;">🚫 一元一次「式」化簡（沒有等號 ＝）</strong>
          <p style="font-size:0.9rem;margin-top:6px;">例如：${M(`${F("3<var>x</var>+2", "4")} − ${F("−3<var>x</var>+1", "2")}`)}</p>
          <p style="font-size:0.88rem;color:#555;margin-top:4px;">只能<strong>通分保留分母</strong>，絕不可同乘 4 消掉分母，否則整個算式的值會變大 4 倍！</p>
        </div>
        <div class="step-card step-final" style="margin:0;">
          <strong style="color:#145a32;font-size:1.02rem;">✅ 一元一次「方程式」求解（有等號 ＝）</strong>
          <p style="font-size:0.9rem;margin-top:6px;">例如：${M(`${F("<var>x</var>", "2")} − 3 = −${F("5", "6")} + ${F("1−<var>x</var>", "3")}`)}</p>
          <p style="font-size:0.88rem;color:#555;margin-top:4px;">因為左右兩邊有「等號」，才能用<strong>等量公理</strong>兩邊同乘 6 去分母，解仍維持不變！</p>
        </div>
      </div>
    `;

    const drawFrac = () => {
      const d = demos[demoIdx];
      const stage = document.getElementById("fracStepperStage");
      const shown = d.steps.slice(0, revealedCount);
      stage.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
          <div>
            <div style="font-size:0.82rem;color:#7d5a24;font-weight:800;">${d.source}</div>
            <div class="math-lg" style="margin-top:4px;">題目：${d.expr}</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-ocean btn-sm" id="nextFracStep" ${revealedCount >= d.steps.length ? "disabled style='opacity:0.55;'" : ""}>
              ⚡ 娜美展開下一步 (${revealedCount}/${d.steps.length})
            </button>
            <button class="btn btn-outline btn-sm" id="resetFracStep">↺ 重看</button>
          </div>
        </div>
        ${
          shown.length === 0
            ? `<div style="padding:14px;background:#fff;border-radius:10px;color:#6b5c4a;font-weight:700;">💡 先想想分母的最小公倍數是多少，再點擊展開下一步！</div>`
            : shown
                .map(
                  (st) => `
              <div class="step-card ${st.isFinal ? "step-final" : st.isWarn ? "step-warn" : ""}">
                <span class="step-badge">${st.tag}</span>
                <div class="math-lg" style="margin:6px 0;">＝ ${st.math}</div>
                <div style="font-size:0.9rem;color:#4a4035;">${st.note}</div>
              </div>
            `
                )
                .join("")
        }
      `;

      const nextBtn = document.getElementById("nextFracStep");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          window.RPGSfx.attack();
          revealedCount = Math.min(d.steps.length, revealedCount + 1);
          drawFrac();
          if (revealedCount === d.steps.length) markLabVisited("lab4", "娜美通分航海儀");
        });
      }
      document.getElementById("resetFracStep").addEventListener("click", () => {
        window.RPGSfx.click();
        revealedCount = 0;
        drawFrac();
      });
    };

    host.querySelectorAll("#fracPickers .forge-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.RPGSfx.click();
        demoIdx = Number(btn.getAttribute("data-fi"));
        revealedCount = 0;
        host.querySelectorAll("#fracPickers .forge-chip").forEach((b, bi) => b.classList.toggle("active", bi === demoIdx));
        drawFrac();
      });
    });

    drawFrac();
  }

  // --- Lab 5 (3-2): 等量公理天平與移項法則實驗室 ---
  function renderBalanceScaleLab(host) {
    const demos = window.OPData.equationDemos;
    let demoIdx = 0;
    let revealed = 0;
    let scaleStep = 0; // 0: 2x+5=9, 1: 2x=4, 2: x=2, -1: tilted (unbalanced)

    host.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div>
          <h3 style="color:#3c1f0c;font-size:1.25rem;">⚖️ 實驗五（3-2）：等量公理天平 ＆ 移項解方程式</h3>
          <p style="font-size:0.92rem;color:#574b3d;">親手操作課本 3-2 經典等臂天平！在等號兩邊同加、減、乘、除以非零數，天平依然平衡；單邊亂拿就會失衡！</p>
        </div>
        <span style="background:#d6eaf8;color:#154360;padding:4px 12px;border-radius:999px;font-weight:800;font-size:0.82rem;">課本 3-2 P.190-199 / 習作 P.60-61</span>
      </div>

      <div class="scale-stage">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div id="scaleEqReadout" class="math-xl" style="color:#0f2c52;">2<var>x</var> + 5 ＝ 9</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-ocean btn-sm" id="scaleSub5Btn" type="button">⚖️ 兩邊同減 5（等量減法）</button>
            <button class="btn btn-green btn-sm" id="scaleDiv2Btn" type="button" disabled style="opacity:0.5;">⚖️ 兩邊同除以 2（等量除法）</button>
            <button class="btn btn-primary btn-sm" id="scaleBreakBtn" type="button">⚠️ 只從左邊拿走 5（測試失衡）</button>
            <button class="btn btn-outline btn-sm" id="scaleResetBtn" type="button">↺ 重置天平</button>
          </div>
        </div>
        <div style="text-align:center;">
          <svg id="balanceSvg" viewBox="0 0 520 185" style="max-width:540px;width:100%;height:auto;"></svg>
        </div>
        <div id="scaleStatusNote" style="margin-top:8px;padding:10px 14px;background:#fff;border-radius:10px;font-weight:700;color:#1b436e;">
          💡 初始狀態：左盤有 2 個 <span class="math"><var>x</var></span> 與 1 個 5g 砝碼，右盤有 9g（2g+2g+5g），天平保持平衡（<span class="math">2<var>x</var> + 5 ＝ 9</span>）！
        </div>
      </div>

      <div style="margin-top:16px;">
        <strong style="color:#3c1f0c;font-size:1.08rem;">⚔️ 3-2 三大必考解方程式分步演練（等量公理 → 移項法則 → 去分母）</strong>
        <div class="forge-cards" id="eqPickers" style="margin-top:10px;">
          ${demos.map((d, i) => `<button class="forge-chip ${i === 0 ? "active" : ""}" data-ei="${i}">${d.title}</button>`).join("")}
        </div>
        <div class="stepper-stage" id="eqStepperStage"></div>
      </div>
    `;

    const drawScale = () => {
      const svg = document.getElementById("balanceSvg");
      const readout = document.getElementById("scaleEqReadout");
      const note = document.getElementById("scaleStatusNote");
      const subBtn = document.getElementById("scaleSub5Btn");
      const divBtn = document.getElementById("scaleDiv2Btn");

      let tiltCls = "";
      let leftBlocks = "";
      let rightBlocks = "";

      if (scaleStep === 0) {
        readout.innerHTML = M("2<var>x</var> + 5 ＝ 9");
        subBtn.disabled = false;
        subBtn.style.opacity = "1";
        divBtn.disabled = true;
        divBtn.style.opacity = "0.5";
        leftBlocks = `
          <rect x="65" y="64" width="32" height="32" rx="6" fill="#f39c12" stroke="#6e3b00" stroke-width="2.2"/>
          <text x="81" y="86" text-anchor="middle" fill="#fff" font-size="16" font-weight="900">x</text>
          <rect x="101" y="64" width="32" height="32" rx="6" fill="#f39c12" stroke="#6e3b00" stroke-width="2.2"/>
          <text x="117" y="86" text-anchor="middle" fill="#fff" font-size="16" font-weight="900">x</text>
          <rect x="137" y="70" width="34" height="26" rx="5" fill="#95a5a6" stroke="#2c3e50" stroke-width="2"/>
          <text x="154" y="88" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">5g</text>
        `;
        rightBlocks = `
          <rect x="348" y="74" width="28" height="22" rx="4" fill="#7f8c8d" stroke="#2c3e50" stroke-width="2"/>
          <text x="362" y="89" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">2g</text>
          <rect x="380" y="74" width="28" height="22" rx="4" fill="#7f8c8d" stroke="#2c3e50" stroke-width="2"/>
          <text x="394" y="89" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">2g</text>
          <rect x="412" y="70" width="34" height="26" rx="5" fill="#95a5a6" stroke="#2c3e50" stroke-width="2"/>
          <text x="429" y="88" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">5g</text>
        `;
        note.innerHTML = `💡 平衡狀態：試著點擊「<strong>兩邊同減 5</strong>」，看看天平與移項法則的關係！`;
      } else if (scaleStep === 1) {
        readout.innerHTML = M("2<var>x</var> ＝ 4　<span style='font-size:0.8em;color:#1e8449;'>（移項：+5 → −5）</span>");
        subBtn.disabled = true;
        subBtn.style.opacity = "0.5";
        divBtn.disabled = false;
        divBtn.style.opacity = "1";
        leftBlocks = `
          <rect x="82" y="64" width="32" height="32" rx="6" fill="#f39c12" stroke="#6e3b00" stroke-width="2.2"/>
          <text x="98" y="86" text-anchor="middle" fill="#fff" font-size="16" font-weight="900">x</text>
          <rect x="118" y="64" width="32" height="32" rx="6" fill="#f39c12" stroke="#6e3b00" stroke-width="2.2"/>
          <text x="134" y="86" text-anchor="middle" fill="#fff" font-size="16" font-weight="900">x</text>
        `;
        rightBlocks = `
          <rect x="366" y="74" width="28" height="22" rx="4" fill="#7f8c8d" stroke="#2c3e50" stroke-width="2"/>
          <text x="380" y="89" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">2g</text>
          <rect x="398" y="74" width="28" height="22" rx="4" fill="#7f8c8d" stroke="#2c3e50" stroke-width="2"/>
          <text x="412" y="89" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">2g</text>
        `;
        note.innerHTML = `✅ <strong>等量減法成功！</strong>兩邊同時拿走 5g，天平依然水平平衡！接著點擊「<strong>兩邊同除以 2</strong>」求出 1 個 x！`;
      } else if (scaleStep === 2) {
        readout.innerHTML = M("<var>x</var> ＝ 2　<span style='font-size:0.8em;color:#1e8449;'>🎉 求解完成！（移項：×2 → ÷2）</span>");
        subBtn.disabled = true;
        subBtn.style.opacity = "0.5";
        divBtn.disabled = true;
        divBtn.style.opacity = "0.5";
        leftBlocks = `
          <rect x="102" y="64" width="32" height="32" rx="6" fill="#2ecc71" stroke="#145a32" stroke-width="2.4"/>
          <text x="118" y="86" text-anchor="middle" fill="#fff" font-size="16" font-weight="900">x</text>
        `;
        rightBlocks = `
          <rect x="382" y="74" width="30" height="22" rx="4" fill="#2ecc71" stroke="#145a32" stroke-width="2.2"/>
          <text x="397" y="89" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">2g</text>
        `;
        note.innerHTML = `🏆 <strong>等量除法完成！</strong>兩邊平分成 2 份各留 1 份，得到唯一解 <span class="math"><var>x</var> ＝ 2</span>（代回驗算：2×2+5 = 9 ✓）！`;
        markLabVisited("lab5_scale", "3-2 等量公理天平實驗");
      } else {
        tiltCls = "tilted-right";
        readout.innerHTML = `<span style="color:#d92626;">2x ≠ 9（❌ 天平傾斜失衡！）</span>`;
        leftBlocks = `
          <rect x="82" y="64" width="32" height="32" rx="6" fill="#f39c12" stroke="#6e3b00" stroke-width="2.2"/>
          <text x="98" y="86" text-anchor="middle" fill="#fff" font-size="16" font-weight="900">x</text>
          <rect x="118" y="64" width="32" height="32" rx="6" fill="#f39c12" stroke="#6e3b00" stroke-width="2.2"/>
          <text x="134" y="86" text-anchor="middle" fill="#fff" font-size="16" font-weight="900">x</text>
        `;
        rightBlocks = `
          <rect x="348" y="74" width="28" height="22" rx="4" fill="#e74c3c" stroke="#78281f" stroke-width="2"/>
          <text x="362" y="89" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">2g</text>
          <rect x="380" y="74" width="28" height="22" rx="4" fill="#e74c3c" stroke="#78281f" stroke-width="2"/>
          <text x="394" y="89" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">2g</text>
          <rect x="412" y="70" width="34" height="26" rx="5" fill="#e74c3c" stroke="#78281f" stroke-width="2"/>
          <text x="429" y="88" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">5g</text>
        `;
        note.innerHTML = `⚠️ <strong>等式破滅！</strong>只從左邊拿走 5g，右邊比較重就會往下沉！這就是為什麼移項時「右邊也要跟著減 5」！請按「重置天平」恢復平衡。`;
      }

      svg.innerHTML = `
        <!-- Base Fulcrum -->
        <polygon points="260,112 228,170 292,170" fill="#2185c5" stroke="#10345c" stroke-width="3"/>
        <rect x="195" y="168" width="130" height="12" rx="6" fill="#10345c"/>
        <!-- Animated Beam & Pans -->
        <g class="scale-beam ${tiltCls}">
          <line x1="70" y1="108" x2="450" y2="108" stroke="#5c3114" stroke-width="8" stroke-linecap="round"/>
          <!-- Left Pan -->
          <path d="M52,98 L184,98 L174,110 L62,110 Z" fill="#ffd23f" stroke="#75421b" stroke-width="2.5"/>
          <!-- Right Pan -->
          <path d="M336,98 L468,98 L458,110 L346,110 Z" fill="#ffd23f" stroke="#75421b" stroke-width="2.5"/>
          ${leftBlocks}
          ${rightBlocks}
        </g>
        <circle cx="260" cy="108" r="9" fill="#ffd23f" stroke="#5c3114" stroke-width="2.5"/>
      `;
    };

    document.getElementById("scaleSub5Btn").onclick = () => {
      window.RPGSfx.attack();
      scaleStep = 1;
      drawScale();
    };
    document.getElementById("scaleDiv2Btn").onclick = () => {
      window.RPGSfx.victory();
      scaleStep = 2;
      drawScale();
    };
    document.getElementById("scaleBreakBtn").onclick = () => {
      window.RPGSfx.hurt();
      scaleStep = -1;
      drawScale();
    };
    document.getElementById("scaleResetBtn").onclick = () => {
      window.RPGSfx.click();
      scaleStep = 0;
      drawScale();
    };

    const drawEqStepper = () => {
      const d = demos[demoIdx];
      const stage = document.getElementById("eqStepperStage");
      const shown = d.steps.slice(0, revealed);
      stage.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
          <div>
            <div style="font-size:0.82rem;color:#7d5a24;font-weight:800;">${d.source}</div>
            <div class="math-lg" style="margin-top:4px;">解方程式：${d.expr}</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-ocean btn-sm" id="nextEqStep" ${revealed >= d.steps.length ? "disabled style='opacity:0.55;'" : ""}>
              ⚡ 展開解題下一步 (${revealed}/${d.steps.length})
            </button>
            <button class="btn btn-outline btn-sm" id="resetEqStep">↺ 重看</button>
          </div>
        </div>
        ${
          shown.length === 0
            ? `<div style="padding:14px;background:#fff;border-radius:10px;color:#6b5c4a;font-weight:700;">💡 先想想第一步該去括號、去分母還是移項，再按「展開解題下一步」！</div>`
            : shown
                .map(
                  (st) => `
              <div class="step-card ${st.isFinal ? "step-final" : st.isWarn ? "step-warn" : ""}">
                <span class="step-badge">${st.tag}</span>
                <div class="math-lg" style="margin:6px 0;">${st.math}</div>
                <div style="font-size:0.9rem;color:#4a4035;">${st.note}</div>
              </div>
            `
                )
                .join("")
        }
      `;
      const nextBtn = document.getElementById("nextEqStep");
      if (nextBtn) {
        nextBtn.onclick = () => {
          window.RPGSfx.attack();
          revealed = Math.min(d.steps.length, revealed + 1);
          drawEqStepper();
          if (revealed === d.steps.length) markLabVisited("lab5_eq", "3-2 方程式求解演練");
        };
      }
      document.getElementById("resetEqStep").onclick = () => {
        window.RPGSfx.click();
        revealed = 0;
        drawEqStepper();
      };
    };

    host.querySelectorAll("#eqPickers .forge-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.RPGSfx.click();
        demoIdx = Number(btn.getAttribute("data-ei"));
        revealed = 0;
        host.querySelectorAll("#eqPickers .forge-chip").forEach((b, bi) => b.classList.toggle("active", bi === demoIdx));
        drawEqStepper();
      });
    });

    drawScale();
    drawEqStepper();
  }

  // --- Lab 6 (3-3): 應用問題四步驟工作坊 ---
  function renderWordProblemLab(host) {
    const demos = window.OPData.wordProblemDemos;
    let wpIdx = 0;
    let revealed = 0;

    host.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div>
          <h3 style="color:#3c1f0c;font-size:1.25rem;">🧭 實驗六（3-3）：應用問題四步驟拆解工作坊</h3>
          <p style="font-size:0.92rem;color:#574b3d;">掌握課本 3-3 黃金 SOP：<strong>① 設未知數 → ② 列方程式 → ③ 解方程式 → ④ 寫答案並檢驗合理性</strong>，附一題多解思維比較！</p>
        </div>
        <span style="background:#fdebd0;color:#935116;padding:4px 12px;border-radius:999px;font-weight:800;font-size:0.82rem;">課本 3-3 P.203-217 / 習作 P.63-66</span>
      </div>
      <div class="forge-cards" id="wpPickers">
        ${demos.map((d, i) => `<button class="forge-chip ${i === 0 ? "active" : ""}" data-wi="${i}">【${d.tag}】${d.title.split("（")[0]}</button>`).join("")}
      </div>
      <div class="stepper-stage" id="wpStage"></div>
    `;

    const drawWp = () => {
      const d = demos[wpIdx];
      const stage = document.getElementById("wpStage");
      const shown = d.steps.slice(0, revealed);

      stage.innerHTML = `
        <div style="background:#fff;border:2px solid #d4b882;border-radius:12px;padding:14px 16px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
            <span style="background:#d96b12;color:#fff;padding:2px 10px;border-radius:999px;font-size:0.78rem;font-weight:900;">${d.tag} ｜ ${d.source}</span>
          </div>
          <div style="font-size:1.05rem;font-weight:800;color:#2b1b0e;">${d.problem}</div>
        </div>
        <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="nextWpStep" ${revealed >= d.steps.length ? "disabled style='opacity:0.55;'" : ""}>
            🧭 推進下一步 (${revealed}/${d.steps.length})
          </button>
          <button class="btn btn-outline btn-sm" id="showAllWp">📖 展開完整四步驟</button>
          <button class="btn btn-outline btn-sm" id="resetWpStep">↺ 重看</button>
        </div>
        ${
          shown.length === 0
            ? `<div style="padding:14px;background:#fff;border-radius:10px;color:#6b5c4a;font-weight:700;">💡 先試著在紙上寫出「設誰為 x」與「相等關係在哪裡」，再點擊推進下一步對照！</div>`
            : shown
                .map(
                  (st) => `
              <div class="step-card ${st.isFinal ? "step-final" : ""}">
                <span class="step-badge">${st.tag}</span>
                <div style="font-size:1.08rem;font-weight:800;margin:6px 0;color:#102a4c;">${st.math}</div>
                <div style="font-size:0.9rem;color:#4a4035;">${st.note}</div>
              </div>
            `
                )
                .join("")
        }
      `;

      const nextBtn = document.getElementById("nextWpStep");
      if (nextBtn) {
        nextBtn.onclick = () => {
          window.RPGSfx.attack();
          revealed = Math.min(d.steps.length, revealed + 1);
          drawWp();
          if (revealed === d.steps.length) markLabVisited("lab6_wp", "3-3 應用問題工作坊");
        };
      }
      document.getElementById("showAllWp").onclick = () => {
        window.RPGSfx.click();
        revealed = d.steps.length;
        drawWp();
        markLabVisited("lab6_wp", "3-3 應用問題工作坊");
      };
      document.getElementById("resetWpStep").onclick = () => {
        window.RPGSfx.click();
        revealed = 0;
        drawWp();
      };
    };

    host.querySelectorAll("#wpPickers .forge-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.RPGSfx.click();
        wpIdx = Number(btn.getAttribute("data-wi"));
        revealed = 0;
        host.querySelectorAll("#wpPickers .forge-chip").forEach((b, bi) => b.classList.toggle("active", bi === wpIdx));
        drawWp();
      });
    });

    drawWp();
  }

  // --------------------------------------------------------------------------
  // VIEW 3: CRITICAL THINKING & DETECTIVE CASES (6 CASES ACROSS 3-1, 3-2, 3-3)
  // --------------------------------------------------------------------------
  function initThinkingView() {
    document.querySelectorAll(".case-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.RPGSfx.click();
        renderThinkingCase(Number(btn.getAttribute("data-case")));
      });
    });
    renderThinkingCase(0);
  }

  function markCaseSolved(caseKey, label) {
    if (!state.solvedCases.includes(caseKey)) {
      state.solvedCases.push(caseKey);
      addBounty(25000000, `破解思辨案件：${label}`);
    }
  }

  function renderThinkingCase(idx) {
    document.querySelectorAll(".case-tab-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.getAttribute("data-case")) === idx);
    });
    const host = document.getElementById("thinkingCaseBody");
    if (!host) return;

    if (idx === 0) renderCaseBuggyDenom(host);
    else if (idx === 1) renderCaseDualTraps(host);
    else if (idx === 2) renderCaseEquationError(host);
    else if (idx === 3) renderCaseReasonableness(host);
    else if (idx === 4) renderCaseSanjiPromo(host);
    else renderCaseCourtTF(host);
  }

  // Case 1: 小靖 / 巴其偷去分母案 (習作 P.68 Q3)
  function renderCaseBuggyDenom(host) {
    host.innerHTML = `
      <div style="margin-bottom:14px;">
        <span style="background:#d92626;color:#fff;padding:3px 10px;border-radius:999px;font-size:0.8rem;font-weight:800;">習作 P.68 必考經典挑錯題</span>
        <h3 style="color:#3c1f0c;font-size:1.3rem;margin-top:6px;">🕵️ 案件一：巴其的「去分母」騙局！從哪一步開始錯？</h3>
        <p style="color:#4a4035;">巴其自稱化簡了 ${M(`${F("3<var>x</var> + 2", "4")} − ${F("−3<var>x</var> + 1", "2")}`)}，過程如下。請點擊<strong>「第一個出現錯誤的步驟」</strong>戳破他的謊言！</p>
      </div>
      <button class="detective-step-btn" data-step="1">
        <div><strong>步驟一：</strong>將式子同乘以 4，得 ${M("3<var>x</var> + 2 − 2(−3<var>x</var> + 1)")}</div>
        <span class="btn btn-outline btn-sm">指認這一步！</span>
      </button>
      <button class="detective-step-btn" data-step="2">
        <div><strong>步驟二：</strong>去括號得 ${M("3<var>x</var> + 2 + 6<var>x</var> − 2")}</div>
        <span class="btn btn-outline btn-sm">指認這一步！</span>
      </button>
      <button class="detective-step-btn" data-step="3">
        <div><strong>步驟三：</strong>化簡得 ${M("9<var>x</var>")}</div>
        <span class="btn btn-outline btn-sm">指認這一步！</span>
      </button>
      <button class="detective-step-btn" data-step="4">
        <div><strong>無罪判定：</strong>巴其的化簡過程完全正確無誤</div>
        <span class="btn btn-outline btn-sm">判定無誤</span>
      </button>
      <div id="case1Result"></div>

      <!-- Interactive Proof by Substitution -->
      <div style="margin-top:18px;background:#eef8ff;border:2px solid #1c6ea4;border-radius:14px;padding:16px;">
        <strong style="color:#0e436b;">🔬 實驗驗證：代入實際數字，親眼看看巴其讓數值膨脹了幾倍！</strong>
        <div style="display:flex;align-items:center;gap:12px;margin:10px 0;flex-wrap:wrap;">
          <span>選擇代入 <span class="math"><var>x</var></span> 的值：</span>
          <button class="val-chip" data-px="2">x = 2</button>
          <button class="val-chip" data-px="4">x = 4</button>
          <button class="val-chip" data-px="-2">x = −2</button>
        </div>
        <div id="case1ProofBox" style="font-size:0.96rem;font-weight:700;color:#1c2d42;">👆 點選上方 x 值，立即比對「原式真實值」vs「巴其的 9x」！</div>
      </div>
    `;

    host.querySelectorAll(".detective-step-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = Number(btn.getAttribute("data-step"));
        host.querySelectorAll(".detective-step-btn").forEach((b) => b.classList.remove("correct-spot", "wrong-spot"));
        const res = document.getElementById("case1Result");
        if (s === 1) {
          btn.classList.add("correct-spot");
          window.RPGSfx.victory();
          markCaseSolved("case1", "巴其去分母騙局");
          res.innerHTML = `
            <div class="analysis-drawer is-correct">
              <strong style="color:#145a32;font-size:1.08rem;">🎉 破案成功！就是「步驟一」出錯！</strong>
              <p style="margin-top:6px;">這個題目是<strong>「一元一次式」（沒有等號 ＝）</strong>，不是方程式！若把整個式子同乘以 4，數值就會變成原來的 <strong>4 倍</strong>，完全不相等！</p>
              <div style="margin-top:8px;padding:10px 14px;background:#fff;border-radius:8px;">
                <strong>✅ 正確通分化簡：</strong><br>
                ${M(`${F("3<var>x</var> + 2", "4")} − ${F("−3<var>x</var> + 1", "2")} ＝ ${F("3<var>x</var> + 2 − 2(−3<var>x</var> + 1)", "4")} ＝ ${F("3<var>x</var> + 2 + 6<var>x</var> − 2", "4")} ＝ ${F("9<var>x</var>", "4")}`)}
              </div>
            </div>
          `;
        } else {
          btn.classList.add("wrong-spot");
          window.RPGSfx.hurt();
          res.innerHTML = `
            <div class="analysis-drawer is-wrong">
              <strong style="color:#b51717;">❌ 再仔細觀察最前面的步驟喔！</strong>
              <p style="margin-top:4px;">提示：這題有沒有「等號 ＝」？沒有等號的時候，可以直接把整個代數式同乘以 4 把分母變不見嗎？先試試下方「實驗驗證」代入 x = 2 看看吧！</p>
            </div>
          `;
        }
      });
    });

    host.querySelectorAll("[data-px]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.RPGSfx.click();
        const x = Number(btn.getAttribute("data-px"));
        const realVal = (3 * x + 2) / 4 - (-3 * x + 1) / 2;
        const buggyVal = 9 * x;
        document.getElementById("case1ProofBox").innerHTML = `
          當 <span class="math"><var>x</var> = ${x}</span> 時：<br>
          ✅ 原式真實值 ＝ (${3 * x + 2})/4 − (${-3 * x + 1})/2 ＝ <strong style="color:#1e8449;">${realVal}</strong>（正確簡式 9x/4 ＝ ${realVal}）<br>
          ❌ 巴其的 9x ＝ 9 × (${x}) ＝ <strong style="color:#d92626;">${buggyVal}</strong>（整整被放大了 <strong>4 倍</strong>！）
        `;
      });
    });
  }

  // Case 2: 課本 P.186 小翊 vs 小妍雙重陷阱
  function renderCaseDualTraps(host) {
    host.innerHTML = `
      <div style="margin-bottom:14px;">
        <span style="background:#1c6ea4;color:#fff;padding:3px 10px;border-radius:999px;font-size:0.8rem;font-weight:800;">課本 P.186 挑錯題</span>
        <h3 style="color:#3c1f0c;font-size:1.3rem;margin-top:6px;">🔍 案件二：兩位海賊都算錯！揪出小翊與小妍的計算地雷</h3>
        <p style="color:#4a4035;">題目要求化簡 ${M(`${F("<var>x</var> + 3", "2")} − ${F("<var>x</var> − 1", "3")}`)}，兩人的做法都有致命錯誤，請分別診斷！</p>
      </div>
      <div class="compare-grid">
        <div class="tf-card">
          <strong style="color:#b51717;">🏴‍☠️ 小翊的算式：</strong>
          <div style="background:#f9f5eb;padding:12px;border-radius:10px;margin:10px 0;line-height:2.2;">
            ${M(`＝ ${F("3(<var>x</var> + 3) − 2(<var>x</var> − 1)", "6")}`)}<br>
            ${M(`＝ ${F("3<var>x</var> + 9 − 2<var>x</var> <span class='hl-sign'>− 2</span>", "6")}`)}<br>
            ${M(`＝ ${F("<var>x</var> + 7", "6")}`)}
          </div>
          <p style="font-size:0.9rem;font-weight:800;margin-bottom:8px;">小翊錯在哪裡？</p>
          <div style="display:grid;gap:8px;">
            <button class="btn btn-outline btn-sm c2-btn" data-who="a" data-ok="0">通分母錯了，最小公倍數應為 5</button>
            <button class="btn btn-outline btn-sm c2-btn" data-who="a" data-ok="1">負負得正錯了：−2 × (−1) 應為 +2，不是 −2！</button>
          </div>
          <div id="c2ResA" style="margin-top:10px;"></div>
        </div>

        <div class="tf-card">
          <strong style="color:#1c6ea4;">🏴‍☠️ 小妍的算式：</strong>
          <div style="background:#f9f5eb;padding:12px;border-radius:10px;margin:10px 0;line-height:2.2;">
            ${M(`＝ ${F("3(<var>x</var> + 3) − 2(<var>x</var> − 1)", "6")}`)}<br>
            ${M(`＝ ${F("3<var>x</var> <span class='hl-sign'>+ 3</span> − 2<var>x</var> <span class='hl-sign'>+ 1</span>", "6")}`)}<br>
            ${M(`＝ ${F("<var>x</var> + 4", "6")}`)}
          </div>
          <p style="font-size:0.9rem;font-weight:800;margin-bottom:8px;">小妍錯在哪裡？</p>
          <div style="display:grid;gap:8px;">
            <button class="btn btn-outline btn-sm c2-btn" data-who="b" data-ok="1">分配律漏乘！忘記把 3 乘給 +3，也忘了把 −2 乘給 −1！</button>
            <button class="btn btn-outline btn-sm c2-btn" data-who="b" data-ok="0">分子 3x − 2x 應該等於 x²</button>
          </div>
          <div id="c2ResB" style="margin-top:10px;"></div>
        </div>
      </div>
      <div id="c2FinalBox"></div>
    `;

    let solvedA = false;
    let solvedB = false;

    host.querySelectorAll(".c2-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const who = btn.getAttribute("data-who");
        const ok = btn.getAttribute("data-ok") === "1";
        const target = document.getElementById(who === "a" ? "c2ResA" : "c2ResB");
        if (ok) {
          window.RPGSfx.attack();
          target.innerHTML = `<div style="color:#145a32;font-weight:800;background:#e9faef;padding:8px 12px;border-radius:8px;">✅ 診斷正確！精準抓出病灶！</div>`;
          if (who === "a") solvedA = true;
          if (who === "b") solvedB = true;
          if (solvedA && solvedB) {
            markCaseSolved("case2", "小翊與小妍挑錯題");
            document.getElementById("c2FinalBox").innerHTML = `
              <div class="analysis-drawer is-correct">
                <strong style="color:#145a32;">🏆 雙案齊破！正確標準解法：</strong><br>
                <div class="math-lg" style="margin-top:8px;">
                  ${M(`${F("<var>x</var> + 3", "2")} − ${F("<var>x</var> − 1", "3")} ＝ ${F("3(<var>x</var> + 3) − 2(<var>x</var> − 1)", "6")} ＝ ${F("3<var>x</var> + 9 − 2<var>x</var> + 2", "6")} ＝ ${F("<var>x</var> + 11", "6")}`)}
                </div>
              </div>
            `;
          }
        } else {
          window.RPGSfx.hurt();
          target.innerHTML = `<div style="color:#b51717;font-weight:800;background:#ffefef;padding:8px 12px;border-radius:8px;">❌ 再看一次黃色標記處喔！</div>`;
        }
      });
    });
  }

  // Case 3 (NEW - 3-2 課本 P.202 挑錯題): 解分數方程式漏乘常數項！
  function renderCaseEquationError(host) {
    host.innerHTML = `
      <div style="margin-bottom:14px;">
        <span style="background:#d96b12;color:#fff;padding:3px 10px;border-radius:999px;font-size:0.8rem;font-weight:800;">課本 3-2 P.202 必考挑錯題</span>
        <h3 style="color:#3c1f0c;font-size:1.3rem;margin-top:6px;">⚖️ 案件三（3-2）：解分數方程式去分母，誰算錯了？</h3>
        <p style="color:#4a4035;">小翊和小妍一起解一元一次方程式 ${M(`${F("<var>x</var> + 3", "2")} ＝ ${F("<var>x</var> − 1", "3")} + 2`)}，兩人算出的答案竟然差了 10！請揪出是誰在哪裡犯錯！</p>
      </div>
      <div class="compare-grid">
        <div class="tf-card">
          <strong style="color:#b51717;">🏴‍☠️ 小翊的解法（算出 x ＝ −9）：</strong>
          <div style="background:#f9f5eb;padding:12px;border-radius:10px;margin:10px 0;line-height:2.1;">
            ${M(`${F("<var>x</var> + 3", "2")} ＝ ${F("<var>x</var> − 1", "3")} + 2`)}<br>
            ${M("3(<var>x</var> + 3) ＝ 2(<var>x</var> − 1) <span class='hl-sign'>+ 2</span>")}<br>
            ${M("3<var>x</var> + 9 ＝ 2<var>x</var> − 2 + 2")}<br>
            ${M("<var>x</var> ＝ −9")}
          </div>
        </div>
        <div class="tf-card">
          <strong style="color:#1e8449;">🏴‍☠️ 小妍的解法（算出 x ＝ 1）：</strong>
          <div style="background:#f9f5eb;padding:12px;border-radius:10px;margin:10px 0;line-height:2.1;">
            ${M(`${F("<var>x</var> + 3", "2")} ＝ ${F("<var>x</var> − 1", "3")} + 2`)}<br>
            ${M(`${F("3<var>x</var> + 9", "6")} ＝ ${F("2<var>x</var> − 2", "6")} + ${F("12", "6")}`)}<br>
            ${M("3<var>x</var> + 9 ＝ 2<var>x</var> + 10")}<br>
            ${M("<var>x</var> ＝ 1")}
          </div>
        </div>
      </div>
      <div style="display:grid;gap:10px;margin-top:12px;">
        <button class="detective-step-btn c3eq-btn" data-ok="1">
          <div><strong>指認小翊出錯：</strong>等號兩邊同乘以 6 去分母時，常數項「+2」忘了乘以 6，應該變成「+12」！</div>
          <span class="btn btn-outline btn-sm">指認這項！</span>
        </button>
        <button class="detective-step-btn c3eq-btn" data-ok="0">
          <div><strong>指認小妍出錯：</strong>方程式不能把兩邊都通分成同分母 6，應該直接消分母。</div>
          <span class="btn btn-outline btn-sm">指認這項！</span>
        </button>
        <button class="detective-step-btn c3eq-btn" data-ok="0">
          <div><strong>指認兩人都錯：</strong>這是分數，根本不能同乘以 6 去分母！</div>
          <span class="btn btn-outline btn-sm">指認這項！</span>
        </button>
      </div>
      <div id="c3eqResult"></div>
    `;

    host.querySelectorAll(".c3eq-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ok = btn.getAttribute("data-ok") === "1";
        host.querySelectorAll(".c3eq-btn").forEach((b) => b.classList.remove("correct-spot", "wrong-spot"));
        const res = document.getElementById("c3eqResult");
        if (ok) {
          btn.classList.add("correct-spot");
          window.RPGSfx.victory();
          markCaseSolved("case3_eq", "3-2 分數方程式漏乘常數挑錯");
          res.innerHTML = `
            <div class="analysis-drawer is-correct">
              <strong style="color:#145a32;font-size:1.06rem;">🎉 破案成功！等量乘法必須「每一項」雨露均霑！</strong>
              <p style="margin-top:6px;">因為這是<strong>方程式（有等號 ＝）</strong>，可以用等量公理兩邊同乘 6 去分母，但右邊的 <strong>+2 也必須乘以 6 變成 +12</strong>！</p>
              <div style="margin-top:8px;background:#fff;padding:10px 14px;border-radius:8px;">
                <strong>🔍 代回原方程式驗算：</strong><br>
                • 代入小妍的 ${M("<var>x</var> = 1")}：左邊 ${M(`${F("1+3", "2")} = 2`)}，右邊 ${M(`${F("1−1", "3")} + 2 = 2`)} ✅ 兩邊相等！<br>
                • 代入小翊的 ${M("<var>x</var> = −9")}：左邊 ${M(`${F("−9+3", "2")} = −3`)}，右邊 ${M(`${F("−9−1", "3")} + 2 = −${F("4", "3")}`)} ❌ 兩邊不相等！
              </div>
            </div>
          `;
        } else {
          btn.classList.add("wrong-spot");
          window.RPGSfx.hurt();
          res.innerHTML = `
            <div class="analysis-drawer is-wrong">
              <strong style="color:#b51717;">❌ 再檢查一次喔！</strong>
              <p style="margin-top:4px;">提示：先看這題有「等號 ＝」是一元一次方程式（可以去分母），再比較小翊第二行尾端的 <strong>+2</strong> 和小妍的 <strong>+12/6</strong>！</p>
            </div>
          `;
        }
      });
    });
  }

  // Case 4 (NEW - 3-3 課本 P.211 & 習作 P.65): 解與情境的合理性偵探
  function renderCaseReasonableness(host) {
    host.innerHTML = `
      <div style="margin-bottom:14px;">
        <span style="background:#c2255c;color:#fff;padding:3px 10px;border-radius:999px;font-size:0.8rem;font-weight:800;">課本 3-3 P.211 ＆ 習作 P.65 素養思考</span>
        <h3 style="color:#3c1f0c;font-size:1.3rem;margin-top:6px;">🩺 案件四（3-3）：算得出數字，為什麼竟然「無解／不合理」？</h3>
        <p style="color:#4a4035;">3-3 應用問題的第四步驟「<strong>檢驗解與情境的合理性</strong>」超級重要！請分別審核以下兩起海賊結帳疑雲：</p>
      </div>
      <div class="compare-grid">
        <div class="tf-card">
          <strong style="color:#1c6ea4;">🏊 疑雲 A（課本 3-3 P.211 例 8）：游泳池門票</strong>
          <p style="font-size:0.92rem;margin:8px 0;">琦瑋買了 4 張全票（每張 120 元）和若干張優待票（每張比全票便宜 40 元，即 80 元），琦瑋算出總共要付 <strong>780 元</strong>。合理嗎？</p>
          <div style="background:#f9f5eb;padding:10px;border-radius:8px;font-size:0.9rem;margin-bottom:10px;">
            設買了 <span class="math"><var>x</var></span> 張優待票：<br>
            ${M("120×4 + 80<var>x</var> ＝ 780　⇒　80<var>x</var> ＝ 300　⇒　<var>x</var> ＝ 3.75")}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-green btn-sm rsn-btn" data-q="a" data-ok="0">⭕ 合理，算得出 3.75</button>
            <button class="btn btn-primary btn-sm rsn-btn" data-q="a" data-ok="1">❌ 不合理！票數必為正整數</button>
          </div>
          <div id="rsnResA" style="margin-top:8px;"></div>
        </div>

        <div class="tf-card">
          <strong style="color:#b54500;">🪙 疑雲 B（習作 3-3 P.65 第 6 題）：抽屜裡的硬幣</strong>
          <p style="font-size:0.92rem;margin:8px 0;">華華說：「抽屜裡 10 元硬幣的個數是 50 元硬幣的 3 倍，且 50 元總錢數比 10 元總錢數多 <strong>90 元</strong>。」合理嗎？</p>
          <div style="background:#f9f5eb;padding:10px;border-radius:8px;font-size:0.9rem;margin-bottom:10px;">
            設 50 元有 <span class="math"><var>x</var></span> 個，10 元有 <span class="math">3<var>x</var></span> 個：<br>
            ${M("50<var>x</var> − 10(3<var>x</var>) ＝ 90　⇒　20<var>x</var> ＝ 90　⇒　<var>x</var> ＝ 4.5")}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-green btn-sm rsn-btn" data-q="b" data-ok="0">⭕ 合理，因為 4.5 是正數</button>
            <button class="btn btn-primary btn-sm rsn-btn" data-q="b" data-ok="1">❌ 不合理！硬幣不能有 4.5 個</button>
          </div>
          <div id="rsnResB" style="margin-top:8px;"></div>
        </div>
      </div>
      <div id="rsnFinal"></div>
    `;

    let okA = false;
    let okB = false;

    host.querySelectorAll(".rsn-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = btn.getAttribute("data-q");
        const ok = btn.getAttribute("data-ok") === "1";
        const box = document.getElementById(q === "a" ? "rsnResA" : "rsnResB");
        if (ok) {
          window.RPGSfx.attack();
          box.innerHTML = `<div style="background:#e9faef;color:#145a32;padding:8px 12px;border-radius:8px;font-weight:800;">✅ 判斷正確！雖然方程式計算無誤，但人數／張數／硬幣數必為正整數，與現實矛盾！</div>`;
          if (q === "a") okA = true;
          if (q === "b") okB = true;
          if (okA && okB) {
            markCaseSolved("case4_rsn", "3-3 解與情境合理性偵探");
            document.getElementById("rsnFinal").innerHTML = `
              <div class="analysis-drawer is-correct">
                <strong>🧠 3-3 核心素養總結：</strong>數學解方程式算出的 <span class="math"><var>x</var></span>，必須再過最後一關「<strong>現實情境安檢</strong>」——例如人數、硬幣、門票必為<strong>正整數</strong>；長度、時間、金額不能為<strong>負數</strong>！若不符合事實，即判定「不合理（無解）」！
              </div>
            `;
          }
        } else {
          window.RPGSfx.hurt();
          box.innerHTML = `<div style="background:#ffefef;color:#b51717;padding:8px 12px;border-radius:8px;font-weight:800;">❌ 想想看：你去游泳池可以買「3.75 張票」，或口袋裡有「4.5 枚 50 元硬幣」嗎？</div>`;
        }
      });
    });
  }

  // Case 5: 香吉士海上餐廳促銷探究 (習作 P.57 Q7)
  function renderCaseSanjiPromo(host) {
    host.innerHTML = `
      <div style="margin-bottom:14px;">
        <span style="background:#e67e22;color:#fff;padding:3px 10px;border-radius:999px;font-size:0.8rem;font-weight:800;">習作 P.57 素養探究題</span>
        <h3 style="color:#3c1f0c;font-size:1.3rem;margin-top:6px;">🍽️ 案件三：海上餐廳巴拉蒂促銷大對決！哪個方案最划算？</h3>
        <p style="color:#4a4035;">先憑你的直覺猜猜看：對來吃大餐的魯夫來說，下面哪一個方案付的錢最少？（點選你的預測！）</p>
      </div>
      <div class="promo-grid">
        <div class="promo-card" data-promo="A">
          <div style="font-size:1.1rem;font-weight:900;color:#b54500;margin-bottom:6px;">📜 甲案</div>
          <p style="font-size:0.93rem;">先將消費金額<strong>打九折</strong>，再加收打折後金額的 <strong>10%</strong> 作為服務費。</p>
        </div>
        <div class="promo-card" data-promo="B">
          <div style="font-size:1.1rem;font-weight:900;color:#1c6ea4;margin-bottom:6px;">📜 乙案</div>
          <p style="font-size:0.93rem;">先加收消費金額的 <strong>10%</strong> 作為服務費，再將全部金額<strong>打九折</strong>。</p>
        </div>
        <div class="promo-card" data-promo="C">
          <div style="font-size:1.1rem;font-weight:900;color:#1e8449;margin-bottom:6px;">📜 丙案</div>
          <p style="font-size:0.93rem;">既不打折，也不加收 10% 服務費（直接照原價收費）。</p>
        </div>
      </div>
      <div style="text-align:center;margin:12px 0;">
        <button class="btn btn-primary" id="revealPromoBtn">🔬 啟動「代數式化簡」揭曉驚人真相！</button>
      </div>
      <div id="promoRevealArea"></div>
    `;

    let picked = null;
    host.querySelectorAll(".promo-card").forEach((card) => {
      card.addEventListener("click", () => {
        window.RPGSfx.click();
        picked = card.getAttribute("data-promo");
        host.querySelectorAll(".promo-card").forEach((c) => c.classList.remove("picked"));
        card.classList.add("picked");
      });
    });

    document.getElementById("revealPromoBtn").addEventListener("click", () => {
      window.RPGSfx.victory();
      markCaseSolved("case3", "海上餐廳促銷代數探究");
      const area = document.getElementById("promoRevealArea");
      area.innerHTML = `
        <div class="analysis-drawer is-correct">
          <strong style="font-size:1.12rem;color:#145a32;">💡 驚人發現：甲案和乙案「完全一樣」，而且都比丙案（原價）便宜！</strong>
          ${picked === "C" ? `<p style="color:#b54500;font-weight:800;margin-top:4px;">😲 很多人直覺以為「打九折 (−10%) 再加 10%」會抵消回原價，但代數式會告訴你真相！</p>` : ""}
          <div style="background:#fff;border-radius:10px;padding:14px;margin:10px 0;line-height:1.9;">
            設消費原價為 ${M("<var>x</var>")} 貝里：<br>
            • <strong>甲案：</strong>${M("<var>x</var> · 0.9 · (1 + 10%) ＝ <var>x</var> · 0.9 · 1.1 ＝ <strong>0.99<var>x</var></strong>")} 貝里<br>
            • <strong>乙案：</strong>${M("<var>x</var> · (1 + 10%) · 0.9 ＝ <var>x</var> · 1.1 · 0.9 ＝ <strong>0.99<var>x</var></strong>")} 貝里<br>
            • <strong>丙案：</strong>${M("<strong>1<var>x</var></strong>")} 貝里
          </div>
          <p style="font-size:0.94rem;"><strong>🧠 深度思考：</strong>為什麼「先打折再加服務費」跟「先加服務費再打折」一樣？因為這背後正是<strong>乘法交換律</strong>（0.9 × 1.1 ＝ 1.1 × 0.9 ＝ 0.99），而且不管消費多少錢，甲、乙兩案永遠幫你省下 <strong>1%</strong>！</p>
          <div style="margin-top:12px;padding:12px;background:#fff8e6;border-radius:10px;border:1.5px solid #e6a817;">
            <label style="font-weight:800;">💰 拖動魯夫的餐費 <span class="math"><var>x</var></span> 親自驗證：<span id="billXVal" style="color:#c92a2a;">10,000 貝里</span></label>
            <input id="billSlider" type="range" min="1000" max="50000" step="1000" value="10000" style="width:100%;margin-top:6px;accent-color:#e67e22;" />
            <div id="billCompareLine" style="margin-top:6px;font-weight:800;color:#3c1f0c;"></div>
          </div>
        </div>
      `;

      const updateBill = (x) => {
        document.getElementById("billXVal").textContent = `${x.toLocaleString()} 貝里`;
        const p99 = Math.round(x * 0.99);
        document.getElementById("billCompareLine").innerHTML =
          `甲案：${p99.toLocaleString()} 貝里 ｜ 乙案：${p99.toLocaleString()} 貝里 ｜ 丙案：${x.toLocaleString()} 貝里（甲乙各省 ${(x - p99).toLocaleString()} 貝里！）`;
      };
      document.getElementById("billSlider").addEventListener("input", (e) => updateBill(Number(e.target.value)));
      updateBill(10000);
    });
  }

  // Case 4: 海賊法庭是非觀念大考驗 (習作 P.67)
  function renderCaseCourtTF(host) {
    const qs = window.OPData.tfQuestions;
    let rightSet = new Set();

    host.innerHTML = `
      <div style="margin-bottom:14px;">
        <span style="background:#8e44ad;color:#fff;padding:3px 10px;border-radius:999px;font-size:0.8rem;font-weight:800;">習作 P.67 觀念強化 ＆ 課本 3-2 P.200 自我檢核</span>
        <h3 style="color:#3c1f0c;font-size:1.3rem;margin-top:6px;">🏛️ 案件六（全章）：海賊法庭！八大高頻迷思是非總審判</h3>
        <p style="color:#4a4035;">橫跨 3-1 簡記化簡與 3-2 等量移項最容易失分的 8 大陷阱，請逐一判決「⭕ 正確」或「❌ 錯誤」！</p>
      </div>
      <div id="tfList">
        ${qs
          .map(
            (q, i) => `
          <div class="tf-card" id="tfCard-${i}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div style="font-size:1.05rem;font-weight:700;">
                <span style="background:#efe3c8;color:#5c3114;padding:2px 8px;border-radius:6px;font-size:0.76rem;font-weight:900;margin-right:6px;">${q.tag || "CH3"}</span>
                <strong>${i + 1}.</strong> ${q.stmt}
              </div>
              <div style="display:flex;gap:8px;">
                <button class="btn btn-green btn-sm tf-ans" data-i="${i}" data-v="true">⭕ 正確</button>
                <button class="btn btn-primary btn-sm tf-ans" data-i="${i}" data-v="false">❌ 錯誤</button>
              </div>
            </div>
            <div id="tfExp-${i}" style="margin-top:10px;"></div>
          </div>
        `
          )
          .join("")}
      </div>
    `;

    host.querySelectorAll(".tf-ans").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.getAttribute("data-i"));
        const val = btn.getAttribute("data-v") === "true";
        const q = qs[i];
        const expEl = document.getElementById(`tfExp-${i}`);
        if (val === q.ans) {
          window.RPGSfx.attack();
          rightSet.add(i);
          expEl.innerHTML = `<div style="background:#e9faef;border-left:4px solid #229954;padding:8px 12px;border-radius:6px;color:#145a32;font-weight:700;">✅ 判決正確！${q.explain}</div>`;
          if (rightSet.size === qs.length) {
            markCaseSolved("case4", "海賊法庭六大觀念全對");
          }
        } else {
          window.RPGSfx.hurt();
          expEl.innerHTML = `<div style="background:#ffefef;border-left:4px solid #d92626;padding:8px 12px;border-radius:6px;color:#991616;font-weight:700;">❌ 判決有誤！${q.explain}</div>`;
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // VIEW 4: ANIMATED ONE PIECE RPG BATTLE ARENA (Canvas FX + SVG Combat)
  // --------------------------------------------------------------------------
  let battle = {
    bossIdx: 0,
    qIdx: 0,
    heroHp: 100,
    bossHp: 300,
    combo: 0,
    locked: false
  };

  let particles = [];
  let fxRaf = null;

  function resizeBattleCanvas() {
    const canvas = document.getElementById("battleFxCanvas");
    const stage = document.getElementById("battleStage");
    if (!canvas || !stage) return;
    canvas.width = stage.clientWidth || 800;
    canvas.height = stage.clientHeight || 330;
  }

  function spawnParticles(xRatio, yRatio, color, count = 34, style = "burst") {
    const canvas = document.getElementById("battleFxCanvas");
    if (!canvas) return;
    resizeBattleCanvas();
    const cx = canvas.width * xRatio;
    const cy = canvas.height * yRatio;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 8.5;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (style === "burst" ? 1.5 : 0),
        size: style === "slash" ? 4 + Math.random() * 6 : 3 + Math.random() * 6,
        color,
        alpha: 1,
        decay: 0.02 + Math.random() * 0.025,
        style
      });
    }
    if (!fxRaf) animateParticles();
  }

  function animateParticles() {
    const canvas = document.getElementById("battleFxCanvas");
    if (!canvas) {
      fxRaf = null;
      return;
    }
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.alpha -= p.decay;
      if (p.alpha <= 0) return;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      if (p.style === "slash") {
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillRect(-p.size * 2, -2, p.size * 4, 4);
      } else {
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    particles = particles.filter((p) => p.alpha > 0);
    if (particles.length > 0) {
      fxRaf = requestAnimationFrame(animateParticles);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      fxRaf = null;
    }
  }

  function triggerDamagePopup(text, isEnemyHit) {
    const stage = document.getElementById("battleStage");
    if (!stage) return;
    const el = document.createElement("div");
    el.className = "dmg-popup" + (isEnemyHit ? " enemy-hit" : "");
    el.textContent = text;
    el.style.left = isEnemyHit ? "22%" : "70%";
    el.style.top = "44%";
    stage.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  function showSkillBanner(text) {
    const banner = document.getElementById("skillBanner");
    if (!banner) return;
    banner.textContent = text;
    banner.classList.remove("show");
    void banner.offsetWidth;
    banner.classList.add("show");
  }

  function initBattleView() {
    renderBossSelector();
    loadBoss(0);
    window.addEventListener("resize", resizeBattleCanvas);
  }

  function renderBossSelector() {
    const bar = document.getElementById("bossSelectorBar");
    if (!bar) return;
    const chLabels = ["3-1上", "3-1下", "3-2 方程式", "3-3 應用", "會考素養"];
    bar.innerHTML = window.OPData.bosses
      .map((b, i) => {
        const cleared = state.clearedBosses.includes(b.id);
        return `
          <button class="boss-chip ${battle.bossIdx === i ? "active" : ""} ${cleared ? "cleared" : ""}" data-bi="${i}">
            <div style="font-size:0.74rem;font-weight:800;opacity:0.88;">${chLabels[i] || `第 ${i + 1} 關`} ${cleared ? "✅" : ""}</div>
            <div style="font-size:0.96rem;font-weight:900;margin-top:2px;">${b.name}</div>
          </button>
        `;
      })
      .join("");

    bar.querySelectorAll(".boss-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.RPGSfx.click();
        loadBoss(Number(btn.getAttribute("data-bi")));
      });
    });
  }

  function loadBoss(bossIdx) {
    const boss = window.OPData.bosses[bossIdx];
    battle = {
      bossIdx,
      qIdx: 0,
      heroHp: 100,
      bossHp: boss.maxHp,
      combo: 0,
      locked: false
    };
    renderBossSelector();
    renderBattleStage();
    renderBattleQuestion();
  }

  function renderBattleStage() {
    const boss = window.OPData.bosses[battle.bossIdx];
    document.getElementById("heroNameLabel").textContent = boss.heroName;
    document.getElementById("bossNameLabel").textContent = `${boss.name}（${boss.bounty}）`;
    document.getElementById("heroSlot").innerHTML = window.OPArt[boss.heroId]();
    document.getElementById("bossSlot").innerHTML = window.OPArt[boss.id]();
    document.getElementById("heroSlot").className = "actor-slot hero-idle";
    document.getElementById("bossSlot").className = "actor-slot boss-idle";
    updateBattleBars();
  }

  function updateBattleBars() {
    const boss = window.OPData.bosses[battle.bossIdx];
    document.getElementById("heroHpText").textContent = `${battle.heroHp} / 100`;
    document.getElementById("bossHpText").textContent = `${Math.max(0, battle.bossHp)} / ${boss.maxHp}`;
    document.getElementById("heroHpFill").style.width = `${Math.max(0, battle.heroHp)}%`;
    document.getElementById("bossHpFill").style.width = `${Math.max(0, (battle.bossHp / boss.maxHp) * 100)}%`;
    document.getElementById("comboBadge").textContent =
      battle.combo >= 2 ? `🔥 ${battle.combo} COMBO 霸氣覺醒！` : `⚔️ 回合 ${battle.qIdx + 1} / ${boss.questions.length}`;
  }

  function renderBattleQuestion() {
    const boss = window.OPData.bosses[battle.bossIdx];
    const q = boss.questions[battle.qIdx];
    const box = document.getElementById("battleQuestionBox");
    if (!box) return;
    const keys = ["A", "B", "C", "D"];

    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <span style="background:#10345c;color:#ffd13b;padding:3px 12px;border-radius:999px;font-size:0.82rem;font-weight:800;">
          ${boss.stageName} ｜ 戰鬥題 ${battle.qIdx + 1} / ${boss.questions.length}
        </span>
        <span style="font-size:0.86rem;color:#75421b;font-weight:800;">答對發動「${boss.skillName}」！</span>
      </div>
      <div style="font-size:1.15rem;font-weight:800;color:#1c1b18;line-height:1.75;">${q.prompt}</div>
      <div class="options-grid" id="battleOptions">
        ${q.options
          .map(
            (opt, idx) => `
          <button class="option-btn" data-opt="${idx}">
            <span class="opt-key">${keys[idx]}</span>
            <span>${opt}</span>
          </button>
        `
          )
          .join("")}
      </div>
      <div id="battleFeedbackArea"></div>
    `;

    box.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => handleBattleAnswer(Number(btn.getAttribute("data-opt"))));
    });
  }

  function handleBattleAnswer(chosenIdx) {
    if (battle.locked) return;
    battle.locked = true;

    const boss = window.OPData.bosses[battle.bossIdx];
    const q = boss.questions[battle.qIdx];
    const isCorrect = chosenIdx === q.correct;
    const stage = document.getElementById("battleStage");
    const heroSlot = document.getElementById("heroSlot");
    const bossSlot = document.getElementById("bossSlot");

    const btns = document.querySelectorAll("#battleOptions .option-btn");
    btns.forEach((b, i) => {
      b.disabled = true;
      if (i === q.correct) b.classList.add("correct");
      else if (i === chosenIdx && !isCorrect) b.classList.add("wrong");
    });

    if (isCorrect) {
      battle.combo += 1;
      const dmg = Math.ceil(boss.maxHp / boss.questions.length);
      battle.bossHp = Math.max(0, battle.bossHp - dmg);
      window.RPGSfx.attack();

      // Hero attack animation + FX
      showSkillBanner(`⚡ ${boss.skillName}`);
      heroSlot.className = "actor-slot hero-attack";
      setTimeout(() => {
        bossSlot.className = "actor-slot hurt";
        stage.classList.add("shake");
        const fxColor = boss.heroId === "zoro" ? "#2ecc71" : boss.heroId === "nami" ? "#ffd13b" : "#ff5252";
        spawnParticles(0.76, 0.56, fxColor, 38, boss.heroId === "zoro" ? "slash" : "burst");
        spawnParticles(0.76, 0.56, "#ffe66d", 18, "burst");
        triggerDamagePopup(`-${dmg} CRIT!`, false);
        updateBattleBars();
      }, 220);

      setTimeout(() => {
        stage.classList.remove("shake");
        heroSlot.className = "actor-slot hero-idle";
        if (battle.bossHp <= 0) {
          bossSlot.className = "actor-slot defeated";
          window.RPGSfx.victory();
          spawnParticles(0.75, 0.5, "#ffd13b", 55, "burst");
        } else {
          bossSlot.className = "actor-slot boss-idle";
        }
      }, 760);

      const isFinalHit = battle.qIdx >= boss.questions.length - 1;
      let victoryBannerHtml = "";
      if (isFinalHit) {
        if (!state.clearedBosses.includes(boss.id)) {
          state.clearedBosses.push(boss.id);
          addBounty(boss.rewardBounty, `擊敗 ${boss.name}！`);
          renderGrandLineMap();
          renderBossSelector();
        } else {
          showToast(`🏆 再次擊敗 ${boss.name}！海賊威名遠播！`);
        }
        victoryBannerHtml = `
          <div style="margin-top:12px;padding:12px 16px;background:linear-gradient(135deg,#ffd13b,#f39c12);color:#3b1e06;border-radius:12px;font-weight:900;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <span>🏆 討伐成功！${boss.name} 被擊飛到天邊啦！（懸賞金獎勵 ${formatBounty(boss.rewardBounty)}）</span>
            ${
              battle.bossIdx < window.OPData.bosses.length - 1
                ? `<button class="btn btn-primary btn-sm" id="nextBossBtn">⛵ 前往下一座海域！</button>`
                : `<button class="btn btn-ocean btn-sm" onclick="OPApp.switchView('quiz')">📜 前往最終懸賞評量！</button>`
            }
          </div>
        `;
      }

      document.getElementById("battleFeedbackArea").innerHTML = `
        <div class="analysis-drawer is-correct">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <strong style="color:#145a32;font-size:1.06rem;">💥 必殺技命中！解析戰報：</strong>
            ${!isFinalHit ? `<button class="btn btn-green btn-sm" id="nextBattleQBtn">⚔️ 下一回合 ➔</button>` : ""}
          </div>
          <p style="margin-top:6px;">${q.explain}</p>
          <div class="trap-callout"><strong>💡 關鍵提點：</strong>${q.trap}</div>
          ${victoryBannerHtml}
        </div>
      `;

      const nextQBtn = document.getElementById("nextBattleQBtn");
      if (nextQBtn) {
        nextQBtn.addEventListener("click", () => {
          window.RPGSfx.click();
          battle.qIdx += 1;
          battle.locked = false;
          updateBattleBars();
          renderBattleQuestion();
        });
      }
      const nextBossBtn = document.getElementById("nextBossBtn");
      if (nextBossBtn) {
        nextBossBtn.addEventListener("click", () => {
          window.RPGSfx.click();
          loadBoss(battle.bossIdx + 1);
        });
      }
    } else {
      // Wrong answer -> Boss counterattack + Chopper medical diagnosis!
      battle.combo = 0;
      battle.heroHp = Math.max(15, battle.heroHp - 25);
      window.RPGSfx.hurt();

      bossSlot.className = "actor-slot boss-attack";
      setTimeout(() => {
        heroSlot.className = "actor-slot hurt";
        stage.classList.add("shake");
        spawnParticles(0.24, 0.56, "#ff3b3b", 28, "burst");
        triggerDamagePopup("-25 HP", true);
        updateBattleBars();
      }, 220);

      setTimeout(() => {
        stage.classList.remove("shake");
        bossSlot.className = "actor-slot boss-idle";
        heroSlot.className = "actor-slot hero-idle";
      }, 760);

      document.getElementById("battleFeedbackArea").innerHTML = `
        <div class="analysis-drawer is-wrong">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <strong style="color:#b51717;font-size:1.06rem;">🩺 遭到反擊！喬巴船醫緊急傷口解析：</strong>
            <button class="btn btn-primary btn-sm" id="retryBattleQBtn">🔄 吸收解析，再出招一次！</button>
          </div>
          <p style="margin-top:6px;">${q.explain}</p>
          <div class="trap-callout"><strong>⚠️ 你可能踩到的地雷：</strong>${q.trap}</div>
        </div>
      `;

      document.getElementById("retryBattleQBtn").addEventListener("click", () => {
        window.RPGSfx.click();
        battle.locked = false;
        renderBattleQuestion();
      });
    }
  }

  // --------------------------------------------------------------------------
  // VIEW 5: FORMAL ASSESSMENT & DIAGNOSTIC ANALYTICS (12 QUESTIONS)
  // --------------------------------------------------------------------------
  let quiz = {
    mode: "exam", // "exam" | "practice"
    idx: 0,
    answers: {},
    submitted: false,
    onlyWrong: false
  };

  function initQuizView() {
    document.getElementById("modeExamBtn").addEventListener("click", () => setQuizMode("exam"));
    document.getElementById("modePracticeBtn").addEventListener("click", () => setQuizMode("practice"));
    document.getElementById("submitQuizBtn").addEventListener("click", submitQuiz);
    document.getElementById("restartQuizBtn").addEventListener("click", resetQuiz);
    renderQuiz();
  }

  function setQuizMode(mode) {
    window.RPGSfx.click();
    quiz.mode = mode;
    quiz.submitted = false;
    quiz.answers = {};
    quiz.idx = 0;
    quiz.onlyWrong = false;
    document.getElementById("modeExamBtn").className = mode === "exam" ? "btn btn-gold btn-sm" : "btn btn-outline btn-sm";
    document.getElementById("modePracticeBtn").className = mode === "practice" ? "btn btn-gold btn-sm" : "btn btn-outline btn-sm";
    renderQuiz();
  }

  function resetQuiz() {
    window.RPGSfx.click();
    quiz.answers = {};
    quiz.submitted = false;
    quiz.idx = 0;
    quiz.onlyWrong = false;
    renderQuiz();
  }

  function renderQuiz() {
    const qs = window.OPData.quizQuestions;
    const reportHost = document.getElementById("quizReportHost");
    const workHost = document.getElementById("quizWorkHost");
    const submitBtn = document.getElementById("submitQuizBtn");

    if (quiz.submitted) {
      submitBtn.style.display = "none";
      workHost.style.display = "none";
      reportHost.style.display = "block";
      renderQuizReport(reportHost);
      return;
    }

    submitBtn.style.display = "inline-flex";
    workHost.style.display = "block";
    reportHost.style.display = "none";

    // Question indicator dots
    const dotsEl = document.getElementById("quizNavDots");
    dotsEl.innerHTML = qs
      .map((q, i) => {
        let cls = "q-dot";
        if (i === quiz.idx) cls += " current";
        else if (quiz.answers[q.id] !== undefined) {
          if (quiz.mode === "practice") {
            cls += quiz.answers[q.id] === q.correct ? " res-ok" : " res-bad";
          } else {
            cls += " answered";
          }
        }
        return `<button class="${cls}" data-qi="${i}">${i + 1}</button>`;
      })
      .join("");

    dotsEl.querySelectorAll(".q-dot").forEach((d) => {
      d.addEventListener("click", () => {
        window.RPGSfx.click();
        quiz.idx = Number(d.getAttribute("data-qi"));
        renderQuiz();
      });
    });

    const q = qs[quiz.idx];
    const picked = quiz.answers[q.id];
    const keys = ["A", "B", "C", "D"];
    const answeredCount = Object.keys(quiz.answers).length;
    document.getElementById("quizProgressText").textContent = `已完成 ${answeredCount} / ${qs.length} 題`;

    const showInstant = quiz.mode === "practice" && picked !== undefined;

    document.getElementById("quizQuestionStage").innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <span style="background:#1c6ea4;color:#fff;padding:3px 12px;border-radius:999px;font-size:0.82rem;font-weight:800;">
          第 ${quiz.idx + 1} 題 ／ 能力指標：${q.skill}
        </span>
        <span style="font-size:0.84rem;color:#7a5b2b;font-weight:700;">📖 參考來源：${q.source}</span>
      </div>
      <div style="font-size:1.14rem;font-weight:800;line-height:1.8;">${q.prompt}</div>
      <div class="options-grid">
        ${q.options
          .map((opt, oi) => {
            let cls = "option-btn";
            if (showInstant) {
              if (oi === q.correct) cls += " correct";
              else if (oi === picked && picked !== q.correct) cls += " wrong";
            } else if (oi === picked) {
              cls += " selected";
            }
            return `
              <button class="${cls}" data-oi="${oi}">
                <span class="opt-key">${keys[oi]}</span>
                <span>${opt}</span>
              </button>
            `;
          })
          .join("")}
      </div>
      ${
        showInstant
          ? `
        <div class="analysis-drawer ${picked === q.correct ? "is-correct" : "is-wrong"}">
          <strong style="color:${picked === q.correct ? "#145a32" : "#b51717"};font-size:1.05rem;">
            ${picked === q.correct ? "✅ 答對了！步驟解析：" : `❌ 答錯囉！正確答案為 (${keys[q.correct]})`}
          </strong>
          <ul style="padding-left:20px;margin-top:8px;display:grid;gap:4px;">
            ${q.steps.map((s) => `<li>${s}</li>`).join("")}
          </ul>
          <div class="trap-callout"><strong>🩺 迷思與選項剖析：</strong>${q.distractors.join(" ")}</div>
        </div>
      `
          : ""
      }
      <div style="display:flex;justify-content:space-between;margin-top:18px;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-outline btn-sm" id="prevQBtn" ${quiz.idx === 0 ? "disabled style='opacity:0.45;'" : ""}>⬅ 上一題</button>
        ${
          quiz.idx < qs.length - 1
            ? `<button class="btn btn-ocean btn-sm" id="nextQBtn">下一題 ➡</button>`
            : `<button class="btn btn-primary btn-sm" id="finishQuizInlineBtn">🏁 交卷並查看懸賞診斷報告</button>`
        }
      </div>
    `;

    document.querySelectorAll("#quizQuestionStage .option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const oi = Number(btn.getAttribute("data-oi"));
        quiz.answers[q.id] = oi;
        if (quiz.mode === "practice") {
          if (oi === q.correct) window.RPGSfx.attack();
          else window.RPGSfx.hurt();
        } else {
          window.RPGSfx.click();
        }
        renderQuiz();
      });
    });

    const prevBtn = document.getElementById("prevQBtn");
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (quiz.idx > 0) {
          window.RPGSfx.click();
          quiz.idx -= 1;
          renderQuiz();
        }
      });
    }
    const nextBtn = document.getElementById("nextQBtn");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (quiz.idx < qs.length - 1) {
          window.RPGSfx.click();
          quiz.idx += 1;
          renderQuiz();
        }
      });
    }
    const finishInline = document.getElementById("finishQuizInlineBtn");
    if (finishInline) finishInline.addEventListener("click", submitQuiz);
  }

  function submitQuiz() {
    const qs = window.OPData.quizQuestions;
    const answered = Object.keys(quiz.answers).length;
    if (answered < qs.length) {
      const ok = confirm(`你還有 ${qs.length - answered} 題尚未作答，確定要現在交卷查看解析嗎？`);
      if (!ok) return;
    }
    quiz.submitted = true;
    const correctCount = qs.filter((q) => quiz.answers[q.id] === q.correct).length;
    const score = Math.round((correctCount / qs.length) * 100);
    window.RPGSfx.victory();

    if (state.bestQuizScore === null || score > state.bestQuizScore) {
      state.bestQuizScore = score;
      addBounty(score * 3000000, `評量新紀錄 ${score} 分！`);
    } else {
      saveState();
    }
    renderQuiz();
  }

  function renderQuizReport(host) {
    const qs = window.OPData.quizQuestions;
    const keys = ["A", "B", "C", "D"];
    const correctCount = qs.filter((q) => quiz.answers[q.id] === q.correct).length;
    const score = Math.round((correctCount / qs.length) * 100);

    // Group by skill competency
    const skills = {};
    qs.forEach((q) => {
      if (!skills[q.skill]) skills[q.skill] = { total: 0, right: 0 };
      skills[q.skill].total += 1;
      if (quiz.answers[q.id] === q.correct) skills[q.skill].right += 1;
    });

    const titleByScore =
      score === 100
        ? "👑 滿分海賊王！化簡無敵！"
        : score >= 80
        ? "🔥 四皇級代數高手！"
        : score >= 60
        ? "⭐ 超新星航海士（再補強錯題就完美！）"
        : "⚓ 潛力見習海賊（快看下方喬巴解析強化戰力！）";

    const filteredQs = quiz.onlyWrong ? qs.filter((q) => quiz.answers[q.id] !== q.correct) : qs;

    host.innerHTML = `
      <div class="report-hero">
        <div class="wanted-poster">
          <div class="wanted-header" style="font-size:1.75rem;">WANTED</div>
          <div class="wanted-sub">CH3 全章一元一次方程式實力認證</div>
          <div style="font-size:3.1rem;font-weight:900;color:#b51717;line-height:1.1;margin:8px 0;">${score} 分</div>
          <div style="font-weight:900;color:#3c1f0c;font-size:1.02rem;">答對 ${correctCount} / ${qs.length} 題</div>
          <div class="wanted-stamp" style="margin:10px auto 4px;">${titleByScore}</div>
          <div style="font-size:0.86rem;color:#593518;font-weight:700;margin-top:6px;">船長：${state.pirateName} ｜ 總懸賞金 ${formatBounty(state.bounty)}</div>
        </div>

        <div style="background:#fffdf6;border:2.5px solid #c9af7d;border-radius:14px;padding:18px;">
          <h4 style="color:#3c1f0c;font-size:1.1rem;margin-bottom:12px;">📊 CH3 全章五大能力診斷雷達（3-1・3-2・3-3・會考）</h4>
          ${Object.entries(skills)
            .map(([name, st]) => {
              const pct = Math.round((st.right / st.total) * 100);
              return `
                <div class="skill-bar-row">
                  <div class="skill-bar-head">
                    <span>${name}</span>
                    <span style="color:${pct >= 80 ? "#1e8449" : pct >= 50 ? "#b56a00" : "#c92a2a"};">${st.right} / ${st.total} (${pct}%)</span>
                  </div>
                  <div class="skill-bar-track">
                    <div class="skill-bar-fill" style="width:${pct}%;background:${pct >= 80 ? "linear-gradient(90deg,#229954,#52be80)" : pct >= 50 ? "linear-gradient(90deg,#e6a817,#ffd13b)" : "linear-gradient(90deg,#c92a2a,#ff6b6b)"};"></div>
                  </div>
                </div>
              `;
            })
            .join("")}
          <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;">
            <button class="btn ${quiz.onlyWrong ? "btn-primary" : "btn-outline"} btn-sm" id="toggleWrongFilterBtn">
              ${quiz.onlyWrong ? `📋 顯示全部 ${qs.length} 題詳解` : `🩺 只看錯題解析 (${qs.length - correctCount} 題)`}
            </button>
            <button class="btn btn-gold btn-sm" id="retakeQuizBtn">🔄 重新挑戰評量卷</button>
          </div>
        </div>
      </div>

      <h3 style="color:#3c1f0c;margin-bottom:12px;">📖 完整逐題解析與迷思診斷</h3>
      ${
        filteredQs.length === 0
          ? `<div class="analysis-drawer is-correct"><strong>🎉 太神啦！全部題目都答對，沒有任何錯題！</strong></div>`
          : filteredQs
              .map((q) => {
                const picked = quiz.answers[q.id];
                const ok = picked === q.correct;
                return `
                  <div class="analysis-drawer ${ok ? "is-correct" : "is-wrong"}" style="margin-bottom:14px;">
                    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
                      <strong style="font-size:1.05rem;">
                        ${ok ? "✅" : "❌"} 第 ${q.id} 題【${q.skill}】
                      </strong>
                      <span style="font-size:0.84rem;font-weight:800;color:#574b3d;">
                        你的作答：${picked === undefined ? "未作答" : `(${keys[picked]})`} ｜ 正解：<strong>(${keys[q.correct]})</strong>
                      </span>
                    </div>
                    <div style="margin-bottom:8px;font-weight:700;">${q.prompt}</div>
                    <div style="background:#fff;padding:10px 14px;border-radius:8px;margin-bottom:8px;">
                      <strong>✍️ 完整步驟解析：</strong>
                      <ul style="padding-left:20px;margin-top:4px;">
                        ${q.steps.map((s) => `<li>${s}</li>`).join("")}
                      </ul>
                    </div>
                    <div class="trap-callout" style="margin-top:0;">
                      <strong>🩺 常見迷思剖析：</strong>${q.distractors.join(" ")}
                    </div>
                  </div>
                `;
              })
              .join("")
      }
    `;

    document.getElementById("toggleWrongFilterBtn").addEventListener("click", () => {
      window.RPGSfx.click();
      quiz.onlyWrong = !quiz.onlyWrong;
      renderQuizReport(host);
    });
    document.getElementById("retakeQuizBtn").addEventListener("click", resetQuiz);
  }

  // --------------------------------------------------------------------------
  // Global Init
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".nav-tab").forEach((tab) => {
      tab.addEventListener("click", () => switchView(tab.getAttribute("data-view")));
    });

    // Sound Toggle
    const sfxBtn = document.getElementById("sfxToggleBtn");
    if (sfxBtn) {
      sfxBtn.addEventListener("click", () => {
        window.RPGSfx.enabled = !window.RPGSfx.enabled;
        sfxBtn.textContent = window.RPGSfx.enabled ? "🔊 音效：開" : "🔇 音效：關";
        if (window.RPGSfx.enabled) window.RPGSfx.click();
      });
    }

    // Reset Progress
    const resetBtn = document.getElementById("resetProgressBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (confirm("確定要重置所有海賊懸賞金與通關紀錄嗎？")) {
          localStorage.removeItem(STORAGE_KEY);
          state = { ...defaultState };
          updateHUD();
          renderGrandLineMap();
          renderBossSelector();
          showToast("⛵ 已重置航海紀錄，重新從東海出發！");
        }
      });
    }

    updateHUD();
    initMapView();
    initLabsView();
    initThinkingView();
    initBattleView();
    initQuizView();
  });
})();
