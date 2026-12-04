/* =========================================================
   習作第 3 章 RPG 試煉塔（P.54–72）＋ 專屬互動教具
   ========================================================= */

const WorkbookUI = (() => {
  let activeTab = 'wb31';
  const qIndex = { wb31: 0, wb32: 0, wb33: 0, wbMix: 0, wbExam: 0 };
  const answers = {};   // qId -> { picked, ok }
  const tfAnswers = {}; // tfId -> { picked, ok }

  // 習作互動教具狀態
  let restPrice = 1000;   // P.57 餐廳甲乙丙方案
  let vennX = 5;          // P.71 108 會考纜車文氏圖（正解 x = 9）
  let oderKm = 4.7;       // P.72 O-der 外送距離
  let oderUniform = true;

  let hooks = null;

  function getTabMeta(id) {
    return WORKBOOK_DATA.tabs.find(t => t.id === id) || WORKBOOK_DATA.tabs[0];
  }

  function calcBossHp(tabId) {
    const list = WORKBOOK_DATA.sets[tabId] || [];
    if (!list.length) return 100;
    const right = list.filter(q => answers[q.id]?.ok).length;
    return Math.max(0, 100 - (right / list.length) * 100);
  }

  function getTotalSolved() {
    const allSets = Object.values(WORKBOOK_DATA.sets).flat();
    const setDone = allSets.filter(q => answers[q.id]).length;
    const tfDone = WORKBOOK_DATA.tfQuestions.filter(t => tfAnswers[t.id]).length;
    return { done: setDone + tfDone, total: allSets.length + WORKBOOK_DATA.tfQuestions.length };
  }

  function badgeColor(level) {
    if (level.includes('精熟')) return '#dc2626';
    if (level.includes('會考')) return '#7c3aed';
    if (level.includes('素養')) return '#059669';
    if (level.includes('概念') || level.includes('熟練')) return '#d97706';
    return '#2563eb';
  }

  /* ---------- 習作專屬互動教具渲染 ---------- */
  function buildLabHTML(tabId) {
    if (tabId === 'wb31') {
      const a = +(restPrice * 0.9 * 1.1).toFixed(1);
      const b = +(restPrice * 1.1 * 0.9).toFixed(1);
      return `
        <div class="lab-shell" style="margin-bottom:16px;border-color:#fde68a;background:#fffbeb;">
          <div class="lab-header" style="border-bottom-color:#fef3c7;">
            <h3 style="color:#92400e;">🍽️ 習作 P.57 互動實驗：餐廳促銷甲乙丙方案試算器</h3>
            <span class="lab-pill">先打 9 折再加 10% vs 先加 10% 再打 9 折</span>
          </div>
          <label style="font-weight:800;">調整原消費金額 ${M.v('x')} = <strong>${restPrice}</strong> 元</label>
          <input type="range" id="wbRestSl" min="200" max="3000" step="100" value="${restPrice}" style="width:100%;margin:8px 0;" />
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;">
            <div class="method-card" style="background:#ecfdf5;border-color:#34d399;text-align:center;">
              <strong>甲案 (0.99x)</strong><div style="font-size:1.35rem;font-weight:900;color:#047857;">${a} 元</div><small>先 ×0.9 再 ×1.1</small>
            </div>
            <div class="method-card" style="background:#ecfdf5;border-color:#34d399;text-align:center;">
              <strong>乙案 (0.99x)</strong><div style="font-size:1.35rem;font-weight:900;color:#047857;">${b} 元</div><small>先 ×1.1 再 ×0.9</small>
            </div>
            <div class="method-card" style="background:#fff;text-align:center;">
              <strong>丙案 (原價 x)</strong><div style="font-size:1.35rem;font-weight:900;color:#475569;">${restPrice} 元</div><small>不折也不收服務費</small>
            </div>
          </div>
        </div>
      `;
    }

    if (tabId === 'wbExam') {
      // 108 會考文氏圖 + P.72 O-der 外送互動計算機
      const onlyGo = 15 - vennX;
      const onlyBack = 10 - vennX;
      const totalPeople = vennX + onlyGo + onlyBack;
      const totalCost = 300 * vennX + 200 * onlyGo + 200 * onlyBack;
      const vennHit = totalCost === 4100;

      // O-der 里程階梯（2.5km 內 5 元，超出每滿 0.5km 多 5 元，最高 40 元）
      const extraSteps = oderKm <= 2.5 ? 0 : Math.min(7, Math.floor((oderKm - 2.5 + 1e-9) / 0.5));
      const mileBonus = 5 + extraSteps * 5;
      const orderPay = 50 + mileBonus + (oderUniform ? 5 : 0);

      return `
        <div class="dual-method-grid" style="margin-top:0;margin-bottom:16px;">
          <!-- P.71 108 會考文氏圖互動器 -->
          <div class="lab-shell" style="border-color:#c4b5fd;">
            <div class="lab-header" style="margin-bottom:10px;padding-bottom:8px;">
              <h3 style="font-size:1.04rem;color:#5b21b6;">🚠 P.71 108 會考纜車・集合文氏圖</h3>
              <span class="lab-pill">目標總花費：4100 元</span>
            </div>
            <svg viewBox="0 0 360 156" style="width:100%;max-width:340px;display:block;margin:0 auto;">
              <circle cx="140" cy="78" r="72" fill="rgba(59,130,246,0.22)" stroke="#2563eb" stroke-width="2.5" />
              <circle cx="220" cy="78" r="72" fill="rgba(245,158,11,0.22)" stroke="#d97706" stroke-width="2.5" />
              <text x="108" y="64" text-anchor="middle" font-size="10" font-weight="800" fill="#1e3a8a">僅去程 ($200)</text>
              <text x="108" y="88" text-anchor="middle" font-size="16" font-weight="900" fill="#1d4ed8">${onlyGo} 人</text>
              <text x="180" y="62" text-anchor="middle" font-size="10.5" font-weight="800" fill="#6d28d9">去回皆搭</text>
              <text x="180" y="84" text-anchor="middle" font-size="16" font-weight="900" fill="#7c3aed">${vennX} 人</text>
              <text x="180" y="102" text-anchor="middle" font-size="10" font-weight="800" fill="#5b21b6">($300)</text>
              <text x="252" y="64" text-anchor="middle" font-size="10" font-weight="800" fill="#92400e">僅回程 ($200)</text>
              <text x="252" y="88" text-anchor="middle" font-size="16" font-weight="900" fill="#b45309">${onlyBack} 人</text>
            </svg>
            <label style="font-weight:800;font-size:0.9rem;">設去回皆搭 ${M.v('x')} = <strong>${vennX}</strong> 人（全團共 ${totalPeople} 人）</label>
            <input type="range" id="wbVennSl" min="0" max="10" step="1" value="${vennX}" style="width:100%;margin:6px 0;" />
            <div style="font-weight:800;font-size:0.9rem;color:${vennHit ? '#059669' : '#475569'};">
              總花費 = <strong>${totalCost} 元</strong> ${vennHit ? '🎉 命中 4100 元！全團 16 人！' : '（目標 4100 元）'}
            </div>
          </div>

          <!-- P.72 O-der 外送里程計算機 -->
          <div class="lab-shell" style="border-color:#6ee7b7;">
            <div class="lab-header" style="margin-bottom:10px;padding-bottom:8px;">
              <h3 style="font-size:1.04rem;color:#047857;">🛵 P.72 O-der 外送員薪資階梯機</h3>
              <span class="lab-pill">未滿 500m 不予獎勵！</span>
            </div>
            <label style="font-weight:800;font-size:0.9rem;">配送距離：<strong>${oderKm.toFixed(1)} 公里</strong>（里程獎勵：+$${mileBonus}）</label>
            <input type="range" id="wbOderSl" min="1.5" max="6.5" step="0.1" value="${oderKm}" style="width:100%;margin:6px 0;" />
            <div style="display:flex;gap:4px;flex-wrap:wrap;margin:6px 0;">
              ${[2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0].map((km, i) => {
                const active = i === extraSteps;
                return `<span style="font-size:0.74rem;padding:2px 6px;border-radius:6px;font-weight:800;background:${active ? '#10b981' : '#f1f5f9'};color:${active ? '#fff' : '#475569'};">${km}k:+$${5 + i * 5}</span>`;
              }).join('')}
            </div>
            <label style="display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:0.88rem;margin:6px 0;">
              <input type="checkbox" id="wbUniformChk" ${oderUniform ? 'checked' : ''} /> 穿著 O-der 制服（每單廣告費 +5 元）
            </label>
            <div class="example-box" style="margin-top:6px;padding:8px 12px;">
              本單收入 = 50 + ${mileBonus} + ${oderUniform ? 5 : 0} = <strong style="color:#047857;font-size:1.15rem;">${orderPay} 元</strong>
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }

  /* ---------- 主介面渲染 ---------- */
  function render(container) {
    const meta = getTabMeta(activeTab);
    const list = WORKBOOK_DATA.sets[activeTab] || [];
    if (qIndex[activeTab] >= list.length) qIndex[activeTab] = 0;
    const idx = qIndex[activeTab];
    const q = list[idx];
    const saved = q ? answers[q.id] : null;
    const keys = ['A', 'B', 'C', 'D'];
    const solvedInTab = list.filter(item => answers[item.id]).length;
    const rightInTab = list.filter(item => answers[item.id]?.ok).length;
    const stats = getTotalSolved();

    container.innerHTML = `
      <div class="exam-mode-bar" id="wbTabBar">
        ${WORKBOOK_DATA.tabs.map(t => {
          const sList = WORKBOOK_DATA.sets[t.id] || [];
          const done = sList.filter(x => answers[x.id]).length;
          return `<button class="exam-tab ${t.id === activeTab ? 'active' : ''}" data-wbtab="${t.id}">
            ${t.label} (${done}/${sList.length})
          </button>`;
        }).join('')}
      </div>

      ${buildLabHTML(activeTab)}

      ${activeTab === 'wbMix' ? `
        <div class="battle-box" style="margin-bottom:16px;">
          <h3 style="margin:0 0 10px;color:#1e3a8a;">⚡ 習作 P.67 觀念強化是非快判（6 題）</h3>
          ${WORKBOOK_DATA.tfQuestions.map((tf, i) => {
            const ans = tfAnswers[tf.id];
            return `
              <div class="check-item" style="padding:12px 14px;">
                <div class="check-top">
                  <div><strong>${i + 1}.</strong> ${tf.stmt}</div>
                  <div class="check-btns">
                    <button class="tf-btn ${ans ? (ans.picked === true ? (ans.ok ? 'selected-ok' : 'selected-bad') : '') : ''}" data-wbtf="${tf.id}" data-val="true">⭕ 正確</button>
                    <button class="tf-btn ${ans ? (ans.picked === false ? (ans.ok ? 'selected-ok' : 'selected-bad') : '') : ''}" data-wbtf="${tf.id}" data-val="false">❌ 錯誤</button>
                  </div>
                </div>
                ${ans ? `<div class="feedback-panel ${ans.ok ? 'ok' : 'bad'}" style="margin-top:4px;padding:8px 12px;"><strong>${ans.ok ? '✅ 答對！' : '❌ 差一點！'}</strong> ${tf.exp}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      ` : ''}

      <div class="battle-box">
        <div class="battle-meta">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="sc-badge" style="background:${badgeColor(q.level)};">${q.level}</span>
            <span class="q-counter">📓 ${meta.label} 第 ${idx + 1} / ${list.length} 題</span>
            <span class="q-source">${q.source}</span>
          </div>
          <div style="font-weight:800;color:#047857;">本副本：${solvedInTab}/${list.length}（答對 ${rightInTab}）｜習作總進度：${stats.done}/${stats.total}</div>
        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;">
          ${list.map((item, i) => {
            const a = answers[item.id];
            const bg = i === idx ? '#2563eb' : a ? (a.ok ? '#10b981' : '#ef4444') : '#e2e8f0';
            const fg = (i === idx || a) ? '#fff' : '#334155';
            return `<button data-wbjump="${i}" style="width:34px;height:34px;border-radius:8px;font-weight:800;background:${bg};color:${fg};">${i + 1}</button>`;
          }).join('')}
        </div>

        <div class="battle-question">${q.q}</div>

        <div class="options-grid">
          ${q.opts.map((opt, i) => {
            let cls = '';
            if (saved) {
              if (i === q.ans) cls = 'correct';
              else if (i === saved.picked && !saved.ok) cls = 'wrong';
            }
            return `
              <button class="opt-btn ${cls}" data-wbopt="${i}" ${saved ? 'disabled' : ''}>
                <span class="opt-key">${keys[i]}</span>
                <span>${opt}</span>
              </button>
            `;
          }).join('')}
        </div>

        ${saved ? `
          <div class="feedback-panel ${saved.ok ? 'ok' : 'bad'}">
            <div class="fb-title">${saved.ok ? '✅ 習作攻克！魔法重創副本 Boss！' : '🛡️ 受到反擊！快看習作迷思診斷與詳解'}</div>
            ${!saved.ok ? `<div class="fb-diag"><strong>🔍 迷思診斷：</strong>${q.diag[saved.picked] || '請檢查列式與運算步驟喔！'}</div>` : ''}
            <div class="fb-steps"><strong>📖 習作標準詳解：</strong><br>${q.steps}</div>
          </div>
        ` : ''}

        <div style="margin-top:16px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <button class="btn-ghost" id="btnWbPrev" ${idx === 0 ? 'disabled' : ''}>← 上一題</button>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${idx + 1 < list.length
              ? `<button class="btn-primary" id="btnWbNext">下一題 →</button>`
              : `<button class="btn-secondary" id="btnWbNextTab">切換下一個習作副本 →</button>`
            }
            <button class="btn-emerald" id="btnWbToReport">📊 查看全章六維能力雷達</button>
          </div>
        </div>
      </div>
    `;

    // 綁定分頁切換
    container.querySelectorAll('[data-wbtab]').forEach(b => b.addEventListener('click', () => {
      SoundFX.click();
      activeTab = b.dataset.wbtab;
      syncStageScene();
      render(container);
    }));

    // 綁定互動教具事件
    const rSl = container.querySelector('#wbRestSl');
    if (rSl) rSl.addEventListener('input', () => { restPrice = Number(rSl.value); render(container); });
    const vSl = container.querySelector('#wbVennSl');
    if (vSl) vSl.addEventListener('input', () => {
      vennX = Number(vSl.value);
      if (vennX === 9) SoundFX.crit();
      render(container);
    });
    const oSl = container.querySelector('#wbOderSl');
    if (oSl) oSl.addEventListener('input', () => { oderKm = Number(oSl.value); render(container); });
    const uChk = container.querySelector('#wbUniformChk');
    if (uChk) uChk.addEventListener('change', () => { oderUniform = uChk.checked; render(container); });

    // 綁定 P.67 是非題
    container.querySelectorAll('[data-wbtf]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.wbtf;
        const val = btn.dataset.val === 'true';
        const tf = WORKBOOK_DATA.tfQuestions.find(t => t.id === id);
        const ok = val === tf.ans;
        const first = !tfAnswers[id];
        tfAnswers[id] = { picked: val, ok };
        hooks.onAnswer({
          id: `wbtf-${id}`,
          source: '習作 P.67 觀念強化',
          skillId: tf.skillId,
          q: tf.stmt,
          chosenHtml: val ? '正確' : '錯誤',
          correctHtml: tf.ans ? '正確' : '錯誤',
          ok,
          diag: ok ? '' : tf.exp,
          steps: tf.exp
        }, first, 15, 5, '習作破邪！');
        render(container);
      });
    });

    // 綁定題號與作答
    container.querySelectorAll('[data-wbjump]').forEach(b => b.addEventListener('click', () => {
      SoundFX.click(); qIndex[activeTab] = Number(b.dataset.wbjump); render(container);
    }));

    container.querySelectorAll('[data-wbopt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (answers[q.id]) return;
        const picked = Number(btn.dataset.wbopt);
        const ok = picked === q.ans;
        answers[q.id] = { picked, ok };

        hooks.onAnswer({
          id: `wb-${q.id}`,
          source: `習作｜${q.source}`,
          skillId: q.skillId,
          q: q.q,
          chosenHtml: q.opts[picked],
          correctHtml: q.opts[q.ans],
          ok,
          diag: ok ? '' : (q.diag[picked] || '請檢視下方詳解'),
          steps: q.steps
        }, true, q.level.includes('精熟') || q.level.includes('會考') ? 35 : 25, 12, q.level + '斬！');

        syncStageScene();
        render(container);
      });
    });

    const prev = container.querySelector('#btnWbPrev');
    if (prev) prev.addEventListener('click', () => { SoundFX.click(); qIndex[activeTab]--; render(container); });
    const next = container.querySelector('#btnWbNext');
    if (next) next.addEventListener('click', () => { SoundFX.click(); qIndex[activeTab]++; render(container); });
    const nextTab = container.querySelector('#btnWbNextTab');
    if (nextTab) nextTab.addEventListener('click', () => {
      SoundFX.click();
      const ti = WORKBOOK_DATA.tabs.findIndex(t => t.id === activeTab);
      activeTab = WORKBOOK_DATA.tabs[(ti + 1) % WORKBOOK_DATA.tabs.length].id;
      syncStageScene();
      render(container);
    });
    container.querySelector('#btnWbToReport').addEventListener('click', () => { SoundFX.click(); hooks.openReport(); });
  }

  function syncStageScene() {
    const meta = getTabMeta(activeTab);
    const hp = calcBossHp(activeTab);
    hooks.setHeader(`習作試煉塔｜${meta.pages}`, `${meta.label}（基礎・精熟・會考素養）`, meta.bossName, hp);
    RPGEngine.setScene(meta.scene, meta.bossType, hp);
  }

  return {
    open(container, appHooks, tabId) {
      hooks = appHooks;
      if (tabId) activeTab = tabId;
      syncStageScene();
      hooks.setDialogue('📓 習作導師・卡兒', '歡迎挑戰《習作第 3 章試煉塔》（P.54–72）！這裡收錄 3-1～3-3 基礎與精熟練習、108 會考真題與 O-der 外送素養題，所有作答都會同步寫入六維能力雷達！');
      render(container);
    },
    getTotalSolved
  };
})();
