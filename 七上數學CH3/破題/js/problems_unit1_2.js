window.MathApp = window.MathApp || {};

window.MathApp.UNITS = [
  {
    id: 'unit1',
    name: '單元一：課本 3-3 自我評量',
    badge: '課本 p.213–215',
    desc: '數線、分配、打折、年齡差與合理性檢驗（6 題）'
  },
  {
    id: 'unit2',
    name: '單元二：扉選素養 ＆ 一題多解',
    badge: '課本 p.216–217',
    desc: '環保生活情境與登高比賽三種破題視角（3 題）'
  },
  {
    id: 'unit3',
    name: '單元三：習作 3-3 基礎練習',
    badge: '習作 p.63–65',
    desc: '金錢、投資、盈虧、折扣比較、速率與合理性（6 題）'
  },
  {
    id: 'unit4',
    name: '單元四：習作 3-3 精熟練習',
    badge: '習作 p.66',
    desc: '複合長方形切割面積 ＆ 四人數字卡推理（2 題）'
  }
];

window.MathApp.PROBLEMS_PART1 = [
  // ==================== 單元一：課本自我評量 1–6 ====================
  {
    id: 'u1_q1',
    unitId: 'unit1',
    shortNum: '自評 1',
    title: '數線青蛙相反數',
    source: '課本 p.213 自我評量 1',
    category: '數線與相反數',
    stemTokens: [
      { text: '有兩隻青蛙分別在' },
      { text: '數線上', clueId: 'c1', type: 'concept', label: '數線方向觀念', desc: '數線上「向左移動用減法（－）」，「向右移動用加法（＋）」。' },
      { text: '' },
      { text: '-17', clueId: 'd1', type: 'data', label: 'A 青蛙起點', desc: 'A 青蛙一開始在數線上 -17 的位置。' },
      { text: '與' },
      { text: '5', clueId: 'd2', type: 'data', label: 'B 青蛙起點', desc: 'B 青蛙一開始在數線上 5 的位置。' },
      { text: '的位置並朝' },
      { text: '相反方向跳（A 向左、B 向右）', clueId: 'c2', type: 'concept', label: '移動方向', desc: 'A 往左跳位置變小（減），B 往右跳位置變大（加）。' },
      { text: '。已知 A 青蛙跳' },
      { text: '1', clueId: 'd3', type: 'data', label: 'A 的跳躍比例', desc: '每次同步跳躍，A 移動 1 個單位；設 A 跳 x 單位。' },
      { text: '個單位，B 青蛙會跳' },
      { text: '3', clueId: 'd4', type: 'data', label: 'B 的跳躍比例', desc: 'B 跳的距離是 A 的 3 倍，所以 B 跳了 3x 單位。' },
      { text: '個單位，則 A 青蛙跳了多少個單位之後，其所到的位置會剛好是 B 青蛙所在位置的' },
      { text: '相反數', clueId: 'c3', type: 'concept', label: '相反數性質', desc: '兩數互為相反數 ⇔ 兩數相加等於 0！（例如 -23 + 23 = 0）' },
      { text: '？' }
    ],
    diagramTitle: '課本 p.213 自我評量 1 數線青蛙跳躍動畫',
    visualHintBtn: '顯示位置與相反數提示',
    visualHintText: '💡 破題關鍵：A 向左跳 x 單位後在 (-17 - x)，B 向右跳 3x 單位後在 (5 + 3x)。兩者互為「相反數」，代表它們到原點 0 距離相等、一正一負，相加一定等於 0！',
    animType: 'frog',
    methods: [
      {
        varChoices: [
          {
            text: '設 A 青蛙跳了 x 個單位，則 B 青蛙跳了 3x 個單位',
            isCorrect: true,
            feedback: '✅ 完美！題目直接問 A 跳了多少單位，且 B 是 A 的 3 倍，這樣設沒有分數最輕鬆！'
          },
          {
            text: '設 B 青蛙跳了 x 個單位，則 A 青蛙跳了 x/3 個單位',
            isCorrect: false,
            feedback: '💭 雖然也能算，但會出現分數 x/3 容易計算出錯。通常設「1 份」的 A 為 x 會更簡潔！'
          },
          {
            text: '設 A 最後的位置是 x，則 B 最後的位置是 x',
            isCorrect: false,
            feedback: '❌ 注意「相反數」是正負號相反（x 與 -x），不是相等喔！建議直接設跳躍單位為 x。'
          }
        ],
        relationHint: '等量關係：【A 最後位置】＋【B 最後位置】＝ 0',
        palette: [
          { text: '(-17 - x)', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '(5 + 3x)', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: '0', kind: 'num' },
          { text: '(-17 + x)', kind: 'var' },
          { text: '-', kind: 'op' }
        ],
        demoChips: ['(-17 - x)', '+', '(5 + 3x)', '=', '0'],
        acceptedEquations: [
          '(-17-x)+(5+3x)=0',
          '(5+3x)+(-17-x)=0',
          '-17-x+5+3x=0'
        ],
        solverSteps: [
          { mathHtml: '(-17 - x) + (5 + 3x) = 0', note: '依「互為相反數，兩數相加等於 0」列出方程式。' },
          { mathHtml: '-17 - x + 5 + 3x = 0', note: '去括號（括號前都是加號，直接去掉即可）。' },
          { mathHtml: '<span class="hl-move">2x</span> <span class="hl-move">- 12</span> = 0', note: '合併同類項：(-x + 3x) = 2x，(-17 + 5) = -12。' },
          { mathHtml: '2x = <span class="hl-move">12</span>', note: '把 -12 移到等號右邊變成 +12。' },
          { mathHtml: '<span class="hl-result">x = 6</span>', note: '兩邊同除以 2，解得 A 青蛙跳了 6 個單位！驗算：A 在 -17-6 = -23，B 在 5+18 = 23，剛好互為相反數 ✅' }
        ],
        finalAnswer: '答：6 個單位',
        takeaway: '📌 破題心法：遇到「相反數」馬上聯想「兩數相加 ＝ 0」；數線向左減、向右加！'
      }
    ]
  },

  {
    id: 'u1_q2',
    unitId: 'unit1',
    shortNum: '自評 2',
    title: '班級捐款人數分配',
    source: '課本 p.213 自我評量 2',
    category: '總數分配問題',
    stemTokens: [
      { text: '宜婷班上同學響應世界展望會捐款活動，有一部分人捐' },
      { text: '100', clueId: 'd1', type: 'data', label: 'A 組每人金額', desc: '捐 100 元組：若有 x 人，共捐 100x 元。' },
      { text: '元，其他的人都捐' },
      { text: '50', clueId: 'd2', type: 'data', label: 'B 組每人金額', desc: '捐 50 元組：剩下的人每人都捐 50 元。' },
      { text: '元，' },
      { text: '全班 27 人', clueId: 'c1', type: 'concept', label: '總人數固定', desc: '全部只有兩種捐款人，若 100 元有 x 人，50 元就是 (27 - x) 人！' },
      { text: '共捐了' },
      { text: '1950', clueId: 'd3', type: 'data', label: '捐款總金額', desc: '兩組金額加總剛好等於 1950 元，這就是等號右邊的目標值！' },
      { text: '元。求宜婷班上捐 100 元的有幾人？捐 50 元的有幾人？' }
    ],
    diagramTitle: '課本 p.213 自我評量 2 班級捐款人數與金額動態圖',
    visualHintBtn: '顯示人數拆分與總額提示',
    visualHintText: '💡 破題關鍵：全班固定 27 人！只要知道其中一種人數 x，另一種立刻用「總人數 － x」表示成 (27 - x)，再把「100 元組金額 ＋ 50 元組金額 ＝ 1950」列出來！',
    animType: 'donation',
    methods: [
      {
        varChoices: [
          {
            text: '設捐 100 元的有 x 人，則捐 50 元的有 (27 - x) 人',
            isCorrect: true,
            feedback: '✅ 正確！全班共 27 人，扣掉捐 100 元的 x 人，剩下的 (27 - x) 人全都捐 50 元。'
          },
          {
            text: '設捐 100 元的有 x 人，則捐 50 元的有 (27 + x) 人',
            isCorrect: false,
            feedback: '❌ 這樣加起來會超過 27 人喔！部分＝全部減去另一部分，應該是 (27 - x)。'
          },
          {
            text: '設捐 100 元的有 x 元，捐 50 元的有 (1950 - x) 人',
            isCorrect: false,
            feedback: '❌ 單位混在一起了！題目問「有幾人」，應該把「人數」設成 x。'
          }
        ],
        relationHint: '等量關係：【捐 100 元總額】＋【捐 50 元總額】＝ 1950',
        palette: [
          { text: '100x', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '50(27 - x)', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: '1950', kind: 'num' },
          { text: '50x', kind: 'var' },
          { text: '27', kind: 'num' }
        ],
        demoChips: ['100x', '+', '50(27 - x)', '=', '1950'],
        acceptedEquations: [
          '100x+50(27-x)=1950',
          '50(27-x)+100x=1950'
        ],
        solverSteps: [
          { mathHtml: '100x + 50(27 - x) = 1950', note: '列出總金額方程式。' },
          { mathHtml: '<span class="hl-move">2x + (27 - x) = 39</span>', note: '小技巧：等號兩邊同除以 50，數字瞬間變超小好算！' },
          { mathHtml: '2x - x = <span class="hl-move">39 - 27</span>', note: '合併 x 項，把 +27 移項到右邊變 -27。' },
          { mathHtml: '<span class="hl-result">x = 12</span>', note: '求得捐 100 元的有 12 人。' },
          { mathHtml: '捐 50 元：27 - 12 = <span class="hl-result">15 人</span>', note: '驗算：100×12 + 50×15 = 1200 + 750 = 1950 元，完全符合！✅' }
        ],
        finalAnswer: '答：捐 100 元的有 12 人，捐 50 元的有 15 人',
        takeaway: '📌 破題心法：經典「雞兔同籠」分配題！總量固定時，一個設 x、另一個設 (總數 - x)，且可先同除公因數簡化數字！'
      }
    ]
  },

  {
    id: 'u1_q3',
    unitId: 'unit1',
    shortNum: '自評 3',
    title: '露營烹飪分組灶位',
    source: '課本 p.214 自我評量 3',
    category: '分組盈虧問題',
    stemTokens: [
      { text: '內山國中七年級學生露營活動，舉辦烹飪比賽，原本主辦單位提供' },
      { text: '6', clueId: 'd1', type: 'data', label: '原每組人數', desc: '原本每個灶位安排 6 人一組。' },
      { text: '人一組的灶，後來發現這樣會' },
      { text: '多出 2 人', clueId: 'c1', type: 'concept', label: '總人數表法一', desc: '若有 x 個灶，每灶 6 人還多 2 人沒位置 → 總人數 ＝ 6x + 2。' },
      { text: '，臨時' },
      { text: '增加 3 個灶位', clueId: 'd2', type: 'data', label: '新灶位數量', desc: '灶位變多了！新的灶位數量為 (x + 3) 個。' },
      { text: '，並改為' },
      { text: '5', clueId: 'd3', type: 'data', label: '新每組人數', desc: '現在每個灶位安排 5 人一組。' },
      { text: '人一組，這樣' },
      { text: '正好分完', clueId: 'c2', type: 'concept', label: '總人數表法二', desc: '沒有多也沒有少！總人數 ＝ 5(x + 3)。兩種分法對應同一批學生，總人數相等！' },
      { text: '。試問原本主辦單位設定幾個灶位？' }
    ],
    diagramTitle: '課本 p.214 自我評量 3 露營分組灶位變化動畫',
    visualHintBtn: '顯示「總人數不變」破題提示',
    visualHintText: '💡 破題關鍵：不管怎麼換分組方式，參加露營的「學生總人數」是不會變的！用「原方案總人數 ＝ 新方案總人數」就能輕鬆列出等式！',
    animType: 'camping',
    methods: [
      {
        varChoices: [
          {
            text: '設原本主辦單位設定 x 個灶位，後來共有 (x + 3) 個灶位',
            isCorrect: true,
            feedback: '✅ 超棒！問什麼就設什麼，再用「總人數相等」列式，完全不會出現分數！'
          },
          {
            text: '設學生總人數為 x 人',
            isCorrect: false,
            feedback: '💭 雖然可行，但需要寫成 (x - 2)/6 + 3 = x/5 會出現分數，設「灶位數為 x」會簡單非常多！'
          }
        ],
        relationHint: '等量關係：【方案一學生總數】＝【方案二學生總數】',
        palette: [
          { text: '6x', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '2', kind: 'num' },
          { text: '=', kind: 'op' },
          { text: '5(x + 3)', kind: 'var' },
          { text: '-', kind: 'op' },
          { text: '5x + 3', kind: 'var' }
        ],
        demoChips: ['6x', '+', '2', '=', '5(x + 3)'],
        acceptedEquations: [
          '6x+2=5(x+3)',
          '5(x+3)=6x+2'
        ],
        solverSteps: [
          { mathHtml: '6x + 2 = 5(x + 3)', note: '方案一總人數 (6x + 2) 等於方案二總人數 5(x + 3)。' },
          { mathHtml: '6x + 2 = <span class="hl-move">5x + 15</span>', note: '利用分配律展開右邊括號：5×x + 5×3 = 5x + 15。' },
          { mathHtml: '6x <span class="hl-move">- 5x</span> = 15 <span class="hl-move">- 2</span>', note: '移項變號：把 5x 移到左邊、+2 移到右邊。' },
          { mathHtml: '<span class="hl-result">x = 13</span>', note: '原設定 13 個灶位！驗算：6×13+2 = 80 人，5×(13+3) = 80 人，完全吻合！✅' }
        ],
        finalAnswer: '答：13 個灶位',
        takeaway: '📌 破題心法：分組盈虧問題抓住「不變量（學生總數）」，注意「增加 3 個灶位」要加括號寫成 5(x + 3)！'
      }
    ]
  },

  {
    id: 'u1_q4',
    unitId: 'unit1',
    shortNum: '自評 4',
    title: '鉛筆盒打折與一半價差',
    source: '課本 p.214 自我評量 4',
    category: '折扣比例問題',
    stemTokens: [
      { text: '已知一個鉛筆盒' },
      { text: '打 9 折', clueId: 'd1', type: 'data', label: '九折倍數', desc: '打 9 折就是原價的 90%，寫成 0.9x。' },
      { text: '後的價錢' },
      { text: '恰好比', clueId: 'c1', type: 'concept', label: '等號關鍵字', desc: '「A 恰好比 B 多 60」翻譯成數學式就是：A ＝ B ＋ 60！' },
      { text: '原售價的' },
      { text: '一半', clueId: 'd2', type: 'data', label: '原價一半', desc: '原售價的一半就是 50%，寫成 0.5x（或 1/2 x）。' },
      { text: '多' },
      { text: '60', clueId: 'd3', type: 'data', label: '價格差距', desc: '九折價與一半價的差額剛好是 60 元。' },
      { text: '元，則一個鉛筆盒原售價是多少元？' }
    ],
    diagramTitle: '課本 p.214 自我評量 4 鉛筆盒折扣比例線段動畫',
    visualHintBtn: '顯示 0.9x 與 0.5x 差距提示',
    visualHintText: '💡 破題關鍵：把原售價 x 看成完整的 10 格（1.0x）。打 9 折佔 9 格（0.9x），一半佔 5 格（0.5x），多出來的 4 格（0.4x）剛好就是 60 元！',
    animType: 'pencilcase',
    methods: [
      {
        varChoices: [
          {
            text: '設一個鉛筆盒原售價為 x 元',
            isCorrect: true,
            feedback: '✅ 正確！打 9 折是 0.9x，一半是 0.5x，直覺又清楚！'
          },
          {
            text: '設打 9 折後的價錢為 x 元',
            isCorrect: false,
            feedback: '💭 若設折後價為 x，原價會變成 x/0.9 比較麻煩；折扣題幾乎都設「原價 / 定價」為 x！'
          }
        ],
        relationHint: '等量關係：【打 9 折價錢】＝【原價一半】＋ 60',
        palette: [
          { text: '0.9x', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: '0.5x', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '60', kind: 'num' },
          { text: '-', kind: 'op' },
          { text: '9x', kind: 'var' }
        ],
        demoChips: ['0.9x', '=', '0.5x', '+', '60'],
        acceptedEquations: [
          '0.9x=0.5x+60',
          '0.9x-0.5x=60',
          '0.5x+60=0.9x'
        ],
        solverSteps: [
          { mathHtml: '0.9x = 0.5x + 60', note: '打九折價 (0.9x) 等於原價一半 (0.5x) 再加 60 元。' },
          { mathHtml: '0.9x <span class="hl-move">- 0.5x</span> = 60', note: '將 0.5x 移項到左邊變成減 0.5x。' },
          { mathHtml: '<span class="hl-move">0.4x</span> = 60', note: '合併同類項：0.9 - 0.5 = 0.4（也就是原價的 4 格是 60 元）。' },
          { mathHtml: '<span class="hl-result">x = 150</span>', note: '兩邊同除以 0.4（或先同乘 10 變 4x = 600），得 x = 150！驗算：150×0.9=135，75+60=135 ✅' }
        ],
        finalAnswer: '答：150 元',
        takeaway: '📌 破題心法：折扣題一律設「原價 ＝ x」，打幾折就乘以 0.幾；遇到「A 比 B 多 60」就寫 A ＝ B ＋ 60！'
      }
    ]
  },

  {
    id: 'u1_q5',
    unitId: 'unit1',
    shortNum: '自評 5',
    title: '阿里父子年齡差不變',
    source: '課本 p.215 自我評量 5',
    category: '年齡時間問題',
    stemTokens: [
      { text: '已知' },
      { text: '5 年前', clueId: 'c1', type: 'concept', label: '時間點轉換', desc: '若阿里今年 x 歲，5 年前要減 5，所以阿里 5 年前是 (x - 5) 歲！' },
      { text: '阿里爸爸的年齡是阿里年齡的' },
      { text: '5 倍多 3 歲', clueId: 'd1', type: 'data', label: '5 年前爸爸年齡', desc: '用阿里 5 年前的年齡乘 5 再加 3：5(x - 5) + 3 歲。' },
      { text: '，' },
      { text: '10 年後', clueId: 'c2', type: 'concept', label: '年齡差陷阱破解', desc: '超級大重點：兩人的「年齡差」永遠不會改變！10 年後差 31 歲，代表 5 年前、今年也都是差 31 歲！' },
      { text: '兩人相差' },
      { text: '31', clueId: 'd2', type: 'data', label: '永遠固定的年齡差', desc: '爸爸年齡 － 阿里年齡 永遠等於 31！' },
      { text: '歲，請問阿里今年幾歲？' }
    ],
    diagramTitle: '課本 p.215 自我評量 5 父子時間軸與年齡差動畫',
    visualHintBtn: '顯示「年齡差不變」秘密提示',
    visualHintText: '💡 破題關鍵：拖拉下方時間軸看看！無論往過去或未來移動幾年，爸爸跟阿里同時變老或變年輕，中間的「年齡差 31 歲」完全不會改變！所以直接用「5 年前爸爸 － 5 年前阿里 ＝ 31」列式！',
    animType: 'age',
    methods: [
      {
        varChoices: [
          {
            text: '設阿里今年 x 歲，則 5 年前阿里是 (x - 5) 歲，爸爸是 [5(x - 5) + 3] 歲',
            isCorrect: true,
            feedback: '✅ 精準！直接設題目要求的「今年年齡」為 x，再扣 5 回到 5 年前的關係！'
          },
          {
            text: '設阿里今年 x 歲，則 5 年前爸爸是 (5x + 3) 歲',
            isCorrect: false,
            feedback: '❌ 差一點點！題目說的是「5 年前」的倍數關係，所以要用阿里 5 年前的 (x - 5) 去乘 5 喔！'
          }
        ],
        relationHint: '等量關係：【5 年前爸爸年齡】－【5 年前阿里年齡】＝ 31',
        palette: [
          { text: '[5(x - 5) + 3]', kind: 'var' },
          { text: '-', kind: 'op' },
          { text: '(x - 5)', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: '31', kind: 'num' },
          { text: '+', kind: 'op' },
          { text: '10', kind: 'num' }
        ],
        demoChips: ['[5(x - 5) + 3]', '-', '(x - 5)', '=', '31'],
        acceptedEquations: [
          '[5(x-5)+3]-(x-5)=31',
          '5(x-5)+3-(x-5)=31'
        ],
        solverSteps: [
          { mathHtml: '[5(x - 5) + 3] - (x - 5) = 31', note: '利用「任何時間點，父子年齡差都等於 31 歲」列式。' },
          { mathHtml: '<span class="hl-move">5x - 25 + 3</span> <span class="hl-move">- x + 5</span> = 31', note: '去括號小心變號！-(x - 5) 展開變成 -x + 5。' },
          { mathHtml: '4x - 17 = 31', note: '合併同類項：5x - x = 4x，-25 + 3 + 5 = -17。' },
          { mathHtml: '4x = <span class="hl-move">48</span>', note: '把 -17 移項到右邊：31 + 17 = 48。' },
          { mathHtml: '<span class="hl-result">x = 12</span>', note: '阿里今年 12 歲！驗算：5 年前阿里 7 歲、爸爸 5×7+3=38 歲，相差 38-7=31 歲 ✅' }
        ],
        finalAnswer: '答：阿里今年 12 歲',
        takeaway: '📌 破題心法：年齡問題最大法寶就是「兩人年齡差永遠不變」，看到「10 年後差 31 歲」別被年份嚇到！'
      }
    ]
  },

  {
    id: 'u1_q6',
    unitId: 'unit1',
    shortNum: '自評 6',
    title: '撲滿零錢合理性檢驗',
    source: '課本 p.215 自我評量 6',
    category: '解與情境合理性',
    stemTokens: [
      { text: '子惠某天計算撲滿中的零錢，已知' },
      { text: '10 元硬幣有 7 枚', clueId: 'd1', type: 'data', label: '已知 10 元金額', desc: '這部分已經固定！7 × 10 = 70 元。' },
      { text: '，' },
      { text: '5 元硬幣和 1 元硬幣共 18 枚', clueId: 'c1', type: 'concept', label: '未知枚數拆分', desc: '設 5 元有 x 枚，則 1 元有 (18 - x) 枚。' },
      { text: '，子惠算出總金額為' },
      { text: '105', clueId: 'd2', type: 'data', label: '宣稱總金額', desc: '我們假設總金額真的是 105 元，解出 x 看看合不合理！' },
      { text: '元，請問總金額 105 元' },
      { text: '是否合理', clueId: 'c2', type: 'concept', label: '合理性檢查標準', desc: '硬幣枚數必須是「正整數（或 0）」！若算出分數、小數或負數就是不合理！' },
      { text: '？' }
    ],
    diagramTitle: '課本 p.215 自我評量 6 撲滿硬幣組合合理性動畫',
    visualHintBtn: '顯示為什麼 105 元不可能湊出',
    visualHintText: '💡 破題關鍵：10 元已經佔了 70 元，剩下的 18 枚硬幣要湊出 35 元。每把 1 枚 1 元換成 5 元，總金額會一次跳 +4 元（100 → 104 → 108），剛好跳過 105 元！',
    animType: 'piggybank',
    methods: [
      {
        varChoices: [
          {
            text: '設 5 元硬幣有 x 枚，則 1 元硬幣有 (18 - x) 枚',
            isCorrect: true,
            feedback: '✅ 很棒！把所有硬幣面額乘以枚數加起來等於 105，再檢查 x 是不是整數！'
          },
          {
            text: '設總金額為 x 元',
            isCorrect: false,
            feedback: '❌ 題目已經給定要檢查總金額 105 元，應該設未知的「5 元硬幣枚數」為 x 喔！'
          }
        ],
        relationHint: '等量關係：【10 元總額】＋【5 元總額】＋【1 元總額】＝ 105',
        palette: [
          { text: '7×10', kind: 'num' },
          { text: '+', kind: 'op' },
          { text: '5x', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '1(18 - x)', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: '105', kind: 'num' }
        ],
        demoChips: ['7×10', '+', '5x', '+', '1(18 - x)', '=', '105'],
        acceptedEquations: [
          '7×10+5x+1(18-x)=105',
          '70+5x+1(18-x)=105',
          '5x+1(18-x)+7×10=105'
        ],
        solverSteps: [
          { mathHtml: '7×10 + 5x + 1(18 - x) = 105', note: '列出三種硬幣總金額等於 105 的方程式。' },
          { mathHtml: '70 + 18 + <span class="hl-move">4x</span> = 105', note: '整理數字與 x 項：7×10 = 70，5x - x = 4x。' },
          { mathHtml: '4x = 105 - 88 = <span class="hl-move">17</span>', note: '將 88 移項到右邊相減。' },
          { mathHtml: '<span class="hl-warn">x = 17/4 = 4.25（枚）</span>', note: '⚠️ 警報！算出 5 元硬幣是 4.25 枚，硬幣不可能被切開成 0.25 枚！', isWarn: true },
          { mathHtml: '結論：<span class="hl-warn">與事實不符 → 不合理</span>', note: '雖然數學計算無誤，但硬幣數量必為正整數，故子惠算出的 105 元不合理！', isWarn: true }
        ],
        finalAnswer: '答：不合理（算出 5 元硬幣為 17/4 枚，非整數）',
        takeaway: '📌 破題心法：解完方程式別急著寫答，一定要帶回生活情境檢查「人數、個數、枚數」是不是合理整數！'
      }
    ]
  },

  // ==================== 單元二：扉選素養 ＆ 一題多解 ====================
  {
    id: 'u2_q1',
    unitId: 'unit2',
    shortNum: '素養 Q1',
    title: '環保杯咖啡 30 天 vs 35 天',
    source: '課本 p.216 扉選素養 Q1',
    category: '生活素養費用問題',
    stemTokens: [
      { text: '已知阿南' },
      { text: '每天都會買 2 杯', clueId: 'd1', type: 'data', label: '每日杯數', desc: '記得每天是買 2 杯喔！30 天共 60 杯，35 天共 70 杯。' },
      { text: '相同價格的咖啡，自備環保杯，每杯咖啡可以' },
      { text: '省下 5 元', clueId: 'd2', type: 'data', label: '環保杯折價', desc: '若原價一杯 x 元，自備環保杯每杯只要 (x - 5) 元。' },
      { text: '，若未自備環保杯買' },
      { text: '30 天', clueId: 'd3', type: 'data', label: '未自備天數', desc: '總花費 ＝ 30 天 × 2 杯 × x 元 ＝ 60x 元。' },
      { text: '咖啡的費用，' },
      { text: '剛好與', clueId: 'c1', type: 'concept', label: '費用相等（＝）', desc: '兩段時間的總花費一模一樣，這就是等號！' },
      { text: '自備環保杯買' },
      { text: '35 天', clueId: 'd4', type: 'data', label: '自備天數', desc: '總花費 ＝ 35 天 × 2 杯 × (x - 5) 元 ＝ 70(x - 5) 元。' },
      { text: '咖啡的費用相同，則阿南買的咖啡一杯原價多少元？' }
    ],
    diagramTitle: '課本 p.216 扉選素養 Q1 環保杯咖啡費用天平動畫',
    visualHintBtn: '顯示「省下 350 元多喝 10 杯」直覺提示',
    visualHintText: '💡 破題關鍵：未自備買 30 天＝60 杯原價；自備買 35 天＝70 杯折價（每杯省 5 元，70 杯共省下 350 元）。既然總花費一樣，代表省下的 350 元剛好夠買多出來的 10 杯原價咖啡！',
    animType: 'coffee',
    methods: [
      {
        varChoices: [
          {
            text: '設一杯咖啡原價 x 元，自備環保杯後每杯 (x - 5) 元',
            isCorrect: true,
            feedback: '✅ 非常清楚！別忘了每天買 2 杯，左右兩邊都要乘以 2（或兩邊同時約掉 2 也可以）！'
          },
          {
            text: '設 30 天總花費為 x 元',
            isCorrect: false,
            feedback: '💭 若設總花費為 x，算單價會變分數 x/60，直接設「一杯原價 x 元」最快！'
          }
        ],
        relationHint: '等量關係：【未自備 30 天費用】＝【自備 35 天費用】',
        palette: [
          { text: '30×2×x', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: '35×2×(x - 5)', kind: 'var' },
          { text: '30x', kind: 'var' },
          { text: '35(x + 5)', kind: 'var' }
        ],
        demoChips: ['30×2×x', '=', '35×2×(x - 5)'],
        acceptedEquations: [
          '30×2×x=35×2×(x-5)',
          '35×2×(x-5)=30×2×x',
          '60x=70(x-5)'
        ],
        solverSteps: [
          { mathHtml: '30×2×x = 35×2×(x - 5)', note: '列出兩方案總花費相等（每天 2 杯）。' },
          { mathHtml: '60x = <span class="hl-move">70x - 350</span>', note: '化簡乘積並展開括號：70×x - 70×5 = 70x - 350。' },
          { mathHtml: '<span class="hl-move">350</span> = 70x <span class="hl-move">- 60x</span>', note: '把 -350 移到左邊、60x 移到右邊，讓係數保持正數更不容易算錯！' },
          { mathHtml: '10x = 350 ⇒ <span class="hl-result">x = 35</span>', note: '原價一杯 35 元！驗算：60×35 = 2100 元，70×30 = 2100 元，完全一樣 ✅' }
        ],
        finalAnswer: '答：咖啡一杯原價 35 元',
        takeaway: '📌 破題心法：題目中「每天 2 杯」雖然兩邊都乘 2 可以約掉，但列出完整算式最穩妥不漏條件！'
      }
    ]
  },

  {
    id: 'u2_q2',
    unitId: 'unit2',
    shortNum: '素養 Q2',
    title: '台北 101 飲料杯模型高塔',
    source: '課本 p.216 扉選素養 Q2',
    category: '生活素養堆疊問題',
    stemTokens: [
      { text: '小翊預計製作高度剛好為' },
      { text: '509 公分', clueId: 'd1', type: 'data', label: '模型總高度', desc: '整個模型包含「底座 ＋ 30 個飲料杯」共 509 公分。' },
      { text: '的台北 101 模型，' },
      { text: '底座為 54 公分', clueId: 'c1', type: 'concept', label: '要先扣掉底座！', desc: '只有上半部是用飲料杯堆的！杯子部分總高 ＝ 509 - 54 ＝ 455 公分。' },
      { text: '。其餘上半部用中杯與大杯製作，已知共用了' },
      { text: '30 個飲料杯', clueId: 'c2', type: 'concept', label: '總杯數固定', desc: '設中杯 x 個，則大杯就是 (30 - x) 個！' },
      { text: '，其中中杯、大杯的高度分別為' },
      { text: '13', clueId: 'd2', type: 'data', label: '中杯高度', desc: '每個中杯高 13 公分，x 個共高 13x 公分。' },
      { text: '、' },
      { text: '18', clueId: 'd3', type: 'data', label: '大杯高度', desc: '每個大杯高 18 公分，(30 - x) 個共高 18(30 - x) 公分。' },
      { text: '公分。請問模型使用中杯、大杯各多少個？' }
    ],
    diagramTitle: '課本 p.216 扉選素養 Q2 台北 101 飲料杯堆疊標尺動畫',
    visualHintBtn: '顯示扣除底座與高度配對提示',
    visualHintText: '💡 破題關鍵：先別忘了底座 54 公分！把 509 扣掉 54 後，剩下的 455 公分才是由 30 個杯子（中杯 13 cm、大杯 18 cm）疊出來的！試著拖拉下方滑桿調整中杯數量，看高塔高度怎麼逼近 509 公分！',
    animType: 'tower101',
    methods: [
      {
        varChoices: [
          {
            text: '設使用中杯 x 個，則使用大杯 (30 - x) 個',
            isCorrect: true,
            feedback: '✅ 很棒！接下來只要列出「中杯總高 ＋ 大杯總高 ＝ 509 - 54」就可以了！'
          },
          {
            text: '設中杯與大杯都用 x 個',
            isCorrect: false,
            feedback: '❌ 題目沒有說中杯和大杯一樣多喔！只知道合起來共 30 個。'
          }
        ],
        relationHint: '等量關係：【中杯總高】＋【大杯總高】＝【模型總高 － 底座高】',
        palette: [
          { text: '13x', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '18(30 - x)', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: '509 - 54', kind: 'num' },
          { text: '509', kind: 'num' }
        ],
        demoChips: ['13x', '+', '18(30 - x)', '=', '509 - 54'],
        acceptedEquations: [
          '13x+18(30-x)=509-54',
          '13x+18(30-x)=455',
          '18(30-x)+13x=509-54'
        ],
        solverSteps: [
          { mathHtml: '13x + 18(30 - x) = 509 - 54', note: '飲料杯疊起來的總高度等於總高 509 扣掉底座 54。' },
          { mathHtml: '13x + <span class="hl-move">540 - 18x</span> = <span class="hl-move">455</span>', note: '展開括號 18×30 = 540，右邊算出 509 - 54 = 455。' },
          { mathHtml: '<span class="hl-move">-5x</span> = 455 - 540 = <span class="hl-move">-85</span>', note: '合併 x 項得 -5x，把 540 移項到右邊相減得 -85。' },
          { mathHtml: '<span class="hl-result">x = 17</span>（中杯），大杯 = 30 - 17 = <span class="hl-result">13 個</span>', note: '驗算：13×17 + 18×13 + 54 = 221 + 234 + 54 = 509 公分！剛剛好 ✅' }
        ],
        finalAnswer: '答：中杯 17 個，大杯 13 個',
        takeaway: '📌 破題心法：讀圖文素養題時，最常掉進的陷阱是忘記扣掉「固定底座 54 公分」！'
      }
    ]
  },

  {
    id: 'u2_q3',
    unitId: 'unit2',
    shortNum: '一題多解',
    title: '登高爬樓梯比賽（三解法）',
    source: '課本 p.217 一題多解',
    category: '追趕問題・一題三解',
    stemTokens: [
      { text: '甲、乙兩人參加登高比賽，從一樓爬樓梯到樓頂，甲平均每分鐘爬' },
      { text: '40 階', clueId: 'd1', type: 'data', label: '甲的速率', desc: '甲每分鐘爬 40 階。' },
      { text: '，乙平均每分鐘爬' },
      { text: '50 階', clueId: 'd2', type: 'data', label: '乙的速率', desc: '乙每分鐘爬 50 階，比甲每分鐘多爬 10 階！' },
      { text: '，' },
      { text: '甲先出發 2 分鐘', clueId: 'c1', type: 'concept', label: '時間差 / 領先距離', desc: '甲花的時間比乙多 2 分鐘；且乙出發時，甲已經領先 40×2 = 80 階！' },
      { text: '後乙才出發，結果兩人' },
      { text: '同時到達樓頂', clueId: 'c2', type: 'concept', label: '相同終點', desc: '兩人爬的總階梯數完全相同，最後同時衝線！' },
      { text: '，那麼從一樓到樓頂共有幾階樓梯？' }
    ],
    diagramTitle: '課本 p.217 一題多解 登高爬樓梯即時賽跑動畫',
    visualHintBtn: '顯示三種破題視角提示',
    visualHintText: '💡 破題關鍵：同一道題可以用三種完全不同的視角秒殺！① 設「總階梯數 x」比時間 ② 設「甲的時間 x」比階梯數（沒有分數超好算！）③ 算術「速率差追趕法」心算秒解！按下動畫播放看乙怎麼追上甲！',
    animType: 'stairs',
    methods: [
      {
        methodName: '解法① 利用時間相同',
        varChoices: [
          {
            text: '設從一樓到樓頂共有 x 階樓梯（甲花 x/40 分，乙花 x/50 分）',
            isCorrect: true,
            feedback: '✅ 直接問什麼就設什麼！因為甲先出發 2 分鐘，所以「甲花的時間 ＝ 乙花的時間 ＋ 2」。'
          },
          {
            text: '設共有 x 階，甲花 40x 分鐘',
            isCorrect: false,
            feedback: '❌ 注意公式：時間 ＝ 距離 ÷ 速率，應該是 x/40 分鐘喔！'
          }
        ],
        relationHint: '等量關係：【甲花的時間】＝【乙花的時間】＋ 2 分鐘',
        palette: [
          { text: 'x/40', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: 'x/50', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '2', kind: 'num' },
          { text: '-', kind: 'op' }
        ],
        demoChips: ['x/40', '=', 'x/50', '+', '2'],
        acceptedEquations: [
          'x/40=x/50+2',
          'x/40-x/50=2',
          'x/50+2=x/40'
        ],
        solverSteps: [
          { mathHtml: 'x/40 = x/50 + 2', note: '甲花的時間比乙多 2 分鐘。' },
          { mathHtml: '<span class="hl-move">5x = 4x + 400</span>', note: '兩邊同乘最小公倍數 200 消去分母！(200/40=5, 200/50=4, 200×2=400)' },
          { mathHtml: '5x - 4x = 400 ⇒ <span class="hl-result">x = 400</span>', note: '直接算出總共有 400 階樓梯！✅' }
        ],
        finalAnswer: '答：共有 400 階樓梯',
        takeaway: '📌 解法① 優點：解出 x 直接就是答案，不用再轉換！'
      },
      {
        methodName: '解法② 利用階梯數相同',
        varChoices: [
          {
            text: '設甲花 x 分鐘到達樓頂，則乙花 (x - 2) 分鐘',
            isCorrect: true,
            feedback: '✅ 聰明！改設「時間」為 x，列出的方程式完全沒有分數，計算零失誤！'
          },
          {
            text: '設甲花 x 分鐘，則乙花 (x + 2) 分鐘',
            isCorrect: false,
            feedback: '❌ 乙是「晚 2 分鐘出發」卻同時到，所以乙花的時間比甲少 2 分鐘，是 (x - 2) 喔！'
          }
        ],
        relationHint: '等量關係：【甲爬的階梯數】＝【乙爬的階梯數】',
        palette: [
          { text: '40x', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: '50(x - 2)', kind: 'var' },
          { text: '50(x + 2)', kind: 'var' },
          { text: '2', kind: 'num' }
        ],
        demoChips: ['40x', '=', '50(x - 2)'],
        acceptedEquations: [
          '40x=50(x-2)',
          '50(x-2)=40x'
        ],
        solverSteps: [
          { mathHtml: '40x = 50(x - 2)', note: '兩人從一樓爬到樓頂，爬的總階梯數相同！' },
          { mathHtml: '40x = <span class="hl-move">50x - 100</span>', note: '展開右邊括號。' },
          { mathHtml: '<span class="hl-move">100</span> = 10x ⇒ <span class="hl-result">x = 10（分鐘）</span>', note: '求得甲花了 10 分鐘到達樓頂。' },
          { mathHtml: '總階梯數 = 40 × 10 = <span class="hl-result">400 階</span>', note: '記得把時間代回求階梯數！驗算乙：50 × (10 - 2) = 400 階 ✅' }
        ],
        finalAnswer: '答：共有 400 階樓梯',
        takeaway: '📌 解法② 優點：完全避開分數運算！記得最後要算回「階梯數」喔！'
      },
      {
        methodName: '解法③ 利用速率差追趕',
        varChoices: [
          {
            text: '先算甲領先 40×2 = 80 階，再用「每分鐘追回 10 階」算追趕時間',
            isCorrect: true,
            feedback: '✅ 高手直覺！不用設未知數也能用「追趕距離 ÷ 速率差」秒算！'
          },
          {
            text: '直接把兩人速率相加 (40 + 50) 乘以 2',
            isCorrect: false,
            feedback: '❌ 兩人是同方向「追趕」，拉近距離靠的是速率「差」(50 - 40)，不是相加喔！'
          }
        ],
        relationHint: '追趕公式：【追上所需時間】＝【先領先階數】÷【每分鐘速率差】',
        palette: [
          { text: '80', kind: 'num' },
          { text: '÷', kind: 'op' },
          { text: '(50 - 40)', kind: 'num' },
          { text: '=', kind: 'op' },
          { text: '8', kind: 'num' }
        ],
        demoChips: ['80', '÷', '(50 - 40)', '=', '8'],
        acceptedEquations: [
          '80÷(50-40)=8',
          '80/(50-40)=8'
        ],
        solverSteps: [
          { mathHtml: '甲先領先：40 × 2 = <span class="hl-move">80 階</span>', note: '乙起跑前，甲已經先往上爬了 80 階。' },
          { mathHtml: '每分鐘追近：50 - 40 = <span class="hl-move">10 階/分</span>', note: '乙每分鐘比甲多爬 10 階。' },
          { mathHtml: '乙追上花的時間：80 ÷ 10 = <span class="hl-result">8 分鐘</span>', note: '乙出發 8 分鐘後剛好追上甲，兩人同時抵達樓頂！' },
          { mathHtml: '總階梯數 = 50 × 8 = <span class="hl-result">400 階</span>', note: '一氣呵成算出 400 階！✅' }
        ],
        finalAnswer: '答：共有 400 階樓梯',
        takeaway: '📌 解法③ 優點：掌握物理追趕直覺，考選擇題時 10 秒心算破題！'
      }
    ]
  }
];
