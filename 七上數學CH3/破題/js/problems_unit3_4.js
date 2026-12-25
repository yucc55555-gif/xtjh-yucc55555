window.MathApp = window.MathApp || {};

window.MathApp.PROBLEMS_PART2 = [
  // ==================== 單元三：習作 3-3 基礎練習 1–6 ====================
  {
    id: 'u3_q1',
    unitId: 'unit3',
    shortNum: '基礎 1',
    title: '甲乙金錢倍數與差額',
    source: '習作 p.63 基礎練習 1',
    category: '金錢問題',
    stemTokens: [
      { text: '已知甲、乙各有一些錢，其中' },
      { text: '甲的錢是乙的 2 倍少 45 元', clueId: 'c1', type: 'concept', label: '甲的表法一', desc: '以「乙」當基準設 x 元，甲就可以寫成 (2x - 45) 元！' },
      { text: '，且' },
      { text: '甲比乙多 75 元', clueId: 'c2', type: 'concept', label: '甲的表法二', desc: '甲也可以寫成 (x + 75) 元！兩種寫法都是「甲的錢」，所以一定相等！' },
      { text: '，求' },
      { text: '兩人共有多少元', clueId: 'd1', type: 'data', label: '最終題目陷阱', desc: '⚠️ 小心！算出 x（乙的錢）還不是答案，最後要算「甲 ＋ 乙」的總和！' },
      { text: '？' }
    ],
    diagramTitle: '習作 p.63 基礎 1 甲乙金錢雙線段比較動畫',
    visualHintBtn: '顯示兩段式子相等的線段秘訣',
    visualHintText: '💡 破題關鍵：把乙看成 1 條長度為 x 的線段。甲從上面看是「2 條 x 扣掉 45」，從下面看是「1 條 x 再加上 75」，對齊一看就發現多出來的那 1 條 x 正好等於 75 + 45 = 120 元！',
    animType: 'money',
    methods: [
      {
        varChoices: [
          {
            text: '設乙有 x 元，則甲有 (2x - 45) 元',
            isCorrect: true,
            feedback: '✅ 完美！看到「甲是乙的 2 倍少 45」，設後面的基準「乙」為 x 最順手！'
          },
          {
            text: '設甲有 x 元，則乙有 (2x - 45) 元',
            isCorrect: false,
            feedback: '❌ 主詞反了喔！是「甲」為「乙」的 2 倍少 45，所以應該設乙為 x。'
          }
        ],
        relationHint: '等量關係：【甲的表法一 (2x - 45)】＝【甲的表法二 (x + 75)】',
        palette: [
          { text: '2x - 45', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: 'x + 75', kind: 'var' },
          { text: '2x + 45', kind: 'var' },
          { text: 'x - 75', kind: 'var' }
        ],
        demoChips: ['2x - 45', '=', 'x + 75'],
        acceptedEquations: [
          '2x-45=x+75',
          'x+75=2x-45',
          '(2x-45)-x=75'
        ],
        solverSteps: [
          { mathHtml: '2x - 45 = x + 75', note: '兩種寫法都代表甲的錢，列成等式。' },
          { mathHtml: '2x <span class="hl-move">- x</span> = 75 <span class="hl-move">+ 45</span>', note: '移項變號：x 移左變 -x，-45 移右變 +45。' },
          { mathHtml: '<span class="hl-result">x = 120</span>（乙有 120 元）', note: '算出乙有 120 元。' },
          { mathHtml: '甲有 2×120 - 45 = <span class="hl-move">195 元</span>', note: '算出甲的錢（檢查：195 - 120 = 75 元，吻合！）。' },
          { mathHtml: '兩人共有：120 + 195 = <span class="hl-result">315 元</span>', note: '最後別忘記把甲跟乙加起來才是題目問的答案！✅' }
        ],
        finalAnswer: '答：兩人共有 315 元',
        takeaway: '📌 破題心法：「A 是 B 的幾倍」通常設 B 為 x；解出 x 後一定要重看最後一句問什麼！'
      }
    ]
  },

  {
    id: 'u3_q2',
    unitId: 'unit3',
    shortNum: '基礎 2',
    title: '甲乙丙三人合夥投資',
    source: '習作 p.63 基礎練習 2',
    category: '投資合夥問題',
    stemTokens: [
      { text: '甲、乙、丙三人合夥投資共' },
      { text: '168 萬元', clueId: 'd1', type: 'data', label: '投資總額', desc: '甲 ＋ 乙 ＋ 丙 ＝ 168 萬元。' },
      { text: '，已知' },
      { text: '甲比乙多投資 15 萬元', clueId: 'd2', type: 'data', label: '甲與乙關係', desc: '若設中間橋梁「乙」為 x，甲就是 (x + 15) 萬元。' },
      { text: '，' },
      { text: '乙比丙多投資 27 萬元', clueId: 'c1', type: 'concept', label: '乙是中間橋梁！', desc: '「乙比丙多 27」反過來說就是「丙比乙少 27」→ 丙 ＝ (x - 27) 萬元！' },
      { text: '，求三人各投資多少萬元？' }
    ],
    diagramTitle: '習作 p.63 基礎 2 甲乙丙投資基準線對齊動畫',
    visualHintBtn: '顯示為什麼設「乙」為 x 最聰明',
    visualHintText: '💡 破題關鍵：甲跟「乙」比，丙也跟「乙」比，所以「乙」是共同橋梁！設乙＝x 後，甲＝x+15、丙＝x-27，把三根柱子對齊基準線，補平後立刻得到 3x = 180！',
    animType: 'invest',
    methods: [
      {
        varChoices: [
          {
            text: '設乙投資 x 萬元，則甲投資 (x + 15) 萬元，丙投資 (x - 27) 萬元',
            isCorrect: true,
            feedback: '✅ 絕妙！抓出中間橋梁「乙」當 x，甲跟丙一次就能寫出來！'
          },
          {
            text: '設乙投資 x 萬元，則丙投資 (x + 27) 萬元',
            isCorrect: false,
            feedback: '❌ 仔細看喔！「乙比丙多 27」，所以丙比較少，應該是 (x - 27)！'
          }
        ],
        relationHint: '等量關係：【甲投資】＋【乙投資】＋【丙投資】＝ 168',
        palette: [
          { text: '(x + 15)', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: 'x', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '(x - 27)', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: '168', kind: 'num' }
        ],
        demoChips: ['(x + 15)', '+', 'x', '+', '(x - 27)', '=', '168'],
        acceptedEquations: [
          '(x+15)+x+(x-27)=168',
          'x+(x+15)+(x-27)=168',
          '(x-27)+x+(x+15)=168'
        ],
        solverSteps: [
          { mathHtml: '(x + 15) + x + (x - 27) = 168', note: '三人投資額相加等於 168 萬元。' },
          { mathHtml: '<span class="hl-move">3x - 12</span> = 168', note: '合併同類項：x + x + x = 3x，15 - 27 = -12。' },
          { mathHtml: '3x = <span class="hl-move">180</span> ⇒ <span class="hl-result">x = 60</span>', note: '把 -12 移右變 +12，得 3x = 180，乙投資 60 萬元。' },
          { mathHtml: '甲 = 60 + 15 = <span class="hl-result">75 萬</span>，丙 = 60 - 27 = <span class="hl-result">33 萬</span>', note: '驗算：75 + 60 + 33 = 168 萬元，完全正確！✅' }
        ],
        finalAnswer: '答：甲 75 萬元，乙 60 萬元，丙 33 萬元',
        takeaway: '📌 破題心法：三人比較問題，找「出現兩次的中間人」當基準設 x，就能少轉一次彎！'
      }
    ]
  },

  {
    id: 'u3_q3',
    unitId: 'unit3',
    shortNum: '基礎 3',
    title: '秀珍買紅豆麵包盈虧',
    source: '習作 p.64 基礎練習 3',
    category: '費用問題',
    stemTokens: [
      { text: '秀珍到麵包店買麵包，如果買' },
      { text: '6 個', clueId: 'd1', type: 'data', label: '買 6 個方案', desc: '每個 x 元，6 個花 6x 元。' },
      { text: '紅豆麵包，' },
      { text: '還剩下 10 元', clueId: 'c1', type: 'concept', label: '錢包總額表法一', desc: '買完還剩 10 元 → 秀珍身上原本帶了 (6x + 10) 元！' },
      { text: '；如果買' },
      { text: '8 個', clueId: 'd2', type: 'data', label: '買 8 個方案', desc: '8 個需要 8x 元。' },
      { text: '紅豆麵包，則' },
      { text: '不夠 40 元', clueId: 'c2', type: 'concept', label: '錢包總額表法二', desc: '差 40 元才買得起 → 秀珍身上只帶了 (8x - 40) 元！兩種寫法都是同一個錢包的錢！' },
      { text: '。請問 1 個紅豆麵包多少元？' }
    ],
    diagramTitle: '習作 p.64 基礎 3 買紅豆麵包盈虧對照動畫',
    visualHintBtn: '顯示「多買 2 個花 50 元」直覺提示',
    visualHintText: '💡 破題關鍵：秀珍錢包裡帶的總錢數是不變的！從買 6 個變成買 8 個（多買 2 個麵包），不但把剩下的 10 元花光，還倒欠 40 元，所以 2 個麵包就是 10 + 40 = 50 元！',
    animType: 'bread',
    methods: [
      {
        varChoices: [
          {
            text: '設 1 個紅豆麵包 x 元，身上總錢數 ＝ 6x + 10 ＝ 8x - 40',
            isCorrect: true,
            feedback: '✅ 精準！剩下用「＋」，不夠用「－」，左右兩邊都是秀珍帶的錢！'
          },
          {
            text: '設 1 個紅豆麵包 x 元，列式 6x - 10 = 8x + 40',
            isCorrect: false,
            feedback: '❌ 加減號反了喔！「買 6 個還剩 10 元」代表原本的錢比 6x 多 10 元（6x + 10）；「不夠 40 元」代表原本的錢比 8x 少 40 元（8x - 40）！'
          }
        ],
        relationHint: '等量關係：【買 6 個剩 10 元的總錢】＝【買 8 個不夠 40 元的總錢】',
        palette: [
          { text: '6x', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '10', kind: 'num' },
          { text: '=', kind: 'op' },
          { text: '8x', kind: 'var' },
          { text: '-', kind: 'op' },
          { text: '40', kind: 'num' }
        ],
        demoChips: ['6x', '+', '10', '=', '8x', '-', '40'],
        acceptedEquations: [
          '6x+10=8x-40',
          '8x-40=6x+10'
        ],
        solverSteps: [
          { mathHtml: '6x + 10 = 8x - 40', note: '兩種情況對應秀珍身上同一筆錢。' },
          { mathHtml: '6x <span class="hl-move">- 8x</span> = -40 <span class="hl-move">- 10</span>', note: '移項變號：8x 移左變 -8x，+10 移右變 -10。' },
          { mathHtml: '<span class="hl-move">-2x = -50</span>', note: '合併同類項（也可寫成 50 = 2x）。' },
          { mathHtml: '<span class="hl-result">x = 25</span>', note: '1 個紅豆麵包 25 元！驗算：買 6 個 150+10=160 元；買 8 個 200-40=160 元 ✅' }
        ],
        finalAnswer: '答：1 個紅豆麵包 25 元',
        takeaway: '📌 破題心法：經典盈虧問題口訣——「有剩加、不夠減，兩邊都是總金額」！'
      }
    ]
  },

  {
    id: 'u3_q4',
    unitId: 'unit3',
    shortNum: '基礎 4',
    title: 'A、B 雙商店折扣比價',
    source: '習作 p.64 基礎練習 4',
    category: '折扣比較問題',
    stemTokens: [
      { text: '景文分別在不同的商店買一樣的商品，不同商店定價不同，折扣後與原定價的關係如下，則' },
      { text: '哪一家商店的商品定價比較便宜', clueId: 'c1', type: 'concept', label: '分別算出兩家原價再比較！', desc: '兩家定價不同，要分開列兩個方程式，算出各自原定價後比大小！' },
      { text: '？' },
      {
        quote: [
          { text: 'A 商店：' },
          { text: '打九折', clueId: 'd1', type: 'data', label: 'A 商店九折', desc: 'A 商店打九折為 0.9x。' },
          { text: '後的價錢比原定價的' },
          { text: '一半多 48 元', clueId: 'd2', type: 'data', label: 'A 商店等式', desc: '0.9x ＝ 0.5x ＋ 48。' },
          { br: true },
          { text: 'B 商店：' },
          { text: '打八折後再減 33 元', clueId: 'd3', type: 'data', label: 'B 商店折後價', desc: '設 B 商店定價 y 元，折後為 0.8y - 33。' },
          { text: '，恰好是原定價的' },
          { text: '一半', clueId: 'd4', type: 'data', label: 'B 商店等式', desc: '0.8y - 33 ＝ 0.5y。' }
        ]
      }
    ],
    diagramTitle: '習作 p.64 基礎 4 A / B 商店原定價條並排比價動畫',
    visualHintBtn: '顯示兩商店各自比例差距提示',
    visualHintText: '💡 破題關鍵：把兩家分開畫線段！A 商店 0.9x 與 0.5x 差了 0.4x = 48（原價 120）；B 商店 0.8y 與 0.5y 差了 0.3y = 33（原價 110），一眼分出高下！',
    animType: 'stores',
    methods: [
      {
        methodName: '① 先算 A 商店定價',
        varChoices: [
          {
            text: '設 A 商店原定價為 x 元，列式 0.9x = 0.5x + 48',
            isCorrect: true,
            feedback: '✅ 正確！九折是 0.9x，一半是 0.5x，多 48 元就加 48！'
          },
          {
            text: '設 A 商店原定價為 x 元，列式 0.9x + 48 = 0.5x',
            isCorrect: false,
            feedback: '❌ 是九折價比較貴（比一半多 48 元），所以 +48 要加在比較小的 0.5x 那邊才相等喔！'
          }
        ],
        relationHint: 'A 商店等量關係：【九折價】＝【原價一半】＋ 48',
        palette: [
          { text: '0.9x', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: '0.5x', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '48', kind: 'num' },
          { text: '-', kind: 'op' }
        ],
        demoChips: ['0.9x', '=', '0.5x', '+', '48'],
        acceptedEquations: ['0.9x=0.5x+48', '0.9x-0.5x=48', '0.5x+48=0.9x'],
        solverSteps: [
          { mathHtml: '0.9x = 0.5x + 48', note: '列出 A 商店的方程式。' },
          { mathHtml: '<span class="hl-move">0.4x</span> = 48', note: '移項相減：0.9x - 0.5x = 0.4x。' },
          { mathHtml: '<span class="hl-result">x = 120</span>（A 商店原定價 120 元）', note: '48 ÷ 0.4 = 120 元。接著切換上方分頁算 B 商店！' }
        ],
        finalAnswer: 'A 商店 120 元 vs B 商店 110 元 → 答：B 商店較便宜',
        takeaway: '📌 破題心法：比價題記得把兩家原價都算完再做比較（110 < 120，B 商店便宜 10 元）！'
      },
      {
        methodName: '② 再算 B 商店定價 ＆ 比較',
        varChoices: [
          {
            text: '設 B 商店原定價為 y 元，列式 0.8y - 33 = 0.5y',
            isCorrect: true,
            feedback: '✅ 完美！打八折是 0.8y，再減 33 元就等於原價一半 0.5y！'
          },
          {
            text: '設 B 商店原定價為 y 元，列式 0.8(y - 33) = 0.5y',
            isCorrect: false,
            feedback: '❌ 注意順序！題目說「打八折『後』再減 33 元」，所以先乘 0.8 再減 33，不需要加括號！'
          }
        ],
        relationHint: 'B 商店等量關係：【八折價】－ 33 ＝【原價一半】',
        palette: [
          { text: '0.8y', kind: 'var' },
          { text: '-', kind: 'op' },
          { text: '33', kind: 'num' },
          { text: '=', kind: 'op' },
          { text: '0.5y', kind: 'var' },
          { text: '+', kind: 'op' }
        ],
        demoChips: ['0.8y', '-', '33', '=', '0.5y'],
        acceptedEquations: ['0.8y-33=0.5y', '0.5y=0.8y-33', '0.8y-0.5y=33'],
        solverSteps: [
          { mathHtml: '0.8y - 33 = 0.5y', note: '列出 B 商店的方程式。' },
          { mathHtml: '<span class="hl-move">0.3y</span> = <span class="hl-move">33</span>', note: '移項整理：0.8y - 0.5y = 33。' },
          { mathHtml: '<span class="hl-result">y = 110</span>（B 商店原定價 110 元）', note: '33 ÷ 0.3 = 110 元。' },
          { mathHtml: '比較：B (110 元) < A (120 元) ⇒ <span class="hl-result">B 商店較便宜</span>', note: '兩家一比就知道 B 商店定價比較便宜！✅' }
        ],
        finalAnswer: '答：B 商店（110 元 < 120 元）',
        takeaway: '📌 破題心法：看清折扣先後順序：「打八折後再減 33」是 0.8y - 33；若「先減 33 再打八折」才加括號！'
      }
    ]
  },

  {
    id: 'u3_q5',
    unitId: 'unit3',
    shortNum: '基礎 5',
    title: '騎車上班 vs 快走下班',
    source: '習作 p.65 基礎練習 5',
    category: '速率時間問題',
    stemTokens: [
      { text: '奕辰每日騎腳踏車上班，下班快走回家。已知' },
      { text: '上、下班的路線相同', clueId: 'c1', type: 'concept', label: '距離相同設 x', desc: '兩趟距離都是 x 公里，套用公式：時間 ＝ 距離 ÷ 速率！' },
      { text: '，但抵達的' },
      { text: '時間相差 0.3 小時', clueId: 'd1', type: 'data', label: '耗時差額', desc: '走得慢花的時間多、騎得快花的時間少 →「快走時間 － 騎車時間 ＝ 0.3」。' },
      { text: '，若腳踏車平均時速' },
      { text: '10 公里', clueId: 'd2', type: 'data', label: '騎車速率', desc: '騎車耗時 ＝ x/10 小時。' },
      { text: '，快走平均時速' },
      { text: '4 公里', clueId: 'd3', type: 'data', label: '快走速率', desc: '快走耗時 ＝ x/4 小時。' },
      { text: '，則上、下班的路線為多少公里？' }
    ],
    diagramTitle: '習作 p.65 基礎 5 騎單車 vs 快走同步速率碼表動畫',
    visualHintBtn: '顯示「慢時間 － 快時間 ＝ 0.3」提示',
    visualHintText: '💡 破題關鍵：距離相同時，速率越慢花的時間越長！所以一定是「快走時間 (x/4)」減掉「騎車時間 (x/10)」等於 0.3 小時。遇到分母 4 和 10，兩邊同乘最小公倍數 20 就能一次消去分母和小數！',
    animType: 'commute',
    methods: [
      {
        varChoices: [
          {
            text: '設上、下班的路線為 x 公里（快走花 x/4 小時，騎車花 x/10 小時）',
            isCorrect: true,
            feedback: '✅ 很棒！牢記「時間 ＝ 距離 ÷ 速率」，且時間差是大減小（慢的減快的）！'
          },
          {
            text: '設路線為 x 公里，列式 x/10 - x/4 = 0.3',
            isCorrect: false,
            feedback: '❌ 注意大小喔！騎車比較快、花的時間比較少，所以 x/10 比 x/4 小，相減會變負數！應該是 x/4 - x/10 = 0.3。'
          }
        ],
        relationHint: '等量關係：【快走時間】－【騎車時間】＝ 0.3 小時',
        palette: [
          { text: 'x/4', kind: 'var' },
          { text: '-', kind: 'op' },
          { text: 'x/10', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: '0.3', kind: 'num' },
          { text: '+', kind: 'op' }
        ],
        demoChips: ['x/4', '-', 'x/10', '=', '0.3'],
        acceptedEquations: ['x/4-x/10=0.3', 'x/4=x/10+0.3', 'x/10+0.3=x/4'],
        solverSteps: [
          { mathHtml: 'x/4 - x/10 = 0.3', note: '快走耗時減騎車耗時等於 0.3 小時。' },
          { mathHtml: '<span class="hl-move">5x - 2x = 6</span>', note: '兩邊同乘 20（4 與 10 的公倍數），同時消掉分數與小數！(0.3 × 20 = 6)' },
          { mathHtml: '3x = 6 ⇒ <span class="hl-result">x = 2</span>', note: '路線長 2 公里！驗算：快走 2/4 = 0.5 hr，騎車 2/10 = 0.2 hr，差 0.3 hr ✅' }
        ],
        finalAnswer: '答：2 公里',
        takeaway: '📌 破題心法：速率分數方程式別硬算通分，直接兩邊「同乘分母最小公倍數」一秒變整數！'
      }
    ]
  },

  {
    id: 'u3_q6',
    unitId: 'unit3',
    shortNum: '基礎 6',
    title: '抽屜硬幣說法合理性',
    source: '習作 p.65 基礎練習 6',
    category: '解與情境合理性',
    stemTokens: [
      { text: '抽屜裡有一些硬幣，華華說：「' },
      { text: '10 元硬幣的個數是 50 元硬幣的 3 倍', clueId: 'c1', type: 'concept', label: '成組數量關係', desc: '設 50 元有 x 個，則 10 元有 3x 個！（每 1 枚 50 元配 3 枚 10 元）' },
      { text: '，50 元硬幣的總錢數比 10 元硬幣的總錢數' },
      { text: '多 90 元', clueId: 'd1', type: 'data', label: '兩者金額差', desc: '50 元總錢數 (50x) － 10 元總錢數 (10 × 3x) ＝ 90 元。' },
      { text: '。」請問華華的說法' },
      { text: '是否合理', clueId: 'c2', type: 'concept', label: '檢查正整數！', desc: '解出硬幣個數 x 後，檢查是否為正整數！' },
      { text: '？' }
    ],
    diagramTitle: '習作 p.65 基礎 6 成組硬幣差額合理性動畫',
    visualHintBtn: '顯示「每組差 20 元」一秒看穿提示',
    visualHintText: '💡 破題關鍵：把「1 枚 50 元 ＋ 3 枚 10 元」綁成 1 組！每 1 組中，50 元比 10 元多出 50 - 30 = 20 元。無論有幾組，差額一定是 20 的倍數（20, 40, 60, 80, 100...），不可能剛好差 90 元！',
    animType: 'coins2',
    methods: [
      {
        varChoices: [
          {
            text: '設 50 元硬幣有 x 個，則 10 元硬幣有 3x 個',
            isCorrect: true,
            feedback: '✅ 完美！記得算「總錢數」要把個數乘上面額：50x 與 10×3x！'
          },
          {
            text: '設 50 元硬幣有 x 個，列式 50x - 10x = 90',
            isCorrect: false,
            feedback: '❌ 漏掉「3 倍」囉！10 元硬幣有 3x 個，所以 10 元總錢數是 10×3x = 30x 元。'
          }
        ],
        relationHint: '等量關係：【50 元總錢數】－【10 元總錢數】＝ 90',
        palette: [
          { text: '50x', kind: 'var' },
          { text: '-', kind: 'op' },
          { text: '10×3x', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: '90', kind: 'num' },
          { text: '+', kind: 'op' }
        ],
        demoChips: ['50x', '-', '10×3x', '=', '90'],
        acceptedEquations: ['50x-10×3x=90', '50x-30x=90'],
        solverSteps: [
          { mathHtml: '50x - 10×3x = 90', note: '50 元總錢數減去 10 元總錢數等於 90 元。' },
          { mathHtml: '50x - <span class="hl-move">30x</span> = 90 ⇒ <span class="hl-move">20x = 90</span>', note: '化簡得每組（1 枚 50 元配 3 枚 10 元）差 20 元。' },
          { mathHtml: '<span class="hl-warn">x = 4.5（個）</span>', note: '⚠️ 警報！算出 50 元硬幣有 4.5 個，硬幣不能切成半個！', isWarn: true },
          { mathHtml: '結論：<span class="hl-warn">與事實不符 → 不合理</span>', note: '硬幣個數必為正整數，所以華華的說法不合理！', isWarn: true }
        ],
        finalAnswer: '答：不合理（算出 50 元硬幣為 4.5 個，非整數）',
        takeaway: '📌 破題心法：把硬幣「分組打包」思考，立刻就能直覺看出差額必為 20 的倍數！'
      }
    ]
  },

  // ==================== 單元四：習作 3-3 精熟練習 1–2 ====================
  {
    id: 'u4_q1',
    unitId: 'unit4',
    shortNum: '精熟 1',
    title: '複合長方形切割面積',
    source: '習作 p.66 精熟練習 1',
    category: '幾何圖形問題',
    stemTokens: [
      { text: '下方是用不同大小的長方形排出的複合圖形（頂端寬 ' },
      { text: 'x', clueId: 'd1', type: 'data', label: 'A 塊寬度', desc: '最上面長方形 A：寬 x、高 2，面積 ＝ 2x。' },
      { text: '、高 2，往右內縮 ' },
      { text: '3', clueId: 'd2', type: 'data', label: 'B 塊寬度推導', desc: '中段長方形 B 扣掉右邊內縮的 3，寬為 (x - 3)、高 2，面積 ＝ 2(x - 3)。' },
      { text: ' 接中段高 2，下段向右凸出 ' },
      { text: 'x + 8', clueId: 'd3', type: 'data', label: 'C 塊總寬度推導', desc: '最下面長方形 C 的寬 ＝ B 的寬 ＋ 凸出的 (x + 8) ＝ (x - 3) + (x + 8) ＝ 2x + 5！高為 5。' },
      { text: '、高 5），已知此圖形的' },
      { text: '面積為 75', clueId: 'c1', type: 'concept', label: '切割相加＝總面積', desc: '把不規則階梯形「水平切成 A、B、C 三塊長方形」，三塊面積相加 ＝ 75！' },
      { text: '，則 x ＝ ？' }
    ],
    diagramTitle: '習作 p.66 精熟 1 複合長方形切割爆裂動畫',
    visualHintBtn: '顯示 A、B、C 三塊邊長推導秘訣',
    visualHintText: '💡 破題關鍵：點擊下方「步驟切割」把圖形拆開看！最容易卡關的是最下面 C 塊的總寬度：左半邊對齊 B 塊是 (x - 3)，右半邊凸出 (x + 8)，合起來就是 (x - 3) + (x + 8) = 2x + 5！',
    animType: 'geometry',
    methods: [
      {
        varChoices: [
          {
            text: '水平切割成 A、B、C 三塊：寬分別為 x、(x - 3)、(2x + 5)',
            isCorrect: true,
            feedback: '✅ 幾何眼力超強！尤其是推導出 C 塊總寬 (x - 3) + (x + 8) = 2x + 5 是全題關鍵！'
          },
          {
            text: '直接把 C 塊的寬當成 (x + 8)',
            isCorrect: false,
            feedback: '❌ 注意圖中 (x + 8) 只標示了右邊凸出來的那一段！還要加上左邊對齊 B 塊的 (x - 3) 喔！'
          }
        ],
        relationHint: '等量關係：【A 面積】＋【B 面積】＋【C 面積】＝ 75',
        palette: [
          { text: '2x', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '2(x - 3)', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '5(2x + 5)', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: '75', kind: 'num' }
        ],
        demoChips: ['2x', '+', '2(x - 3)', '+', '5(2x + 5)', '=', '75'],
        acceptedEquations: [
          '2x+2(x-3)+5(2x+5)=75',
          '2x+(x-3)×2+(2x+5)×5=75'
        ],
        solverSteps: [
          { mathHtml: '2x + 2(x - 3) + 5(2x + 5) = 75', note: 'A(2x) ＋ B(2(x-3)) ＋ C(5(2x+5)) ＝ 總面積 75。' },
          { mathHtml: '2x + <span class="hl-move">2x - 6</span> + <span class="hl-move">10x + 25</span> = 75', note: '利用分配律逐一展開括號。' },
          { mathHtml: '<span class="hl-move">14x + 19</span> = 75', note: '合併同類項：2x + 2x + 10x = 14x，-6 + 25 = +19。' },
          { mathHtml: '14x = 75 - 19 = <span class="hl-move">56</span>', note: '將 +19 移項到右邊相減。' },
          { mathHtml: '<span class="hl-result">x = 4</span>', note: '驗算面積：A = 4×2 = 8，B = 1×2 = 2，C = 13×5 = 65，總面積 8+2+65 = 75 ✅' }
        ],
        finalAnswer: '答：x = 4',
        takeaway: '📌 破題心法：不規則長方形一律「水平或垂直切割」，用線段平移推出每一塊的長與寬！'
      }
    ]
  },

  {
    id: 'u4_q2',
    unitId: 'unit4',
    shortNum: '精熟 2',
    title: '四人數字卡偵探推理',
    source: '習作 p.66 精熟練習 2',
    category: '邏輯推理問題',
    stemTokens: [
      { text: '甲、乙、丙、丁四人各拿了一張數字卡：' },
      {
        quote: [
          { text: '甲說：「四張數字卡由小到大排列恰好是' },
          { text: '連續偶數', clueId: 'c1', type: 'concept', label: '連續偶數設法', desc: '連續偶數相鄰都差 2！設由小到大為 x, x+2, x+4, x+6。' },
          { text: '。」' },
          { br: true },
          { text: '乙說：「' },
          { text: '我的數字最大', clueId: 'd1', type: 'data', label: '線索① 乙最大', desc: '四張數字算出後，最大那一張直接歸乙！' },
          { text: '。」' },
          { br: true },
          { text: '丙說：「四張數字卡的' },
          { text: '總和正好是 100', clueId: 'd2', type: 'data', label: '列式總和', desc: 'x + (x+2) + (x+4) + (x+6) ＝ 100！' },
          { text: '。」' },
          { br: true },
          { text: '丁說：「我的數字是' },
          { text: '乙和甲的數字相加的一半', clueId: 'c2', type: 'concept', label: '線索② 丁在正中間', desc: '丁 ＝ (乙 + 甲) ÷ 2，代表丁剛好排在乙和甲的中點，且差必須是偶數！' },
          { text: '。」' }
        ]
      },
      { text: '根據以上敘述，試問丁拿到的數字卡是多少？' }
    ],
    diagramTitle: '習作 p.66 精熟 2 四張數字卡翻牌偵探推理動畫',
    visualHintBtn: '顯示兩階段破案秘訣',
    visualHintText: '💡 破題關鍵：這題分兩關！第一關用甲、丙的話解方程算出四張牌是「22、24、26、28」；第二關看乙＝28，如果甲是 22，平均 (28+22)/2 = 25（牌組裡沒有 25 ❌！），所以甲必為 24，丁必為 26！',
    animType: 'cards',
    methods: [
      {
        varChoices: [
          {
            text: '設四個連續偶數由小到大為 x、x+2、x+4、x+6',
            isCorrect: true,
            feedback: '✅ 完美！連續偶數每次都加 2，把這四個加起來等於 100 就能翻開四張牌！'
          },
          {
            text: '設四個連續偶數為 x、x+1、x+2、x+3',
            isCorrect: false,
            feedback: '❌ 每次加 1 是「連續整數」喔！連續偶數（像 22, 24, 26, 28）每次要加 2！'
          }
        ],
        relationHint: '第一關等量關係：【四個連續偶數相加】＝ 100',
        palette: [
          { text: 'x', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '(x + 2)', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '(x + 4)', kind: 'var' },
          { text: '+', kind: 'op' },
          { text: '(x + 6)', kind: 'var' },
          { text: '=', kind: 'op' },
          { text: '100', kind: 'num' }
        ],
        demoChips: ['x', '+', '(x + 2)', '+', '(x + 4)', '+', '(x + 6)', '=', '100'],
        acceptedEquations: ['x+(x+2)+(x+4)+(x+6)=100'],
        solverSteps: [
          { mathHtml: 'x + (x + 2) + (x + 4) + (x + 6) = 100', note: '由甲與丙的線索列出四張連續偶數總和方程式。' },
          { mathHtml: '<span class="hl-move">4x + 12</span> = 100 ⇒ 4x = 88 ⇒ <span class="hl-result">x = 22</span>', note: '翻牌成功！四張數字卡分別是 22、24、26、28。' },
          { mathHtml: '由乙說最大 ⇒ <span class="hl-move">乙 = 28</span>', note: '鎖定最大牌 28 是乙。' },
          { mathHtml: '若甲 = 22：(28 + 22) ÷ 2 = 25（無此卡 ❌）', note: '測試丁的線索：丁是乙和甲的平均數，必須也是卡片裡的偶數！', isWarn: true },
          { mathHtml: '故甲 = 24，丁 = (28 + 24) ÷ 2 = <span class="hl-result">26</span>（丙 = 22）', note: '推理完成！丁拿到的數字卡是 26 ✅' }
        ],
        finalAnswer: '答：丁拿到的數字卡是 26',
        takeaway: '📌 破題心法：代數＋邏輯雙重題！先用方程式解出所有數字，再畫出位置測試「平均數是否落在牌組中」！'
      }
    ]
  }
];

window.MathApp.PROBLEMS = [
  ...window.MathApp.PROBLEMS_PART1,
  ...window.MathApp.PROBLEMS_PART2
];
