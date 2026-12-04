/* =========================================================
   六大互動數學教具實驗室（對應課本 3-1 視覺化與動手操作）
   ========================================================= */

const Labs = (() => {
  /* ---------- 實驗室 1：簡記煉金爐 (Stage 1) ---------- */
  function renderForge(container, onReward) {
    const items = [
      {
        label: M.e('18 × ' + M.v('x')),
        steps: [
          { note: '規則：數字與字母間的乘號「×」省略不寫', math: M.e('18 · ' + M.v('x')) },
          { note: '結果：數字放前面，字母放後面', math: M.e('18' + M.v('x')) }
        ]
      },
      {
        label: M.e('(−1) × ' + M.v('y')),
        steps: [
          { note: '規則：省略乘號，寫成 (−1)y', math: M.e('(−1)' + M.v('y')) },
          { note: '規則：係數 1 隱藏，保留負號！', math: M.e('−' + M.v('y')) }
        ]
      },
      {
        label: M.e(M.v('x') + ' × (−8) − 9'),
        steps: [
          { note: '規則：乘法交換律，把負數移到字母前面', math: M.e('(−8) × ' + M.v('x') + ' − 9') },
          { note: '結果：省略乘號，但「減號 − 不可省略」！', math: M.e('−8' + M.v('x') + ' − 9') }
        ]
      },
      {
        label: M.e(M.v('x') + ' ÷ (−5)'),
        steps: [
          { note: '規則：除以一個不為 0 的數＝乘以它的倒數', math: M.e(M.v('x') + ' × ' + M.frac('1', '−5')) },
          { note: '結果：負號移到分數前（絕不是 x(−5)！）', math: M.e('−' + M.frac(M.v('x'), '5') + ' 或 −' + M.frac('1', '5') + M.v('x')) }
        ]
      },
      {
        label: M.e(M.v('y') + ' ÷ (−' + M.frac('5', '6') + ') + 13'),
        steps: [
          { note: '規則：除以 −5/6 改寫成「乘以倒數 −6/5」', math: M.e(M.v('y') + ' × (−' + M.frac('6', '5') + ') + 13') },
          { note: '結果：係數放前面，加號 +13 保留！', math: M.e('−' + M.frac('6', '5') + M.v('y') + ' + 13') }
        ]
      },
      {
        label: M.e('24 + ' + M.v('x') + ' ÷ ' + M.frac('1', '3')),
        steps: [
          { note: '規則：先乘除後加減！除以 1/3 ＝ 乘以倒數 3', math: M.e('24 + ' + M.v('x') + ' × 3') },
          { note: '結果：數字 3 寫在 x 前，24 與 3x 不可合併', math: M.e('24 + 3' + M.v('x')) }
        ]
      }
    ];

    let activeIdx = 0;
    let stepShown = 0;
    let rewarded = false;

    // P.168 連連看配對小挑戰
    const pairs = [
      { id: 'p1', left: M.e(M.v('x') + ' ÷ 3'), right: M.e(M.frac(M.v('x'), '3')) },
      { id: 'p2', left: M.e(M.v('x') + ' ÷ (−3)'), right: M.e('−' + M.frac(M.v('x'), '3')) },
      { id: 'p3', left: M.e(M.v('x') + ' ÷ (−1)'), right: M.e('−' + M.v('x')) },
      { id: 'p4', left: M.e(M.v('x') + ' ÷ (−' + M.frac('5', '3') + ')'), right: M.e('−' + M.frac('3', '5') + M.v('x')) }
    ];
    let selectedLeft = null;
    const matched = new Set();

    function draw() {
      const cur = items[activeIdx];
      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-header">
            <h3>⚗️ 簡記煉金爐（課本 P.167–168）</h3>
            <span class="lab-pill">互動操作：點選原料算式 → 逐步施展簡記魔法</span>
          </div>

          <div class="forge-grid">
            <div>
              <p style="margin-top:0;font-weight:700;color:#334155;">1️⃣ 選擇要投入煉金爐的課本算式：</p>
              <div class="forge-presets">
                ${items.map((it, i) => `
                  <button class="forge-btn ${i === activeIdx ? 'active' : ''}" data-fidx="${i}">${it.label}</button>
                `).join('')}
              </div>
            </div>

            <div class="forge-chamber">
              <div style="font-size:0.84rem;color:#93c5fd;font-weight:800;">🔮 煉金爐轉換過程</div>
              <div class="forge-step" style="border-left-color:#fbbf24;">
                <div style="font-size:0.8rem;color:#cbd5e1;">原始算式</div>
                <div>${cur.label}</div>
              </div>
              ${cur.steps.slice(0, stepShown).map((st, idx) => `
                <div class="forge-step" style="border-left-color:${idx === 1 ? '#34d399' : '#38bdf8'};">
                  <div style="font-size:0.8rem;color:#cbd5e1;">步驟 ${idx + 1}：${st.note}</div>
                  <div>= ${st.math}</div>
                </div>
              `).join('')}
              <div style="margin-top:auto;display:flex;gap:10px;flex-wrap:wrap;">
                ${stepShown < cur.steps.length
                  ? `<button class="btn-secondary" id="btnForgeNext">✨ 施展下一步簡記魔法</button>`
                  : `<span style="color:#6ee7b7;font-weight:800;">✅ 簡記煉金完成！再試試其他算式吧</span>`
                }
              </div>
            </div>
          </div>

          <hr style="border:none;border-top:2px dashed #e2e8f0;margin:22px 0;" />

          <div>
            <h4 style="margin:0 0 8px;color:#1e3a8a;">🔗 隨堂連連看挑戰（課本 P.168）：先點上排算式，再點下排相等的簡記！</h4>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:10px;">
              ${pairs.map(p => `
                <button class="forge-btn ${selectedLeft === p.id ? 'active' : ''} ${matched.has(p.id) ? 'matched-ok' : ''}"
                  style="${matched.has(p.id) ? 'background:#ecfdf5;border-color:#10b981;opacity:0.75;' : ''}"
                  data-pleft="${p.id}" ${matched.has(p.id) ? 'disabled' : ''}>
                  ${p.left} ${matched.has(p.id) ? '✅' : ''}
                </button>
              `).join('')}
            </div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">
              ${[pairs[3], pairs[0], pairs[2], pairs[1]].map(p => `
                <button class="forge-btn"
                  style="${matched.has(p.id) ? 'background:#ecfdf5;border-color:#10b981;opacity:0.75;' : ''}"
                  data-pright="${p.id}" ${matched.has(p.id) ? 'disabled' : ''}>
                  ${p.right}
                </button>
              `).join('')}
            </div>
            <div id="pairMsg" style="margin-top:10px;font-weight:700;color:#0369a1;min-height:24px;">
              ${matched.size === pairs.length ? '🎉 連連看全部配對成功！獲得實驗獎勵 +25 EXP！' : '請先點擊上方任一個除法算式。'}
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-fidx]').forEach(btn => {
        btn.addEventListener('click', () => {
          SoundFX.click();
          activeIdx = Number(btn.dataset.fidx);
          stepShown = 0;
          draw();
        });
      });

      const nextBtn = container.querySelector('#btnForgeNext');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          SoundFX.spell();
          stepShown++;
          draw();
        });
      }

      container.querySelectorAll('[data-pleft]').forEach(btn => {
        btn.addEventListener('click', () => {
          SoundFX.click();
          selectedLeft = btn.dataset.pleft;
          draw();
        });
      });

      container.querySelectorAll('[data-pright]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!selectedLeft) {
            const m = container.querySelector('#pairMsg');
            if (m) m.textContent = '⚠️ 請先點擊上排的算式，再點下排配對！';
            return;
          }
          if (selectedLeft === btn.dataset.pright) {
            matched.add(selectedLeft);
            selectedLeft = null;
            SoundFX.hit();
            if (matched.size === pairs.length && !rewarded) {
              rewarded = true;
              onReward(25, 10, '完成「簡記連連看」實驗！');
            }
            draw();
          } else {
            SoundFX.hurt();
            const m = container.querySelector('#pairMsg');
            if (m) m.innerHTML = '❌ 差一點！記得「除以一個數＝乘以倒數」，且負數的倒數還是負數喔！';
          }
        });
      });
    }
    draw();
  }

  /* ---------- 實驗室 2：數值代入魔法陣 (Stage 2) ---------- */
  function renderSubstitute(container, onReward) {
    const exprs = [
      {
        id: 'e1', name: M.e('−5' + M.v('x')), label: '迷思破解：−5x',
        vals: [
          { v: '2',  expanded: '(−5) × 2', res: '−10', myth: '⚠️ 注意！絕對不是直接把 2 貼上去寫成 −52！−5x 中間藏著乘號！' },
          { v: '−3', expanded: '(−5) × (−3)', res: '15', myth: '✨ 代入負數要加括號保護罩，負負得正變成 +15！' },
          { v: '0.4', expanded: '(−5) × 0.4', res: '−2', myth: '✨ 負數乘正小數得負數 −2。' }
        ]
      },
      {
        id: 'e2', name: M.e('15 − ' + M.frac('2', '3') + M.v('x')), label: '課本例 4：15 − (2/3)x',
        vals: [
          { v: '1/2', expanded: '15 − ' + M.frac('2', '3') + ' × ' + M.frac('1', '2') + ' = 15 − ' + M.frac('1', '3'), res: '14' + M.frac('2', '3'), myth: '✨ 先乘除後加減，2 與 2 約分後得 1/3！' },
          { v: '−2', expanded: '15 − ' + M.frac('2', '3') + ' × (−2) = 15 − (−' + M.frac('4', '3') + ')', res: '16' + M.frac('1', '3'), myth: '⚠️ 減去負數＝加上正數！所以是 15 + 4/3 = 16 又 1/3。' },
          { v: '6', expanded: '15 − ' + M.frac('2', '3') + ' × 6 = 15 − 4', res: '11', myth: '✨ 分母 3 和 6 先約分最輕鬆！' }
        ]
      },
      {
        id: 'e3', name: M.e(M.frac('3', '5') + M.v('x') + ' − 1'), label: '林百貨週年慶 (例 5)',
        vals: [
          { v: '300', expanded: M.frac('3', '5') + ' × 300 − 1 = 180 − 1', res: '179 元', myth: '🏬 課本例 5：原價 300 元的 T-shirt 週年慶只要 179 元！' },
          { v: '500', expanded: M.frac('3', '5') + ' × 500 − 1 = 300 − 1', res: '299 元', myth: '🏬 商家常見定價策略：打六折再減 1 元變成 299 元！' },
          { v: '1000', expanded: M.frac('3', '5') + ' × 1000 − 1 = 600 − 1', res: '599 元', myth: '🏬 先約分 1000 ÷ 5 = 200，再乘 3 減 1 = 599 元！' }
        ]
      }
    ];

    let curExpr = 0;
    let curVal = 0;
    let triedCount = 0;
    let rewarded = false;

    function draw() {
      const ex = exprs[curExpr];
      const vl = ex.vals[curVal];
      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-header">
            <h3>🔮 數值代入魔法陣（課本 P.172–173）</h3>
            <span class="lab-pill">互動觀察：隱形乘號現身＋負數括號保護罩</span>
          </div>

          <div class="sub-controls">
            <strong>步驟 1：選擇代數式</strong>
            ${exprs.map((e, i) => `
              <button class="sub-val-btn ${i === curExpr ? 'active' : ''}" data-ex="${i}">${e.label}</button>
            `).join('')}
          </div>

          <div class="sub-controls">
            <strong>步驟 2：投入 ${M.v('x')} 的魔法數值</strong>
            ${ex.vals.map((v, i) => `
              <button class="sub-val-btn ${i === curVal ? 'active' : ''}" data-vl="${i}">${M.v('x')} = ${v.v}</button>
            `).join('')}
          </div>

          <div class="magic-circle-box">
            <div style="font-size:0.86rem;color:#a5b4fc;font-weight:800;">✨ 代入運算光譜展開</div>
            <div class="sub-step-row">
              <div class="sub-token">
                <div style="font-size:0.75rem;color:#cbd5e1;">原代數式</div>
                <div>${ex.name}</div>
              </div>
              <div style="font-size:1.4rem;color:#38bdf8;">➜</div>
              <div class="sub-token">
                <div style="font-size:0.75rem;color:#cbd5e1;">代入 ${M.v('x')} = ${vl.v}（還原乘號）</div>
                <div>${M.e(vl.expanded)}</div>
              </div>
              <div style="font-size:1.4rem;color:#34d399;">＝</div>
              <div class="sub-token result">
                <div style="font-size:0.75rem;color:#a7f3d0;">代數式的值</div>
                <div>${M.e(vl.res)}</div>
              </div>
            </div>
            <div class="myth-alert">${vl.myth}</div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-ex]').forEach(btn => {
        btn.addEventListener('click', () => {
          SoundFX.click();
          curExpr = Number(btn.dataset.ex);
          curVal = 0;
          draw();
        });
      });

      container.querySelectorAll('[data-vl]').forEach(btn => {
        btn.addEventListener('click', () => {
          SoundFX.spell();
          curVal = Number(btn.dataset.vl);
          triedCount++;
          if (triedCount >= 3 && !rewarded) {
            rewarded = true;
            onReward(20, 8, '完成「數值代入魔法陣」探索！');
          }
          draw();
        });
      });
    }
    draw();
  }

  /* ---------- 實驗室 3：集點卡分類桌 + 課本 P.174 兔子謎題 (Stage 3) ---------- */
  function renderLikeTerms(container, onReward) {
    let subMode = 'cards'; // 'cards' | 'rabbit'

    // 集點卡挑戰資料
    const cardProblems = [
      {
        title: '課本 P.178 集點卡例題：x + 2 + 2x + 4',
        chips: [
          { id: 'c1', text: '+1x', type: 'x', val: 1 },
          { id: 'c2', text: '+2', type: 'c', val: 2 },
          { id: 'c3', text: '+2x', type: 'x', val: 2 },
          { id: 'c4', text: '+4', type: 'c', val: 4 }
        ]
      },
      {
        title: '課本 P.179 例 8(2)：6y − 8 − 4y − 5',
        chips: [
          { id: 'd1', text: '+6y', type: 'x', val: 6, vch: 'y' },
          { id: 'd2', text: '−8', type: 'c', val: -8 },
          { id: 'd3', text: '−4y', type: 'x', val: -4, vch: 'y' },
          { id: 'd4', text: '−5', type: 'c', val: -5 }
        ]
      },
      {
        title: '課本 P.179 隨堂(1)：2x − 5 − 4x + 1',
        chips: [
          { id: 'e1', text: '+2x', type: 'x', val: 2 },
          { id: 'e2', text: '−5', type: 'c', val: -5 },
          { id: 'e3', text: '−4x', type: 'x', val: -4 },
          { id: 'e4', text: '+1', type: 'c', val: 1 }
        ]
      }
    ];
    let pIdx = 0;
    let sortedIds = new Set();
    let cardRewarded = false;

    // 課本 P.174「猜猜我是誰」5x 同類項拼出兔子！
    // 6x5 格子設計，同類項剛好構成可愛兔子的兩隻長耳朵 + 頭 + 身體 + 尾巴！
    const rabbitGrid = [
      { t: '0.5', like: false },
      { t: M.frac('5' + M.v('x'), '−4'), like: true },
      { t: '3', like: false },
      { t: M.frac('−5', '4') + M.v('x'), like: true },
      { t: '4', like: false },
      { t: '6', like: false },

      { t: M.frac('3', '7'), like: false },
      { t: '4' + M.v('x'), like: true },
      { t: '2' + M.v('x'), like: true },
      { t: '7' + M.v('x'), like: true },
      { t: M.frac('2', '3'), like: false },
      { t: '0', like: false },

      { t: '−9', like: false },
      { t: '−3' + M.v('x'), like: true },
      { t: '0.7' + M.v('x'), like: true },
      { t: M.frac('3' + M.v('x'), '2'), like: true },
      { t: '0.9', like: false },
      { t: M.frac('5', '4'), like: false },

      { t: '0.2', like: false },
      { t: '0.2' + M.v('x'), like: true },
      { t: M.frac(M.v('x'), '2'), like: true },
      { t: '−3.6' + M.v('x'), like: true },
      { t: '|' + M.v('x') + '|', like: false, trap: '⚠️ 課本大陷阱！|x| 有絕對值符號，不是一元一次式中的 5x 同類項喔！' },
      { t: M.frac('−5', '8'), like: false },

      { t: '−1', like: false },
      { t: '−3', like: false },
      { t: M.frac('1', '3') + M.v('x'), like: true },
      { t: '−2' + M.v('x'), like: true },
      { t: '0.3', like: false },
      { t: '−6', like: false }
    ];
    const totalLike = rabbitGrid.filter(c => c.like).length;
    const foundRabbit = new Set();
    let rabbitMsg = '請點擊所有與 5x 為「同類項」的區塊（共 ' + totalLike + ' 塊），看看會浮現什麼動物！';
    let rabbitRewarded = false;

    function draw() {
      const prob = cardProblems[pIdx];
      const vch = prob.chips[0].vch || 'x';
      const xChips = prob.chips.filter(c => c.type === 'x' && sortedIds.has(c.id));
      const cChips = prob.chips.filter(c => c.type === 'c' && sortedIds.has(c.id));
      const sumX = xChips.reduce((s, c) => s + c.val, 0);
      const sumC = cChips.reduce((s, c) => s + c.val, 0);
      const allSorted = sortedIds.size === prob.chips.length;

      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-header">
            <h3>🧩 同類項廣場雙實驗室（課本 P.174 & P.178–179）</h3>
            <div class="sublab-tabs" style="margin:0;">
              <button class="sublab-btn ${subMode === 'cards' ? 'active' : ''}" data-sm="cards">🃏 集點卡同類項合併桌</button>
              <button class="sublab-btn ${subMode === 'rabbit' ? 'active' : ''}" data-sm="rabbit">🐰 猜猜我是誰（P.174 原題）</button>
            </div>
          </div>

          ${subMode === 'cards' ? `
            <div class="sub-controls">
              ${cardProblems.map((cp, i) => `
                <button class="sub-val-btn ${i === pIdx ? 'active' : ''}" data-cp="${i}">題目 ${i + 1}</button>
              `).join('')}
            </div>
            <p style="font-weight:800;color:#1e293b;margin:6px 0 10px;">${prob.title}</p>
            <div style="background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:12px;">
              <div style="font-size:0.84rem;color:#475569;margin-bottom:6px;">👇 點擊下方每一項（注意：<strong>連同前面的正負號一起分類！</strong>）：</div>
              <div>
                ${prob.chips.map(ch => sortedIds.has(ch.id) ? '' : `
                  <button class="term-chip" data-chip="${ch.id}">${ch.text}</button>
                `).join('') || '<span style="color:#059669;font-weight:800;">🎉 全部項都已歸位！</span>'}
              </div>
            </div>

            <div class="cards-arena">
              <div class="drop-bin bin-x">
                <div style="font-weight:900;color:#b91c1c;margin-bottom:6px;">📦 ${vch} 項收集盒（集點卡區）</div>
                <div>${xChips.map(c => `<span class="term-chip is-x">${c.text}</span>`).join('')}</div>
                <div style="margin-top:8px;font-weight:800;color:#991b1b;">
                  小計：${xChips.length ? M.e(sumX + M.v(vch)) : '（尚無項目）'}
                </div>
              </div>
              <div class="drop-bin bin-c">
                <div style="font-weight:900;color:#047857;margin-bottom:6px;">🪙 常數項收集盒（散點區）</div>
                <div>${cChips.map(c => `<span class="term-chip is-c">${c.text}</span>`).join('')}</div>
                <div style="margin-top:8px;font-weight:800;color:#065f46;">
                  小計：${cChips.length ? M.e(sumC >= 0 ? '+' + sumC : '−' + Math.abs(sumC)) : '（尚無項目）'}
                </div>
              </div>
            </div>

            ${allSorted ? `
              <div class="feedback-panel ok">
                <div class="fb-title">✨ 合併完成：${M.e(sumX + M.v(vch) + (sumC >= 0 ? ' + ' + sumC : ' − ' + Math.abs(sumC)))}</div>
                <div>兩盒分別是「${vch} 項」與「常數項」，因為不是同類項，化簡到此為止，<strong>不可以</strong>再把兩個數字加在一起喔！</div>
              </div>
            ` : ''}
          ` : `
            <div class="rabbit-puzzle-wrap">
              <div>
                <div style="font-weight:800;margin-bottom:8px;color:#831843;">
                  已找到同類項：${foundRabbit.size} / ${totalLike}
                </div>
                <div class="rabbit-grid">
                  ${rabbitGrid.map((cell, i) => `
                    <button class="r-cell ${foundRabbit.has(i) ? 'found' : ''}" data-rcell="${i}">
                      ${cell.t}
                    </button>
                  `).join('')}
                </div>
              </div>
              <div style="background:#fdf2f8;border:2px solid #f9a8d4;border-radius:14px;padding:16px;">
                <h4 style="margin:0 0 8px;color:#9d174d;">🎨 數學好好玩：猜猜我是誰？</h4>
                <p style="font-size:0.9rem;color:#334155;">規則：文字符號都是 ${M.v('x')} 且次數都是 1 的項，才是 ${M.e('5' + M.v('x'))} 的同類項！分數、小數、負數係數都算喔，但<strong>常數項</strong>和 <strong>|x|</strong> 不算！</p>
                <div id="rabbitMsgBox" style="background:#fff;border-radius:10px;padding:10px 12px;font-weight:700;color:#be185d;border:1px solid #fbcfe8;">
                  ${rabbitMsg}
                </div>
                ${foundRabbit.size === totalLike ? `
                  <div style="text-align:center;margin-top:12px;font-size:1.1rem;font-weight:900;color:#059669;">
                    <div style="font-size:3rem;">🐰</div>
                    答案揭曉：是一隻可愛的「兔子」！（課本 P.177 解答）
                  </div>
                ` : ''}
              </div>
            </div>
          `}
        </div>
      `;

      container.querySelectorAll('[data-sm]').forEach(b => {
        b.addEventListener('click', () => {
          SoundFX.click();
          subMode = b.dataset.sm;
          draw();
        });
      });

      container.querySelectorAll('[data-cp]').forEach(b => {
        b.addEventListener('click', () => {
          SoundFX.click();
          pIdx = Number(b.dataset.cp);
          sortedIds = new Set();
          draw();
        });
      });

      container.querySelectorAll('[data-chip]').forEach(b => {
        b.addEventListener('click', () => {
          SoundFX.spell();
          sortedIds.add(b.dataset.chip);
          if (sortedIds.size === prob.chips.length && !cardRewarded) {
            cardRewarded = true;
            onReward(20, 8, '完成「集點卡同類項合併」實驗！');
          }
          draw();
        });
      });

      container.querySelectorAll('[data-rcell]').forEach(b => {
        b.addEventListener('click', () => {
          const idx = Number(b.dataset.rcell);
          const cell = rabbitGrid[idx];
          if (foundRabbit.has(idx)) return;
          if (cell.like) {
            foundRabbit.add(idx);
            SoundFX.hit();
            if (foundRabbit.size === totalLike) {
              rabbitMsg = '🎉 全部 13 塊 5x 同類項都著色完成！隱藏神獸「兔子」現身啦！';
              if (!rabbitRewarded) {
                rabbitRewarded = true;
                onReward(35, 15, '解開 P.174 兔子謎題！');
              }
            } else {
              rabbitMsg = `✅ 太棒了！它就是 5x 的同類項（還剩 ${totalLike - foundRabbit.size} 塊）`;
            }
            draw();
          } else {
            SoundFX.hurt();
            b.classList.add('wrong-flash');
            rabbitMsg = cell.trap || '❌ 這一格是純數字（常數項），沒有文字符號 x，不是 5x 的同類項喔！';
            const box = container.querySelector('#rabbitMsgBox');
            if (box) box.textContent = rabbitMsg;
            setTimeout(() => b.classList.remove('wrong-flash'), 400);
          }
        });
      });
    }
    draw();
  }

  /* ---------- 實驗室 4：分配律發射器 + 例 12 雙解法通分儀 (Stage 4) ---------- */
  function renderBrackets(container, onReward) {
    let subMode = 'dist'; // 'dist' | 'frac'
    const distCases = [
      {
        title: '例 9(2)：−(4x − 3)',
        outer: '−1', t1: '4x', t2: '−3',
        arrow1: '(−1) × 4x = −4x',
        arrow2: '(−1) × (−3) = +3  ⚡負負得正！',
        final: M.e('−4' + M.v('x') + ' + 3')
      },
      {
        title: '例 10(2)：−3(−12x − 5)',
        outer: '−3', t1: '−12x', t2: '−5',
        arrow1: '(−3) × (−12x) = +36x',
        arrow2: '(−3) × (−5) = +15  ⚡兩項都要乘且變號！',
        final: M.e('36' + M.v('x') + ' + 15')
      },
      {
        title: '隨堂：−2(x − 20)',
        outer: '−2', t1: 'x', t2: '−20',
        arrow1: '(−2) × x = −2x',
        arrow2: '(−2) × (−20) = +40  ⚡別漏乘 −20！',
        final: M.e('−2' + M.v('x') + ' + 40')
      }
    ];
    let dIdx = 0;
    let arrowsFired = 0;
    let fracStep = 1;
    let testX = 21;
    let rewarded = false;

    function draw() {
      const dc = distCases[dIdx];
      const valM1 = ((testX - 6) / 15).toFixed(2);
      const valM2 = (testX / 15 - 2 / 5).toFixed(2);

      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-header">
            <h3>🏹 分配律彩虹發射器 ＆ 例 12 通分對照儀（課本 P.180–182）</h3>
            <div class="sublab-tabs" style="margin:0;">
              <button class="sublab-btn ${subMode === 'dist' ? 'active' : ''}" data-bm="dist">🌈 分配律雙箭頭</button>
              <button class="sublab-btn ${subMode === 'frac' ? 'active' : ''}" data-bm="frac">⚖️ 例 12 雙解法與動動腦驗證</button>
            </div>
          </div>

          ${subMode === 'dist' ? `
            <div class="sub-controls">
              ${distCases.map((c, i) => `
                <button class="sub-val-btn ${i === dIdx ? 'active' : ''}" data-di="${i}">${c.title}</button>
              `).join('')}
            </div>

            <div class="dist-stage">
              <svg class="dist-arc-svg" viewBox="0 0 520 110">
                <!-- 第一道彩虹箭頭 -->
                <path d="M 118 76 Q 195 14 272 68" fill="none" stroke="${arrowsFired >= 1 ? '#38bdf8' : '#334155'}" stroke-width="4" stroke-dasharray="${arrowsFired >= 1 ? '0' : '6 6'}" />
                <polygon points="276,72 262,69 270,58" fill="${arrowsFired >= 1 ? '#38bdf8' : '#334155'}" />
                <!-- 第二道彩虹箭頭 -->
                <path d="M 118 76 Q 260 -12 396 68" fill="none" stroke="${arrowsFired >= 2 ? '#fbbf24' : '#334155'}" stroke-width="4" stroke-dasharray="${arrowsFired >= 2 ? '0' : '6 6'}" />
                <polygon points="400,72 386,69 394,58" fill="${arrowsFired >= 2 ? '#fbbf24' : '#334155'}" />

                <text x="115" y="96" fill="#f472b6" font-size="26" font-weight="900" text-anchor="middle">${dc.outer}</text>
                <text x="180" y="96" fill="#94a3b8" font-size="28" font-weight="700" text-anchor="middle">(</text>
                <text x="275" y="96" fill="#7dd3fc" font-size="26" font-weight="900" text-anchor="middle">${dc.t1}</text>
                <text x="395" y="96" fill="#fde047" font-size="26" font-weight="900" text-anchor="middle">${dc.t2}</text>
                <text x="456" y="96" fill="#94a3b8" font-size="28" font-weight="700" text-anchor="middle">)</text>
              </svg>

              <div style="display:flex;justify-content:center;gap:10px;margin:10px 0;">
                <button class="btn-primary" id="btnFire1">🎯 射出第 1 箭（乘第 1 項）</button>
                <button class="btn-secondary" id="btnFire2">⚡ 射出第 2 箭（乘常數項）</button>
              </div>

              <div style="display:grid;gap:8px;margin-top:12px;">
                ${arrowsFired >= 1 ? `<div class="forge-step" style="border-left-color:#38bdf8;">第 1 箭：${dc.arrow1}</div>` : ''}
                ${arrowsFired >= 2 ? `
                  <div class="forge-step" style="border-left-color:#fbbf24;">第 2 箭：${dc.arrow2}</div>
                  <div class="forge-step" style="border-left-color:#34d399;">✅ 完整展開結果 = ${dc.final}</div>
                ` : ''}
              </div>
            </div>
          ` : `
            <p style="margin-top:0;font-weight:800;">課本 P.182 例 12：化簡 ${M.e(M.frac(M.v('x') + ' − 3', '6') + ' − ' + M.frac(M.v('x') + ' − 1', '10'))}</p>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <button class="btn-primary" id="btnFracNext">${fracStep < 4 ? '▶ 展開下一步對照 (' + fracStep + '/4)' : '🔄 重新從第 1 步演示'}</button>
              <span style="font-size:0.86rem;color:#475569;">同時觀察兩種解法的異同！</span>
            </div>

            <div class="dual-method-grid">
              <div class="method-card">
                <h4 style="margin:0;color:#1d4ed8;">方法一：先通分合併（推薦最不易漏括號）</h4>
                <div class="method-step ${fracStep >= 1 ? 'shown' : ''}">1. 通分成同分母 30（分子記得加括號！）：<br>${M.e(M.frac('5(' + M.v('x') + ' − 3) − 3(' + M.v('x') + ' − 1)', '30'))}</div>
                <div class="method-step ${fracStep >= 2 ? 'shown' : ''}">2. 展開分配律（注意 −3 × (−1) = +3）：<br>${M.e(M.frac('5' + M.v('x') + ' − 15 − 3' + M.v('x') + ' + 3', '30'))}</div>
                <div class="method-step ${fracStep >= 3 ? 'shown' : ''}">3. 合併分子同類項：<br>${M.e(M.frac('2' + M.v('x') + ' − 12', '30'))}</div>
                <div class="method-step ${fracStep >= 4 ? 'shown' : ''}" style="border-left-color:#10b981;">4. 分子每項與分母同除 2 約分：<br><strong>${M.e(M.frac(M.v('x') + ' − 6', '15'))}</strong></div>
              </div>
              <div class="method-card">
                <h4 style="margin:0;color:#7c3aed;">方法二：先拆項再各自合併</h4>
                <div class="method-step ${fracStep >= 1 ? 'shown' : ''}">1. 拆開分數（減號後加括號！）：<br>${M.e(M.frac(M.v('x'), '6') + ' − ' + M.frac('3', '6') + ' − (' + M.frac(M.v('x'), '10') + ' − ' + M.frac('1', '10') + ')')}</div>
                <div class="method-step ${fracStep >= 2 ? 'shown' : ''}">2. 去括號變號，同類項靠攏：<br>${M.e(M.frac(M.v('x'), '6') + ' − ' + M.frac(M.v('x'), '10') + ' − ' + M.frac('3', '6') + ' + ' + M.frac('1', '10'))}</div>
                <div class="method-step ${fracStep >= 3 ? 'shown' : ''}">3. 通分成同分母 30：<br>${M.e(M.frac('5' + M.v('x') + ' − 3' + M.v('x'), '30') + ' + ' + M.frac('−15 + 3', '30') + ' = ' + M.frac('2' + M.v('x'), '30') + ' − ' + M.frac('12', '30'))}</div>
                <div class="method-step ${fracStep >= 4 ? 'shown' : ''}" style="border-left-color:#10b981;">4. 各自約分：<br><strong>${M.e(M.frac(M.v('x'), '15') + ' − ' + M.frac('2', '5'))}</strong></div>
              </div>
            </div>

            <div style="margin-top:14px;background:#fffbeb;border:2px solid #fcd34d;border-radius:12px;padding:14px;">
              <div style="font-weight:900;color:#92400e;">🧪 課本動動腦即時驗證器：拖動 ${M.v('x')} 看看兩式的值是否永遠相等！</div>
              <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:8px;">
                <label style="font-weight:800;">設定 ${M.v('x')} = <span id="txOut">${testX}</span></label>
                <input type="range" id="txSlider" min="-24" max="51" step="3" value="${testX}" style="width:200px;" />
                <span>方法一的值：<strong>${valM1}</strong></span>
                <span>方法二的值：<strong>${valM2}</strong></span>
                <span style="color:#059669;font-weight:900;">✅ 永遠完全相等！</span>
              </div>
            </div>
          `}
        </div>
      `;

      container.querySelectorAll('[data-bm]').forEach(b => {
        b.addEventListener('click', () => {
          SoundFX.click();
          subMode = b.dataset.bm;
          draw();
        });
      });

      container.querySelectorAll('[data-di]').forEach(b => {
        b.addEventListener('click', () => {
          SoundFX.click();
          dIdx = Number(b.dataset.di);
          arrowsFired = 0;
          draw();
        });
      });

      const f1 = container.querySelector('#btnFire1');
      if (f1) f1.addEventListener('click', () => {
        SoundFX.spell();
        arrowsFired = Math.max(arrowsFired, 1);
        draw();
      });

      const f2 = container.querySelector('#btnFire2');
      if (f2) f2.addEventListener('click', () => {
        SoundFX.hit();
        arrowsFired = 2;
        if (!rewarded) {
          rewarded = true;
          onReward(25, 10, '掌握「分配律雙箭頭」實驗！');
        }
        draw();
      });

      const fn = container.querySelector('#btnFracNext');
      if (fn) fn.addEventListener('click', () => {
        SoundFX.spell();
        fracStep = fracStep < 4 ? fracStep + 1 : 1;
        draw();
      });

      const sl = container.querySelector('#txSlider');
      if (sl) sl.addEventListener('input', () => {
        testX = Number(sl.value);
        draw();
      });
    }
    draw();
  }

  /* ---------- 實驗室 5：披薩派對與撲滿模擬器 (Stage 5) ---------- */
  function renderPizza(container, onReward) {
    let priceX = 250;
    let coinsX = 40;
    let rewarded = false;

    function draw() {
      const totalPizza = 6 * priceX + 4 * (priceX + 75);
      const perPerson = totalPizza / 10;
      const coin5Count = coinsX - 32;
      const coinTotal = 5 * coin5Count + 320;
      const planePrice = coinTotal / 5;

      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-header">
            <h3>🍕 披薩派對 ＆ 🐷 撲滿硬幣化簡模擬器（課本 P.183）</h3>
            <span class="lab-pill">感受化簡的威力：原式計算 vs 化簡後秒算！</span>
          </div>

          <div class="dual-method-grid" style="margin-top:0;">
            <div class="method-card" style="background:#fffbeb;border-color:#fcd34d;">
              <h4 style="margin:0 0 8px;color:#92400e;">🍕 課本例 13：小妍的披薩派對</h4>
              <p style="font-size:0.88rem;margin:0 0 10px;">夏威夷 6 個（每個 ${M.v('x')} 元）＋ 墨西哥 4 個（每個 ${M.e(M.v('x') + ' + 75')} 元），10 人平分。</p>
              <label style="font-weight:800;">調整夏威夷單價 ${M.v('x')} = <strong>${priceX}</strong> 元</label><br>
              <input type="range" id="slPizza" min="150" max="450" step="10" value="${priceX}" style="width:100%;margin:8px 0;" />
              <div class="example-box" style="background:#fff;">
                • 化簡前總價：${M.e('6(' + priceX + ') + 4(' + (priceX + 75) + ') = ' + totalPizza)} 元<br>
                • 化簡後總價：${M.e('10' + M.v('x') + ' + 300 = ' + totalPizza)} 元<br>
                • <strong>每人平均（化簡為 ${M.e(M.v('x') + ' + 30')}）</strong>：<strong style="color:#d97706;font-size:1.15rem;">${perPerson} 元</strong>
              </div>
            </div>

            <div class="method-card" style="background:#fdf2f8;border-color:#f9a8d4;">
              <h4 style="margin:0 0 8px;color:#9d174d;">🐷 課本隨堂：小豬撲滿買模型飛機</h4>
              <p style="font-size:0.88rem;margin:0 0 10px;">5 元、10 元硬幣共 ${M.v('x')} 個，10 元有 32 個，剛好買 5 臺模型飛機。</p>
              <label style="font-weight:800;">調整硬幣總數 ${M.v('x')} = <strong>${coinsX}</strong> 個（5元有 ${coin5Count} 個）</label><br>
              <input type="range" id="slCoin" min="34" max="80" step="2" value="${coinsX}" style="width:100%;margin:8px 0;" />
              <div class="example-box" style="background:#fff;border-left-color:#ec4899;">
                • 撲滿總金額（${M.e('5' + M.v('x') + ' + 160')}）：<strong>${coinTotal} 元</strong><br>
                • <strong>每臺模型飛機（化簡為 ${M.e(M.v('x') + ' + 32')}）</strong>：<strong style="color:#be185d;font-size:1.15rem;">${planePrice} 元</strong>
              </div>
            </div>
          </div>
        </div>
      `;

      const pSl = container.querySelector('#slPizza');
      const cSl = container.querySelector('#slCoin');
      const triggerReward = () => {
        if (!rewarded) {
          rewarded = true;
          onReward(20, 8, '完成「生活應用化簡模擬器」探索！');
        }
      };
      if (pSl) pSl.addEventListener('input', () => { priceX = Number(pSl.value); triggerReward(); draw(); });
      if (cSl) cSl.addEventListener('input', () => { coinsX = Number(cSl.value); triggerReward(); draw(); });
    }
    draw();
  }

  return {
    mount(type, container, onReward) {
      if (type === 'forge') return renderForge(container, onReward);
      if (type === 'substitute') return renderSubstitute(container, onReward);
      if (type === 'liketerms') return renderLikeTerms(container, onReward);
      if (type === 'brackets') return renderBrackets(container, onReward);
      if (type === 'pizza') return renderPizza(container, onReward);
    }
  };
})();
