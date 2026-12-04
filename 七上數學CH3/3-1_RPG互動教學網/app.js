/* =========================================================
   代數王國全攻略（第 3 章 3-1、3-2、3-3）— 主應用與診斷系統
   ========================================================= */

(() => {
  /* ---------- 勇者全域狀態 ---------- */
  const state = {
    lv: 1,
    exp: 0,
    expNext: 100,
    hp: 100,
    maxHp: 100,
    combo: 0,
    gems: 0,
    clearedStages: new Set(),
    activeUnitFilter: 'all', // 'all' | '3-1' | '3-2' | '3-3'
    currentStageId: null,
    currentStageTab: 'learn',

    battleProgress: {}, // stageId -> { qIdx, answered, bossHp, finished }
    thinkState: {},     // thinkId -> { pickedIdx, ok, note }
    thinkFilter: 'all',

    // 評量與篩選狀態
    checkFilter: 'all',
    selfCheckAns: {},   // scId -> { picked, ok }
    examFilter: 'all',  // 'all' | '3-1' | '3-2' | '3-3'
    examIdx: 0,
    examAnswers: {},    // feId -> { pickedIdx, ok }
    errorCaseId: 'case31',
    errorSolved: {},    // studentId -> true

    // 六維度全章能力統計
    skillStats: {
      shorthand:   { right: 0, total: 0 },
      evaluate:    { right: 0, total: 0 },
      liketerms:   { right: 0, total: 0 },
      equation:    { right: 0, total: 0 },
      clearfrac:   { right: 0, total: 0 },
      application: { right: 0, total: 0 }
    },
    reviewLog: []
  };

  function mapSkillId(raw) {
    if (raw === 'brackets') return 'liketerms';
    if (raw === 'fraction') return 'clearfrac';
    return state.skillStats[raw] ? raw : 'application';
  }

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function toast(msg) {
    const stack = $('#toastStack');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(30px)';
      el.style.transition = '0.3s ease';
      setTimeout(() => el.remove(), 320);
    }, 2800);
  }

  function setDialogue(speaker, text) {
    $('#dlgSpeaker').textContent = speaker;
    $('#dlgText').innerHTML = text;
  }

  function setStageHeader(tag, title, bossName = null, bossHp = 100) {
    $('#stageLocTag').textContent = tag;
    $('#stageLocTitle').textContent = title;
    const bs = $('#bossStatus');
    if (bossName) {
      bs.hidden = false;
      $('#bossName').textContent = '👹 ' + bossName;
      $('#bossHpFill').style.width = `${Math.max(0, bossHp)}%`;
      $('#bossHpText').textContent = `${Math.round(Math.max(0, bossHp))}%`;
    } else {
      bs.hidden = true;
    }
  }

  function getTitleForLv(lv) {
    let name = GAME_DATA.titles[0].name;
    for (const t of GAME_DATA.titles) {
      if (lv >= t.lv) name = t.name;
    }
    return name;
  }

  function updateHUD() {
    $('#hudLv').textContent = `LV.${state.lv}`;
    $('#hudTitle').textContent = getTitleForLv(state.lv);
    $('#hudHpFill').style.width = `${(state.hp / state.maxHp) * 100}%`;
    $('#hudHpText').textContent = `${state.hp}/${state.maxHp}`;
    $('#hudExpFill').style.width = `${Math.min(100, (state.exp / state.expNext) * 100)}%`;
    $('#hudExpText').textContent = `${state.exp}/${state.expNext}`;
    $('#hudCombo').textContent = state.combo;
    $('#hudGems').textContent = state.gems;
    $('#mapClearedCount').textContent = state.clearedStages.size;

    const c31 = GAME_DATA.stages.filter(s => s.unit === '3-1' && state.clearedStages.has(s.id)).length;
    const c32 = GAME_DATA.stages.filter(s => s.unit === '3-2' && state.clearedStages.has(s.id)).length;
    const c33 = GAME_DATA.stages.filter(s => s.unit === '3-3' && state.clearedStages.has(s.id)).length;
    const us = $('#mapUnitStats');
    if (us) us.textContent = `3-1：${c31}/5 ｜ 3-2：${c32}/3 ｜ 3-3：${c33}/4`;

    if (typeof WorkbookUI !== 'undefined') {
      const wb = WorkbookUI.getTotalSolved();
      const wbEl = $('#mapWbProg');
      if (wbEl) wbEl.textContent = `${wb.done} / ${wb.total}`;
    }
  }

  function grantReward(expGain, gemGain, reason = '') {
    state.exp += expGain;
    state.gems += gemGain;
    let leveled = false;
    while (state.exp >= state.expNext) {
      state.exp -= state.expNext;
      state.lv++;
      state.expNext = Math.round(state.expNext * 1.25);
      state.hp = state.maxHp;
      leveled = true;
    }
    if (leveled) {
      SoundFX.levelUp();
      RPGEngine.triggerCelebrate(`LEVEL UP! LV.${state.lv}`);
      toast(`🎉 升級了！LV.${state.lv}「${getTitleForLv(state.lv)}」（HP 全滿！）`);
    } else if (reason) {
      toast(`✨ ${reason} (+${expGain} EXP, +${gemGain} 💎)`);
    }
    updateHUD();
  }

  function recordAttempt(entry) {
    const sid = mapSkillId(entry.skillId);
    entry.skillId = sid;
    const idx = state.reviewLog.findIndex(r => r.id === entry.id);
    if (idx < 0) {
      state.skillStats[sid].total++;
      if (entry.ok) state.skillStats[sid].right++;
      state.reviewLog.push(entry);
    } else {
      // 重複作答同一題時只更新最新紀錄，不灌水總計
      if (state.reviewLog[idx].ok !== entry.ok) {
        state.skillStats[sid].right += entry.ok ? 1 : -1;
      }
      state.reviewLog[idx] = entry;
    }
  }

  function switchView(viewId) {
    $$('.view-section').forEach(v => v.classList.remove('active'));
    const target = $(`#${viewId}`);
    if (target) {
      target.classList.add('active');
      if (viewId === 'viewMap') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        // 捲動讓新分頁內容（含 RPG 舞台底部與新視圖標題）立刻出現在畫面中
        const hudH = $('#rpgHud') ? $('#rpgHud').offsetHeight : 80;
        const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - hudH - 14);
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
  }

  /* ---------- 視圖 1：三單元整合世界地圖 ---------- */
  function renderStageCard(st) {
    const isCleared = state.clearedStages.has(st.id);
    return `
      <article class="stage-card ${isCleared ? 'cleared' : ''}">
        <div class="sc-top">
          <span class="sc-badge" style="background:${st.color}">${st.unit}｜第 ${st.num} 關</span>
          <span class="sc-pages">課本 ${st.pages} ${isCleared ? '｜✅ 已制霸' : ''}</span>
        </div>
        <div class="sc-title-row">
          <div class="sc-icon">${st.icon}</div>
          <div>
            <h3 class="sc-title">${st.name}</h3>
            <div class="sc-sub">${st.subtitle}</div>
          </div>
        </div>
        <div class="sc-tags">
          ${st.tags.map(t => `<span class="sc-tag"># ${t}</span>`).join('')}
        </div>
        <div class="sc-boss">👹 守關 Boss：${st.bossName}</div>
        <div class="sc-actions">
          <button class="btn-primary" style="flex:1;" data-open-stage="${st.id}" data-tab="learn">
            ${isCleared ? '🔄 重溫關卡' : '⚔️ 進入冒險'}
          </button>
          <button class="btn-ghost" data-open-stage="${st.id}" data-tab="lab">🧪 實驗室</button>
          <button class="btn-ghost" data-open-stage="${st.id}" data-tab="battle">👹 戰鬥</button>
        </div>
      </article>
    `;
  }

  function renderCheatsheet() {
    const box = $('#quickCheatsheet');
    const unitKey = state.activeUnitFilter === 'all' ? 'all' : state.activeUnitFilter;
    const keys = unitKey === 'all' ? ['3-1', '3-2', '3-3'] : [unitKey];

    box.innerHTML = keys.map(k => {
      const u = GAME_DATA.units[k];
      return `
        <div style="margin-bottom:${keys.length > 1 ? '18px' : '0'};">
          <div class="cheat-header">
            <h3>${u.cheatsheetTitle}</h3>
            <span class="cheat-tip">${u.pages}</span>
          </div>
          <div class="cheat-grid">
            ${u.cheats.map(c => `
              <div class="cheat-card">
                <div class="cheat-num">${c.num}</div>
                <h4>${c.title}</h4>
                <p>${c.body}</p>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  function renderWorldMap() {
    const grid = $('#worldGrid');
    const f = state.activeUnitFilter;
    $$('#unitSwitcher .unit-tab').forEach(b => b.classList.toggle('active', b.dataset.unit === f));

    let html = '';
    if (f === 'all') {
      ['3-1', '3-2', '3-3'].forEach(uKey => {
        const u = GAME_DATA.units[uKey];
        const list = GAME_DATA.stages.filter(s => s.unit === uKey);
        const done = list.filter(s => state.clearedStages.has(s.id)).length;
        html += `
          <div class="unit-divider-banner" style="border-left-color:${u.color};">
            <h3>${u.title}（${u.pages}）</h3>
            <span>本單元進度：${done} / ${list.length} 關卡制霸</span>
          </div>
          ${list.map(renderStageCard).join('')}
        `;
      });
    } else {
      const list = GAME_DATA.stages.filter(s => s.unit === f);
      html = list.map(renderStageCard).join('');
    }

    grid.innerHTML = html;
    grid.querySelectorAll('[data-open-stage]').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundFX.click();
        openStage(btn.dataset.openStage, btn.dataset.tab || 'learn');
      });
    });

    renderCheatsheet();
  }

  function goHomeMap() {
    state.currentStageId = null;
    switchView('viewMap');
    renderWorldMap();
    setStageHeader('第 3 章大廳', '代數王國全攻略：一元一次方程式（3-1 ～ 3-3）');
    RPGEngine.setScene('map', null, 100);
    setDialogue('✨ x 精靈・卡兒', '可自由切換「3-1 代數式的化簡」、「3-2 一元一次方程式」、「3-3 應用問題」三大王國，共 12 大關卡與專屬互動實驗室等你制霸！');
  }

  /* ---------- 視圖 2：單一關卡 ---------- */
  function openStage(stageId, initialTab = 'learn') {
    const st = GAME_DATA.stages.find(s => s.id === stageId);
    if (!st) return;
    state.currentStageId = stageId;

    if (!state.battleProgress[stageId]) {
      state.battleProgress[stageId] = { qIdx: 0, answered: false, bossHp: 100, finished: false };
    }
    const bp = state.battleProgress[stageId];

    switchView('viewStage');
    setStageHeader(`${st.unit} 第 ${st.num} 關｜${st.pages}`, `${st.name}：${st.subtitle}`, st.bossName, bp.bossHp);
    RPGEngine.setScene(st.scene, st.bossType, bp.bossHp);
    setDialogue('✨ x 精靈・卡兒', st.introDialogue);

    const badge = $('#stageClearBadge');
    if (state.clearedStages.has(st.id)) {
      badge.textContent = '🏆 已制霸';
      badge.classList.add('done');
    } else {
      badge.textContent = '⚔️ 挑戰中';
      badge.classList.remove('done');
    }

    renderStageLearn(st);
    const labCallback = (exp, gem, msg) => {
      grantReward(exp, gem, msg);
      RPGEngine.triggerHeroAttack('實驗洞察！', '#34d399', `+${exp} EXP`);
    };
    const handledExt = LabsExt.mount(st.labType, $('#paneLab'), labCallback);
    if (handledExt === false) {
      Labs.mount(st.labType, $('#paneLab'), labCallback);
    }

    renderStageBattle(st);
    renderStageThink(st);
    setStageTab(initialTab);
  }

  function setStageTab(tabName) {
    state.currentStageTab = tabName;
    $$('#stageTabs .stab').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
    $$('.stage-pane').forEach(p => p.classList.remove('active'));
    const map = { learn: 'paneLearn', lab: 'paneLab', battle: 'paneBattle', think: 'paneThink' };
    $(`#${map[tabName]}`).classList.add('active');
  }

  function renderStageLearn(st) {
    const pane = $('#paneLearn');
    pane.innerHTML = `
      <div class="learn-grid">
        ${st.concepts.map((c, idx) => `
          <article class="concept-card ${idx === 0 ? 'highlight' : ''}">
            <span class="concept-tag">${c.tag}</span>
            <h3>${c.title}</h3>
            <ul class="concept-list">
              ${c.items.map(it => `<li>${it}</li>`).join('')}
            </ul>
            <div class="example-box"><strong>📌 課本範例：</strong>${c.example}</div>
            <div class="hint-callout">${c.hint}</div>
          </article>
        `).join('')}
      </div>
      <div class="next-step-bar">
        <button class="btn-primary" id="btnLearnToLab">下一步：前往 🧪 互動實驗室操作 →</button>
      </div>
    `;
    pane.querySelector('#btnLearnToLab').addEventListener('click', () => {
      SoundFX.click();
      setStageTab('lab');
      setDialogue('✨ x 精靈・卡兒', '動手操作本關專屬數學實驗室，親眼看見觀念背後的運作原理！');
    });
  }

  function renderStageBattle(st) {
    const pane = $('#paneBattle');
    const bp = state.battleProgress[st.id];
    const total = st.battleQuestions.length;

    if (bp.finished) {
      const nextStage = GAME_DATA.stages.find(s => s.num === st.num + 1);
      pane.innerHTML = `
        <div class="battle-box" style="text-align:center;padding:34px 20px;">
          <div style="font-size:3.2rem;margin-bottom:8px;">🏆</div>
          <h3 style="margin:0 0 8px;font-size:1.45rem;color:#047857;">恭喜擊敗「${st.bossName}」！</h3>
          <p style="color:#475569;margin-bottom:18px;">你已成功制霸【${st.unit} 第 ${st.num} 關：${st.name}】！</p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button class="btn-ghost" id="btnReplayBattle">🔄 重新挑戰本關 Boss</button>
            <button class="btn-secondary" id="btnGoStageThink">🧠 挑戰本關動動腦</button>
            ${nextStage
              ? `<button class="btn-emerald" id="btnGoNextStage">🚀 前往第 ${nextStage.num} 關（${nextStage.unit}）：${nextStage.name} →</button>`
              : `<button class="btn-emerald" id="btnGoFinalExam">🏆 前往第 3 章總評量殿堂 →</button>`
            }
          </div>
        </div>
      `;
      pane.querySelector('#btnReplayBattle').addEventListener('click', () => {
        SoundFX.click();
        state.battleProgress[st.id] = { qIdx: 0, answered: false, bossHp: 100, finished: false };
        setStageHeader(`${st.unit} 第 ${st.num} 關｜${st.pages}`, `${st.name}：${st.subtitle}`, st.bossName, 100);
        RPGEngine.setScene(st.scene, st.bossType, 100);
        renderStageBattle(st);
      });
      pane.querySelector('#btnGoStageThink').addEventListener('click', () => { SoundFX.click(); setStageTab('think'); });
      const nBtn = pane.querySelector('#btnGoNextStage');
      if (nBtn) nBtn.addEventListener('click', () => { SoundFX.click(); openStage(nextStage.id, 'learn'); });
      const fBtn = pane.querySelector('#btnGoFinalExam');
      if (fBtn) fBtn.addEventListener('click', () => { SoundFX.click(); openExamView('check'); });
      return;
    }

    const q = st.battleQuestions[bp.qIdx];
    const keys = ['A', 'B', 'C', 'D'];

    pane.innerHTML = `
      <div class="battle-box">
        <div class="battle-meta">
          <span class="q-counter">⚔️ 戰鬥回合 ${bp.qIdx + 1} / ${total}</span>
          <span class="q-source">出處：${q.source}</span>
        </div>
        <div class="battle-question">${q.q}</div>
        <div class="options-grid">
          ${q.opts.map((opt, i) => `
            <button class="opt-btn" data-opt="${i}">
              <span class="opt-key">${keys[i]}</span>
              <span>${opt}</span>
            </button>
          `).join('')}
        </div>
        <div id="battleFeedback"></div>
      </div>
    `;

    pane.querySelectorAll('[data-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (bp.answered) return;
        bp.answered = true;
        const picked = Number(btn.dataset.opt);
        const isRight = picked === q.ans;

        pane.querySelectorAll('[data-opt]').forEach((b, idx) => {
          b.disabled = true;
          if (idx === q.ans) b.classList.add('correct');
          else if (idx === picked && !isRight) b.classList.add('wrong');
        });

        recordAttempt({
          id: `${st.id}-q${bp.qIdx}`,
          source: `${st.unit} ${st.name}｜${q.source}`,
          skillId: q.skillId,
          q: q.q,
          chosenHtml: q.opts[picked],
          correctHtml: q.opts[q.ans],
          ok: isRight,
          diag: isRight ? '' : (q.diag[picked] || '請檢查正負號、移項與括號展開喔！'),
          steps: q.steps
        });

        const dmgPerQ = 100 / total;
        if (isRight) {
          state.combo++;
          bp.bossHp = Math.max(0, bp.bossHp - dmgPerQ);
          const spellNames = [
            '簡記閃電！', '代入光束！', '同類項合擊！', '分配律雙重斬！', '化簡破魔劍！',
            '等量天平斬！', '移項傳送炮！', '去分母聖光！', '四步建模閃！', '折扣幾何刃！', '時空速率衝！', '合理性審判！'
          ];
          const spellColors = [
            '#34d399', '#38bdf8', '#fbbf24', '#c084fc', '#f43f5e',
            '#2dd4bf', '#818cf8', '#f472b6', '#f59e0b', '#0ea5e9', '#10b981', '#a78bfa'
          ];
          const si = (st.num - 1) % spellNames.length;
          RPGEngine.triggerHeroAttack(
            spellNames[si],
            spellColors[si],
            `-${Math.round(220 + state.combo * 35)} ${state.combo >= 2 ? 'CRIT!' : ''}`
          );
          RPGEngine.setBossHp(bp.bossHp);
          setStageHeader(`${st.unit} 第 ${st.num} 關｜${st.pages}`, `${st.name}：${st.subtitle}`, st.bossName, bp.bossHp);
          grantReward(30 + state.combo * 5, 10, state.combo >= 2 ? `${state.combo} 連擊暴擊！` : '');
          setDialogue('🧙‍♂️ 方程勇者', `漂亮的一擊！${state.combo >= 2 ? `已達成 ${state.combo} 連擊！` : ''}魔法精準命中 ${st.bossName} 的弱點！`);
        } else {
          state.combo = 0;
          state.hp = Math.max(20, state.hp - 15);
          updateHUD();
          RPGEngine.triggerBossAttack('迷思陷阱反擊！');
          setDialogue('✨ x 精靈・卡兒', '解析護盾啟動！快看下方的「錯因診斷」和逐步解析，立刻修正盲點！');
        }

        const fb = pane.querySelector('#battleFeedback');
        fb.innerHTML = `
          <div class="feedback-panel ${isRight ? 'ok' : 'bad'}">
            <div class="fb-title">${isRight ? '✅ 命中弱點！魔法施放成功！' : '🛡️ 受到反擊！x 精靈解析護盾啟動'}</div>
            ${!isRight ? `<div class="fb-diag"><strong>🔍 錯因診斷：</strong>${q.diag[picked] || '再檢查一次步驟！'}</div>` : ''}
            <div class="fb-steps"><strong>📖 逐步詳細解析：</strong><br>${q.steps}</div>
            <div style="margin-top:12px;display:flex;justify-content:flex-end;">
              <button class="btn-primary" id="btnNextQ">
                ${bp.qIdx + 1 < total ? '下一回合戰鬥 →' : '查看戰鬥結算 🏆'}
              </button>
            </div>
          </div>
        `;

        fb.querySelector('#btnNextQ').addEventListener('click', () => {
          SoundFX.click();
          if (bp.qIdx + 1 < total) {
            bp.qIdx++;
            bp.answered = false;
            renderStageBattle(st);
          } else {
            bp.finished = true;
            bp.bossHp = 0;
            RPGEngine.setBossHp(0);
            setStageHeader(`${st.unit} 第 ${st.num} 關｜${st.pages}`, `${st.name}：${st.subtitle}`, st.bossName, 0);
            if (!state.clearedStages.has(st.id)) {
              state.clearedStages.add(st.id);
              grantReward(60, 25, `制霸第 ${st.num} 關「${st.name}」`);
              $('#stageClearBadge').textContent = '🏆 已制霸';
              $('#stageClearBadge').classList.add('done');
            }
            renderStageBattle(st);
          }
        });
      });
    });
  }

  /* ---------- 思考試煉（全章 8 題） ---------- */
  function buildThinkCardHTML(tc) {
    const saved = state.thinkState[tc.id] || {};
    return `
      <article class="think-card" data-think-id="${tc.id}">
        <span class="think-badge">${tc.badge}</span>
        <h3>💡 ${tc.title}</h3>
        <div class="think-prompt">${tc.prompt}</div>
        <div class="think-choices">
          ${tc.choices.map((ch, i) => {
            let cls = '';
            if (saved.pickedIdx === i) cls = ch.ok ? 'picked-ok' : 'picked-no';
            return `<button class="think-choice-btn ${cls}" data-tchoice="${i}">
              ${saved.pickedIdx === i ? (ch.ok ? '✅ ' : '❌ ') : '▸ '}${ch.text}
            </button>`;
          }).join('')}
        </div>
        ${saved.pickedIdx !== undefined ? `
          <div class="think-reveal">
            <div style="font-weight:900;color:${saved.ok ? '#047857' : '#b45309'};margin-bottom:6px;">
              ${saved.ok ? '🌟 思辨精準！你抓到了數學背後的本質！' : '🤔 很好的嘗試！來看看背後的關鍵原理：'}
            </div>
            <div>${tc.verifyHtml}</div>
          </div>
        ` : ''}
        <div style="margin-top:10px;">
          <label style="font-size:0.84rem;font-weight:800;color:#475569;">✍️ 我的思考筆記：</label>
          <textarea class="think-note-input" placeholder="用自己的話記錄這個關鍵觀念..." data-tnote="${tc.id}">${saved.note || ''}</textarea>
        </div>
      </article>
    `;
  }

  function bindThinkCardEvents(root, rerenderFn) {
    root.querySelectorAll('.think-card').forEach(card => {
      const tid = card.dataset.thinkId;
      const tc = GAME_DATA.thinkingChallenges.find(t => t.id === tid);
      card.querySelectorAll('[data-tchoice]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.tchoice);
          const ok = tc.choices[idx].ok;
          const firstTime = !state.thinkState[tid] || state.thinkState[tid].pickedIdx === undefined;
          state.thinkState[tid] = { ...(state.thinkState[tid] || {}), pickedIdx: idx, ok };
          if (ok) {
            SoundFX.crit();
            RPGEngine.triggerHeroAttack('思辨閃光！', '#a78bfa', 'INSIGHT!');
            if (firstTime) grantReward(25, 10, '完成深度思考試煉！');
          } else {
            SoundFX.click();
          }
          rerenderFn();
        });
      });
      const ta = card.querySelector('[data-tnote]');
      if (ta) {
        ta.addEventListener('input', () => {
          state.thinkState[tid] = { ...(state.thinkState[tid] || {}), note: ta.value };
        });
      }
    });
  }

  function renderStageThink(st) {
    const tc = GAME_DATA.thinkingChallenges.find(t => t.id === st.thinkId) || GAME_DATA.thinkingChallenges[0];
    const pane = $('#paneThink');
    pane.innerHTML = buildThinkCardHTML(tc);
    bindThinkCardEvents(pane, () => renderStageThink(st));
  }

  function openThinkHub() {
    switchView('viewThinkHub');
    setStageHeader('第 3 章思考工坊', '動動腦深度思辨：3-1、3-2、3-3 關鍵迷思與一題多解');
    RPGEngine.setScene('temple', null, 100);
    setDialogue('✨ x 精靈・卡兒', '真正的數學高手會追問「為什麼不能除以 0？」「為何方程式才能去分母？」完成 8 道跨單元思辨試煉吧！');
    renderThinkHub();
  }

  function renderThinkHub() {
    $$('#thinkFilterBar .sublab-btn').forEach(b => b.classList.toggle('active', b.dataset.tfilter === state.thinkFilter));
    const list = state.thinkFilter === 'all'
      ? GAME_DATA.thinkingChallenges
      : GAME_DATA.thinkingChallenges.filter(t => t.unit === state.thinkFilter);
    const box = $('#thinkHubContainer');
    box.innerHTML = list.map(buildThinkCardHTML).join('');
    bindThinkCardEvents(box, renderThinkHub);
  }

  /* ---------- 視圖 4：全章綜合評量、雙案卷挑錯與六維雷達 ---------- */
  function openExamView(subTab = 'check') {
    switchView('viewExam');
    const hp = calcExamBossHp();
    setStageHeader('第 3 章總評量｜P.184–216', '魔王殿堂：3-1、3-2、3-3 綜合評量與挑錯神探', '迷思混沌魔王', hp);
    RPGEngine.setScene('castle', 'demon', hp);
    setDialogue('👹 迷思混沌魔王', '這裡集結了 3-1、3-2、3-3 全部 11 題自我檢核、26 題課本評量與雙案卷黑板挑錯題！你可以分單元專攻或全章制霸！');

    renderExamCheck();
    renderExamQuiz();
    renderExamError();
    renderExamReport();
    setExamTab(subTab);
  }

  function calcExamBossHp() {
    const total = GAME_DATA.finalExam.length;
    const rightCount = Object.values(state.examAnswers).filter(a => a.ok).length;
    return Math.max(0, 100 - (rightCount / total) * 100);
  }

  function setExamTab(tab) {
    $$('#examModeBar .exam-tab').forEach(b => b.classList.toggle('active', b.dataset.examTab === tab));
    $$('.exam-pane').forEach(p => p.classList.remove('active'));
    const map = { check: 'examPaneCheck', quiz: 'examPaneQuiz', error: 'examPaneError', report: 'examPaneReport' };
    $(`#${map[tab]}`).classList.add('active');
    if (tab === 'report') renderExamReport();
  }

  function renderExamCheck() {
    const pane = $('#examPaneCheck');
    const list = state.checkFilter === 'all'
      ? GAME_DATA.selfCheck
      : GAME_DATA.selfCheck.filter(c => c.unit === state.checkFilter);
    const solved = Object.keys(state.selfCheckAns).length;

    pane.innerHTML = `
      <div style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div class="filter-pill-row" style="margin:0;">
          <button class="sublab-btn ${state.checkFilter === 'all' ? 'active' : ''}" data-cf="all">全部 (11 題)</button>
          <button class="sublab-btn ${state.checkFilter === '3-1' ? 'active' : ''}" data-cf="3-1">📘 3-1 P.184 (5 題)</button>
          <button class="sublab-btn ${state.checkFilter === '3-2' ? 'active' : ''}" data-cf="3-2">⚖️ 3-2 P.200 (6 題)</button>
        </div>
        <div><strong>總完成：${solved} / ${GAME_DATA.selfCheck.length}</strong>　<button class="btn-primary" id="btnCheckToQuiz">前往實戰評量 →</button></div>
      </div>
      ${list.map((sc, i) => {
        const ans = state.selfCheckAns[sc.id];
        return `
          <div class="check-item">
            <div class="check-top">
              <div><strong>第 ${i + 1} 題：</strong>${sc.stmt}</div>
              <div class="check-btns">
                <button class="tf-btn ${ans ? (ans.picked === true ? (ans.ok ? 'selected-ok' : 'selected-bad') : '') : ''}" data-sc="${sc.id}" data-val="true">⭕ 是（正確）</button>
                <button class="tf-btn ${ans ? (ans.picked === false ? (ans.ok ? 'selected-ok' : 'selected-bad') : '') : ''}" data-sc="${sc.id}" data-val="false">❌ 否（錯誤）</button>
              </div>
            </div>
            ${ans ? `
              <div class="feedback-panel ${ans.ok ? 'ok' : 'bad'}" style="margin-top:4px;padding:10px 14px;">
                <strong>${ans.ok ? '✅ 判斷正確！' : '❌ 差一點！'}</strong> ${sc.exp}
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    `;

    pane.querySelectorAll('[data-cf]').forEach(b => b.addEventListener('click', () => { SoundFX.click(); state.checkFilter = b.dataset.cf; renderExamCheck(); }));
    pane.querySelector('#btnCheckToQuiz').addEventListener('click', () => { SoundFX.click(); setExamTab('quiz'); });
    pane.querySelectorAll('[data-sc]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.sc;
        const val = btn.dataset.val === 'true';
        const sc = GAME_DATA.selfCheck.find(s => s.id === id);
        const ok = val === sc.ans;
        const first = !state.selfCheckAns[id];
        state.selfCheckAns[id] = { picked: val, ok };
        recordAttempt({
          id: `check-${id}`,
          source: `${sc.unit} 自我檢核`,
          skillId: sc.skillId,
          q: sc.stmt,
          chosenHtml: val ? '是' : '否',
          correctHtml: sc.ans ? '是' : '否',
          ok,
          diag: ok ? '' : sc.exp,
          steps: sc.exp
        });
        if (ok) {
          RPGEngine.triggerHeroAttack('破邪之眼！', '#38bdf8', 'CRIT!');
          if (first) grantReward(15, 5, '識破自我檢核迷思！');
        } else {
          RPGEngine.triggerBossAttack('迷思干擾！');
        }
        renderExamCheck();
      });
    });
  }

  function renderExamQuiz() {
    const pane = $('#examPaneQuiz');
    const qs = state.examFilter === 'all'
      ? GAME_DATA.finalExam
      : GAME_DATA.finalExam.filter(q => q.unit === state.examFilter);
    if (state.examIdx >= qs.length) state.examIdx = 0;

    const idx = state.examIdx;
    const q = qs[idx];
    const saved = state.examAnswers[q.id];
    const keys = ['A', 'B', 'C', 'D'];
    const doneInFilter = qs.filter(item => state.examAnswers[item.id]).length;
    const rightInFilter = qs.filter(item => state.examAnswers[item.id]?.ok).length;

    pane.innerHTML = `
      <div class="battle-box">
        <div class="filter-pill-row">
          <button class="sublab-btn ${state.examFilter === 'all' ? 'active' : ''}" data-ef="all">🌟 全章混戰 (26 題)</button>
          <button class="sublab-btn ${state.examFilter === '3-1' ? 'active' : ''}" data-ef="3-1">📘 3-1 專攻 (10 題)</button>
          <button class="sublab-btn ${state.examFilter === '3-2' ? 'active' : ''}" data-ef="3-2">⚖️ 3-2 專攻 (8 題)</button>
          <button class="sublab-btn ${state.examFilter === '3-3' ? 'active' : ''}" data-ef="3-3">🚀 3-3 專攻 (8 題)</button>
        </div>

        <div class="battle-meta">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="q-counter">⚔️ 第 ${idx + 1} / ${qs.length} 題</span>
            <span class="q-source">課本 ${q.source}</span>
          </div>
          <div style="font-weight:800;color:#047857;">本區已答 ${doneInFilter}/${qs.length}｜答對 ${rightInFilter} 題</div>
        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;">
          ${qs.map((item, i) => {
            const a = state.examAnswers[item.id];
            const bg = i === idx ? '#2563eb' : a ? (a.ok ? '#10b981' : '#ef4444') : '#e2e8f0';
            const fg = (i === idx || a) ? '#fff' : '#334155';
            return `<button data-jump="${i}" style="width:32px;height:32px;border-radius:8px;font-weight:800;font-size:0.84rem;background:${bg};color:${fg};">${i + 1}</button>`;
          }).join('')}
        </div>

        <div class="battle-question">${q.q}</div>

        <div class="options-grid">
          ${q.opts.map((opt, i) => {
            let cls = '';
            if (saved) {
              if (i === q.ans) cls = 'correct';
              else if (i === saved.pickedIdx && !saved.ok) cls = 'wrong';
            }
            return `
              <button class="opt-btn ${cls}" data-eopt="${i}" ${saved ? 'disabled' : ''}>
                <span class="opt-key">${keys[i]}</span>
                <span>${opt}</span>
              </button>
            `;
          }).join('')}
        </div>

        ${saved ? `
          <div class="feedback-panel ${saved.ok ? 'ok' : 'bad'}">
            <div class="fb-title">${saved.ok ? '✅ 答對了！給魔王造成重創！' : '❌ 魔王反擊！快看錯因診斷與逐步解析'}</div>
            ${!saved.ok ? `<div class="fb-diag"><strong>🔍 迷思雷達：</strong>${q.diag[saved.pickedIdx] || '請檢查運算步驟。'}</div>` : ''}
            <div class="fb-steps"><strong>📖 逐步詳細解析：</strong><br>${q.steps}</div>
          </div>
        ` : ''}

        <div style="margin-top:16px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <button class="btn-ghost" id="btnPrevExam" ${idx === 0 ? 'disabled' : ''}>← 上一題</button>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${idx + 1 < qs.length
              ? `<button class="btn-primary" id="btnNextExam">下一題 →</button>`
              : `<button class="btn-secondary" id="btnExamToError">前往 🔍 挑錯神探黑板 →</button>`
            }
            <button class="btn-emerald" id="btnExamToReport">📊 查看六維雷達與詳解</button>
          </div>
        </div>
      </div>
    `;

    pane.querySelectorAll('[data-ef]').forEach(b => b.addEventListener('click', () => {
      SoundFX.click();
      state.examFilter = b.dataset.ef;
      state.examIdx = 0;
      renderExamQuiz();
    }));

    pane.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => {
      SoundFX.click(); state.examIdx = Number(b.dataset.jump); renderExamQuiz();
    }));

    pane.querySelectorAll('[data-eopt]').forEach(b => {
      b.addEventListener('click', () => {
        if (state.examAnswers[q.id]) return;
        const picked = Number(b.dataset.eopt);
        const ok = picked === q.ans;
        state.examAnswers[q.id] = { pickedIdx: picked, ok };

        recordAttempt({
          id: `exam-${q.id}`,
          source: `綜合評量｜${q.source}`,
          skillId: q.skillId,
          q: q.q,
          chosenHtml: q.opts[picked],
          correctHtml: q.opts[q.ans],
          ok,
          diag: ok ? '' : (q.diag[picked] || '請檢查運算步驟'),
          steps: q.steps
        });

        const hp = calcExamBossHp();
        RPGEngine.setBossHp(hp);
        setStageHeader('第 3 章總評量｜P.184–216', '魔王殿堂：3-1、3-2、3-3 綜合評量與挑錯神探', '迷思混沌魔王', hp);

        if (ok) {
          state.combo++;
          RPGEngine.triggerHeroAttack('最終解題斬！', '#fbbf24', '-350 CRIT!');
          grantReward(25, 10, '');
        } else {
          state.combo = 0;
          state.hp = Math.max(20, state.hp - 10);
          updateHUD();
          RPGEngine.triggerBossAttack('混沌重擊！');
        }
        renderExamQuiz();
      });
    });

    const prev = pane.querySelector('#btnPrevExam');
    if (prev) prev.addEventListener('click', () => { SoundFX.click(); state.examIdx--; renderExamQuiz(); });
    const next = pane.querySelector('#btnNextExam');
    if (next) next.addEventListener('click', () => { SoundFX.click(); state.examIdx++; renderExamQuiz(); });
    const toErr = pane.querySelector('#btnExamToError');
    if (toErr) toErr.addEventListener('click', () => { SoundFX.click(); setExamTab('error'); });
    pane.querySelector('#btnExamToReport').addEventListener('click', () => { SoundFX.click(); setExamTab('report'); });
  }

  /* ---------- 雙案卷黑板挑錯神探（3-1 P.186 ＋ 3-2 P.202） ---------- */
  function renderExamError() {
    const pane = $('#examPaneError');
    const curCase = GAME_DATA.errorCases.find(c => c.id === state.errorCaseId) || GAME_DATA.errorCases[0];
    const allSolvedInCase = curCase.students.every(st => state.errorSolved[st.id]);

    pane.innerHTML = `
      <div class="battle-box">
        <div class="filter-pill-row">
          ${GAME_DATA.errorCases.map(c => `
            <button class="sublab-btn ${c.id === curCase.id ? 'active' : ''}" data-ecase="${c.id}">
              🔍 ${c.title}
            </button>
          `).join('')}
        </div>

        <h3 style="margin:0 0 6px;color:#1e3a8a;">${curCase.title}</h3>
        <p style="margin-top:0;">${curCase.subtitle}</p>

        <div class="blackboard-grid">
          ${curCase.students.map(st => {
            const done = !!state.errorSolved[st.id];
            return `
              <div class="blackboard">
                <div class="bb-student">🧑‍🎓 ${st.name} ${done ? '✅ 已破案！' : ''}</div>
                <div class="bb-line">${curCase.problemHtml}</div>
                ${st.lines.map(ln => `
                  <div class="bb-line">
                    <button class="chalk-btn ${done && ln.isBug ? 'found-bug' : done && st.isAllCorrect ? 'safe-step' : ''}" data-stu="${st.id}" data-ln="${ln.id}">
                      ${ln.html}
                    </button>
                  </div>
                `).join('')}
                ${curCase.id === 'case32' ? `
                  <div style="margin-top:10px;">
                    <button class="btn-emerald" style="font-size:0.84rem;padding:7px 12px;" data-allok="${st.id}">
                      ✅ 判定：這位同學的解法完全正確！
                    </button>
                  </div>
                ` : ''}
                <div id="bbMsg-${st.id}" style="margin-top:10px;font-size:0.9rem;color:#fde68a;min-height:44px;">
                  ${done
                    ? (st.isAllCorrect ? '🎉 判定精準！小妍全式通分再去分母，每一步都完全正確（x = 1）！' : st.lines.find(l => l.isBug).note)
                    : '👆 請點擊你認為開始出錯的那一行算式' + (curCase.id === 'case32' ? '（若全對請按綠色按鈕）' : '') + '！'
                  }
                </div>
              </div>
            `;
          }).join('')}
        </div>

        ${allSolvedInCase ? `
          <div class="feedback-panel ok" style="margin-top:18px;">
            <div class="fb-title">🎉 卷宗破案成功！快看看課本標準正解：</div>
            <div class="fb-steps">${curCase.correctSteps}</div>
            <div style="margin-top:12px;display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
              ${curCase.id === 'case31' ? `<button class="btn-secondary" id="btnNextCase32">切換至 🔍 卷宗 B（3-2 P.202）→</button>` : ''}
              <button class="btn-emerald" id="btnErrToReport">📊 查看六維能力雷達與詳解 →</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    pane.querySelectorAll('[data-ecase]').forEach(b => b.addEventListener('click', () => {
      SoundFX.click(); state.errorCaseId = b.dataset.ecase; renderExamError();
    }));

    pane.querySelectorAll('[data-stu]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.stu;
        const lid = btn.dataset.ln;
        const stu = curCase.students.find(s => s.id === sid);
        const ln = stu.lines.find(l => l.id === lid);
        const msgBox = pane.querySelector(`#bbMsg-${sid}`);

        if (ln.isBug) {
          const first = !state.errorSolved[sid];
          state.errorSolved[sid] = true;
          SoundFX.crit();
          RPGEngine.triggerHeroAttack('神探破案！', '#34d399', 'FOUND BUG!');
          if (first) {
            recordAttempt({
              id: `err-${sid}`,
              source: `${curCase.unit} 挑錯題｜${stu.name}`,
              skillId: 'clearfrac',
              q: `找出「${stu.name}」最早開始發生錯誤的步驟`,
              chosenHtml: ln.html,
              correctHtml: ln.html,
              ok: true,
              diag: '',
              steps: ln.note
            });
            grantReward(30, 15, `識破${stu.name}的錯誤！`);
          }
          renderExamError();
        } else {
          SoundFX.hurt();
          btn.classList.add('safe-step');
          if (msgBox) msgBox.innerHTML = '💡 ' + ln.note;
        }
      });
    });

    pane.querySelectorAll('[data-allok]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.allok;
        const stu = curCase.students.find(s => s.id === sid);
        const msgBox = pane.querySelector(`#bbMsg-${sid}`);
        if (stu.isAllCorrect) {
          const first = !state.errorSolved[sid];
          state.errorSolved[sid] = true;
          SoundFX.crit();
          RPGEngine.triggerHeroAttack('公正判決！', '#38bdf8', 'VERIFIED!');
          if (first) {
            recordAttempt({
              id: `err-${sid}`,
              source: `${curCase.unit} 挑錯題｜${stu.name}`,
              skillId: 'clearfrac',
              q: `判斷「${stu.name}」解法是否正確`,
              chosenHtml: '完全正確',
              correctHtml: '完全正確',
              ok: true,
              diag: '',
              steps: '小妍將三項都正確通分為分母 6（包含 2 = 12/6），再兩邊同乘 6 去分母，解出 x = 1，完全正確！'
            });
            grantReward(30, 15, '精準判定小妍解法完全正確！');
          }
          renderExamError();
        } else {
          SoundFX.hurt();
          if (msgBox) msgBox.innerHTML = '❌ 仔細看第 1 步！小翊在同乘 6 去分母時，右邊的「+2」有沒有乘以 6 呢？';
        }
      });
    });

    const nc = pane.querySelector('#btnNextCase32');
    if (nc) nc.addEventListener('click', () => { SoundFX.click(); state.errorCaseId = 'case32'; renderExamError(); });
    const toRep = pane.querySelector('#btnErrToReport');
    if (toRep) toRep.addEventListener('click', () => { SoundFX.click(); setExamTab('report'); });
  }

  /* ---------- 六維度全章 SVG 能力雷達圖（無裁切） ---------- */
  function buildRadarSVG() {
    const cx = 205, cy = 160, rMax = 88;
    const skills = GAME_DATA.skills;
    const n = skills.length;

    const pcts = skills.map(sk => {
      const st = state.skillStats[sk.id];
      return st.total > 0 ? st.right / st.total : 0.15;
    });

    function pt(angle, radius) {
      return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
    }

    const rings = [0.25, 0.5, 0.75, 1].map(f => {
      const pts = skills.map((_, i) => pt(-Math.PI / 2 + (Math.PI * 2 * i) / n, rMax * f).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="#cbd5e1" stroke-width="1.2" />`;
    }).join('');

    const axes = skills.map((sk, i) => {
      const ang = -Math.PI / 2 + (Math.PI * 2 * i) / n;
      const [x2, y2] = pt(ang, rMax);
      const cosA = Math.cos(ang);
      const isLeft = cosA < -0.2;
      const isRight = cosA > 0.2;
      const [lx, ly] = pt(ang, isLeft || isRight ? rMax + 20 : rMax + 26);
      const anchor = isLeft ? 'end' : isRight ? 'start' : 'middle';
      const st = state.skillStats[sk.id];
      const pctText = st.total > 0 ? `${Math.round((st.right / st.total) * 100)}%` : '尚未作答';
      return `
        <line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="#cbd5e1" stroke-width="1.2" />
        <text x="${lx}" y="${ly - 4}" font-size="11.5" font-weight="800" fill="#1e293b" text-anchor="${anchor}">${sk.label}</text>
        <text x="${lx}" y="${ly + 11}" font-size="10.8" font-weight="700" fill="${st.total > 0 ? '#2563eb' : '#94a3b8'}" text-anchor="${anchor}">${pctText}</text>
      `;
    }).join('');

    const dataPts = pcts.map((p, i) => {
      const ang = -Math.PI / 2 + (Math.PI * 2 * i) / n;
      return pt(ang, Math.max(14, rMax * p)).join(',');
    }).join(' ');

    return `
      <svg viewBox="0 0 410 322" style="width:100%;max-width:350px;display:block;margin:0 auto;overflow:visible;">
        ${rings}
        ${axes}
        <polygon points="${dataPts}" fill="rgba(37, 99, 235, 0.28)" stroke="#2563eb" stroke-width="2.6" />
        ${pcts.map((p, i) => {
          const ang = -Math.PI / 2 + (Math.PI * 2 * i) / n;
          const [px, py] = pt(ang, Math.max(14, rMax * p));
          return `<circle cx="${px}" cy="${py}" r="4.5" fill="#1d4ed8" stroke="#fff" stroke-width="1.5" />`;
        }).join('')}
      </svg>
    `;
  }

  let onlyWrongFilter = false;
  function renderExamReport() {
    const pane = $('#examPaneReport');
    const total = state.reviewLog.length;
    const right = state.reviewLog.filter(r => r.ok).length;
    const acc = total > 0 ? Math.round((right / total) * 100) : 0;
    const grade = total === 0 ? '—' : acc >= 90 ? 'S' : acc >= 75 ? 'A' : acc >= 60 ? 'B' : 'C';
    const comment =
      total === 0 ? '尚未有作答紀錄，先去挑戰 3-1、3-2、3-3 關卡或綜合評量吧！' :
      acc >= 90 ? '傳說級方程勇者！你已全面制霸第 3 章（化簡、解方程式、應用問題與素養）！' :
      acc >= 75 ? '優秀的代數騎士！把下方零星錯題的迷思看完，第 3 章段考穩拿高分！' :
      '冒險剛起步！建議先複習紅框錯題與對應的互動實驗室喔！';

    const list = onlyWrongFilter ? state.reviewLog.filter(r => !r.ok) : state.reviewLog;

    pane.innerHTML = `
      <div class="report-grid">
        <div class="radar-card">
          <div class="grade-banner">
            <div style="font-size:0.82rem;color:#93c5fd;font-weight:800;">第 3 章綜合能力評定</div>
            <div class="grade-letter">${grade}</div>
            <div style="font-weight:800;">總正確率：${acc}%（${right} / ${total} 題）</div>
            <div style="font-size:0.82rem;color:#e2e8f0;margin-top:6px;">${comment}</div>
          </div>
          <h4 style="margin:0 0 6px;text-align:center;color:#1e3a8a;">🕸️ 第 3 章六大核心能力雷達圖</h4>
          ${buildRadarSVG()}
          <div style="display:flex;gap:8px;justify-content:center;margin-top:12px;">
            <button class="btn-primary" id="btnPrintReport">🖨️ 列印學習診斷報告</button>
          </div>
        </div>

        <div class="review-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <h3 style="margin:0;color:#0f172a;">📋 全章逐題作答紀錄與詳解解析</h3>
            <div style="display:flex;gap:6px;">
              <button class="sublab-btn ${!onlyWrongFilter ? 'active' : ''}" id="btnFilterAll">全部題目 (${total})</button>
              <button class="sublab-btn ${onlyWrongFilter ? 'active' : ''}" id="btnFilterWrong">只看錯題 (${total - right})</button>
            </div>
          </div>

          ${list.length === 0 ? `
            <p style="color:#64748b;text-align:center;padding:30px 0;">
              ${total === 0 ? '目前還沒有作答紀錄，快去各關卡戰鬥或挑戰綜合評量！' : '🎉 太強了！目前沒有任何錯題喔！'}
            </p>
          ` : list.map((item, idx) => `
            <div class="review-item ${item.ok ? 'is-right' : 'is-wrong'}">
              <div style="display:flex;justify-content:space-between;font-size:0.82rem;font-weight:800;margin-bottom:4px;">
                <span style="color:#475569;">#${idx + 1}｜${item.source}</span>
                <span style="color:${item.ok ? '#047857' : '#dc2626'};">${item.ok ? '✅ 答對' : '❌ 待加強'}</span>
              </div>
              <div style="font-weight:700;margin-bottom:6px;">${item.q}</div>
              <div style="font-size:0.88rem;margin-bottom:6px;">
                你的作答：<strong>${item.chosenHtml}</strong> ｜ 正確答案：<strong style="color:#047857;">${item.correctHtml}</strong>
              </div>
              ${!item.ok && item.diag ? `<div class="fb-diag" style="margin:6px 0;"><strong>🔍 迷思診斷：</strong>${item.diag}</div>` : ''}
              <div class="fb-steps" style="margin-top:6px;"><strong>📖 詳解：</strong><br>${item.steps}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    pane.querySelector('#btnPrintReport').addEventListener('click', () => window.print());
    pane.querySelector('#btnFilterAll').addEventListener('click', () => { onlyWrongFilter = false; renderExamReport(); });
    pane.querySelector('#btnFilterWrong').addEventListener('click', () => { onlyWrongFilter = true; renderExamReport(); });
  }

  /* ---------- 彈窗：暖身 & 數學史 ---------- */
  function openWarmupModal() {
    const body = $('#warmupBody');
    body.innerHTML = GAME_DATA.warmup.map((w, i) => `
      <div class="check-item">
        <div style="font-weight:800;">第 ${i + 1} 題：${w.q}</div>
        <div class="options-grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));">
          ${w.opts.map((o, oi) => `<button class="opt-btn" style="padding:10px 12px;" data-wi="${i}" data-oi="${oi}">${o}</button>`).join('')}
        </div>
        <div id="wfb-${i}" style="font-size:0.9rem;"></div>
      </div>
    `).join('');

    body.querySelectorAll('[data-wi]').forEach(btn => {
      btn.addEventListener('click', () => {
        const wi = Number(btn.dataset.wi);
        const oi = Number(btn.dataset.oi);
        const w = GAME_DATA.warmup[wi];
        const ok = oi === w.ans;
        const fb = body.querySelector(`#wfb-${wi}`);
        if (ok) {
          SoundFX.hit();
          btn.classList.add('correct');
          fb.innerHTML = `<div class="feedback-panel ok" style="padding:8px 12px;">✅ 正確！${w.exp}</div>`;
          grantReward(10, 4, '');
        } else {
          SoundFX.hurt();
          btn.classList.add('wrong');
          fb.innerHTML = `<div class="feedback-panel bad" style="padding:8px 12px;">❌ 再想想喔！提示：${w.exp}</div>`;
        }
      });
    });

    $('#modalWarmup').hidden = false;
  }

  function openHistoryModal() {
    const body = $('#historyBody');
    body.innerHTML = GAME_DATA.historyScrolls.map((sc, i) => `
      <div class="scroll-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
          <h4 style="margin:0;color:#78350f;font-size:1.1rem;">${sc.icon} ${sc.title}</h4>
          <span class="cheat-tip">${sc.era}</span>
        </div>
        <div style="color:#334155;font-size:0.95rem;">${sc.content}</div>
        <div style="background:#fff;border-radius:10px;padding:12px;border:1px solid #e7e0cb;margin-top:10px;">
          <div style="font-weight:800;margin-bottom:8px;">🎲 ${sc.quiz.q}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${sc.quiz.opts.map((o, oi) => `<button class="btn-ghost" data-hidx="${i}" data-hoi="${oi}">${o}</button>`).join('')}
          </div>
          <div id="hfb-${i}" style="margin-top:8px;font-weight:700;font-size:0.9rem;"></div>
        </div>
      </div>
    `).join('');

    body.querySelectorAll('[data-hidx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const hi = Number(btn.dataset.hidx);
        const hoi = Number(btn.dataset.hoi);
        const sc = GAME_DATA.historyScrolls[hi];
        const fb = body.querySelector(`#hfb-${hi}`);
        if (hoi === sc.quiz.ans) {
          SoundFX.hit();
          fb.style.color = '#047857';
          fb.textContent = '✅ ' + sc.quiz.note;
          grantReward(15, 5, '解鎖數學史知識獎勵！');
        } else {
          SoundFX.hurt();
          fb.style.color = '#dc2626';
          fb.textContent = '❌ 再看一次上面卷軸的介紹喔！';
        }
      });
    });

    $('#modalHistory').hidden = false;
  }

  /* ---------- 視圖 5：習作第 3 章 RPG 試煉塔 ---------- */
  function openWorkbookView(tabId = 'wb31') {
    switchView('viewWorkbook');
    WorkbookUI.open($('#workbookMount'), {
      setHeader: setStageHeader,
      setDialogue,
      openReport: () => openExamView('report'),
      onAnswer: (entry, shouldReward, expGain, gemGain, spellLabel) => {
        recordAttempt(entry);
        if (entry.ok) {
          state.combo++;
          RPGEngine.triggerHeroAttack(spellLabel || '習作斬！', '#38bdf8', `-${240 + state.combo * 30} CRIT!`);
          if (shouldReward) grantReward(expGain, gemGain, '');
        } else {
          state.combo = 0;
          state.hp = Math.max(20, state.hp - 10);
          RPGEngine.triggerBossAttack('習作陷阱反擊！');
        }
        updateHUD();
      }
    }, tabId);
  }

  /* ---------- 初始化與事件綁定 ---------- */
  function init() {
    RPGEngine.init();
    updateHUD();
    renderWorldMap();

    // 三單元切換按鈕
    $$('#unitSwitcher .unit-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundFX.click();
        state.activeUnitFilter = btn.dataset.unit;
        renderWorldMap();
      });
    });

    // 思考工坊單元篩選
    $$('#thinkFilterBar .sublab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundFX.click();
        state.thinkFilter = btn.dataset.tfilter;
        renderThinkHub();
      });
    });

    // 頂部導覽
    $('#btnHomeMap').addEventListener('click', () => { SoundFX.click(); goHomeMap(); });
    $('#btnWorkbook').addEventListener('click', () => { SoundFX.click(); openWorkbookView('wb31'); });
    $('#btnThinkHub').addEventListener('click', () => { SoundFX.click(); openThinkHub(); });
    $('#btnExam').addEventListener('click', () => { SoundFX.click(); openExamView('check'); });
    $('#btnWarmup').addEventListener('click', () => { SoundFX.click(); openWarmupModal(); });
    $('#btnHistory').addEventListener('click', () => { SoundFX.click(); openHistoryModal(); });

    // 世界地圖習作快速入口按鈕
    $$('[data-open-wb]').forEach(btn => {
      btn.addEventListener('click', () => { SoundFX.click(); openWorkbookView(btn.dataset.openWb); });
    });

    $('#btnSound').addEventListener('click', () => {
      const next = !SoundFX.isEnabled();
      SoundFX.setEnabled(next);
      $('#btnSound').textContent = next ? '🔊' : '🔇';
      if (next) SoundFX.click();
    });

    $('#btnBackToMap').addEventListener('click', () => { SoundFX.click(); goHomeMap(); });
    $$('[data-goto="map"]').forEach(b => b.addEventListener('click', () => { SoundFX.click(); goHomeMap(); }));

    $$('#stageTabs .stab').forEach(b => b.addEventListener('click', () => { SoundFX.click(); setStageTab(b.dataset.tab); }));
    $$('#examModeBar .exam-tab').forEach(b => b.addEventListener('click', () => { SoundFX.click(); setExamTab(b.dataset.examTab); }));

    $$('[data-close]').forEach(btn => btn.addEventListener('click', () => { SoundFX.click(); $(`#${btn.dataset.close}`).hidden = true; }));
    $$('.modal-backdrop').forEach(bd => bd.addEventListener('click', (e) => { if (e.target === bd) bd.hidden = true; }));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
