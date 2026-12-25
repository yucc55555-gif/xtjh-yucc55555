(function () {
  const { UNITS, PROBLEMS, renderAnimation } = window.MathApp;

  const STORAGE_KEY = 'math33_solved_v1';

  const state = {
    currentIdx: 0,
    currentStep: 1,
    currentMethodIdx: 0,
    teacherMode: false,
    collectedClues: new Set(),
    visualHintOpen: false,
    varAnsweredCorrect: false,
    assembledChips: [],
    eqSolved: false,
    solverVisibleCount: 0,
    solvedIds: loadSolved()
  };

  function loadSolved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  }

  function saveSolved() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.solvedIds]));
    } catch {
      // ignore storage errors
    }
  }

  // DOM References
  const $ = (id) => document.getElementById(id);

  function getProblem() {
    return PROBLEMS[state.currentIdx];
  }

  function getMethod() {
    const p = getProblem();
    return p.methods[state.currentMethodIdx] || p.methods[0];
  }

  function getAllClues(problem) {
    const list = [];
    const scan = (arr) => {
      arr.forEach((tok) => {
        if (tok.quote) {
          scan(tok.quote);
        } else if (tok.clueId) {
          list.push(tok);
        }
      });
    };
    scan(problem.stemTokens);
    return list;
  }

  function normalizeEq(str) {
    return str.replace(/\s+/g, '').replace(/\*/g, '×');
  }

  // Render textbook-style vertical stacked fractions & italic x/y safely without touching HTML tags
  function formatMathHtml(input) {
    if (!input) return '';
    const styleVars = (s) => s.replace(/\b([xy])\b/g, '<i class="math-var">$1</i>');
    const makeFrac = (num, den) =>
      `<span class="math-frac"><span class="math-num">${styleVars(num)}</span><span class="math-den">${styleVars(den)}</span></span>`;

    // Split by HTML tags so attributes and tags are never altered
    return String(input)
      .split(/(<[^>]+>)/g)
      .map((part) => {
        if (part.startsWith('<')) return part;
        // 1. Parenthesized numerator fraction e.g. (x - 2)/6 or (28+22)/2
        let out = part.replace(/\(([^()]+)\)\/([0-9]+(?:\.[0-9]+)?)/g, (_, n, d) => makeFrac(n.trim(), d));
        // 2. Standard fraction e.g. x/4, x/10, 17/4, 1/2, x/0.9, 200/40
        out = out.replace(/\b([xy]|[0-9]+)\/([0-9]+(?:\.[0-9]+)?)\b/g, (_, n, d) => makeFrac(n, d));
        return out;
      })
      .join('');
  }

  // ==================== Sidebar Navigation ====================
  function renderSidebar() {
    const unitList = $('unitList');
    unitList.innerHTML = '';

    UNITS.forEach((unit) => {
      const unitProblems = PROBLEMS.filter((p) => p.unitId === unit.id);
      const solvedInUnit = unitProblems.filter((p) => state.solvedIds.has(p.id)).length;

      const group = document.createElement('div');
      group.className = 'unit-group';

      const header = document.createElement('div');
      header.className = 'unit-group-header';
      header.innerHTML = `
        <span>${unit.name}</span>
        <span class="unit-count">${solvedInUnit}/${unitProblems.length}</span>
      `;
      group.appendChild(header);

      const listEl = document.createElement('div');
      listEl.className = 'unit-problems';

      unitProblems.forEach((prob) => {
        const globalIdx = PROBLEMS.findIndex((x) => x.id === prob.id);
        const isSolved = state.solvedIds.has(prob.id);
        const btn = document.createElement('button');
        btn.className = 'problem-nav-item' +
          (globalIdx === state.currentIdx ? ' active' : '') +
          (isSolved ? ' solved' : '');
        btn.innerHTML = `
          <span class="problem-nav-num">${prob.shortNum}</span>
          <span class="problem-nav-title">${prob.title}</span>
          ${isSolved ? '<span class="problem-nav-check">✓</span>' : ''}
        `;
        btn.onclick = () => {
          loadProblem(globalIdx);
          $('sidebar').classList.remove('open');
        };
        listEl.appendChild(btn);
      });

      group.appendChild(listEl);
      unitList.appendChild(group);
    });

    $('progressCount').textContent = `${state.solvedIds.size} / ${PROBLEMS.length}`;
  }

  // ==================== Load Problem ====================
  function loadProblem(idx) {
    state.currentIdx = Math.max(0, Math.min(PROBLEMS.length - 1, idx));
    state.currentStep = 1;
    state.currentMethodIdx = 0;
    state.collectedClues = new Set();
    state.visualHintOpen = state.teacherMode;
    state.varAnsweredCorrect = false;
    state.assembledChips = [];
    state.eqSolved = false;
    state.solverVisibleCount = state.teacherMode ? 99 : 1;

    const prob = getProblem();
    const unit = UNITS.find((u) => u.id === prob.unitId);

    // Banner meta
    $('currentUnitBadge').textContent = unit ? unit.name : '';
    $('currentSourceBadge').textContent = prob.source;
    $('currentCategoryBadge').textContent = prob.category;
    $('btnPrevProblem').disabled = state.currentIdx === 0;
    $('btnNextProblem').disabled = state.currentIdx === PROBLEMS.length - 1;

    if (state.teacherMode) {
      getAllClues(prob).forEach((c) => state.collectedClues.add(c.clueId));
    }

    renderSidebar();
    renderStem();
    renderDiagram();
    renderBuilder();
    renderSolver();
    updateStepperUI();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== Stepper UI ====================
  function updateStepperUI() {
    const prob = getProblem();
    const totalClues = getAllClues(prob).length;
    const stepDone = {
      1: state.collectedClues.size >= totalClues && totalClues > 0,
      2: state.currentStep >= 3 || state.eqSolved,
      3: state.eqSolved,
      4: state.solvedIds.has(prob.id)
    };

    document.querySelectorAll('.step-item').forEach((btn) => {
      const s = +btn.dataset.step;
      btn.classList.toggle('active', s === state.currentStep);
      btn.classList.toggle('done', !!stepDone[s]);
    });

    // Visual focus highlight on the active section card
    $('stemCard').classList.toggle('step-focus', state.currentStep === 1);
    $('diagramSection').classList.toggle('step-focus', state.currentStep === 2);
    $('builderSection').classList.toggle('step-focus', state.currentStep === 3);
    $('solverSection').classList.toggle('step-focus', state.currentStep === 4);
  }

  function goToStep(stepNum, shouldScroll = true) {
    state.currentStep = stepNum;
    updateStepperUI();
    if (!shouldScroll) return;
    const map = {
      1: $('stemCard'),
      2: $('diagramSection'),
      3: $('builderSection'),
      4: $('solverSection')
    };
    const target = map[stepNum];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // ==================== Step 1: Stem & Clue Collection ====================
  function renderStem() {
    const prob = getProblem();
    const box = $('problemTextBox');
    box.innerHTML = '';

    const buildNodes = (tokens, parentEl) => {
      tokens.forEach((tok) => {
        if (tok.br) {
          parentEl.appendChild(document.createElement('br'));
          return;
        }
        if (tok.quote) {
          const qDiv = document.createElement('div');
          qDiv.className = 'sub-quote';
          buildNodes(tok.quote, qDiv);
          parentEl.appendChild(qDiv);
          return;
        }
        if (tok.clueId) {
          const span = document.createElement('span');
          const collected = state.collectedClues.has(tok.clueId);
          span.className = `clue-token type-${tok.type}${collected ? ' collected' : ''}`;
          span.textContent = tok.text;
          span.dataset.clueId = tok.clueId;
          span.title = collected ? `已收集：${tok.label}` : '點擊收集此關鍵線索！';
          span.onclick = () => collectClue(tok.clueId, span);
          parentEl.appendChild(span);
        } else {
          parentEl.appendChild(document.createTextNode(tok.text));
        }
      });
    };

    buildNodes(prob.stemTokens, box);
    renderClueTray();
  }

  function collectClue(clueId, tokenEl) {
    const wasNew = !state.collectedClues.has(clueId);
    state.collectedClues.add(clueId);
    if (tokenEl) {
      tokenEl.classList.add('collected', 'just-collected');
      setTimeout(() => tokenEl.classList.remove('just-collected'), 380);
    }
    renderClueTray();
    updateStepperUI();

    const total = getAllClues(getProblem()).length;
    if (wasNew && state.collectedClues.size === total) {
      $('clueStatusMsg').textContent = '🎉 全部關鍵線索收集完成！往下觀看「互動動畫圖解」吧！';
    }
  }

  function renderClueTray() {
    const prob = getProblem();
    const allClues = getAllClues(prob);
    const collectedList = allClues.filter((c) => state.collectedClues.has(c.clueId));

    $('clueCounter').textContent = `已收集 ${collectedList.length} / ${allClues.length}`;
    const grid = $('clueCardsGrid');
    grid.innerHTML = '';

    if (collectedList.length === 0) {
      $('clueStatusMsg').textContent = '點擊上方有黃色虛線或綠色外框的關鍵字詞收集資料卡';
      return;
    }

    if (collectedList.length < allClues.length) {
      $('clueStatusMsg').textContent = `很棒！還差 ${allClues.length - collectedList.length} 張線索卡就收集完畢！`;
    } else {
      $('clueStatusMsg').textContent = '✅ 已找齊全部破題關鍵！隨時可操作下方動畫圖解！';
    }

    collectedList.forEach((c) => {
      const card = document.createElement('div');
      card.className = `clue-card-item ${c.type}`;
      card.innerHTML = `
        <div class="clue-card-top">
          <span class="clue-card-value">${formatMathHtml(c.text)}</span>
          <span class="clue-card-tag">${c.type === 'concept' ? '觀念關鍵' : '關鍵數據'}</span>
        </div>
        <div class="clue-card-desc"><strong>${c.label}：</strong>${formatMathHtml(c.desc)}</div>
      `;
      grid.appendChild(card);
    });
  }

  // ==================== Step 2: Interactive SVG Animation ====================
  function renderDiagram() {
    const prob = getProblem();
    $('diagramTitle').textContent = prob.diagramTitle;
    $('visualHintBtnText').textContent = state.visualHintOpen ? '隱藏破題提示' : prob.visualHintBtn;
    const banner = $('visualHintBanner');
    banner.innerHTML = formatMathHtml(prob.visualHintText);
    banner.classList.toggle('hidden', !state.visualHintOpen);

    renderAnimation($('svgStageContainer'), prob.animType);
  }

  // ==================== Step 3: Variable & Equation Assembly ====================
  function renderBuilder() {
    const prob = getProblem();
    const method = getMethod();

    // Method Switcher (for multi-method or A/B store problems)
    const switcher = $('methodSwitcher');
    if (prob.methods.length > 1) {
      switcher.classList.remove('hidden');
      switcher.innerHTML = '';
      prob.methods.forEach((m, i) => {
        const btn = document.createElement('button');
        btn.className = 'method-tab-btn' + (i === state.currentMethodIdx ? ' active' : '');
        btn.textContent = m.methodName || `方法 ${i + 1}`;
        btn.onclick = () => {
          state.currentMethodIdx = i;
          state.varAnsweredCorrect = false;
          state.assembledChips = [];
          state.eqSolved = false;
          state.solverVisibleCount = state.teacherMode ? 99 : 1;
          renderBuilder();
          renderSolver();
          updateStepperUI();
        };
        switcher.appendChild(btn);
      });
    } else {
      switcher.classList.add('hidden');
    }

    // 3-1 Variable choices
    const varGrid = $('varOptionsGrid');
    const varFb = $('varFeedback');
    varGrid.innerHTML = '';
    varFb.classList.add('hidden');

    method.varChoices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.className = 'var-option-btn';
      btn.innerHTML = formatMathHtml(choice.text);
      if (state.teacherMode && choice.isCorrect) {
        btn.classList.add('correct');
      }
      btn.onclick = () => {
        varGrid.querySelectorAll('.var-option-btn').forEach((b) => b.classList.remove('correct', 'wrong'));
        btn.classList.add(choice.isCorrect ? 'correct' : 'wrong');
        varFb.innerHTML = formatMathHtml(choice.feedback);
        varFb.className = `feedback-box ${choice.isCorrect ? 'ok' : 'err'}`;
        state.varAnsweredCorrect = choice.isCorrect;
      };
      varGrid.appendChild(btn);
    });

    // 3-2 Equation assembly
    $('eqRelationHint').innerHTML = '💡 ' + formatMathHtml(method.relationHint);
    $('eqFeedback').classList.add('hidden');
    renderEqDropzone();

    const palette = $('eqPalette');
    palette.innerHTML = '';
    method.palette.forEach((chip) => {
      const btn = document.createElement('button');
      btn.className = `eq-chip kind-${chip.kind}`;
      btn.innerHTML = formatMathHtml(chip.text);
      btn.onclick = () => {
        state.assembledChips.push({ text: chip.text, kind: chip.kind });
        state.eqSolved = false;
        $('eqFeedback').classList.add('hidden');
        renderEqDropzone();
      };
      palette.appendChild(btn);
    });
  }

  function renderEqDropzone() {
    const zone = $('eqDropzone');
    zone.innerHTML = '';
    zone.classList.toggle('valid', state.eqSolved);

    if (state.assembledChips.length === 0) {
      zone.innerHTML = '<span class="eq-placeholder">點擊下方資料卡與運算符號，依序排入組裝方程式...</span>';
      return;
    }

    state.assembledChips.forEach((chip, i) => {
      const btn = document.createElement('button');
      btn.className = `eq-chip kind-${chip.kind} placed`;
      btn.innerHTML = formatMathHtml(chip.text);
      btn.title = '點擊可移除此卡片';
      btn.onclick = () => {
        state.assembledChips.splice(i, 1);
        state.eqSolved = false;
        renderEqDropzone();
      };
      zone.appendChild(btn);
    });
  }

  function checkAssembledEquation() {
    const method = getMethod();
    const fb = $('eqFeedback');
    const userStr = normalizeEq(state.assembledChips.map((c) => c.text).join(''));

    if (!userStr) {
      fb.textContent = '請先點擊下方卡片組裝出方程式，或點「⚡ 示範正確列式」查看！';
      fb.className = 'feedback-box err';
      return;
    }

    const accepted = method.acceptedEquations.map(normalizeEq);
    if (accepted.includes(userStr)) {
      state.eqSolved = true;
      renderEqDropzone();
      fb.innerHTML = '🎉 <strong>組裝完全正確！</strong>你成功把文字題翻譯成一元一次方程式了！現在往下進行步驟 4 動畫求解吧！';
      fb.className = 'feedback-box ok';
      updateStepperUI();
      setTimeout(() => goToStep(4, true), 500);
    } else {
      fb.innerHTML = `🤔 目前拼出的算式是 ${formatMathHtml(state.assembledChips.map(c => c.text).join(' '))}，還差一點點喔！對照一下提示「${formatMathHtml(method.relationHint)}」，或點擊移除錯誤的卡片重新組裝！`;
      fb.className = 'feedback-box err';
    }
  }

  // ==================== Step 4: Animated Algebraic Solver ====================
  function renderSolver() {
    const prob = getProblem();
    const method = getMethod();
    const list = $('solverStepsList');
    const totalSteps = method.solverSteps.length;
    const count = Math.min(totalSteps, Math.max(1, state.solverVisibleCount));

    list.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const s = method.solverSteps[i];
      const row = document.createElement('div');
      row.className = 'solver-step-row' +
        (i === count - 1 ? ' latest' : '') +
        (s.isWarn ? ' warn' : '');
      row.innerHTML = `
        <div class="solver-idx">${i + 1}</div>
        <div>
          <div class="solver-math">${formatMathHtml(s.mathHtml)}</div>
          <div class="solver-note">${formatMathHtml(s.note)}</div>
        </div>
      `;
      list.appendChild(row);
    }

    const allShown = count >= totalSteps;
    const nextBar = $('solverNextBar');
    if (nextBar) {
      nextBar.classList.toggle('hidden', allShown);
    }
    $('btnSolverNext').disabled = allShown;
    $('btnSolverNext').textContent = allShown ? '✓ 已顯示全部步驟' : `▶ 顯示下一步 (${count}/${totalSteps})`;

    const ansCard = $('answerCard');
    if (allShown) {
      ansCard.classList.remove('hidden');
      $('finalAnswerText').innerHTML = formatMathHtml(method.finalAnswer);
      $('finalTakeawayText').innerHTML = formatMathHtml(method.takeaway);

      if (!state.solvedIds.has(prob.id)) {
        state.solvedIds.add(prob.id);
        saveSolved();
        renderSidebar();
        updateStepperUI();
      }

      const isLast = state.currentIdx === PROBLEMS.length - 1;
      $('btnCompleteNext').textContent = isLast ? '🏆 恭喜完成全單元 17 題！回到第 1 題' : '完成這題，挑戰下一題 →';
    } else {
      ansCard.classList.add('hidden');
    }
  }

  // ==================== Event Wiring ====================
  function bindEvents() {
    // Prev / Next Problem
    $('btnPrevProblem').onclick = () => loadProblem(state.currentIdx - 1);
    $('btnNextProblem').onclick = () => loadProblem(state.currentIdx + 1);

    // Stepper clicks
    document.querySelectorAll('.step-item').forEach((btn) => {
      btn.onclick = () => goToStep(+btn.dataset.step, true);
    });

    // Step 1 controls
    $('btnRevealAllClues').onclick = () => {
      getAllClues(getProblem()).forEach((c) => state.collectedClues.add(c.clueId));
      renderStem();
      updateStepperUI();
    };
    $('btnResetClues').onclick = () => {
      state.collectedClues.clear();
      renderStem();
      updateStepperUI();
    };

    // Step 2 controls
    $('btnToggleVisualHint').onclick = () => {
      state.visualHintOpen = !state.visualHintOpen;
      const prob = getProblem();
      $('visualHintBtnText').textContent = state.visualHintOpen ? '隱藏破題提示' : prob.visualHintBtn;
      $('visualHintBanner').classList.toggle('hidden', !state.visualHintOpen);
    };
    $('btnGoStep3').onclick = () => goToStep(3, true);

    // Step 3 controls
    $('btnEqUndo').onclick = () => {
      state.assembledChips.pop();
      state.eqSolved = false;
      $('eqFeedback').classList.add('hidden');
      renderEqDropzone();
    };
    $('btnEqClear').onclick = () => {
      state.assembledChips = [];
      state.eqSolved = false;
      $('eqFeedback').classList.add('hidden');
      renderEqDropzone();
    };
    $('btnEqAutoFill').onclick = () => {
      const method = getMethod();
      state.assembledChips = method.demoChips.map((txt) => {
        const found = method.palette.find((p) => p.text === txt);
        return { text: txt, kind: found ? found.kind : 'var' };
      });
      renderEqDropzone();
      checkAssembledEquation();
    };
    $('btnEqCheck').onclick = checkAssembledEquation;

    // Step 4 controls
    $('btnSolverNext').onclick = () => {
      state.solverVisibleCount++;
      renderSolver();
      const target = $('solverNextBar').classList.contains('hidden')
        ? $('answerCard')
        : $('solverNextBar');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    };
    $('btnSolverReset').onclick = () => {
      state.solverVisibleCount = 1;
      renderSolver();
    };
    $('btnSolverAll').onclick = () => {
      state.solverVisibleCount = 99;
      renderSolver();
    };
    $('btnCompleteNext').onclick = () => {
      const nextIdx = state.currentIdx < PROBLEMS.length - 1 ? state.currentIdx + 1 : 0;
      loadProblem(nextIdx);
    };

    // Teacher Presentation Mode toggle
    $('btnTeacherMode').onclick = () => {
      state.teacherMode = !state.teacherMode;
      const btn = $('btnTeacherMode');
      btn.classList.toggle('active-mode', state.teacherMode);
      $('teacherModeLabel').textContent = state.teacherMode ? '教師示範模式 (已全開)' : '學生挑戰模式';
      loadProblem(state.currentIdx);
    };

    // Mobile sidebar toggle
    $('btnToggleSidebar').onclick = () => $('sidebar').classList.add('open');
    $('btnCloseSidebar').onclick = () => $('sidebar').classList.remove('open');
  }

  // Init
  bindEvents();
  loadProblem(0);
})();
