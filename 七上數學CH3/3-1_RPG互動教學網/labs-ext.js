/* =========================================================
   3-2 與 3-3 專屬七大互動數學教具實驗室
   ========================================================= */

const LabsExt = (() => {
  /* ---------- 實驗室 6：等臂天平實驗室 (3-2 Stage 6, P.190-191) ---------- */
  function renderBalance(container, onReward) {
    // 預設方程式：2x + 5 = 9（解 x = 2）
    let leftX = 2, leftC = 5, rightC = 9;
    let tilt = 0; // 0 平衡, -12 左傾, 12 右傾
    let log = ['初始平衡狀態：左盤 2x + 5 公克 ＝ 右盤 9 公克（方程式：2x + 5 = 9）'];
    let rewarded = false;

    function reset() {
      leftX = 2; leftC = 5; rightC = 9; tilt = 0;
      log = ['已重置天平：2x + 5 = 9（目標：利用等量公理讓左盤只剩 1 個 x！）'];
      draw();
    }

    function draw() {
      const solved = leftX === 1 && leftC === 0 && tilt === 0;
      const exprL = `${leftX === 1 ? '' : leftX}${M.v('x')}${leftC > 0 ? ' + ' + leftC : leftC < 0 ? ' − ' + Math.abs(leftC) : ''}`;
      const exprR = `${rightC}`;

      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-header">
            <h3>⚖️ 等臂天平實驗室（課本 P.190–191 等量公理）</h3>
            <span class="lab-pill">目標：操作四大等量公理，讓左盤只剩 1 個 x！</span>
          </div>

          <div class="scale-stage">
            <div style="font-size:1.3rem;font-weight:900;margin-bottom:8px;">
              目前狀態：${M.e(exprL + (tilt === 0 ? ' ＝ ' : ' ≠ ') + exprR)}
              ${solved ? '<span style="color:#059669;margin-left:10px;">🎉 解出 x = 2！</span>' : ''}
            </div>

            <svg class="scale-svg" viewBox="0 0 560 195">
              <!-- 底座三角形 -->
              <polygon points="280,126 244,185 316,185" fill="#2563eb" stroke="#1e3a8a" stroke-width="3" />
              <circle cx="280" cy="128" r="8" fill="#fbbf24" stroke="#1e3a8a" stroke-width="2" />

              <!-- 橫桿與左右秤盤 -->
              <g class="scale-beam" style="transform: rotate(${tilt}deg);">
                <line x1="90" y1="128" x2="470" y2="128" stroke="#334155" stroke-width="7" stroke-linecap="round" />
                <!-- 左盤 -->
                <rect x="44" y="106" width="136" height="14" rx="6" fill="#94a3b8" />
                <text x="112" y="96" text-anchor="middle" font-size="16" font-weight="900" fill="#1d4ed8">
                  ${'🟧'.repeat(Math.min(4, Math.max(0, leftX)))} ${leftX}x ${leftC > 0 ? '+ ' + leftC + 'g' : ''}
                </text>
                <!-- 右盤 -->
                <rect x="380" y="106" width="136" height="14" rx="6" fill="#94a3b8" />
                <text x="448" y="96" text-anchor="middle" font-size="16" font-weight="900" fill="#b45309">
                  ⚖️ ${rightC}g
                </text>
              </g>
            </svg>

            <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:10px;">
              <button class="btn-primary" id="scSub5">[−] 等量減法：兩邊同減 5</button>
              <button class="btn-emerald" id="scDiv2">[÷] 等量除法：兩邊同除以 2</button>
              <button class="btn-secondary" id="scAdd10">[+] 等量加法：兩邊同加 10</button>
              <button class="btn-ghost" id="scMul3">[×] 等量乘法：兩邊同乘 3</button>
              <button class="btn-ghost" style="border-color:#ef4444;color:#dc2626;" id="scBad">⚠️ 只減左邊 5（測試失衡）</button>
              <button class="btn-ghost" id="scReset">🔄 重置天平</button>
            </div>
          </div>

          <div class="example-box" style="margin-top:12px;">
            <strong>📜 天平操作紀錄：</strong>
            <ul style="margin:6px 0 0;padding-left:20px;">
              ${log.slice(-4).map(l => `<li>${l}</li>`).join('')}
            </ul>
          </div>
        </div>
      `;

      container.querySelector('#scSub5').addEventListener('click', () => {
        if (tilt !== 0) { reset(); return; }
        SoundFX.spell();
        leftC -= 5; rightC -= 5;
        log.push(`【等量減法公理】兩邊同減 5 → 保持平衡！目前：${leftX}x ${leftC >= 0 ? (leftC ? '+ ' + leftC : '') : '− ' + Math.abs(leftC)} = ${rightC}`);
        checkWin(); draw();
      });

      container.querySelector('#scDiv2').addEventListener('click', () => {
        if (tilt !== 0) { reset(); return; }
        if (leftX % 2 !== 0 || leftC % 2 !== 0 || rightC % 2 !== 0) {
          SoundFX.hurt();
          log.push('💡 提示：目前左盤還有 +5（奇數），建議先「兩邊同減 5」把常數消掉再同除以 2 喔！');
          draw(); return;
        }
        SoundFX.hit();
        leftX /= 2; leftC /= 2; rightC /= 2;
        log.push(`【等量除法公理】兩邊同除以 2 → 保持平衡！目前：${leftX}x = ${rightC}`);
        checkWin(); draw();
      });

      container.querySelector('#scAdd10').addEventListener('click', () => {
        if (tilt !== 0) { reset(); return; }
        SoundFX.click();
        leftC += 10; rightC += 10;
        log.push(`【等量加法公理】兩邊同加 10 → 天平依然平衡！`);
        draw();
      });

      container.querySelector('#scMul3').addEventListener('click', () => {
        if (tilt !== 0) { reset(); return; }
        SoundFX.click();
        leftX *= 3; leftC *= 3; rightC *= 3;
        log.push(`【等量乘法公理】兩邊同乘 3（注意左盤每一項都要變 3 倍！）→ 天平依然平衡！`);
        draw();
      });

      container.querySelector('#scBad').addEventListener('click', () => {
        SoundFX.hurt();
        leftC -= 5;
        tilt = 14;
        log.push('❌ 警告！只拿走左邊 5g 而右邊沒動，天平向右傾斜失衡，等號不再成立！（請按重置）');
        draw();
      });

      container.querySelector('#scReset').addEventListener('click', () => { SoundFX.click(); reset(); });

      function checkWin() {
        if (leftX === 1 && leftC === 0 && tilt === 0 && !rewarded) {
          rewarded = true;
          onReward(25, 10, '成功用等量公理解出天平 x = 2！');
        }
      }
    }
    draw();
  }

  /* ---------- 實驗室 7：移項傳送門 + P.197 數謎 (3-2 Stage 7) ---------- */
  function renderTranspose(container, onReward) {
    let mode = 'portal'; // 'portal' | 'puzzle'
    const cases = [
      {
        title: '例 6：5x = 2x + 6（等量 vs 移項）',
        steps: [
          { note: '原方程式', eq: M.e('5' + M.v('x') + ' = ' + M.hx('2x') + ' + 6') },
          { note: '將 +2x 跨過等號移到左邊 → 變號為 −2x', eq: M.e('5' + M.v('x') + ' ' + M.hs('− 2x') + ' = 6') },
          { note: '合併同類項', eq: M.e('3' + M.v('x') + ' = 6') },
          { note: '×3 移到右邊 → 變成 ÷3，解出 x = 2！（驗算：左 10 = 右 10 ✅）', eq: M.e(M.v('x') + ' = ' + M.frac('6', '3') + ' = 2') }
        ]
      },
      {
        title: '例 7：4x + 5 = 7x + 17',
        steps: [
          { note: '原方程式（兩邊都有未知數與常數）', eq: M.e('4' + M.v('x') + ' ' + M.hc('+ 5') + ' = ' + M.hx('7x') + ' + 17') },
          { note: '雙向移項：7x → −7x，+5 → −5', eq: M.e('4' + M.v('x') + ' − 7' + M.v('x') + ' = 17 − 5') },
          { note: '兩邊分別化簡', eq: M.e('−3' + M.v('x') + ' = 12') },
          { note: '×(−3) 移到右邊變 ÷(−3)（注意：除數的負號不變！），得 x = −4', eq: M.e(M.v('x') + ' = ' + M.frac('12', '−3') + ' = −4') }
        ]
      },
      {
        title: '例 4：x / 7 = −3（除變乘）',
        steps: [
          { note: '原方程式（x/7 就是 x ÷ 7）', eq: M.e(M.frac(M.v('x'), '7') + ' = −3') },
          { note: '把 ÷7 移到等號右邊變成 ×7', eq: M.e(M.v('x') + ' = (−3) × 7') },
          { note: '計算化簡', eq: M.e(M.v('x') + ' = −21') }
        ]
      }
    ];
    let cIdx = 0, step = 1;

    // 課本 P.197 數謎：將 1, 4, 5, 6, 7 填入 5 個空格
    // 答案：s0=6, s1=1, s2=4, s3=5, s4=7
    const pool = [1, 4, 5, 6, 7];
    const slots = { s0: null, s1: null, s2: null, s3: null, s4: null };
    let pickedNum = 6;
    let puzRewarded = false;

    function draw() {
      const cur = cases[cIdx];
      const allFilled = Object.values(slots).every(v => v !== null);
      const r1Ok = slots.s0 !== null && slots.s0 / 2 === 3;
      const r2Ok = slots.s1 !== null && slots.s2 !== null && slots.s3 !== null && (slots.s1 + slots.s2 === slots.s3);
      const c1Ok = slots.s0 !== null && slots.s1 !== null && slots.s4 !== null && (slots.s0 + slots.s1 === slots.s4);
      const c2Ok = slots.s2 !== null && (2 * slots.s2 === 8);
      const puzSolved = allFilled && r1Ok && r2Ok && c1Ok && c2Ok;

      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-header">
            <h3>🌀 移項傳送門 ＆ 課本 P.197「數謎」遊戲</h3>
            <div class="sublab-tabs" style="margin:0;">
              <button class="sublab-btn ${mode === 'portal' ? 'active' : ''}" data-tm="portal">🌀 移項變號演示</button>
              <button class="sublab-btn ${mode === 'puzzle' ? 'active' : ''}" data-tm="puzzle">🔢 P.197 數學好好玩：數謎</button>
            </div>
          </div>

          ${mode === 'portal' ? `
            <div class="sub-controls">
              ${cases.map((c, i) => `<button class="sub-val-btn ${i === cIdx ? 'active' : ''}" data-ci="${i}">${c.title}</button>`).join('')}
            </div>
            <div class="forge-chamber">
              ${cur.steps.slice(0, step).map((st, idx) => `
                <div class="forge-step" style="border-left-color:${idx === cur.steps.length - 1 ? '#34d399' : '#38bdf8'};">
                  <div style="font-size:0.82rem;color:#cbd5e1;">步驟 ${idx + 1}：${st.note}</div>
                  <div>${st.eq}</div>
                </div>
              `).join('')}
              <div>
                <button class="btn-secondary" id="btnTrNext">
                  ${step < cur.steps.length ? '✨ 啟動下一步移項傳送門' : '🔄 重播移項步驟'}
                </button>
              </div>
            </div>
          ` : `
            <p style="margin-top:0;font-weight:700;">課本 P.197 數謎：將 <strong>1、4、5、6、7</strong> 不重複填入下方 5 個黃色空格，使每一直行與每一橫列運算都成立！</p>
            <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <span style="align-self:center;font-weight:800;">先點選數字：</span>
              ${pool.map(n => {
                const used = Object.values(slots).includes(n);
                return `<button class="sub-val-btn ${pickedNum === n ? 'active' : ''}" data-pnum="${n}" style="${used ? 'opacity:0.45;' : ''}">${n}</button>`;
              }).join('')}
              <button class="btn-ghost" id="btnPuzClear">🔄 清空重填</button>
            </div>

            <div class="numpuzzle-grid">
              <button class="np-cell slot ${slots.s0 ? 'filled' : ''} ${puzSolved ? 'ok' : ''}" data-slot="s0">${slots.s0 ?? '?'}</button>
              <div class="np-cell op">÷</div>
              <div class="np-cell fixed">2</div>
              <div class="np-cell op">=</div>
              <div class="np-cell fixed">3</div>

              <div class="np-cell op">+</div>
              <div class="np-cell block"></div>
              <div class="np-cell op">×</div>
              <div class="np-cell block"></div>
              <div class="np-cell block"></div>

              <button class="np-cell slot ${slots.s1 ? 'filled' : ''} ${puzSolved ? 'ok' : ''}" data-slot="s1">${slots.s1 ?? '?'}</button>
              <div class="np-cell op">+</div>
              <button class="np-cell slot ${slots.s2 ? 'filled' : ''} ${puzSolved ? 'ok' : ''}" data-slot="s2">${slots.s2 ?? '?'}</button>
              <div class="np-cell op">=</div>
              <button class="np-cell slot ${slots.s3 ? 'filled' : ''} ${puzSolved ? 'ok' : ''}" data-slot="s3">${slots.s3 ?? '?'}</button>

              <div class="np-cell op">=</div>
              <div class="np-cell block"></div>
              <div class="np-cell op">=</div>
              <div class="np-cell block"></div>
              <div class="np-cell block"></div>

              <button class="np-cell slot ${slots.s4 ? 'filled' : ''} ${puzSolved ? 'ok' : ''}" data-slot="s4">${slots.s4 ?? '?'}</button>
              <div class="np-cell block"></div>
              <div class="np-cell fixed">8</div>
              <div class="np-cell block"></div>
              <div class="np-cell block"></div>
            </div>

            <div style="text-align:center;font-weight:800;margin-top:8px;color:${puzSolved ? '#059669' : '#475569'};">
              ${puzSolved
                ? '🎉 數謎破關！6÷2=3、2×4=8、6+1=7、1+4=5 全部正確！（課本 P.199 解答）'
                : '💡 推理提示：先從「□ ÷ 2 = 3」和「2 × □ = 8」反推最快喔！'}
            </div>
          `}
        </div>
      `;

      container.querySelectorAll('[data-tm]').forEach(b => b.addEventListener('click', () => { SoundFX.click(); mode = b.dataset.tm; draw(); }));
      container.querySelectorAll('[data-ci]').forEach(b => b.addEventListener('click', () => { SoundFX.click(); cIdx = Number(b.dataset.ci); step = 1; draw(); }));
      const next = container.querySelector('#btnTrNext');
      if (next) next.addEventListener('click', () => { SoundFX.spell(); step = step < cur.steps.length ? step + 1 : 1; draw(); });

      container.querySelectorAll('[data-pnum]').forEach(b => b.addEventListener('click', () => { SoundFX.click(); pickedNum = Number(b.dataset.pnum); draw(); }));
      container.querySelectorAll('[data-slot]').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.slot;
        SoundFX.spell();
        // 若該數字已在其他格，先清空舊格
        for (const sk in slots) if (slots[sk] === pickedNum) slots[sk] = null;
        slots[k] = pickedNum;
        const okNow = slots.s0 === 6 && slots.s1 === 1 && slots.s2 === 4 && slots.s3 === 5 && slots.s4 === 7;
        if (okNow && !puzRewarded) {
          puzRewarded = true;
          onReward(30, 12, '解開 P.197 數謎推理遊戲！');
        }
        draw();
      }));
      const clr = container.querySelector('#btnPuzClear');
      if (clr) clr.addEventListener('click', () => { SoundFX.click(); for (const sk in slots) slots[sk] = null; draw(); });
    }
    draw();
  }

  /* ---------- 實驗室 8：去分母掃描器 vs 3-1 化簡對照 (3-2 Stage 8, P.199 & P.202) ---------- */
  function renderClearFrac(container, onReward) {
    const cases = [
      {
        title: '例 9(2)：7x/5 − (4x−5)/3 = 1',
        lcm: 15,
        orig: M.e(M.frac('7' + M.v('x'), '5') + ' − ' + M.frac('4' + M.v('x') + ' − 5', '3') + ' = ' + M.hs('1')),
        mul: M.e('(' + M.frac('7' + M.v('x'), '5') + ' − ' + M.frac('4' + M.v('x') + ' − 5', '3') + ') × 15 = ' + M.hs('1 × 15')),
        clean: M.e('3(7' + M.v('x') + ') − 5(4' + M.v('x') + ' − 5) = 15'),
        solve: M.e('21' + M.v('x') + ' − 20' + M.v('x') + ' + 25 = 15  ➜  ' + M.v('x') + ' = −10'),
        tip: '⚡ 兩大必看重點：(1) 右邊的 1 也要乘以 15 變 15！(2) −5(4x − 5) 展開負負得正為 +25！'
      },
      {
        title: 'P.202 挑錯原題：(x+3)/2 = (x−1)/3 + 2',
        lcm: 6,
        orig: M.e(M.frac(M.v('x') + ' + 3', '2') + ' = ' + M.frac(M.v('x') + ' − 1', '3') + ' + ' + M.hs('2')),
        mul: M.e(M.frac(M.v('x') + ' + 3', '2') + ' × 6 = ' + M.frac(M.v('x') + ' − 1', '3') + ' × 6 + ' + M.hs('2 × 6')),
        clean: M.e('3(' + M.v('x') + ' + 3) = 2(' + M.v('x') + ' − 1) + ' + M.hs('12')),
        solve: M.e('3' + M.v('x') + ' + 9 = 2' + M.v('x') + ' + 10  ➜  ' + M.v('x') + ' = 1'),
        tip: '⚠️ 85% 學生會像小翊一樣忘記把「+2」乘以 6（寫成 +2 而不是 +12）！去分母光束必須照到等號兩邊的「每一項」！'
      }
    ];
    let idx = 0, stage = 0, rewarded = false;

    function draw() {
      const c = cases[idx];
      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-header">
            <h3>⚡ 去分母同乘光束儀（課本 P.199 例 9 ＆ P.202）</h3>
            <span class="lab-pill">解方程式專屬絕招：等號兩邊「每一項」同乘最小公倍數！</span>
          </div>

          <div class="sub-controls">
            ${cases.map((it, i) => `<button class="sub-val-btn ${i === idx ? 'active' : ''}" data-cfi="${i}">${it.title}</button>`).join('')}
          </div>

          <div class="forge-chamber">
            <div class="forge-step" style="border-left-color:#fbbf24;">
              <div style="font-size:0.8rem;color:#cbd5e1;">原方程式（最小公倍數 LCM = ${c.lcm}）</div>
              <div>${c.orig}</div>
            </div>
            ${stage >= 1 ? `<div class="forge-step"><div style="font-size:0.8rem;color:#cbd5e1;">步驟 1：等號兩邊「每一項」同乘 ${c.lcm}（含整數項！）</div><div>${c.mul}</div></div>` : ''}
            ${stage >= 2 ? `<div class="forge-step"><div style="font-size:0.8rem;color:#cbd5e1;">步驟 2：約分去分母（分子多項務必留括號！）</div><div>${c.clean}</div></div>` : ''}
            ${stage >= 3 ? `<div class="forge-step" style="border-left-color:#34d399;"><div style="font-size:0.8rem;color:#a7f3d0;">步驟 3：去括號、移項解出未知數</div><div>${c.solve}</div></div>` : ''}
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <button class="btn-secondary" id="btnCfNext">${stage < 3 ? '⚡ 啟動下一步去分母光束' : '🔄 重新掃描'}</button>
              <span style="font-size:0.86rem;color:#fde68a;">${c.tip}</span>
            </div>
          </div>

          <div class="hint-callout" style="margin-top:14px;">
            <strong>🚨 3-1 vs 3-2 終極分水嶺：</strong>
            「3-1 化簡代數式」<strong>沒有等號</strong>，只能通分，<strong>絕不能</strong>同乘把分母消掉！
            「3-2 解方程式」<strong>有等號</strong>，依等量乘法公理才能兩邊同乘公倍數去分母！
          </div>
        </div>
      `;

      container.querySelectorAll('[data-cfi]').forEach(b => b.addEventListener('click', () => { SoundFX.click(); idx = Number(b.dataset.cfi); stage = 0; draw(); }));
      container.querySelector('#btnCfNext').addEventListener('click', () => {
        SoundFX.spell();
        stage = stage < 3 ? stage + 1 : 0;
        if (stage === 3 && !rewarded) {
          rewarded = true;
          onReward(25, 10, '掌握「去分母同乘掃描器」！');
        }
        draw();
      });
    }
    draw();
  }

  /* ---------- 實驗室 9：盈虧分配模擬器 (3-3 Stage 9, P.206 例 3) ---------- */
  function renderAlloc(container, onReward) {
    let mode = 'class'; // 'class' | 'candy'
    let xClass = 10, xCandy = 18;
    let rewarded = false;

    function draw() {
      const isClass = mode === 'class';
      const x = isClass ? xClass : xCandy;
      const lhs = isClass ? 25 * x + 10 : 7 * x + 4;
      const rhs = isClass ? 27 * x - 20 : 9 * x - 44;
      const hit = lhs === rhs;

      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-header">
            <h3>🏫 盈虧分配雙案對照儀（課本 P.206 例 3 ＆ 隨堂）</h3>
            <div class="sublab-tabs" style="margin:0;">
              <button class="sublab-btn ${isClass ? 'active' : ''}" data-am="class">🏫 大埔國中新生編班</button>
              <button class="sublab-btn ${!isClass ? 'active' : ''}" data-am="candy">🍬 七年五班分糖果</button>
            </div>
          </div>

          <p style="margin-top:0;">
            ${isClass
              ? '班級數固定為 ' + M.v('x') + ' 班：方案① 每班 25 人多 10 人（' + M.e('25' + M.v('x') + ' + 10') + '）；方案② 每班 27 人少 20 人（' + M.e('27' + M.v('x') + ' − 20') + '）。'
              : '全班共有 ' + M.v('x') + ' 位學生：方案① 每人 7 顆多 4 顆（' + M.e('7' + M.v('x') + ' + 4') + '）；方案② 每人 9 顆少 44 顆（' + M.e('9' + M.v('x') + ' − 44') + '）。'
            }
          </p>

          <div style="background:#f8fafc;border:2px solid #cbd5e1;border-radius:14px;padding:16px;">
            <label style="font-weight:900;font-size:1.05rem;">
              拖曳測試 ${isClass ? '班級數' : '學生人數'} ${M.v('x')} = <span style="color:#2563eb;font-size:1.25rem;">${x}</span> ${isClass ? '班' : '位'}
            </label>
            <input type="range" id="alSlider" min="${isClass ? 5 : 10}" max="${isClass ? 22 : 32}" value="${x}" style="width:100%;margin:10px 0;" />

            <div class="dual-method-grid" style="margin-top:8px;">
              <div class="method-card" style="background:#eff6ff;border-color:#93c5fd;text-align:center;">
                <div style="font-weight:800;color:#1d4ed8;">方案 ① 算出的總數</div>
                <div style="font-size:1.6rem;font-weight:900;color:#1e3a8a;margin:6px 0;">${lhs} ${isClass ? '人' : '顆'}</div>
              </div>
              <div class="method-card" style="background:#fef2f2;border-color:#fca5a5;text-align:center;">
                <div style="font-weight:800;color:#b91c1c;">方案 ② 算出的總數</div>
                <div style="font-size:1.6rem;font-weight:900;color:#991b1b;margin:6px 0;">${rhs} ${isClass ? '人' : '顆'}</div>
              </div>
            </div>

            <div class="feedback-panel ${hit ? 'ok' : 'bad'}" style="margin-top:12px;">
              ${hit
                ? `🎉 完美相等！當 ${M.e(M.v('x') + ' = ' + x)} 時，兩種算法都剛好是 <strong>${lhs} ${isClass ? '位新生' : '顆糖果'}</strong>！這就是方程式的唯一解！`
                : `目前兩邊相差 <strong>${Math.abs(lhs - rhs)}</strong>（尚未相等），試著繼續調整 ${M.v('x')} 讓左右兩邊撞在一起！`
              }
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-am]').forEach(b => b.addEventListener('click', () => { SoundFX.click(); mode = b.dataset.am; draw(); }));
      container.querySelector('#alSlider').addEventListener('input', (e) => {
        const val = Number(e.target.value);
        if (isClass) xClass = val; else xCandy = val;
        if ((isClass && val === 15) || (!isClass && val === 24)) {
          SoundFX.crit();
          if (!rewarded) {
            rewarded = true;
            onReward(25, 10, '成功對齊盈虧分配方程式的解！');
          }
        }
        draw();
      });
    }
    draw();
  }

  /* ---------- 實驗室 10：折扣預算機 + 例 5 動態幾何面積板 (3-3 Stage 10, P.207-208) ---------- */
  function renderDiscountGeo(container, onReward) {
    let mode = 'geo'; // 'geo' | 'disc'
    let bc = 3.5; // 例 5 正確解 x = 2
    let budget = 5000; // 例 4 正確解 x = 7000
    let rewarded = false;

    function draw() {
      // 例 5：AF = 8, AB = 5, BC = x, CD = 4, DE = 4
      const ac = 5 + bc;
      const rectArea = 8 * ac;
      const abf = 0.5 * 8 * 5; // 20
      const bcd = 0.5 * 4 * bc; // 2x
      const def = 0.5 * 4 * ac; // 10 + 2x
      const bdf = rectArea - abf - bcd - def; // 10 + 4x
      const geoHit = Math.abs(bdf - 18) < 0.01;

      const discPrice = Math.round((budget + 1500) * 0.8);
      const targetPrice = budget - 200;
      const discHit = discPrice === targetPrice;

      // SVG 縮放：x=2 時 AC=7
      const svgH = 26 * ac;

      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-header">
            <h3>📐 動態幾何面積板 ＆ 👟 折扣預算模擬器（P.207–208）</h3>
            <div class="sublab-tabs" style="margin:0;">
              <button class="sublab-btn ${mode === 'geo' ? 'active' : ''}" data-dm="geo">📐 例 5 長方形 ACEF 面積板</button>
              <button class="sublab-btn ${mode === 'disc' ? 'active' : ''}" data-dm="disc">👟 例 4 阿樂買球鞋折扣機</button>
            </div>
          </div>

          ${mode === 'geo' ? `
            <div class="dual-method-grid" style="margin-top:0;align-items:center;">
              <div style="text-align:center;background:#f8fafc;border-radius:14px;padding:12px;border:2px solid #cbd5e1;">
                <svg viewBox="0 0 320 265" style="width:100%;max-width:300px;">
                  <!-- 長方形 ACEF -->
                  <rect x="40" y="25" width="220" height="${Math.min(215, svgH)}" fill="#fef3c7" stroke="#0f172a" stroke-width="2.5" />
                  <!-- △BDF (目標區域) -->
                  <polygon points="40,${25 + 130} 150,${25 + Math.min(215, svgH)} 260,25" fill="${geoHit ? '#34d399' : '#fb923c'}" fill-opacity="0.72" stroke="#9a3412" stroke-width="2.5" />
                  <text x="150" y="18" text-anchor="middle" font-size="13" font-weight="800">AF = 8</text>
                  <text x="24" y="92" text-anchor="middle" font-size="13" font-weight="800">5</text>
                  <text x="20" y="${25 + 130 + (Math.min(215, svgH) - 130) / 2}" text-anchor="middle" font-size="13" font-weight="900" fill="#dc2626">x=${bc}</text>
                  <text x="95" y="${42 + Math.min(215, svgH)}" text-anchor="middle" font-size="12" font-weight="800">CD=4</text>
                  <text x="205" y="${42 + Math.min(215, svgH)}" text-anchor="middle" font-size="12" font-weight="800">DE=4</text>
                  <text x="158" y="132" text-anchor="middle" font-size="15" font-weight="900" fill="#0f172a">△BDF = ${bdf.toFixed(1)}</text>
                </svg>
              </div>
              <div>
                <p style="margin-top:0;font-weight:700;">課本 P.208 例 5：已知長方形 ACEF 中，AF=8、AB=5、CD=DE=4，調整 ${M.e('BC = ' + M.v('x'))} 讓中央 <strong>△BDF 面積剛好等於 18</strong>！</p>
                <label style="font-weight:900;">調整 ${M.e('BC = ' + M.v('x'))} = <span style="color:#dc2626;">${bc}</span></label>
                <input type="range" id="slGeo" min="0.5" max="4" step="0.5" value="${bc}" style="width:100%;margin:8px 0;" />
                <div class="example-box">
                  • 長方形總面積 = ${M.e('8(5 + ' + bc + ') = ' + rectArea.toFixed(1))}<br>
                  • 三個角落白色三角形面積和 = ${M.e('20 + ' + bcd.toFixed(1) + ' + ' + def.toFixed(1) + ' = ' + (abf + bcd + def).toFixed(1))}<br>
                  • <strong>剩餘 △BDF 面積 = ${bdf.toFixed(1)}</strong> ${geoHit ? '✅ 命中題目條件 18！所以 x = 2！' : '（目標：18）'}
                </div>
              </div>
            </div>
          ` : `
            <p style="margin-top:0;">課本 P.207 例 4：球鞋原價比阿樂預算多 1500 元，打 8 折後比預算少 200 元！</p>
            <label style="font-weight:900;">調整阿樂的預算 ${M.v('x')} = <span style="color:#2563eb;">${budget}</span> 元</label>
            <input type="range" id="slDisc" min="4000" max="9000" step="500" value="${budget}" style="width:100%;margin:8px 0;" />
            <div class="dual-method-grid" style="margin-top:8px;">
              <div class="method-card">
                <div>原價打 8 折：${M.e('(' + budget + ' + 1500) × 0.8')}</div>
                <div style="font-size:1.5rem;font-weight:900;color:#1d4ed8;">${discPrice} 元</div>
              </div>
              <div class="method-card">
                <div>比預算少 200 元：${M.e(budget + ' − 200')}</div>
                <div style="font-size:1.5rem;font-weight:900;color:#059669;">${targetPrice} 元</div>
              </div>
            </div>
            <div class="feedback-panel ${discHit ? 'ok' : 'bad'}" style="margin-top:10px;">
              ${discHit ? '🎉 兩邊剛好都是 6800 元！所以阿樂預算 x = 7000 元！' : `兩邊還差 ${Math.abs(discPrice - targetPrice)} 元，繼續拖動預算滑桿！`}
            </div>
          `}
        </div>
      `;

      container.querySelectorAll('[data-dm]').forEach(b => b.addEventListener('click', () => { SoundFX.click(); mode = b.dataset.dm; draw(); }));
      const sg = container.querySelector('#slGeo');
      if (sg) sg.addEventListener('input', () => {
        bc = Number(sg.value);
        if (Math.abs(bc - 2) < 0.01) {
          SoundFX.crit();
          if (!rewarded) { rewarded = true; onReward(25, 10, '成功調整動態幾何面積板解出 BC = 2！'); }
        }
        draw();
      });
      const sd = container.querySelector('#slDisc');
      if (sd) sd.addEventListener('input', () => {
        budget = Number(sd.value);
        if (budget === 7000) {
          SoundFX.crit();
          if (!rewarded) { rewarded = true; onReward(25, 10, '解開阿樂球鞋折扣預算問題！'); }
        }
        draw();
      });
    }
    draw();
  }

  /* ---------- 實驗室 11：年齡時光機 + 蘭嶼賽道與 P.217 一題多解 (3-3 Stage 11) ---------- */
  function renderTimeRate(container, onReward) {
    let mode = 'race'; // 'race' | 'age' | 'multi'
    let hours = 1.5; // 蘭嶼路跑 3.7 小時抵達 37 公里
    let yearShift = 0; // 年齡時光機 (-5 ~ +15)
    let rewarded = false;

    function draw() {
      const distYi = +(hours * 10).toFixed(1);
      const distYan = +(hours * 8).toFixed(1);
      const gap = +(distYi - distYan).toFixed(1);
      const pctYi = Math.min(92, (distYi / 37) * 90);
      const pctYan = Math.min(92, (distYan / 37) * 90);
      const raceHit = Math.abs(hours - 3.7) < 0.05;

      const ageYan = 13 + yearShift;
      const ageMom = 43 + yearShift;

      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-header">
            <h3>🏃 蘭嶼路跑賽道 ＆ ⏳ 年齡時光機 ＆ 💡 一題多解（P.209–210, 217）</h3>
            <div class="sublab-tabs" style="margin:0;">
              <button class="sublab-btn ${mode === 'race' ? 'active' : ''}" data-rm="race">🏃 蘭嶼環島賽道 (例7)</button>
              <button class="sublab-btn ${mode === 'age' ? 'active' : ''}" data-rm="age">⏳ 年齡時光機 (例6)</button>
              <button class="sublab-btn ${mode === 'multi' ? 'active' : ''}" data-rm="multi">✨ P.217 登高一題多解</button>
            </div>
          </div>

          ${mode === 'race' ? `
            <p style="margin-top:0;">課本 P.210 例 7：小翊時速 10 公里、小妍時速 8 公里同向環島。拖曳經過時間，觀察何時兩人距離差剛好拉開到 <strong>7.4 公里</strong>！</p>
            <label style="font-weight:900;">路跑經過時間 t = <span style="color:#0284c7;">${hours.toFixed(1)}</span> 小時</label>
            <input type="range" id="slRace" min="0" max="4.0" step="0.1" value="${hours}" style="width:100%;margin:8px 0;" />

            <div class="track-arena">
              <div style="display:flex;justify-content:space-between;font-size:0.82rem;font-weight:800;margin-bottom:4px;">
                <span>🚩 東清國小起點 (0 km)</span>
                <span>🏁 終點 (37 km)</span>
              </div>
              <div class="runner-lane">
                <span class="runner-sprite" style="left:${pctYi}%;">🏃‍♂️ 小翊 ${distYi}km</span>
              </div>
              <div class="runner-lane">
                <span class="runner-sprite" style="left:${pctYan}%;">🏃‍♀️ 小妍 ${distYan}km</span>
              </div>
              <div style="margin-top:8px;font-weight:900;color:#fde047;">
                目前兩人距離差：${gap} 公里 ${raceHit ? '🎉 剛好 7.4 公里！小翊抵達終點，全長 = 37 公里！' : '（題目條件：相距 7.4 公里）'}
              </div>
            </div>
          ` : mode === 'age' ? `
            <p style="margin-top:0;">課本 P.209 例 6：今年小妍 13 歲、媽媽 43 歲（和為 56 歲）。滑動時光機看看「年齡差」與「倍數」的變化！</p>
            <label style="font-weight:900;">時光機年份：<strong>${yearShift === 0 ? '今年' : yearShift > 0 ? yearShift + ' 年後' : Math.abs(yearShift) + ' 年前'}</strong></label>
            <input type="range" id="slAge" min="-5" max="15" step="1" value="${yearShift}" style="width:100%;margin:8px 0;" />
            <table class="math-table">
              <tr><th>角色</th><th>今年</th><th>時光機目前（${yearShift >= 0 ? '+' + yearShift : yearShift} 年）</th></tr>
              <tr><td><strong>小妍</strong></td><td>13 歲</td><td><strong>${ageYan} 歲</strong></td></tr>
              <tr><td><strong>媽媽</strong></td><td>43 歲</td><td><strong>${ageMom} 歲</strong></td></tr>
              <tr style="background:#ecfdf5;"><td><strong>兩人年齡差</strong></td><td>30 歲</td><td><strong style="color:#047857;">永遠是 ${ageMom - ageYan} 歲！（不隨時間改變）</strong></td></tr>
            </table>
            ${yearShift === 7 ? '<div class="feedback-panel ok">✨ 7 年後：小妍 20 歲、媽媽 50 歲，剛好滿足 20 × 2 + 10 = 50 歲！</div>' : ''}
          ` : `
            <p style="margin-top:0;font-weight:800;">課本 P.217 壓軸《一題多解》：甲每分鐘爬 40 階、乙每分鐘爬 50 階，甲先出發 2 分鐘，兩人同時抵達樓頂，共有幾階樓梯？</p>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;">
              <div class="method-card" style="border-color:#93c5fd;background:#eff6ff;">
                <h4 style="margin:0 0 6px;color:#1d4ed8;">解法 ① 利用時間相同（設總階數 x）</h4>
                <p style="font-size:0.88rem;margin:0;">甲花 ${M.frac(M.v('x'), '40')} 分，乙花 ${M.frac(M.v('x'), '50')} 分，甲比乙多 2 分：<br>
                ${M.e(M.frac(M.v('x'), '40') + ' = ' + M.frac(M.v('x'), '50') + ' + 2')}<br>
                同乘 200 → ${M.e('5' + M.v('x') + ' = 4' + M.v('x') + ' + 400')} → <strong>x = 400 階</strong></p>
              </div>
              <div class="method-card" style="border-color:#c4b5fd;background:#f5f3ff;">
                <h4 style="margin:0 0 6px;color:#6d28d9;">解法 ② 利用階梯數相同（設甲爬 x 分）</h4>
                <p style="font-size:0.88rem;margin:0;">乙花 ${M.e('(' + M.v('x') + ' − 2)')} 分，兩人爬的階數相等（無分數超好算！）：<br>
                ${M.e('40' + M.v('x') + ' = 50(' + M.v('x') + ' − 2)')}<br>
                ${M.e('10' + M.v('x') + ' = 100')} → x = 10 分 → <strong>40 × 10 = 400 階</strong></p>
              </div>
              <div class="method-card" style="border-color:#6ee7b7;background:#ecfdf5;">
                <h4 style="margin:0 0 6px;color:#047857;">解法 ③ 速率差追趕法（算術思維）</h4>
                <p style="font-size:0.88rem;margin:0;">甲先偷跑 2 分鐘 ＝ 領先 <strong>80 階</strong>。<br>
                乙每分鐘追近 50 − 40 = <strong>10 階</strong>。<br>
                乙追上需要 80 ÷ 10 = <strong>8 分鐘</strong> → 全長 50 × 8 = <strong>400 階</strong>！</p>
              </div>
            </div>
          `}
        </div>
      `;

      container.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { SoundFX.click(); mode = b.dataset.rm; draw(); }));
      const sr = container.querySelector('#slRace');
      if (sr) sr.addEventListener('input', () => {
        hours = Number(sr.value);
        if (Math.abs(hours - 3.7) < 0.05) {
          SoundFX.crit();
          if (!rewarded) { rewarded = true; onReward(25, 10, '成功模擬蘭嶼環島路跑解出 37 公里！'); }
        }
        draw();
      });
      const sa = container.querySelector('#slAge');
      if (sa) sa.addEventListener('input', () => { yearShift = Number(sa.value); draw(); });
    }
    draw();
  }

  /* ---------- 實驗室 12：合理性法庭 + P.216 台北 101 環保杯模型 (3-3 Stage 12) ---------- */
  function renderRationality(container, onReward) {
    let medCups = 10; // 中杯 13cm，大杯 18cm，共 30 個，底座 54cm，目標 509cm（正解中杯 17、大杯 13）
    let rewarded = false;

    function draw() {
      const bigCups = 30 - medCups;
      const medH = medCups * 13;
      const bigH = bigCups * 18;
      const totalH = 54 + medH + bigH;
      const hit = totalH === 509;

      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-header">
            <h3>🏙️ 扉選素養：台北 101 環保杯模型堆疊機（課本 P.216 Q2）</h3>
            <span class="lab-pill">共 30 個空杯（中杯 13cm、大杯 18cm）＋ 底座 54cm ＝ 目標 509cm！</span>
          </div>

          <div class="dual-method-grid" style="margin-top:0;align-items:center;">
            <div class="tower-101-wrap">
              <div class="tower-col">
                <div class="tower-bar" style="height:${Math.round((bigH / 540) * 165)}px;background:#f59e0b;">大杯 ${bigH}</div>
                <div class="tower-bar" style="height:${Math.round((medH / 540) * 165)}px;background:#3b82f6;border-radius:0;">中杯 ${medH}</div>
                <div class="tower-bar" style="height:26px;background:#475569;border-radius:0;">座 54</div>
                <div style="font-weight:900;margin-top:6px;color:${hit ? '#059669' : '#1e293b'};">目前：${totalH} cm</div>
              </div>
              <div class="tower-col">
                <div class="tower-bar" style="height:178px;background:linear-gradient(180deg,#10b981,#047857);">台北 101<br>509 cm</div>
                <div style="font-weight:900;margin-top:6px;color:#047857;">目標：509 cm</div>
              </div>
            </div>

            <div>
              <label style="font-weight:900;">調整中杯數量 ${M.v('x')} = <span style="color:#2563eb;font-size:1.2rem;">${medCups}</span> 個（大杯自動為 <strong>${bigCups}</strong> 個）</label>
              <input type="range" id="sl101" min="0" max="30" step="1" value="${medCups}" style="width:100%;margin:10px 0;" />
              <div class="example-box">
                方程式列式：${M.e('13' + M.v('x') + ' + 18(30 − ' + M.v('x') + ') + 54 = 509')}<br>
                目前總高度：${M.e('13×' + medCups + ' + 18×' + bigCups + ' + 54 = ' + totalH)} 公分
              </div>
              <div class="feedback-panel ${hit ? 'ok' : 'bad'}" style="margin-top:10px;">
                ${hit
                  ? '🎉 精準堆出 509 公分台北 101 模型！使用中杯 17 個、大杯 13 個！（完全符合正整數合理性！）'
                  : `目前高度與 509 公分相差 ${Math.abs(totalH - 509)} 公分（${totalH > 509 ? '太高了，增加中杯減少大杯' : '太矮了，增加大杯減少中杯'}）！`
                }
              </div>
            </div>
          </div>
        </div>
      `;

      container.querySelector('#sl101').addEventListener('input', (e) => {
        medCups = Number(e.target.value);
        if (medCups === 17) {
          SoundFX.crit();
          if (!rewarded) { rewarded = true; onReward(30, 15, '成功拼出 P.216 台北 101 環保杯模型！'); }
        }
        draw();
      });
    }
    draw();
  }

  return {
    mount(type, container, onReward) {
      if (type === 'balance') return renderBalance(container, onReward);
      if (type === 'transpose') return renderTranspose(container, onReward);
      if (type === 'clearfrac') return renderClearFrac(container, onReward);
      if (type === 'alloc') return renderAlloc(container, onReward);
      if (type === 'discountgeo') return renderDiscountGeo(container, onReward);
      if (type === 'timerate') return renderTimeRate(container, onReward);
      if (type === 'rationality') return renderRationality(container, onReward);
      return false;
    }
  };
})();
