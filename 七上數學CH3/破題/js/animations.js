window.MathApp = window.MathApp || {};

(function () {
  let activeTimer = null;

  function stopAnim() {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
  }

  function renderAnimation(container, animType) {
    stopAnim();
    container.innerHTML = '';
    const renderers = {
      frog: renderFrog,
      donation: renderDonation,
      camping: renderCamping,
      pencilcase: renderPencilCase,
      age: renderAge,
      piggybank: renderPiggyBank,
      coffee: renderCoffee,
      tower101: renderTower101,
      stairs: renderStairs,
      money: renderMoney,
      invest: renderInvest,
      bread: renderBread,
      stores: renderStores,
      commute: renderCommute,
      coins2: renderCoins2,
      geometry: renderGeometry,
      cards: renderCards
    };
    const fn = renderers[animType] || renderFrog;
    fn(container);
  }

  // ==================== 1. 數線青蛙相反數 ====================
  function renderFrog(container) {
    let x = 0;
    container.innerHTML = `
      <div class="anim-svg-wrap" id="frogSvgWrap"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="frogPlay">▶ 播放跳躍動畫</button>
          <button class="anim-btn" id="frogStep">跳 1 次</button>
          <button class="anim-btn" id="frogReset">↺ 歸零</button>
        </div>
        <div class="anim-slider-wrap">
          <label for="frogSlider">A 跳躍單位 x = <strong id="frogXVal">0</strong></label>
          <input type="range" id="frogSlider" min="0" max="8" step="1" value="0" />
        </div>
        <div class="anim-readout" id="frogReadout">A(-17) + B(5) = -12</div>
      </div>
    `;

    const wrap = container.querySelector('#frogSvgWrap');
    const slider = container.querySelector('#frogSlider');
    const xVal = container.querySelector('#frogXVal');
    const readout = container.querySelector('#frogReadout');

    // Map number line value [-28..32] -> SVG x [55..745]
    const mapX = (v) => 55 + ((v + 28) / 60) * 690;

    function draw() {
      const posA = -17 - x;
      const posB = 5 + 3 * x;
      const sum = posA + posB;
      const isMatch = sum === 0;
      const ax = mapX(posA);
      const bx = mapX(posB);
      const ox = mapX(0);

      xVal.textContent = x;
      slider.value = x;
      readout.textContent = isMatch
        ? `🎉 A(${posA}) + B(+${posB}) = 0（互為相反數！）`
        : `A(${posA}) + B(+${posB}) = ${sum}`;
      readout.className = 'anim-readout' + (isMatch ? ' success' : '');

      const ticks = [-25, -17, -10, 0, 5, 10, 23, 30];
      const tickHtml = ticks.map(t => {
        const tx = mapX(t);
        const isZero = t === 0;
        return `
          <line x1="${tx}" y1="${isZero ? 148 : 154}" x2="${tx}" y2="${isZero ? 172 : 166}"
                stroke="${isZero ? '#475569' : '#94a3b8'}" stroke-width="${isZero ? 3 : 2}" />
          <text x="${tx}" y="190" text-anchor="middle" font-size="${isZero ? 15 : 12}"
                font-weight="${isZero ? 800 : 600}" fill="${isZero ? '#0f172a' : '#64748b'}">${t}</text>
        `;
      }).join('');

      const matchArc = isMatch ? `
        <path d="M ${ax} 198 Q ${(ax + ox) / 2} 244 ${ox} 198" fill="none" stroke="#10b981" stroke-width="2.5" stroke-dasharray="6 4"/>
        <path d="M ${ox} 198 Q ${(ox + bx) / 2} 244 ${bx} 198" fill="none" stroke="#10b981" stroke-width="2.5" stroke-dasharray="6 4"/>
        <text x="${(ax + ox) / 2}" y="242" text-anchor="middle" font-size="13" font-weight="800" fill="#059669">距離原點 23</text>
        <text x="${(ox + bx) / 2}" y="242" text-anchor="middle" font-size="13" font-weight="800" fill="#059669">距離原點 23</text>
      ` : '';

      wrap.innerHTML = `
        <svg viewBox="0 0 800 255" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <marker id="arrDark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#1e293b"/>
            </marker>
            <marker id="arrGreen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#16a34a"/>
            </marker>
            <marker id="arrBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7"/>
            </marker>
          </defs>

          <!-- Main Number Line -->
          <line x1="30" y1="160" x2="770" y2="160" stroke="#1e293b" stroke-width="3.5" marker-end="url(#arrDark)"/>
          ${tickHtml}
          ${matchArc}

          <!-- Origin Glow -->
          <circle cx="${ox}" cy="160" r="6" fill="${isMatch ? '#10b981' : '#64748b'}"/>

          <!-- Start ghost markers when x > 0 -->
          ${x > 0 ? `
            <circle cx="${mapX(-17)}" cy="160" r="4" fill="#86efac"/>
            <line x1="${mapX(-17)}" y1="138" x2="${ax}" y2="138" stroke="#16a34a" stroke-width="2" stroke-dasharray="4 3"/>
            <text x="${(mapX(-17) + ax) / 2}" y="131" text-anchor="middle" font-size="12" font-weight="700" fill="#15803d">向左 -${x}</text>

            <circle cx="${mapX(5)}" cy="160" r="4" fill="#7dd3fc"/>
            <line x1="${mapX(5)}" y1="138" x2="${bx}" y2="138" stroke="#0284c7" stroke-width="2" stroke-dasharray="4 3"/>
            <text x="${(mapX(5) + bx) / 2}" y="131" text-anchor="middle" font-size="12" font-weight="700" fill="#0369a1">向右 +${3 * x}</text>
          ` : ''}

          <!-- Direction Curved Arrows (matching reference image!) -->
          <path d="M ${ax - 8} 82 Q ${ax - 44} 62 ${ax - 72} 84" fill="none" stroke="#16a34a" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="${ax - 35}" y="52" text-anchor="middle" font-size="14" font-weight="800" fill="#15803d">向左跳 1 單位</text>

          <path d="M ${bx + 8} 82 Q ${bx + 54} 58 ${bx + 92} 84" fill="none" stroke="#0284c7" stroke-width="3" marker-end="url(#arrBlue)"/>
          <text x="${bx + 45}" y="52" text-anchor="middle" font-size="14" font-weight="800" fill="#0369a1">向右跳 3 單位</text>

          <!-- Frog A -->
          <g transform="translate(${ax}, 108)">
            <circle r="22" fill="#22c55e" stroke="#14532d" stroke-width="3"/>
            <text y="6" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">A</text>
            <rect x="-34" y="-44" width="68" height="22" rx="6" fill="#dcfce7" stroke="#22c55e" stroke-width="1.5"/>
            <text y="-29" text-anchor="middle" font-size="13" font-weight="800" fill="#14532d">${posA}</text>
          </g>

          <!-- Frog B -->
          <g transform="translate(${bx}, 108)">
            <circle r="22" fill="#0ea5e9" stroke="#0c4a6e" stroke-width="3"/>
            <text y="6" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">B</text>
            <rect x="-34" y="-44" width="68" height="22" rx="6" fill="#e0f2fe" stroke="#0ea5e9" stroke-width="1.5"/>
            <text y="-29" text-anchor="middle" font-size="13" font-weight="800" fill="#0c4a6e">+${posB}</text>
          </g>
        </svg>
      `;
    }

    draw();
    slider.oninput = () => { stopAnim(); x = +slider.value; draw(); };
    container.querySelector('#frogStep').onclick = () => { stopAnim(); x = x < 8 ? x + 1 : 0; draw(); };
    container.querySelector('#frogReset').onclick = () => { stopAnim(); x = 0; draw(); };
    container.querySelector('#frogPlay').onclick = () => {
      stopAnim();
      x = 0;
      draw();
      activeTimer = setInterval(() => {
        if (x >= 6) { stopAnim(); return; }
        x++;
        draw();
      }, 650);
    };
  }

  // ==================== 2. 班級捐款 ====================
  function renderDonation(container) {
    let x = 5;
    container.innerHTML = `
      <div class="anim-svg-wrap" id="donSvg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="donPlay">▶ 自動尋找 1950 元</button>
          <button class="anim-btn" id="donReset">↺ 重設</button>
        </div>
        <div class="anim-slider-wrap">
          <label>捐 100 元人數 x = <strong id="donX">5</strong> 人（捐 50 元：<strong id="donY">22</strong> 人）</label>
          <input type="range" id="donSlider" min="0" max="27" value="5" />
        </div>
        <div class="anim-readout" id="donReadout">總捐款：1600 元</div>
      </div>
    `;
    const wrap = container.querySelector('#donSvg');
    const slider = container.querySelector('#donSlider');
    const donX = container.querySelector('#donX');
    const donY = container.querySelector('#donY');
    const readout = container.querySelector('#donReadout');

    function draw() {
      const y = 27 - x;
      const total = 100 * x + 50 * y;
      const match = total === 1950;
      donX.textContent = x;
      donY.textContent = y;
      slider.value = x;
      readout.textContent = match ? `🎉 剛好 1950 元！（100元 ${x} 人，50元 ${y} 人）` : `目前總捐款：${total} 元（目標 1950 元）`;
      readout.className = 'anim-readout' + (match ? ' success' : '');

      let peopleSvg = '';
      for (let i = 0; i < 27; i++) {
        const col = i % 9;
        const row = Math.floor(i / 9);
        const cx = 65 + col * 52;
        const cy = 54 + row * 56;
        const is100 = i < x;
        peopleSvg += `
          <g transform="translate(${cx}, ${cy})">
            <circle cy="-10" r="10" fill="${is100 ? '#3b82f6' : '#10b981'}"/>
            <rect x="-15" y="2" width="30" height="19" rx="6" fill="${is100 ? '#2563eb' : '#059669'}"/>
            <text y="15" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">${is100 ? '100' : '50'}</text>
          </g>
        `;
      }

      const barH = Math.min(160, (total / 2700) * 160);
      const targetY = 200 - (1950 / 2700) * 160;

      wrap.innerHTML = `
        <svg viewBox="0 0 800 225" xmlns="http://www.w3.org/2000/svg">
          <text x="45" y="24" font-size="14" font-weight="800" fill="#1e293b">全班 27 位同學捐款分布（藍 = 100 元，綠 = 50 元）</text>
          <rect x="35" y="34" width="485" height="174" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
          ${peopleSvg}

          <!-- Right Gauge -->
          <text x="655" y="24" text-anchor="middle" font-size="14" font-weight="800" fill="#1e293b">捐款箱總額計量條</text>
          <rect x="615" y="40" width="80" height="160" rx="10" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
          <rect x="617" y="${200 - barH}" width="76" height="${barH}" rx="8" fill="${match ? '#10b981' : '#3b82f6'}"/>
          <line x1="560" y1="${targetY}" x2="735" y2="${targetY}" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="6 4"/>
          <text x="740" y="${targetY + 5}" font-size="12" font-weight="800" fill="#dc2626">目標 1950</text>
          <text x="655" y="${200 - barH - 8}" text-anchor="middle" font-size="15" font-weight="900" fill="${match ? '#059669' : '#1d4ed8'}">${total} 元</text>
          <text x="655" y="218" text-anchor="middle" font-size="12" font-weight="700" fill="#475569">100×${x} + 50×${y}</text>
        </svg>
      `;
    }

    draw();
    slider.oninput = () => { stopAnim(); x = +slider.value; draw(); };
    container.querySelector('#donReset').onclick = () => { stopAnim(); x = 5; draw(); };
    container.querySelector('#donPlay').onclick = () => {
      stopAnim();
      x = 0;
      draw();
      activeTimer = setInterval(() => {
        if (x >= 12) { stopAnim(); return; }
        x++;
        draw();
      }, 220);
    };
  }

  // ==================== 3. 露營灶位分組 ====================
  function renderCamping(container) {
    let x = 8;
    container.innerHTML = `
      <div class="anim-svg-wrap" id="campSvg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="campPlay">▶ 播放對齊總人數</button>
          <button class="anim-btn" id="campReset">↺ 重設</button>
        </div>
        <div class="anim-slider-wrap">
          <label>原設灶位數 x = <strong id="campX">8</strong> 個</label>
          <input type="range" id="campSlider" min="6" max="18" value="8" />
        </div>
        <div class="anim-readout" id="campReadout">原方案 50 人 vs 新方案 55 人</div>
      </div>
    `;
    const wrap = container.querySelector('#campSvg');
    const slider = container.querySelector('#campSlider');
    const campX = container.querySelector('#campX');
    const readout = container.querySelector('#campReadout');

    function draw() {
      const p1 = 6 * x + 2;
      const p2 = 5 * (x + 3);
      const match = p1 === p2;
      campX.textContent = x;
      slider.value = x;
      readout.textContent = match ? `🎉 總人數相同！都是 ${p1} 人（x = 13 個灶）` : `方案一 ${p1} 人 vs 方案二 ${p2} 人`;
      readout.className = 'anim-readout' + (match ? ' success' : '');

      const w1 = Math.min(540, (p1 / 120) * 540);
      const w2 = Math.min(540, (p2 / 120) * 540);

      wrap.innerHTML = `
        <svg viewBox="0 0 800 230" xmlns="http://www.w3.org/2000/svg">
          <text x="30" y="28" font-size="15" font-weight="800" fill="#1e293b">兩種分組方案對應「同一批學生」，總人數必須完全相等！</text>

          <!-- Plan 1 -->
          <text x="30" y="68" font-size="14" font-weight="800" fill="#0369a1">原方案（6 人 × ${x} 灶 ＋ 多 2 人）</text>
          <rect x="30" y="80" width="${w1 - 14}" height="40" rx="8" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
          <text x="${30 + (w1 - 14) / 2}" y="105" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">6x = ${6 * x} 人</text>
          <rect x="${30 + w1 - 10}" y="80" width="38" height="40" rx="8" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
          <text x="${30 + w1 + 9}" y="105" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">+2</text>
          <text x="${30 + w1 + 40}" y="105" font-size="15" font-weight="900" fill="#0f172a">${p1} 人</text>

          <!-- Plan 2 -->
          <text x="30" y="156" font-size="14" font-weight="800" fill="#047857">新方案（5 人 × (${x} + 3) 灶，剛好分完）</text>
          <rect x="30" y="168" width="${(5 * x / 120) * 540}" height="40" rx="8" fill="#10b981" stroke="#059669" stroke-width="2"/>
          <text x="${30 + ((5 * x / 120) * 540) / 2}" y="193" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">5x = ${5 * x} 人</text>
          <rect x="${34 + (5 * x / 120) * 540}" y="168" width="${(15 / 120) * 540 + 24}" height="40" rx="8" fill="#6ee7b7" stroke="#059669" stroke-width="2"/>
          <text x="${34 + (5 * x / 120) * 540 + ((15 / 120) * 540 + 24) / 2}" y="193" text-anchor="middle" font-size="13" font-weight="800" fill="#065f46">+3灶(15人)</text>
          <text x="${30 + w2 + 40}" y="193" font-size="15" font-weight="900" fill="#0f172a">${p2} 人</text>

          ${match ? `<line x1="${30 + w1 + 28}" y1="72" x2="${30 + w1 + 28}" y2="215" stroke="#10b981" stroke-width="3" stroke-dasharray="6 4"/>` : ''}
        </svg>
      `;
    }

    draw();
    slider.oninput = () => { stopAnim(); x = +slider.value; draw(); };
    container.querySelector('#campReset').onclick = () => { stopAnim(); x = 8; draw(); };
    container.querySelector('#campPlay').onclick = () => {
      stopAnim();
      x = 6;
      draw();
      activeTimer = setInterval(() => {
        if (x >= 13) { stopAnim(); return; }
        x++;
        draw();
      }, 320);
    };
  }

  // ==================== 4. 鉛筆盒打折比例 ====================
  function renderPencilCase(container) {
    let stage = 0;
    container.innerHTML = `
      <div class="anim-svg-wrap" id="penSvg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="penPlay">▶ 逐步演示圖解</button>
          <button class="anim-btn" data-st="0">1. 原價 10 格</button>
          <button class="anim-btn" data-st="1">2. 標出 9 折與一半</button>
          <button class="anim-btn" data-st="2">3. 看出差 4 格 = 60 元</button>
        </div>
        <div class="anim-readout" id="penReadout">把原價 x 分成 10 等份（每份 0.1x）</div>
      </div>
    `;
    const wrap = container.querySelector('#penSvg');
    const readout = container.querySelector('#penReadout');

    function draw() {
      container.querySelectorAll('[data-st]').forEach(b => b.classList.toggle('active', +b.dataset.st === stage));
      const msgs = [
        '把原售價 x 分成 10 格，每格代表 0.1x',
        '打 9 折佔 9 格 (0.9x)，一半佔 5 格 (0.5x)',
        '🎉 兩條相差 4 格 (0.4x) = 60 元 → 每格 15 元 → 原價 10 格 = 150 元！'
      ];
      readout.textContent = msgs[stage];
      readout.className = 'anim-readout' + (stage === 2 ? ' success' : '');

      let topCells = '';
      let botCells = '';
      for (let i = 0; i < 10; i++) {
        const cx = 80 + i * 64;
        const fillTop = stage === 0 ? '#e2e8f0' : (i < 9 ? (stage === 2 && i >= 5 ? '#f59e0b' : '#3b82f6') : '#f1f5f9');
        const fillBot = stage >= 1 && i < 5 ? '#10b981' : '#f1f5f9';
        topCells += `<rect x="${cx}" y="58" width="60" height="44" rx="6" fill="${fillTop}" stroke="#64748b" stroke-width="1.5"/>
          <text x="${cx + 30}" y="85" text-anchor="middle" font-size="13" font-weight="800" fill="${i < 9 && stage >= 1 ? '#fff' : '#475569'}">${stage === 2 ? '15元' : '0.1x'}</text>`;
        if (stage >= 1) {
          botCells += `<rect x="${cx}" y="138" width="60" height="44" rx="6" fill="${fillBot}" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="${i >= 5 ? '4 3' : 'none'}"/>
            <text x="${cx + 30}" y="165" text-anchor="middle" font-size="13" font-weight="800" fill="${i < 5 ? '#fff' : '#94a3b8'}">${i < 5 ? (stage === 2 ? '15元' : '0.1x') : ''}</text>`;
        }
      }

      wrap.innerHTML = `
        <svg viewBox="0 0 800 225" xmlns="http://www.w3.org/2000/svg">
          <text x="80" y="42" font-size="15" font-weight="800" fill="#1e40af">${stage === 0 ? '原售價 x（10 等份）' : '打 9 折價錢 = 0.9x（9 格）'}</text>
          ${topCells}
          ${stage >= 1 ? `<text x="80" y="128" font-size="15" font-weight="800" fill="#047857">原售價的一半 = 0.5x（5 格）</text>${botCells}` : ''}
          ${stage === 2 ? `
            <path d="M 400 192 L 400 206 L 652 206 L 652 192" fill="none" stroke="#d97706" stroke-width="3"/>
            <text x="526" y="220" text-anchor="middle" font-size="15" font-weight="900" fill="#b45309">多出來的 4 格 (0.4x) ＝ 60 元！</text>
          ` : ''}
        </svg>
      `;
    }

    draw();
    container.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { stopAnim(); stage = +b.dataset.st; draw(); });
    container.querySelector('#penPlay').onclick = () => {
      stopAnim(); stage = 0; draw();
      activeTimer = setInterval(() => {
        if (stage >= 2) { stopAnim(); return; }
        stage++; draw();
      }, 1100);
    };
  }

  // ==================== 5. 年齡時間軸動畫 ====================
  function renderAge(container) {
    let shift = -5; // -5 = 5年前, 0 = 今年, +10 = 10年後
    container.innerHTML = `
      <div class="anim-svg-wrap" id="ageSvg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="agePlay">▶ 時間軸穿越動畫</button>
          <button class="anim-btn" data-t="-5">5 年前</button>
          <button class="anim-btn" data-t="0">今年</button>
          <button class="anim-btn" data-t="10">10 年後</button>
        </div>
        <div class="anim-slider-wrap">
          <label>時間移動：<strong id="ageLabel">5 年前</strong></label>
          <input type="range" id="ageSlider" min="-5" max="10" value="-5" />
        </div>
        <div class="anim-readout success" id="ageReadout">年齡差永遠 ＝ 31 歲！</div>
      </div>
    `;
    const wrap = container.querySelector('#ageSvg');
    const slider = container.querySelector('#ageSlider');
    const ageLabel = container.querySelector('#ageLabel');

    function draw() {
      slider.value = shift;
      const tText = shift < 0 ? `${-shift} 年前` : (shift === 0 ? '今年' : `${shift} 年後`);
      ageLabel.textContent = tText;
      container.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('active', +b.dataset.t === shift));

      const ali = 12 + shift;
      const dad = 43 + shift;
      const scale = 11.2;
      const aliW = ali * scale;
      const dadW = dad * scale;

      wrap.innerHTML = `
        <svg viewBox="0 0 800 225" xmlns="http://www.w3.org/2000/svg">
          <text x="35" y="30" font-size="15" font-weight="800" fill="#1e293b">
            目前時間點：<tspan fill="#4f46e5">${tText}</tspan>（兩人一起長大，年齡差寬度永遠鎖定！）
          </text>

          <!-- Ali -->
          <text x="35" y="75" font-size="14" font-weight="800" fill="#0369a1">阿里</text>
          <rect x="95" y="54" width="${aliW}" height="34" rx="8" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
          <text x="${95 + aliW + 10}" y="76" font-size="14" font-weight="800" fill="#0369a1">${shift === -5 ? 'x - 5 (= 7 歲)' : (shift === 0 ? 'x (= 12 歲)' : `x + ${shift} (= ${ali} 歲)`)}</text>

          <!-- Dad -->
          <text x="35" y="138" font-size="14" font-weight="800" fill="#b45309">爸爸</text>
          <rect x="95" y="117" width="${dadW}" height="34" rx="8" fill="#fbbf24" stroke="#d97706" stroke-width="2"/>
          <text x="${95 + dadW / 2}" y="139" text-anchor="middle" font-size="14" font-weight="900" fill="#78350f">
            ${shift === -5 ? '5(x - 5) + 3 = 38 歲' : `${dad} 歲`}
          </text>

          <!-- Constant Age Difference Bracket -->
          <line x1="${95 + aliW}" y1="90" x2="${95 + aliW}" y2="195" stroke="#ef4444" stroke-width="2" stroke-dasharray="5 4"/>
          <line x1="${95 + dadW}" y1="152" x2="${95 + dadW}" y2="195" stroke="#ef4444" stroke-width="2" stroke-dasharray="5 4"/>
          <line x1="${95 + aliW}" y1="184" x2="${95 + dadW}" y2="184" stroke="#ef4444" stroke-width="4"/>
          <rect x="${95 + (aliW + dadW) / 2 - 90}" y="168" width="180" height="30" rx="15" fill="#fee2e2" stroke="#ef4444" stroke-width="2"/>
          <text x="${95 + (aliW + dadW) / 2}" y="188" text-anchor="middle" font-size="14" font-weight="900" fill="#b91c1c">相差 ${dad - ali} 歲（永遠不變！）</text>
        </svg>
      `;
    }

    draw();
    slider.oninput = () => { stopAnim(); shift = +slider.value; draw(); };
    container.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { stopAnim(); shift = +b.dataset.t; draw(); });
    container.querySelector('#agePlay').onclick = () => {
      stopAnim(); shift = -5; draw();
      activeTimer = setInterval(() => {
        if (shift >= 10) { stopAnim(); return; }
        shift++; draw();
      }, 260);
    };
  }

  // ==================== 6. 撲滿零錢合理性 ====================
  function renderPiggyBank(container) {
    let x = 4; // 5-dollar coins (can be 4.25 to demo impossibility!)
    container.innerHTML = `
      <div class="anim-svg-wrap" id="pigSvg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn" data-px="4">4 枚 5 元 → 104 元</button>
          <button class="anim-btn primary" data-px="4.25">⚠️ 強行湊 105 元 (4.25 枚!)</button>
          <button class="anim-btn" data-px="5">5 枚 5 元 → 108 元</button>
        </div>
        <div class="anim-readout" id="pigReadout"></div>
      </div>
    `;
    const wrap = container.querySelector('#pigSvg');
    const readout = container.querySelector('#pigReadout');

    function draw() {
      const total = 70 + 5 * x + (18 - x);
      const isBad = !Number.isInteger(x);
      container.querySelectorAll('[data-px]').forEach(b => b.classList.toggle('active', parseFloat(b.dataset.px) === x));
      readout.textContent = isBad
        ? '⚠️ 5 元硬幣必須切成 4.25 枚！與事實不符 → 不合理！'
        : `總金額 = 70 + 5×${x} + 1×${18 - x} = ${total} 元（跳過 105 元！）`;
      readout.className = 'anim-readout' + (isBad ? ' danger' : '');

      let c10 = '';
      for (let i = 0; i < 7; i++) {
        c10 += `<circle cx="${65 + i * 38}" cy="70" r="16" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
                <text x="${65 + i * 38}" y="75" text-anchor="middle" font-size="12" font-weight="900" fill="#0f172a">10</text>`;
      }

      let c5 = '';
      const full5 = Math.floor(x);
      for (let i = 0; i < full5; i++) {
        c5 += `<circle cx="${65 + i * 42}" cy="150" r="16" fill="#fde047" stroke="#ca8a04" stroke-width="2"/>
               <text x="${65 + i * 42}" y="155" text-anchor="middle" font-size="12" font-weight="900" fill="#713f12">5</text>`;
      }
      if (isBad) {
        const cx = 65 + full5 * 42;
        c5 += `<path d="M ${cx} 150 L ${cx} 134 A 16 16 0 0 1 ${cx + 16} 150 Z" fill="#fca5a5" stroke="#dc2626" stroke-width="2"/>
               <text x="${cx + 18}" y="138" font-size="12" font-weight="900" fill="#dc2626">0.25 枚？❌</text>`;
      }

      wrap.innerHTML = `
        <svg viewBox="0 0 800 215" xmlns="http://www.w3.org/2000/svg">
          <text x="45" y="34" font-size="14" font-weight="800" fill="#334155">已知 10 元硬幣 7 枚 ＝ 70 元（固定）</text>
          ${c10}

          <text x="45" y="118" font-size="14" font-weight="800" fill="#a16207">5 元硬幣：${x} 枚（其餘 1 元硬幣 ${18 - x} 枚）</text>
          ${c5}

          <!-- Right Summary Card -->
          <rect x="445" y="32" width="320" height="156" rx="14" fill="${isBad ? '#fef2f2' : '#f8fafc'}" stroke="${isBad ? '#ef4444' : '#cbd5e1'}" stroke-width="2.5"/>
          <text x="605" y="68" text-anchor="middle" font-size="15" font-weight="800" fill="#334155">算出的撲滿總金額</text>
          <text x="605" y="116" text-anchor="middle" font-size="36" font-weight="900" fill="${isBad ? '#dc2626' : '#2563eb'}">${total} 元</text>
          <text x="605" y="154" text-anchor="middle" font-size="13" font-weight="700" fill="${isBad ? '#b91c1c' : '#475569'}">
            ${isBad ? '❌ 17 ÷ 4 = 4.25 枚，硬幣不能切開！' : '每多換 1 枚 5 元總額 +4 元（104 → 108）'}
          </text>
        </svg>
      `;
    }

    draw();
    container.querySelectorAll('[data-px]').forEach(b => b.onclick = () => { x = parseFloat(b.dataset.px); draw(); });
  }

  // ==================== 7. 環保杯咖啡費用天平 ====================
  function renderCoffee(container) {
    let x = 25;
    container.innerHTML = `
      <div class="anim-svg-wrap" id="cofSvg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="cofPlay">▶ 自動平衡天平</button>
          <button class="anim-btn" id="cofReset">↺ 重設</button>
        </div>
        <div class="anim-slider-wrap">
          <label>咖啡原價 x = <strong id="cofX">25</strong> 元（環保杯價 <strong id="cofD">20</strong> 元）</label>
          <input type="range" id="cofSlider" min="15" max="50" value="25" />
        </div>
        <div class="anim-readout" id="cofReadout"></div>
      </div>
    `;
    const wrap = container.querySelector('#cofSvg');
    const slider = container.querySelector('#cofSlider');
    const cofX = container.querySelector('#cofX');
    const cofD = container.querySelector('#cofD');
    const readout = container.querySelector('#cofReadout');

    function draw() {
      const left = 60 * x;
      const right = 70 * (x - 5);
      const match = left === right;
      const diff = right - left; // positive -> right heavier -> tilt clockwise
      const angle = Math.max(-14, Math.min(14, diff / 45));

      cofX.textContent = x;
      cofD.textContent = x - 5;
      slider.value = x;
      readout.textContent = match ? '🎉 費用完全相等！都是 2100 元（原價 35 元）' : `未自備 ${left} 元 vs 自備 ${right} 元`;
      readout.className = 'anim-readout' + (match ? ' success' : '');

      wrap.innerHTML = `
        <svg viewBox="0 0 800 230" xmlns="http://www.w3.org/2000/svg">
          <text x="400" y="26" text-anchor="middle" font-size="14" font-weight="800" fill="#334155">
            左盤：30 天×2 杯 = 60 杯原價　⚖️　右盤：35 天×2 杯 = 70 杯（每杯省 5 元）
          </text>

          <!-- Base Fulcrum -->
          <polygon points="400,152 368,210 432,210" fill="#475569"/>
          <rect x="330" y="206" width="140" height="12" rx="6" fill="#1e293b"/>

          <!-- Tilting Beam -->
          <g transform="rotate(${angle} 400 152)">
            <line x1="170" y1="152" x2="630" y2="152" stroke="${match ? '#10b981' : '#334155'}" stroke-width="8" stroke-linecap="round"/>
            <circle cx="400" cy="152" r="9" fill="${match ? '#10b981' : '#f59e0b'}"/>

            <!-- Left Pan -->
            <rect x="90" y="72" width="175" height="72" rx="12" fill="#eff6ff" stroke="#3b82f6" stroke-width="2.5"/>
            <text x="177" y="98" text-anchor="middle" font-size="13" font-weight="800" fill="#1d4ed8">未自備 60 杯 × ${x} 元</text>
            <text x="177" y="128" text-anchor="middle" font-size="22" font-weight="900" fill="#0f172a">${left} 元</text>

            <!-- Right Pan -->
            <rect x="535" y="72" width="175" height="72" rx="12" fill="#ecfdf5" stroke="#10b981" stroke-width="2.5"/>
            <text x="622" y="98" text-anchor="middle" font-size="13" font-weight="800" fill="#047857">自備 70 杯 × ${x - 5} 元</text>
            <text x="622" y="128" text-anchor="middle" font-size="22" font-weight="900" fill="#0f172a">${right} 元</text>
          </g>
        </svg>
      `;
    }

    draw();
    slider.oninput = () => { stopAnim(); x = +slider.value; draw(); };
    container.querySelector('#cofReset').onclick = () => { stopAnim(); x = 25; draw(); };
    container.querySelector('#cofPlay').onclick = () => {
      stopAnim(); x = 20; draw();
      activeTimer = setInterval(() => {
        if (x >= 35) { stopAnim(); return; }
        x++; draw();
      }, 140);
    };
  }

  // ==================== 8. 台北 101 飲料杯模型 ====================
  function renderTower101(container) {
    let x = 10; // medium cups
    container.innerHTML = `
      <div class="anim-svg-wrap" id="t101Svg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="t101Play">▶ 自動調配 509 cm</button>
          <button class="anim-btn" id="t101Reset">↺ 重設</button>
        </div>
        <div class="anim-slider-wrap">
          <label>中杯 (13cm) x = <strong id="t101X">10</strong> 個（大杯 18cm：<strong id="t101Y">20</strong> 個）</label>
          <input type="range" id="t101Slider" min="0" max="30" value="10" />
        </div>
        <div class="anim-readout" id="t101Readout"></div>
      </div>
    `;
    const wrap = container.querySelector('#t101Svg');
    const slider = container.querySelector('#t101Slider');
    const tX = container.querySelector('#t101X');
    const tY = container.querySelector('#t101Y');
    const readout = container.querySelector('#t101Readout');

    function draw() {
      const y = 30 - x;
      const cupsH = 13 * x + 18 * y;
      const totalH = 54 + cupsH;
      const match = totalH === 509;
      tX.textContent = x;
      tY.textContent = y;
      slider.value = x;
      readout.textContent = match ? '🎉 剛好 509 公分！（中杯 17 個、大杯 13 個）' : `目前總高：${totalH} 公分（目標 509 公分）`;
      readout.className = 'anim-readout' + (match ? ' success' : '');

      // Horizontal stacked tower representation for crisp wide view
      const scale = 0.95; // 600 cm -> 570 px
      const baseW = 54 * scale;
      const medW = 13 * x * scale;
      const lrgW = 18 * y * scale;
      const targetX = 80 + 509 * scale;

      wrap.innerHTML = `
        <svg viewBox="0 0 800 220" xmlns="http://www.w3.org/2000/svg">
          <text x="80" y="34" font-size="15" font-weight="800" fill="#1e293b">台北 101 模型高度堆疊尺（底座 54 cm ＋ 中杯 13x ＋ 大杯 18(30-x)）</text>

          <!-- Target line -->
          <line x1="${targetX}" y1="48" x2="${targetX}" y2="178" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 4"/>
          <rect x="${targetX - 46}" y="46" width="92" height="24" rx="6" fill="#fee2e2" stroke="#ef4444"/>
          <text x="${targetX}" y="62" text-anchor="middle" font-size="12" font-weight="900" fill="#b91c1c">目標 509 cm</text>

          <!-- Stacked Bars -->
          <rect x="80" y="92" width="${baseW}" height="52" rx="6" fill="#64748b" stroke="#334155" stroke-width="2"/>
          <text x="${80 + baseW / 2}" y="122" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">底座 54</text>

          <rect x="${80 + baseW}" y="92" width="${medW}" height="52" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
          ${medW > 46 ? `<text x="${80 + baseW + medW / 2}" y="122" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">中杯 ${13 * x}</text>` : ''}

          <rect x="${80 + baseW + medW}" y="92" width="${lrgW}" height="52" rx="4" fill="#14b8a6" stroke="#0f766e" stroke-width="2"/>
          ${lrgW > 46 ? `<text x="${80 + baseW + medW + lrgW / 2}" y="122" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">大杯 ${18 * y}</text>` : ''}

          <!-- Current total tag -->
          <text x="${80 + baseW + medW + lrgW + 12}" y="124" font-size="17" font-weight="900" fill="${match ? '#059669' : '#1d4ed8'}">${totalH} cm</text>

          <!-- Cups only bracket -->
          <path d="M ${80 + baseW} 156 L ${80 + baseW} 168 L ${targetX} 168 L ${targetX} 156" fill="none" stroke="#0284c7" stroke-width="2.5"/>
          <text x="${(80 + baseW + targetX) / 2}" y="190" text-anchor="middle" font-size="14" font-weight="800" fill="#0369a1">飲料杯部分目標高 ＝ 509 - 54 ＝ 455 cm（目前杯身：${cupsH} cm）</text>
        </svg>
      `;
    }

    draw();
    slider.oninput = () => { stopAnim(); x = +slider.value; draw(); };
    container.querySelector('#t101Reset').onclick = () => { stopAnim(); x = 10; draw(); };
    container.querySelector('#t101Play').onclick = () => {
      stopAnim(); x = 5; draw();
      activeTimer = setInterval(() => {
        if (x >= 17) { stopAnim(); return; }
        x++; draw();
      }, 220);
    };
  }

  // ==================== 9. 登高爬樓梯一題多解 ====================
  function renderStairs(container) {
    let t = 0; // minutes 0..10
    container.innerHTML = `
      <div class="anim-svg-wrap" id="stSvg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="stPlay">▶ 播放登高比賽</button>
          <button class="anim-btn" id="stReset">↺ 回到起跑</button>
        </div>
        <div class="anim-slider-wrap">
          <label>經過時間 t = <strong id="stT">0</strong> 分鐘</label>
          <input type="range" id="stSlider" min="0" max="10" step="0.5" value="0" />
        </div>
        <div class="anim-readout" id="stReadout">甲先出發 2 分鐘！</div>
      </div>
    `;
    const wrap = container.querySelector('#stSvg');
    const slider = container.querySelector('#stSlider');
    const stT = container.querySelector('#stT');
    const readout = container.querySelector('#stReadout');

    function draw() {
      const sA = Math.round(40 * t);
      const sB = t <= 2 ? 0 : Math.round(50 * (t - 2));
      const gap = sA - sB;
      const done = t === 10;
      stT.textContent = t;
      slider.value = t;
      readout.textContent = done
        ? '🏆 第 10 分鐘（乙爬 8 分）兩人同時抵達 400 階樓頂！'
        : (t <= 2 ? `甲獨自先爬：領先 ${gap} 階（乙等待中...）` : `乙追趕中！每分拉近 10 階，目前差距 ${gap} 階`);
      readout.className = 'anim-readout' + (done ? ' success' : '');

      const xA = 70 + (sA / 400) * 630;
      const xB = 70 + (sB / 400) * 630;

      wrap.innerHTML = `
        <svg viewBox="0 0 800 225" xmlns="http://www.w3.org/2000/svg">
          <text x="70" y="28" font-size="14" font-weight="800" fill="#334155">一樓起點 (0 階)</text>
          <text x="700" y="28" text-anchor="middle" font-size="14" font-weight="900" fill="#dc2626">🏁 樓頂終點 (400 階)</text>
          <line x1="700" y1="38" x2="700" y2="195" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 4"/>

          <!-- Track A -->
          <rect x="70" y="56" width="630" height="46" rx="10" fill="#eff6ff" stroke="#bfdbfe" stroke-width="2"/>
          <rect x="70" y="56" width="${Math.max(4, xA - 70)}" height="46" rx="10" fill="#93c5fd"/>
          <circle cx="${xA}" cy="79" r="18" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5"/>
          <text x="${xA}" y="84" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">甲</text>
          <text x="84" y="84" font-size="13" font-weight="800" fill="#1e3a8a">40 階/分 → 目前 ${sA} 階</text>

          <!-- Track B -->
          <rect x="70" y="128" width="630" height="46" rx="10" fill="#ecfdf5" stroke="#a7f3d0" stroke-width="2"/>
          <rect x="70" y="128" width="${Math.max(4, xB - 70)}" height="46" rx="10" fill="#6ee7b7"/>
          <circle cx="${xB}" cy="151" r="18" fill="#10b981" stroke="#065f46" stroke-width="2.5"/>
          <text x="${xB}" y="156" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">乙</text>
          <text x="84" y="156" font-size="13" font-weight="800" fill="#065f46">50 階/分 (晚 2 分出發) → 目前 ${sB} 階</text>

          <!-- Gap indicator -->
          ${!done && gap > 0 ? `
            <line x1="${xB}" y1="114" x2="${xA}" y2="114" stroke="#f59e0b" stroke-width="3"/>
            <text x="${(xA + xB) / 2}" y="111" text-anchor="middle" font-size="12" font-weight="900" fill="#b45309">差 ${gap} 階</text>
          ` : ''}
          <text x="400" y="208" text-anchor="middle" font-size="13" font-weight="700" fill="#475569">
            甲爬了 ${t} 分鐘 ｜ 乙爬了 ${Math.max(0, t - 2)} 分鐘
          </text>
        </svg>
      `;
    }

    draw();
    slider.oninput = () => { stopAnim(); t = parseFloat(slider.value); draw(); };
    container.querySelector('#stReset').onclick = () => { stopAnim(); t = 0; draw(); };
    container.querySelector('#stPlay').onclick = () => {
      stopAnim(); t = 0; draw();
      activeTimer = setInterval(() => {
        if (t >= 10) { stopAnim(); return; }
        t = Math.round((t + 0.5) * 10) / 10;
        draw();
      }, 240);
    };
  }

  // ==================== 10. 習作基礎 1 金錢雙線段 ====================
  function renderMoney(container) {
    let st = 0;
    container.innerHTML = `
      <div class="anim-svg-wrap" id="monSvg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="monPlay">▶ 逐步看懂線段</button>
          <button class="anim-btn" data-ms="0">1. 設乙 = x</button>
          <button class="anim-btn" data-ms="1">2. 甲 = 2x - 45</button>
          <button class="anim-btn" data-ms="2">3. 對照甲 = x + 75</button>
        </div>
        <div class="anim-readout" id="monReadout"></div>
      </div>
    `;
    const wrap = container.querySelector('#monSvg');
    const readout = container.querySelector('#monReadout');

    function draw() {
      container.querySelectorAll('[data-ms]').forEach(b => b.classList.toggle('active', +b.dataset.ms === st));
      const msgs = [
        '先以基準「乙」畫一條長度為 x 的線段',
        '甲是乙的 2 倍少 45 → 畫 2 段 x 再往回扣掉 45 元',
        '🎉 對齊一看：第 2 段 x 剛好就是 75 + 45 = 120 元！（共 120 + 195 = 315 元）'
      ];
      readout.textContent = msgs[st];
      readout.className = 'anim-readout' + (st === 2 ? ' success' : '');

      wrap.innerHTML = `
        <svg viewBox="0 0 800 220" xmlns="http://www.w3.org/2000/svg">
          <!-- Yi -->
          <text x="45" y="64" font-size="16" font-weight="900" fill="#0369a1">乙</text>
          <rect x="90" y="40" width="270" height="36" rx="8" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
          <text x="225" y="63" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">x ${st === 2 ? '(= 120 元)' : ''}</text>

          ${st >= 1 ? `
            <!-- Jia -->
            <text x="45" y="138" font-size="16" font-weight="900" fill="#047857">甲</text>
            <rect x="90" y="114" width="270" height="36" rx="8" fill="#10b981" stroke="#059669" stroke-width="2"/>
            <text x="225" y="137" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">x</text>
            <rect x="360" y="114" width="168" height="36" rx="6" fill="#34d399" stroke="#059669" stroke-width="2"/>
            <text x="444" y="137" text-anchor="middle" font-size="14" font-weight="900" fill="#064e3b">${st === 2 ? '比乙多 75 元' : '2x - 45 的後半段'}</text>
            <!-- Missing 45 dashed -->
            <rect x="528" y="114" width="102" height="36" rx="6" fill="#fef3c7" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5 4"/>
            <text x="579" y="137" text-anchor="middle" font-size="14" font-weight="900" fill="#b45309">少 45 元</text>
          ` : ''}

          ${st === 2 ? `
            <line x1="360" y1="78" x2="360" y2="180" stroke="#6366f1" stroke-width="2" stroke-dasharray="4 3"/>
            <path d="M 360 164 L 360 176 L 630 176 L 630 164" fill="none" stroke="#4f46e5" stroke-width="3"/>
            <text x="495" y="198" text-anchor="middle" font-size="15" font-weight="900" fill="#4338ca">這整段是 1 個 x ＝ 75 ＋ 45 ＝ 120 元！</text>
          ` : ''}
        </svg>
      `;
    }

    draw();
    container.querySelectorAll('[data-ms]').forEach(b => b.onclick = () => { stopAnim(); st = +b.dataset.ms; draw(); });
    container.querySelector('#monPlay').onclick = () => {
      stopAnim(); st = 0; draw();
      activeTimer = setInterval(() => { if (st >= 2) { stopAnim(); return; } st++; draw(); }, 1100);
    };
  }

  // ==================== 11. 習作基礎 2 投資三柱基準線 ====================
  function renderInvest(container) {
    let leveled = false;
    container.innerHTML = `
      <div class="anim-svg-wrap" id="invSvg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="invToggle">▶ 補平對齊成 3x 動畫</button>
          <button class="anim-btn" id="invReset">↺ 恢復原狀</button>
        </div>
        <div class="anim-readout" id="invReadout">以「乙 = x」當基準虛線，總和 168 萬</div>
      </div>
    `;
    const wrap = container.querySelector('#invSvg');
    const readout = container.querySelector('#invReadout');

    function draw() {
      readout.textContent = leveled
        ? '🎉 扣掉甲多出的 15、補上丙缺少的 27 → 3x = 168 - 15 + 27 = 180 → x = 60 萬！'
        : '甲 = x + 15、乙 = x、丙 = x - 27，三人共 168 萬元';
      readout.className = 'anim-readout' + (leveled ? ' success' : '');

      const baseLineX = 410; // represents x = 60
      wrap.innerHTML = `
        <svg viewBox="0 0 800 220" xmlns="http://www.w3.org/2000/svg">
          <text x="100" y="26" font-size="14" font-weight="800" fill="#334155">中間橋梁「乙」＝ x 萬元（虛線對齊基準）</text>
          <line x1="${baseLineX}" y1="36" x2="${baseLineX}" y2="196" stroke="#4f46e5" stroke-width="2.5" stroke-dasharray="6 4"/>

          <!-- Jia -->
          <text x="55" y="72" font-size="15" font-weight="900" fill="#1e293b">甲</text>
          <rect x="100" y="48" width="310" height="36" rx="8" fill="#3b82f6"/>
          <text x="255" y="71" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">x ${leveled ? '(60 萬)' : ''}</text>
          <rect x="410" y="48" width="85" height="36" rx="6" fill="${leveled ? '#e2e8f0' : '#f59e0b'}" stroke="#b45309" stroke-dasharray="${leveled ? '5 4' : 'none'}"/>
          <text x="452" y="71" text-anchor="middle" font-size="13" font-weight="900" fill="${leveled ? '#64748b' : '#fff'}">${leveled ? '-15 移走' : '+15 萬'}</text>

          <!-- Yi -->
          <text x="55" y="124" font-size="15" font-weight="900" fill="#1e293b">乙</text>
          <rect x="100" y="100" width="310" height="36" rx="8" fill="#10b981"/>
          <text x="255" y="123" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">x ${leveled ? '(60 萬)' : ''}</text>

          <!-- Bing -->
          <text x="55" y="176" font-size="15" font-weight="900" fill="#1e293b">丙</text>
          <rect x="100" y="152" width="190" height="36" rx="8" fill="#8b5cf6"/>
          <text x="195" y="175" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">x - 27 ${leveled ? '(33 萬)' : ''}</text>
          <rect x="290" y="152" width="120" height="36" rx="6" fill="${leveled ? '#c4b5fd' : '#f8fafc'}" stroke="#7c3aed" stroke-width="2" stroke-dasharray="5 4"/>
          <text x="350" y="175" text-anchor="middle" font-size="13" font-weight="900" fill="#5b21b6">${leveled ? '+27 補齊！' : '少 27 萬'}</text>

          <!-- Total box -->
          <rect x="540" y="62" width="225" height="106" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
          <text x="652" y="96" text-anchor="middle" font-size="14" font-weight="800" fill="#475569">${leveled ? '補平後三根一樣長！' : '三人合夥總額'}</text>
          <text x="652" y="134" text-anchor="middle" font-size="24" font-weight="900" fill="${leveled ? '#059669' : '#2563eb'}">${leveled ? '3x = 180 萬' : '168 萬元'}</text>
        </svg>
      `;
    }

    draw();
    container.querySelector('#invToggle').onclick = () => { leveled = !leveled; draw(); };
    container.querySelector('#invReset').onclick = () => { leveled = false; draw(); };
  }

  // ==================== 12. 習作基礎 3 買紅豆麵包 ====================
  function renderBread(container) {
    let highlight = false;
    container.innerHTML = `
      <div class="anim-svg-wrap" id="brSvg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="brPlay">▶ 透視「多買 2 個花 50 元」</button>
          <button class="anim-btn" id="brReset">↺ 恢復</button>
        </div>
        <div class="anim-readout" id="brReadout">兩條線都代表「秀珍錢包裡的總金額」</div>
      </div>
    `;
    const wrap = container.querySelector('#brSvg');
    const readout = container.querySelector('#brReadout');

    function draw() {
      readout.textContent = highlight
        ? '🎉 多買 2 個麵包 = 花掉剩下的 10 元 ＋ 不夠的 40 元 = 50 元 → 1 個 25 元！'
        : '上：6 個麵包 + 剩 10 元 ｜ 下：8 個麵包 - 不夠 40 元';
      readout.className = 'anim-readout' + (highlight ? ' success' : '');

      let b6 = '', b8 = '';
      for (let i = 0; i < 6; i++) {
        b6 += `<rect x="${75 + i * 68}" y="54" width="62" height="38" rx="9" fill="#d97706" stroke="#92400e" stroke-width="2"/>
               <text x="${106 + i * 68}" y="78" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">🥐 x</text>`;
      }
      for (let i = 0; i < 8; i++) {
        const extra = i >= 6;
        b8 += `<rect x="${75 + i * 68}" y="132" width="62" height="38" rx="9" fill="${extra && highlight ? '#ef4444' : '#d97706'}" stroke="#92400e" stroke-width="2"/>
               <text x="${106 + i * 68}" y="156" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">🥐 x</text>`;
      }

      wrap.innerHTML = `
        <svg viewBox="0 0 800 220" xmlns="http://www.w3.org/2000/svg">
          <text x="75" y="40" font-size="14" font-weight="800" fill="#334155">買 6 個還剩 10 元（總錢 ＝ 6x + 10）</text>
          ${b6}
          <rect x="483" y="54" width="52" height="38" rx="8" fill="#10b981" stroke="#047857" stroke-width="2"/>
          <text x="509" y="78" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">+10元</text>

          <!-- Wallet line -->
          <line x1="535" y1="42" x2="535" y2="188" stroke="#2563eb" stroke-width="3" stroke-dasharray="6 4"/>
          <text x="542" y="42" font-size="13" font-weight="900" fill="#1d4ed8">👛 錢包總金額 (160元)</text>

          <text x="75" y="120" font-size="14" font-weight="800" fill="#334155">買 8 個不夠 40 元（總錢 ＝ 8x - 40）</text>
          ${b8}
          <rect x="535" y="132" width="84" height="38" rx="6" fill="rgba(239,68,68,0.22)" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/>
          <text x="577" y="119" text-anchor="middle" font-size="12" font-weight="900" fill="#dc2626">超過錢包：不夠 40 元</text>

          ${highlight ? `
            <path d="M 483 180 L 483 194 L 619 194 L 619 180" fill="none" stroke="#dc2626" stroke-width="3"/>
            <text x="551" y="212" text-anchor="middle" font-size="14" font-weight="900" fill="#b91c1c">多這 2 個麵包 ＝ 10 + 40 ＝ 50 元 → 每個 25 元！</text>
          ` : ''}
        </svg>
      `;
    }

    draw();
    container.querySelector('#brPlay').onclick = () => { highlight = !highlight; draw(); };
    container.querySelector('#brReset').onclick = () => { highlight = false; draw(); };
  }

  // ==================== 13. 習作基礎 4 雙商店折扣比較 ====================
  function renderStores(container) {
    let reveal = 0; // 0: setup, 1: calc A, 2: calc B & compare
    container.innerHTML = `
      <div class="anim-svg-wrap" id="stoSvg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="stoPlay">▶ 播放雙商店比價</button>
          <button class="anim-btn" data-sr="0">1. 看折扣條</button>
          <button class="anim-btn" data-sr="1">2. 算出 A 定價</button>
          <button class="anim-btn" data-sr="2">3. 算出 B 並分勝負</button>
        </div>
        <div class="anim-readout" id="stoReadout"></div>
      </div>
    `;
    const wrap = container.querySelector('#stoSvg');
    const readout = container.querySelector('#stoReadout');

    function draw() {
      container.querySelectorAll('[data-sr]').forEach(b => b.classList.toggle('active', +b.dataset.sr === reveal));
      readout.textContent = reveal === 0 ? '分別比較兩家「折後價」與「原定價一半」的差距！'
        : (reveal === 1 ? 'A 商店：0.4x = 48 → 原定價 120 元！' : '🏆 B 商店 110 元 < A 商店 120 元 → B 商店較便宜！');
      readout.className = 'anim-readout' + (reveal === 2 ? ' success' : '');

      wrap.innerHTML = `
        <svg viewBox="0 0 800 230" xmlns="http://www.w3.org/2000/svg">
          <!-- Store A Card -->
          <rect x="28" y="20" width="360" height="190" rx="14" fill="#f8fafc" stroke="#3b82f6" stroke-width="2.5"/>
          <text x="208" y="48" text-anchor="middle" font-size="16" font-weight="900" fill="#1d4ed8">🏪 A 商店（原定價 x 元）</text>
          <rect x="52" y="68" width="280" height="30" rx="6" fill="#dbeafe" stroke="#3b82f6"/>
          <rect x="52" y="68" width="155" height="30" rx="6" fill="#60a5fa"/>
          <rect x="207" y="68" width="125" height="30" rx="4" fill="#f59e0b"/>
          <text x="129" y="88" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">一半 0.5x</text>
          <text x="269" y="88" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">多 0.4x = 48元</text>
          <text x="208" y="130" text-anchor="middle" font-size="14" font-weight="800" fill="#334155">0.9x = 0.5x + 48 ⇒ 0.4x = 48</text>
          <text x="208" y="176" text-anchor="middle" font-size="24" font-weight="900" fill="${reveal >= 1 ? '#1d4ed8' : '#94a3b8'}">${reveal >= 1 ? 'x = 120 元' : 'x = ？元'}</text>

          <!-- Store B Card -->
          <rect x="412" y="20" width="360" height="190" rx="14" fill="${reveal === 2 ? '#ecfdf5' : '#f8fafc'}" stroke="#10b981" stroke-width="${reveal === 2 ? 3.5 : 2.5}"/>
          <text x="592" y="48" text-anchor="middle" font-size="16" font-weight="900" fill="#047857">🏪 B 商店（原定價 y 元）</text>
          <rect x="436" y="68" width="248" height="30" rx="6" fill="#d1fae5" stroke="#10b981"/>
          <rect x="436" y="68" width="155" height="30" rx="6" fill="#34d399"/>
          <rect x="591" y="68" width="93" height="30" rx="4" fill="#fb7185"/>
          <text x="513" y="88" text-anchor="middle" font-size="12" font-weight="800" fill="#064e3b">一半 0.5y</text>
          <text x="637" y="88" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">0.3y = 33</text>
          <text x="592" y="130" text-anchor="middle" font-size="14" font-weight="800" fill="#334155">0.8y - 33 = 0.5y ⇒ 0.3y = 33</text>
          <text x="592" y="176" text-anchor="middle" font-size="24" font-weight="900" fill="${reveal === 2 ? '#059669' : '#94a3b8'}">${reveal === 2 ? 'y = 110 元 🏆較便宜!' : 'y = ？元'}</text>
        </svg>
      `;
    }

    draw();
    container.querySelectorAll('[data-sr]').forEach(b => b.onclick = () => { stopAnim(); reveal = +b.dataset.sr; draw(); });
    container.querySelector('#stoPlay').onclick = () => {
      stopAnim(); reveal = 0; draw();
      activeTimer = setInterval(() => { if (reveal >= 2) { stopAnim(); return; } reveal++; draw(); }, 950);
    };
  }

  // ==================== 14. 習作基礎 5 上下班速率 ====================
  function renderCommute(container) {
    let dist = 1.0;
    container.innerHTML = `
      <div class="anim-svg-wrap" id="comSvg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="comPlay">▶ 自動找出距離 x</button>
          <button class="anim-btn" id="comReset">↺ 重設</button>
        </div>
        <div class="anim-slider-wrap">
          <label>路線距離 x = <strong id="comX">1.0</strong> 公里</label>
          <input type="range" id="comSlider" min="0.5" max="4.0" step="0.5" value="1.0" />
        </div>
        <div class="anim-readout" id="comReadout"></div>
      </div>
    `;
    const wrap = container.querySelector('#comSvg');
    const slider = container.querySelector('#comSlider');
    const comX = container.querySelector('#comX');
    const readout = container.querySelector('#comReadout');

    function draw() {
      const tBike = +(dist / 10).toFixed(2);
      const tWalk = +(dist / 4).toFixed(2);
      const diff = +(tWalk - tBike).toFixed(2);
      const match = Math.abs(diff - 0.3) < 0.001;

      comX.textContent = dist.toFixed(1);
      slider.value = dist;
      readout.textContent = match
        ? '🎉 時間差剛好 0.3 小時！（路線長 2 公里）'
        : `快走 ${tWalk} hr － 騎車 ${tBike} hr ＝ 相差 ${diff} hr`;
      readout.className = 'anim-readout' + (match ? ' success' : '');

      const wBike = (tBike / 1.0) * 440;
      const wWalk = (tWalk / 1.0) * 440;

      wrap.innerHTML = `
        <svg viewBox="0 0 800 220" xmlns="http://www.w3.org/2000/svg">
          <text x="40" y="30" font-size="15" font-weight="800" fill="#1e293b">路線相同（${dist.toFixed(1)} 公里）：時間 ＝ 距離 ÷ 速率</text>

          <!-- Bike -->
          <text x="40" y="84" font-size="15" font-weight="800" fill="#0284c7">🚲 騎車 (10 km/h)</text>
          <rect x="200" y="60" width="${wBike}" height="36" rx="8" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
          <g transform="translate(${218 + wBike}, 78)">
            <text x="8" y="-5" text-anchor="middle" font-size="14" font-weight="800" font-style="italic" font-family="Times New Roman, Georgia, serif" fill="#0369a1">x</text>
            <line x1="-3" y1="0" x2="19" y2="0" stroke="#0369a1" stroke-width="1.8"/>
            <text x="8" y="14" text-anchor="middle" font-size="13" font-weight="800" font-family="Times New Roman, Georgia, serif" fill="#0369a1">10</text>
            <text x="26" y="5" font-size="14" font-weight="900" fill="#0369a1">= ${tBike} 小時</text>
          </g>

          <!-- Walk -->
          <text x="40" y="150" font-size="15" font-weight="800" fill="#059669">🚶 快走 (4 km/h)</text>
          <rect x="200" y="126" width="${wWalk}" height="36" rx="8" fill="#10b981" stroke="#047857" stroke-width="2"/>
          <g transform="translate(${218 + wWalk}, 144)">
            <text x="6" y="-5" text-anchor="middle" font-size="14" font-weight="800" font-style="italic" font-family="Times New Roman, Georgia, serif" fill="#047857">x</text>
            <line x1="-4" y1="0" x2="16" y2="0" stroke="#047857" stroke-width="1.8"/>
            <text x="6" y="14" text-anchor="middle" font-size="13" font-weight="800" font-family="Times New Roman, Georgia, serif" fill="#047857">4</text>
            <text x="22" y="5" font-size="14" font-weight="900" fill="#047857">= ${tWalk} 小時</text>
          </g>

          <!-- Diff bracket -->
          <line x1="${200 + wBike}" y1="98" x2="${200 + wBike}" y2="195" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="4 3"/>
          <line x1="${200 + wWalk}" y1="164" x2="${200 + wWalk}" y2="195" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="4 3"/>
          <line x1="${200 + wBike}" y1="186" x2="${200 + wWalk}" y2="186" stroke="${match ? '#10b981' : '#f59e0b'}" stroke-width="4"/>
          <text x="${200 + (wBike + wWalk) / 2}" y="208" text-anchor="middle" font-size="14" font-weight="900" fill="${match ? '#059669' : '#b45309'}">時間差 ＝ ${diff} 小時${match ? ' ✅' : '（目標 0.3）'}</text>
        </svg>
      `;
    }

    draw();
    slider.oninput = () => { stopAnim(); dist = parseFloat(slider.value); draw(); };
    container.querySelector('#comReset').onclick = () => { stopAnim(); dist = 1.0; draw(); };
    container.querySelector('#comPlay').onclick = () => {
      stopAnim(); dist = 0.5; draw();
      activeTimer = setInterval(() => {
        if (dist >= 2.0) { stopAnim(); return; }
        dist = +(dist + 0.5).toFixed(1); draw();
      }, 500);
    };
  }

  // ==================== 15. 習作基礎 6 硬幣成組合理性 ====================
  function renderCoins2(container) {
    let x = 4;
    container.innerHTML = `
      <div class="anim-svg-wrap" id="c2Svg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn" data-cx="4">4 組 → 差 80 元</button>
          <button class="anim-btn primary" data-cx="4.5">⚠️ 強行湊差 90 元 (4.5 組!)</button>
          <button class="anim-btn" data-cx="5">5 組 → 差 100 元</button>
        </div>
        <div class="anim-readout" id="c2Readout"></div>
      </div>
    `;
    const wrap = container.querySelector('#c2Svg');
    const readout = container.querySelector('#c2Readout');

    function draw() {
      const diff = 20 * x;
      const isBad = !Number.isInteger(x);
      container.querySelectorAll('[data-cx]').forEach(b => b.classList.toggle('active', parseFloat(b.dataset.cx) === x));
      readout.textContent = isBad
        ? '⚠️ 要差 90 元必須有 4.5 個 50 元硬幣！切半硬幣不合理！'
        : `每組（1 枚 50 元 vs 3 枚 10 元）差 20 元 → ${x} 組差 ${diff} 元`;
      readout.className = 'anim-readout' + (isBad ? ' danger' : '');

      let groupsSvg = '';
      const full = Math.floor(x);
      for (let i = 0; i < full; i++) {
        const gx = 45 + i * 118;
        groupsSvg += `
          <rect x="${gx}" y="48" width="104" height="126" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
          <text x="${gx + 52}" y="68" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">第 ${i + 1} 組 (+20元)</text>
          <circle cx="${gx + 52}" cy="100" r="18" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
          <text x="${gx + 52}" y="105" text-anchor="middle" font-size="13" font-weight="900" fill="#78350f">50</text>
          <circle cx="${gx + 24}" cy="146" r="13" fill="#cbd5e1" stroke="#475569"/>
          <text x="${gx + 24}" y="150" text-anchor="middle" font-size="10" font-weight="800">10</text>
          <circle cx="${gx + 52}" cy="146" r="13" fill="#cbd5e1" stroke="#475569"/>
          <text x="${gx + 52}" y="150" text-anchor="middle" font-size="10" font-weight="800">10</text>
          <circle cx="${gx + 80}" cy="146" r="13" fill="#cbd5e1" stroke="#475569"/>
          <text x="${gx + 80}" y="150" text-anchor="middle" font-size="10" font-weight="800">10</text>
        `;
      }
      if (isBad) {
        const gx = 45 + full * 118;
        groupsSvg += `
          <rect x="${gx}" y="48" width="104" height="126" rx="12" fill="#fef2f2" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="5 3"/>
          <text x="${gx + 52}" y="68" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626">半組？❌</text>
          <path d="M ${gx + 52} 82 A 18 18 0 0 0 ${gx + 52} 118 Z" fill="#fca5a5" stroke="#dc2626" stroke-width="2"/>
          <text x="${gx + 52}" y="146" text-anchor="middle" font-size="12" font-weight="900" fill="#b91c1c">0.5 枚 50 元</text>
          <text x="${gx + 52}" y="164" text-anchor="middle" font-size="11" font-weight="700" fill="#b91c1c">1.5 枚 10 元</text>
        `;
      }

      wrap.innerHTML = `
        <svg viewBox="0 0 800 210" xmlns="http://www.w3.org/2000/svg">
          <text x="45" y="28" font-size="14" font-weight="800" fill="#1e293b">分組思考：1 枚 50 元搭配 3 枚 10 元，每組差額 ＝ 50 - 30 ＝ 20 元</text>
          ${groupsSvg}
          <text x="400" y="198" text-anchor="middle" font-size="16" font-weight="900" fill="${isBad ? '#dc2626' : '#1d4ed8'}">
            總差額 ＝ 20 × ${x} ＝ ${diff} 元${isBad ? '（非整數枚，不合理 ❌）' : ''}
          </text>
        </svg>
      `;
    }

    draw();
    container.querySelectorAll('[data-cx]').forEach(b => b.onclick = () => { x = parseFloat(b.dataset.cx); draw(); });
  }

  // ==================== 16. 習作精熟 1 複合長方形切割 ====================
  function renderGeometry(container) {
    let step = 0; // 0: original, 1: cut lines, 2: explode & show widths, 3: plug x=4 verify 75
    container.innerHTML = `
      <div class="anim-svg-wrap" id="geoSvg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="geoPlay">▶ 播放切割動畫</button>
          <button class="anim-btn" data-gs="0">1. 原圖輪廓</button>
          <button class="anim-btn" data-gs="1">2. 水平切割 A/B/C</button>
          <button class="anim-btn" data-gs="2">3. 展開求各塊邊長</button>
          <button class="anim-btn" data-gs="3">4. 代入 x=4 驗算</button>
        </div>
        <div class="anim-readout" id="geoReadout"></div>
      </div>
    `;
    const wrap = container.querySelector('#geoSvg');
    const readout = container.querySelector('#geoReadout');

    function draw() {
      container.querySelectorAll('[data-gs]').forEach(b => b.classList.toggle('active', +b.dataset.gs === step));
      const msgs = [
        '不規則階梯圖形總面積 = 75，怎麼求 x？',
        '水平畫兩條虛線，切成 A、B、C 三塊長方形！',
        '關鍵推導：C 的總寬 ＝ B 的寬 (x-3) ＋ 凸出 (x+8) ＝ 2x + 5！',
        '🎉 代入 x = 4：A(8) ＋ B(2) ＋ C(65) ＝ 75，完全吻合！'
      ];
      readout.textContent = msgs[step];
      readout.className = 'anim-readout' + (step === 3 ? ' success' : '');

      const gapA = step >= 2 ? -14 : 0;
      const gapC = step >= 2 ? 16 : 0;

      wrap.innerHTML = `
        <svg viewBox="0 0 800 250" xmlns="http://www.w3.org/2000/svg">
          <!-- Block A: width x (visual 150), height 2 (visual 42) -->
          <g transform="translate(0, ${gapA})">
            <rect x="170" y="34" width="150" height="42" fill="${step === 0 ? '#e2e8f0' : '#bfdbfe'}" stroke="#1e3a8a" stroke-width="2.5"/>
            <text x="245" y="25" text-anchor="middle" font-size="14" font-weight="900" fill="#1e3a8a">x ${step === 3 ? '(=4)' : ''}</text>
            <text x="334" y="60" font-size="14" font-weight="800" fill="#1e3a8a">2</text>
            <text x="245" y="60" text-anchor="middle" font-size="15" font-weight="900" fill="#1d4ed8">A${step >= 2 ? '：2x' : ''}${step === 3 ? ' = 8' : ''}</text>
            ${step <= 1 ? `<text x="275" y="90" font-size="12" font-weight="800" fill="#dc2626">← 內縮 3 →</text>` : ''}
          </g>

          <!-- Block B: width x-3 (visual 70), height 2 (visual 42) -->
          <g>
            <rect x="170" y="76" width="70" height="42" fill="${step === 0 ? '#e2e8f0' : '#bbf7d0'}" stroke="#14532d" stroke-width="2.5"/>
            <text x="155" y="102" text-anchor="end" font-size="14" font-weight="900" fill="#15803d">${step >= 1 ? '寬 x - 3' : ''}${step === 3 ? ' (=1)' : ''}</text>
            <text x="252" y="102" font-size="14" font-weight="800" fill="#14532d">2</text>
            <text x="205" y="102" text-anchor="middle" font-size="14" font-weight="900" fill="#15803d">B${step === 3 ? '=2' : ''}</text>
          </g>

          <!-- Block C: width 2x+5 (visual 380), height 5 (visual 88) -->
          <g transform="translate(0, ${gapC})">
            <rect x="170" y="118" width="380" height="88" fill="${step === 0 ? '#e2e8f0' : '#fde68a'}" stroke="#92400e" stroke-width="2.5"/>
            <line x1="240" y1="118" x2="240" y2="206" stroke="#b45309" stroke-width="1.8" stroke-dasharray="5 4"/>
            <text x="395" y="111" text-anchor="middle" font-size="14" font-weight="900" fill="#92400e">右半凸出 x + 8 ${step === 3 ? '(=12)' : ''}</text>
            <text x="564" y="167" font-size="15" font-weight="900" fill="#92400e">5</text>
            <text x="360" y="164" text-anchor="middle" font-size="16" font-weight="900" fill="#b45309">C${step >= 2 ? '：5(2x + 5)' : ''}${step === 3 ? ' = 65' : ''}</text>
            <text x="360" y="226" text-anchor="middle" font-size="14" font-weight="900" fill="#b45309">${step >= 2 ? '總寬 = (x - 3) + (x + 8) = 2x + 5' : ''}${step === 3 ? ' (= 13)' : ''}</text>
          </g>

          <!-- Right equation summary -->
          <rect x="595" y="34" width="185" height="170" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
          <text x="687" y="64" text-anchor="middle" font-size="14" font-weight="900" fill="#334155">面積加總</text>
          <text x="687" y="96" text-anchor="middle" font-size="13" font-weight="800" fill="#1d4ed8">A = 2x ${step === 3 ? '→ 8' : ''}</text>
          <text x="687" y="124" text-anchor="middle" font-size="13" font-weight="800" fill="#15803d">B = 2(x-3) ${step === 3 ? '→ 2' : ''}</text>
          <text x="687" y="152" text-anchor="middle" font-size="13" font-weight="800" fill="#b45309">C = 5(2x+5) ${step === 3 ? '→ 65' : ''}</text>
          <line x1="615" y1="166" x2="760" y2="166" stroke="#94a3b8"/>
          <text x="687" y="190" text-anchor="middle" font-size="15" font-weight="900" fill="#0f172a">合計 ＝ 75</text>
        </svg>
      `;
    }

    draw();
    container.querySelectorAll('[data-gs]').forEach(b => b.onclick = () => { stopAnim(); step = +b.dataset.gs; draw(); });
    container.querySelector('#geoPlay').onclick = () => {
      stopAnim(); step = 0; draw();
      activeTimer = setInterval(() => { if (step >= 3) { stopAnim(); return; } step++; draw(); }, 1100);
    };
  }

  // ==================== 17. 習作精熟 2 四人數字卡推理 ====================
  function renderCards(container) {
    let phase = 0; // 0: face down, 1: reveal 22/24/26/28, 2: test Jia=22 fail, 3: solved!
    container.innerHTML = `
      <div class="anim-svg-wrap" id="crdSvg"></div>
      <div class="anim-controls-bar">
        <div class="anim-btn-group">
          <button class="anim-btn primary" id="crdPlay">▶ 播放偵探破案動畫</button>
          <button class="anim-btn" data-cp="0">1. 四張連續偶數</button>
          <button class="anim-btn" data-cp="1">2. 解方程翻牌</button>
          <button class="anim-btn" data-cp="2">3. 測試甲=22(失敗❌)</button>
          <button class="anim-btn" data-cp="3">4. 鎖定丁 = 26 ✅</button>
        </div>
        <div class="anim-readout" id="crdReadout"></div>
      </div>
    `;
    const wrap = container.querySelector('#crdSvg');
    const readout = container.querySelector('#crdReadout');

    function draw() {
      container.querySelectorAll('[data-cp]').forEach(b => b.classList.toggle('active', +b.dataset.cp === phase));
      const msgs = [
        '先由甲與丙的話列出：x + (x+2) + (x+4) + (x+6) = 100',
        '翻牌成功！四張卡是 22、24、26、28（最大 28 歸乙）',
        '若甲=22，丁=(28+22)÷2 = 25（四張牌裡沒有 25 ❌！）',
        '🎉 所以甲必為 24，丁 = (28+24)÷2 = 26，丙 = 22！破案！'
      ];
      readout.textContent = msgs[phase];
      readout.className = 'anim-readout' + (phase === 3 ? ' success' : (phase === 2 ? ' danger' : ''));

      const cards = [
        { expr: 'x', val: 22, owner: phase === 3 ? '丙' : (phase === 2 ? '試甲?' : '?') },
        { expr: 'x + 2', val: 24, owner: phase === 3 ? '甲' : '?' },
        { expr: 'x + 4', val: 26, owner: phase === 3 ? '丁 ⭐' : '?' },
        { expr: 'x + 6', val: 28, owner: phase >= 1 ? '乙 (最大)' : '?' }
      ];

      const cardSvg = cards.map((c, i) => {
        const cx = 75 + i * 172;
        const isTarget = phase === 3 && i === 2;
        const isFail = phase === 2 && i === 0;
        const bg = phase === 0 ? '#1e293b' : (isTarget ? '#dcfce7' : (isFail ? '#fee2e2' : '#f8fafc'));
        const border = isTarget ? '#10b981' : (isFail ? '#ef4444' : (phase >= 1 && i === 3 ? '#3b82f6' : '#94a3b8'));
        return `
          <rect x="${cx}" y="42" width="136" height="122" rx="14" fill="${bg}" stroke="${border}" stroke-width="3"/>
          <text x="${cx + 68}" y="70" text-anchor="middle" font-size="13" font-weight="800" fill="${phase === 0 ? '#94a3b8' : '#475569'}">${c.expr}</text>
          <text x="${cx + 68}" y="114" text-anchor="middle" font-size="34" font-weight="900" fill="${phase === 0 ? '#fcd34d' : (isTarget ? '#059669' : '#0f172a')}">${phase === 0 ? '?' : c.val}</text>
          <rect x="${cx + 18}" y="128" width="100" height="24" rx="12" fill="${isTarget ? '#10b981' : (phase >= 1 && i === 3 ? '#3b82f6' : '#e2e8f0')}"/>
          <text x="${cx + 68}" y="145" text-anchor="middle" font-size="12" font-weight="900" fill="${isTarget || (phase >= 1 && i === 3) ? '#fff' : '#334155'}">${c.owner}</text>
        `;
      }).join('');

      const logicArc = phase === 2
        ? `<path d="M 143 172 Q 395 202 659 172" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 4"/>
           <text x="400" y="216" text-anchor="middle" font-size="14" font-weight="900" fill="#dc2626">(22 + 28) ÷ 2 = 25（無此卡 ❌，甲不可能是 22！）</text>`
        : (phase === 3
          ? `<path d="M 315 172 Q 487 200 659 172" fill="none" stroke="#10b981" stroke-width="3.5"/>
             <text x="487" y="216" text-anchor="middle" font-size="14" font-weight="900" fill="#059669">丁 ＝ (甲 24 ＋ 乙 28) ÷ 2 ＝ 26（剛好在正中間 ✅）</text>`
          : `<text x="400" y="204" text-anchor="middle" font-size="14" font-weight="700" fill="#475569">四張數字卡總和 ＝ 100（連續偶數每次 +2）</text>`);

      wrap.innerHTML = `
        <svg viewBox="0 0 800 225" xmlns="http://www.w3.org/2000/svg">
          <text x="400" y="25" text-anchor="middle" font-size="15" font-weight="800" fill="#1e293b">四人數字卡偵探推理桌</text>
          ${cardSvg}
          ${logicArc}
        </svg>
      `;
    }

    draw();
    container.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => { stopAnim(); phase = +b.dataset.cp; draw(); });
    container.querySelector('#crdPlay').onclick = () => {
      stopAnim(); phase = 0; draw();
      activeTimer = setInterval(() => { if (phase >= 3) { stopAnim(); return; } phase++; draw(); }, 1250);
    };
  }

  window.MathApp.renderAnimation = renderAnimation;
  window.MathApp.stopAnimation = stopAnim;
})();
