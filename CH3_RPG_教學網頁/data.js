// ============================================================================
// 國中七上數學 CH3《一元一次方程式》小叮噹 RPG 互動教學網頁 - 課程與題庫資料
// 參考教材：115 學年度康軒國中數學 1 上第 3 章（課本、習作、Best 試卷、名師猜題卷）
// ============================================================================

const CH3_DATA = {
  // 小叮噹冒險夥伴（選擇角色）
  heroClasses: [
    {
      id: "doraemon",
      name: "小叮噹",
      title: "四次元口袋守護者",
      desc: "來自 22 世紀的機器貓！擅長用『空氣砲・等量光波』粉碎失衡怪獸。",
      color: "#0096e0",
      accent: "#facc15",
      skillName: "空氣砲・等量光波",
      maxHp: 120,
      maxMp: 70
    },
    {
      id: "dorami",
      name: "小叮鈴",
      title: "蝴蝶結化簡天才",
      desc: "聰明細心的優秀妹妹！擅長『鬱金香・化簡星光』精準破解括號陷阱。",
      color: "#f59e0b",
      accent: "#ef4444",
      skillName: "鬱金香・化簡星光",
      maxHp: 110,
      maxMp: 90
    },
    {
      id: "nobita",
      name: "大雄神射手",
      title: "百發百中翻轉王",
      desc: "雖然愛睡午覺，但拿上空氣手槍就超神準！必殺技『移項百發百中彈』。",
      color: "#eab308",
      accent: "#0096e0",
      skillName: "移項百發百中彈",
      maxHp: 105,
      maxMp: 75
    }
  ],

  // 稱號與等級系統
  levels: [
    { lv: 1, exp: 0, title: "竹蜻蜓見習生" },
    { lv: 2, exp: 90, title: "空地水管探索員" },
    { lv: 3, exp: 210, title: "縮小燈化簡達人" },
    { lv: 4, exp: 360, title: "任意門平衡使者" },
    { lv: 5, exp: 540, title: "等量天平大博士" },
    { lv: 6, exp: 750, title: "時光機破題領航員" },
    { lv: 7, exp: 990, title: "記憶吐司滿分王" },
    { lv: 8, exp: 1260, title: "未來道具總司令" },
    { lv: 9, exp: 1600, title: "22世紀傳奇方程式博士" }
  ],

  // 四大王國關卡定義（對應 3-1, 3-2, 3-3, 段考總複習）
  realms: [
    {
      id: "3-1",
      code: "3-1",
      name: "空地水管樂園",
      subtitle: "代數式的化簡",
      mapPos: { x: 17, y: 63 },
      themeColor: "#10b981",
      boss: {
        name: "胖虎的走音括號怪",
        subtitle: "在空地開演唱會，用負號變號與假去分母干擾大家！",
        type: "gian",
        hp: 150,
        taunt: "俺是孩子王胖虎！聽我唱一首『-(x+3) 變號之歌』，看你會不會忘記變號、還把分母消掉！",
        defeatQuote: "嗚哇！我的魔音竟然被你的「正確通分」破解了，算你厲害！"
      },
      story: "歡迎來到大雄家附近的空地水管樂園！胖虎把代數式的括號和分母全唱亂了！快跟著小叮噹學會乘除簡記、代入求值與去括號化簡，拯救空地吧！",
      labId: "lab-3-1",
      scrolls: [
        {
          id: "scroll-3-1-1",
          title: "主題 1｜以文字符號列式與簡記鐵則",
          badge: "3-1 單項 1",
          points: [
            "<strong>乘法簡記</strong>：數字寫在英文字母前面，乘號省略。例：<code>3 × x = 3x</code>、<code>(-1) × x = -x</code>、<code>x × (-8) - 8 = -8x - 8</code>。",
            "<strong>除法簡記</strong>：除以一個不為 0 的數，等於乘以它的倒數。例：<code>y ÷ (-3) = -<span class='frac'><span>y</span><span>3</span></span></code>；注意 <code><span class='frac'><span>1</span><span>5</span></span> × x = <span class='frac'><span>x</span><span>5</span></span></code>，x <strong>絕不會</strong>跑到分母！",
            "<strong>位值表示法</strong>：十位數字是 x、個位數字是 y 的二位數，記為 <code>10x + y</code>（不是 xy）。"
          ],
          example: {
            q: "奶茶每杯 x 元，紅茶比奶茶便宜 20 元，買 10 杯紅茶與 12 杯奶茶共花費多少元？",
            steps: [
              "紅茶每杯 (x - 20) 元",
              "總花費 = 10(x - 20) + 12x",
              "展開化簡 = 10x - 200 + 12x = 22x - 200（元）"
            ]
          }
        },
        {
          id: "scroll-3-1-2",
          title: "主題 2｜求代數式的值與整體代入",
          badge: "3-1 單項 2",
          points: [
            "<strong>負數代入必加括號</strong>：例如求 <code>-4x</code> 在 <code>x = -3</code> 的值，要寫成 <code>-4 × (-3) = 12</code>。",
            "<strong>生活換算公式</strong>：攝氏 x°C 轉華氏為 <code>(<span class='frac'><span>9</span><span>5</span></span>x + 32)°F</code>，當 x = 25 時得 <code>45 + 32 = 77°F</code>。",
            "<strong>整體代入速解法</strong>：遇到 <code>23x - 2 = 8</code> 求 <code>46x - 6 - 3(23x - 2)</code>，不用硬算分數 x，直接把 <code>23x - 2</code> 整體視為 8，一秒破解！"
          ],
          example: {
            q: "若 23x - 2 = 8，求 46x - 6 - 3(23x - 2) 的值。",
            steps: [
              "觀察 46x - 6 = 2(23x - 2) - 2",
              "將 23x - 2 = 8 整體代入：2(8) - 2 - 3(8)",
              "= 16 - 2 - 24 = -10"
            ]
          }
        },
        {
          id: "scroll-3-1-3",
          title: "主題 3｜一元一次式的化簡（兩大陷阱！）",
          badge: "3-1 單項 3",
          points: [
            "<strong>陷阱一：去括號負號變號</strong>：括號前是負號，裡面<strong>每一項都要變號</strong>！例：<code>-(x + 3) = -x - 3</code>、<code>-5(-x + 4) = +5x - 20</code>。",
            "<strong>陷阱二：化簡絕不可去分母！</strong>代數式沒有等號，遇到 <code><span class='frac'><span>x-1</span><span>2</span></span> - <span class='frac'><span>x+2</span><span>3</span></span></code> 只能<strong>通分</strong>，不能同乘 6 把分母消掉！",
            "<strong>同類項合併</strong>：同類項才能加減（<code>3x - x = 2x</code>），常數項與 x 項不可混加（<code>2x + 3 ≠ 5x</code>）。"
          ],
          example: {
            q: "化簡 (x - 1)/2 - (x + 2)/3",
            steps: [
              "找分母 2 與 3 的最小公倍數 6，通分（保留分母 6！）",
              "= [3(x - 1) - 2(x + 2)] / 6",
              "= (3x - 3 - 2x - 4) / 6 = (x - 7) / 6"
            ]
          }
        }
      ]
    },
    {
      id: "3-2",
      code: "3-2",
      name: "任意門天平館",
      subtitle: "一元一次方程式",
      mapPos: { x: 41, y: 37 },
      themeColor: "#0096e0",
      boss: {
        name: "小夫的炫耀失衡機器人",
        subtitle: "愛吹牛的玩具巨像，專考等量公理、移項與除以零禁令",
        type: "suneoBot",
        hp: 170,
        taunt: "哼哼～這是我表哥做的超豪華天平機器人！連 6x = 2x 我都能兩邊同除以 x，大雄你一定不會吧？",
        defeatQuote: "媽媽呀～我的機器人冒煙了！原來不能兩邊同除以 x 啊！"
      },
      story: "打開粉紅色的任意門，來到神奇的天平館！小夫的新玩具機器人把等號弄歪了。運用秘密道具『等量平衡天平機』和移項法則，把未知數 x 找出來！",
      labId: "lab-3-2",
      scrolls: [
        {
          id: "scroll-3-2-1",
          title: "主題 1｜什麼是一元一次方程式與「解」？",
          badge: "3-2 單項 1",
          points: [
            "<strong>三個條件缺一不可</strong>：① 只有 1 種未知數（一元）、② 化簡後未知數最高次方為 1（一次）、③ 含有等號（方程式）。",
            "<strong>三種經典假冒者</strong>：<code>5x + 100</code>（無等號，是代數式）、<code><span class='frac'><span>1</span><span>x</span></span> = 1</code>（未知數在分母）、<code>2x + 4 = 2(x + 2)</code>（化簡後 x 消失）。",
            "<strong>方程式的解</strong>：代入 x 能讓「左邊 = 右邊」的數。若兩方程式有「相同的解」，先解出已知那條，再代入另一條求參數！"
          ],
          example: {
            q: "若 -2x + 13 = 7x - 5 與 ax - 5 = a + 4 有相同的解，求 a。",
            steps: [
              "先解第一式：-2x - 7x = -5 - 13 ⇒ -9x = -18 ⇒ x = 2",
              "將 x = 2 代入第二式：2a - 5 = a + 4",
              "移項得 2a - a = 4 + 5 ⇒ a = 9"
            ]
          }
        },
        {
          id: "scroll-3-2-2",
          title: "主題 2｜等量公理與移項法則",
          badge: "3-2 單項 2",
          points: [
            "<strong>等量四公理</strong>：等號兩邊同加、同減、同乘一個數，或<strong>同除以一個不為 0 的數</strong>，天平依然平衡。",
            "<strong>絕對禁令</strong>：不能兩邊同除以未知數！例：解 <code>6x = 2x</code> 時若同除以 x 會得出 <code>6 = 2</code> 的荒謬結果，正確做法是移項 <code>6x - 2x = 0 ⇒ x = 0</code>。",
            "<strong>移項法則</strong>：過等號就像穿過任意門，「加變減、減變加、乘變除、除變乘」！"
          ],
          example: {
            q: "解 3(2x + 8) = 2(-x - 8)",
            steps: [
              "分配律去括號：6x + 24 = -2x - 16",
              "移項集中 x 到左邊、常數到右邊：6x + 2x = -16 - 24",
              "合併同類項：8x = -40 ⇒ x = -5"
            ]
          }
        },
        {
          id: "scroll-3-2-3",
          title: "主題 3｜含分數與小數方程式的破局法",
          badge: "3-2 單項 3",
          points: [
            "<strong>去分母（方程式專用！）</strong>：等號兩邊<strong>每一項（包含整數常數項！）</strong>同乘分母的最小公倍數。分子有多項時記得補括號！",
            "<strong>化小數為整數</strong>：例 <code>0.1x + 3 = 0.3x - 0.5</code>，兩邊同乘 10 變成 <code>x + 30 = 3x - 5</code>（別漏乘 3 喔！）。",
            "<strong>同乘不改變解</strong>：把方程式兩邊同乘 4，x 的解「完全不變」（不會變大 4 倍！）。"
          ],
          example: {
            q: "解 (2x - 5)/2 - (x - 2)/4 = 1",
            steps: [
              "兩邊同乘 4（右邊的 1 也要乘 4！）：2(2x - 5) - (x - 2) = 4",
              "去括號（注意第二個括號前有負號）：4x - 10 - x + 2 = 4",
              "化簡得 3x - 8 = 4 ⇒ 3x = 12 ⇒ x = 4"
            ]
          }
        }
      ]
    },
    {
      id: "3-3",
      code: "3-3",
      name: "時光機實境小鎮",
      subtitle: "應用問題",
      mapPos: { x: 65, y: 61 },
      themeColor: "#f59e0b",
      boss: {
        name: "時光悖論亂碼怪",
        subtitle: "會把帳篷、年齡差與 8 月 32 日搞得一團亂的時空怪客！",
        type: "timeBug",
        hp: 185,
        taunt: "嗶嗶！我是時空亂碼怪！我把小鎮的露營帳篷、登山時間還有 8 月 32 日全都打結了，看你怎麼列方程式！",
        defeatQuote: "叮咚！時空邏輯恢復正常了～你連「檢驗合理性」都沒漏掉！"
      },
      story: "搭上書桌抽屜的時光機，來到熱鬧的實境小鎮！這裡充滿了露營分帳篷、園遊會帳目、登山速率與年齡謎題。跟著小叮噹用『設→列→解→驗』四步心法破關吧！",
      labId: "lab-3-3",
      scrolls: [
        {
          id: "scroll-3-3-1",
          title: "主題 1｜應用問題解題四步心法",
          badge: "3-3 單項 1",
          points: [
            "<strong>Step 1 設未知數</strong>：通常「問什麼設什麼」，但盈虧/帳篷問題設「組數/帳篷數/班級數」更好列式！",
            "<strong>Step 2 找等量關係列式</strong>：抓住關鍵字「共、等於、比……多、是……的幾倍、總數不變、年齡差不變」。",
            "<strong>Step 3 解方程式</strong>：運用去括號、去分母、移項求出 x。",
            "<strong>Step 4 驗算與檢驗合理性</strong>：人數/個數必為正整數、月份 1~12、日期不超過該月天數，不合理則<strong>無解</strong>！"
          ],
          example: {
            q: "露營分配帳篷，7 人住一頂多 4 人無帳篷住；8 人住一頂剩 1 頂空帳篷，學生有幾人？",
            steps: [
              "設帳篷有 x 頂（利用「學生總人數不變」列式！）",
              "7x + 4 = 8(x - 1)",
              "7x + 4 = 8x - 8 ⇒ x = 12（頂）",
              "學生人數 = 7 × 12 + 4 = 88（人）"
            ]
          }
        },
        {
          id: "scroll-3-3-2",
          title: "主題 2｜五大必考經典模型",
          badge: "3-3 單項 2",
          points: [
            "<strong>① 盈虧分配型</strong>（編班、分糖果、帳篷、折繩測井）：用「總人數／總糖果／總繩長相等」列式。",
            "<strong>② 折數與利潤型</strong>：打 8 折 = <code>0.8x</code>，加三成 = <code>1.3x</code>，再打九折 = <code>1.3x × 0.9 = 1.17x</code>（賺 <code>0.17x</code>）。",
            "<strong>③ 年齡問題型</strong>：無論搭時光機去幾年，<strong>兩人年齡差永遠不變</strong>，且兩人同時加／減相同年數。",
            "<strong>④ 速率距離型</strong>：<code>時間 = 距離 ÷ 速率</code>。上山下山往返設路長 x，列 <code><span class='frac'><span>x</span><span>v₁</span></span> + <span class='frac'><span>x</span><span>v₂</span></span> = 總時間</code>。",
            "<strong>⑤ 數字幾何型</strong>：二位數對調 <code>10a+b ↔ 10b+a</code>、連續奇偶數公差為 2、月曆上下格差 7 天。"
          ],
          example: {
            q: "小豪上山時速 5 公里、下山時速 7 公里，走同一條山路來回共 4 小時，山路長幾公里？",
            steps: [
              "設山路長 x 公里",
              "上山時間 x/5 + 下山時間 x/7 = 4",
              "同乘 35：7x + 5x = 140 ⇒ 12x = 140 ⇒ x = 35/3（公里）"
            ]
          }
        }
      ]
    },
    {
      id: "exam",
      code: "段考",
      name: "22世紀記憶吐司考場",
      subtitle: "全章素養與會考魔王戰",
      mapPos: { x: 85, y: 34 },
      themeColor: "#ef4444",
      boss: {
        name: "0 分考卷大魔王",
        subtitle: "集合 108 教育會考真題、工程問題、調分公式與錯號還原！",
        type: "zeroPaper",
        hp: 220,
        taunt: "哈哈哈！我是大雄最害怕的 0 分考卷大魔王！吃下記憶吐司也沒用，必須用真正的代數實力打敗我！",
        defeatQuote: "啊～我的 0 分變成 100 分金光閃閃了！恭喜你成為滿分勇者！"
      },
      story: "最終考驗——22 世紀記憶吐司考場！這裡匯聚了 108 教育會考模擬題與名師猜題卷偏難題。跟小叮噹攜手把 0 分考卷大魔王改寫成 100 分吧！",
      labId: null,
      scrolls: [
        {
          id: "scroll-exam-1",
          title: "終極考前記憶吐司｜段考 5 大失分紅燈區",
          badge: "段考總整理",
          points: [
            "<strong>紅燈 1</strong>：把「化簡代數式」當成「解方程式」直接去分母（大錯！沒有等號只能通分）。",
            "<strong>紅燈 2</strong>：分數減法漏加括號，例如 <code>- <span class='frac'><span>x-2</span><span>4</span></span></code> 展開變成 <code>-x - 2</code>（錯！應為 <code>-x + 2</code>）。",
            "<strong>紅燈 3</strong>：等號兩邊同乘時，忘記乘到整數常數項（例 <code>0.1x + 3 = 0.3x - 0.5</code> 漏乘 3）。",
            "<strong>紅燈 4</strong>：看到 <code>6x = 2x</code> 兩邊同除以 x，丟失 <code>x = 0</code> 的正解。",
            "<strong>紅燈 5</strong>：應用題算出 x 就直接當答案，忘記題目問的是「全票」「學生總人數」「兩人相差幾歲」或忘記檢驗合理性！"
          ],
          example: {
            q: "108 教育會考精選：去程 15 人搭纜車、回程 10 人搭纜車；來回皆搭 300 元，單程搭 200 元，總花費 4100 元，全團共幾人？",
            steps: [
              "先看總「搭乘人次」= 15 + 10 = 25 人次",
              "設全團 x 人，來回皆搭者 (25 - x) 人，單程者 [x - (25 - x)] = (2x - 25) 人",
              "列式：300(25 - x) + 200(2x - 25) = 4100",
              "7500 - 300x + 400x - 5000 = 4100 ⇒ 100x = 1600 ⇒ x = 16（人）"
            ]
          }
        }
      ]
    }
  ],

  // 小叮噹記憶吐司偵探社（思考性關卡：專攻課本與段考五大經典迷思）
  thinkingCases: [
    {
      id: "case-1",
      tag: "3-1 綜合練習真題",
      title: "失蹤的分母疑案",
      story: "大雄在段考時化簡代數式 <span class='math-inline'><span class='frac'><span>3x+2</span><span>4</span></span> - <span class='frac'><span>-3x+1</span><span>2</span></span></span>，他自信滿滿寫下以下步驟：",
      steps: [
        { num: 1, text: "將式子同乘以 4，得 (3x + 2) - 2(-3x + 1)" },
        { num: 2, text: "去括號得 3x + 2 + 6x - 2" },
        { num: 3, text: "合併同類項，化簡結果為 9x" }
      ],
      wrongStep: 1,
      question: "小叮噹急忙拿出縮小燈檢查！請問大雄從哪一個步驟就開始發生致命錯誤？",
      options: [
        { id: 1, label: "步驟一：代數式化簡不能同乘 4 去分母！" },
        { id: 2, label: "步驟二：-2 × (-3x) 應該是 -6x 才對" },
        { id: 3, label: "步驟三：3x + 6x 應該等於 9x²" },
        { id: 0, label: "三個步驟完全正確，答案就是 9x" }
      ],
      correctOption: 1,
      deepThinkPrompt: "想一想：代 x = 1 進去，原式為 5/4 - (-2)/2 = 9/4，但大雄算出的 9x 卻變成 9（整整大了 4 倍）！為什麼？",
      explanation: "「化簡代數式」<strong>沒有等號</strong>，不像「解方程式」可以等號兩邊同乘 4 維持平衡！如果直接把代數式乘以 4，整個數值就被放大 4 倍了！正確做法是<strong>通分</strong>，保留分母 4：<br><code><span class='frac'><span>(3x+2) - 2(-3x+1)</span><span>4</span></span> = <span class='frac'><span>3x+2+6x-2</span><span>4</span></span> = <span class='frac'><span>9x</span><span>4</span></span></code>。"
    },
    {
      id: "case-2",
      tag: "名師猜題卷(偏難) #6",
      title: "神秘蒸發的 x = 0",
      story: "小夫炫耀自己解一元一次方程式 <code>2(3x - 1) = 2x - 2</code> 超快，步驟如下：",
      steps: [
        { num: 1, text: "去括號：6x - 2 = 2x - 2" },
        { num: 2, text: "等量加法公理：兩邊同加 2，得 6x = 2x" },
        { num: 3, text: "等量除法公理：兩邊同除以 x，得 6 = 2" },
        { num: 4, text: "因為 6 ≠ 2，所以本方程式無解" }
      ],
      wrongStep: 3,
      question: "這題真的無解嗎？小夫哪一個步驟違反了等量公理？",
      options: [
        { id: 1, label: "步驟一：分配律展開錯了" },
        { id: 2, label: "步驟二：兩邊同加 2 會改變方程式的解" },
        { id: 3, label: "步驟三：x 可能為 0，等量除法不能同除以未知數 x！" },
        { id: 4, label: "完全無誤，6 = 2 所以確實無解" }
      ],
      correctOption: 3,
      deepThinkPrompt: "把 x = 0 代回原題檢驗看看：左邊 2(0 - 1) = -2，右邊 2(0) - 2 = -2，左右明明相等！",
      explanation: "等量除法公理有個超級重要的前提：<strong>「除數絕對不能是 0」</strong>！未知數 x 剛好就是 0，兩邊同除以 x 就等於偷除以 0 而殺死了正確解！<br>正確解法是<strong>移項</strong>：<code>6x - 2x = 0 ⇒ 4x = 0 ⇒ x = 0</code>。"
    },
    {
      id: "case-3",
      tag: "Best 進階 3-3 計算 #1",
      title: "不存在的生日密碼",
      story: "胖虎神秘地告訴同學：「我生日的<strong>日期是月份的 4 倍</strong>，而且<strong>月份的 2 倍加上日期等於 48</strong>！」大雄馬上列式求解：",
      steps: [
        { num: 1, text: "設生日是 x 月 4x 日" },
        { num: 2, text: "依題意列式：2x + 4x = 48" },
        { num: 3, text: "解得 6x = 48，所以 x = 8，日期為 4 × 8 = 32" },
        { num: 4, text: "作答：生日是 8 月 32 日" }
      ],
      wrongStep: 4,
      question: "算式每個數字都算對了，但小叮鈴卻說這份解答拿不到滿分！問題出在哪裡？",
      options: [
        { id: 1, label: "步驟一：應該設日期為 x 才對" },
        { id: 2, label: "步驟二：方程式應為 2x + 4 = 48" },
        { id: 3, label: "步驟三：48 ÷ 6 應該等於 6" },
        { id: 4, label: "步驟四：忘記檢驗情境合理性！8 月最多只有 31 日，故此題無解！" }
      ],
      correctOption: 4,
      deepThinkPrompt: "這提醒了我們 3-3 應用問題最重要的第 4 步：算出數學解之後，一定要放回真實世界檢查合不合理！",
      explanation: "數學算式雖然得出 <code>x = 8</code>、<code>4x = 32</code>，但在現實日曆中，8 月只有 31 天，不可能有「8 月 32 日」！<br>因此正確結論是：<strong>條件矛盾，本題無解</strong>。"
    },
    {
      id: "case-4",
      tag: "名師猜題卷(一般) #1 & 漏乘陷阱",
      title: "小數變整數的遺漏受害者",
      story: "大雄要解含小數的方程式 <code>0.1x + 3 = 0.3x - 0.5</code>，他想先把小數點消掉再算：",
      steps: [
        { num: 1, text: "把小數全部乘以 10 變成整數，得 x + 3 = 3x - 5" },
        { num: 2, text: "移項得 3 + 5 = 3x - x" },
        { num: 3, text: "化簡 8 = 2x，解得 x = 4" }
      ],
      wrongStep: 1,
      question: "把 x = 4 代回原式：左邊 0.4 + 3 = 3.4，右邊 1.2 - 0.5 = 0.7，竟然不相等！哪裡出錯了？",
      options: [
        { id: 1, label: "步驟一：等號兩邊同乘 10 時，原本就是整數的「3」忘記乘 10 變成 30！" },
        { id: 2, label: "步驟二：移項時 -5 移過去應維持 -5" },
        { id: 3, label: "步驟三：2x = 8 應該是 x = 16" },
        { id: 0, label: "沒有錯，是小數點四捨五入的誤差" }
      ],
      correctOption: 1,
      deepThinkPrompt: "想像小叮噹的放大燈：照在整個左盤上時，0.1 顆銅鑼燒和 3 個鈴鐺都要一起放大 10 倍才公平！",
      explanation: "使用等量乘法公理時，<strong>等號左右兩邊的「每一項」都必須同乘 10</strong>，不能只乘有小數點的項！<br>正確步驟：<code>x + 30 = 3x - 5 ⇒ 35 = 2x ⇒ x = <span class='frac'><span>35</span><span>2</span></span> = 17.5</code>。"
    },
    {
      id: "case-5",
      tag: "思辨對決｜一題多設法",
      title: "哪一種設未知數最聰明？",
      story: "暖暖國中新生編班，班級數固定。若每班 28 人多出 12 人；若每班 30 人則不足 10 人。請問全校新生有多少人？小叮鈴和小叮噹提出不同設法：<br>• <strong>小叮鈴</strong>：設「班級數」為 x 班 → 列式 <code>28x + 12 = 30x - 10</code><br>• <strong>小叮噹</strong>：設「新生總人數」為 y 人 → 列式 <code><span class='frac'><span>y - 12</span><span>28</span></span> = <span class='frac'><span>y + 10</span><span>30</span></span></code>",
      steps: [
        { num: 1, text: "小叮鈴解出 x = 11，再代回算出新生共 28×11 + 12 = 320 人" },
        { num: 2, text: "小叮噹兩邊同乘 420 解出 15(y-12) = 14(y+10) ⇒ y = 320 人" }
      ],
      wrongStep: 0,
      question: "關於兩兄妹的解法，下列哪一個思考觀點最正確？",
      options: [
        { id: 1, label: "小叮鈴錯了，題目問新生人數，就一定要設新生人數為未知數" },
        { id: 2, label: "小叮噹錯了，分數方程式不能拿來解應用問題" },
        { id: 3, label: "兩人都對！但「間接設法（設班級數 x）」能避開大數字通分，計算更快更不易出錯，只要記得最後代回求人數！" },
        { id: 4, label: "兩人都算錯，答案應該是 11 人" }
      ],
      correctOption: 3,
      deepThinkPrompt: "高手解應用題的秘訣：不一定要死板地「問什麼設什麼」，選擇「基準量／組數」設為 x，常常能省下一半的計算時間！",
      explanation: "兩種列式在邏輯上<strong>完全正確</strong>！小叮鈴採用「間接設法」，列出超清爽的整數方程式 <code>28x + 12 = 30x - 10</code>，心算就能得 <code>x = 11</code>，再算 <code>28×11+12 = 320</code> 人！但切記：<strong>間接設法算出 x 後一定要看清楚題目問什麼</strong>！"
    }
  ],

  // 36 題精選評量題庫（全數對應 115 康軒 CH3 附件並經算術驗算）
  questions: [
    // ==================== 3-1 基礎 (5題) ====================
    {
      id: "q31-1",
      realm: "3-1",
      difficulty: "basic",
      ability: "symbol",
      source: "3-1 Best 基礎 選1",
      concept: "乘法與除法的代數簡記",
      prompt: "下列各式的代數簡記，何者<strong>錯誤</strong>？",
      options: [
        "18 × x = 18x",
        "(-1) × x = -x",
        "y × (-13) = -13y",
        "<span class='frac'><span>1</span><span>5</span></span> × x = <span class='frac'><span>1</span><span>5x</span></span>"
      ],
      answer: 3,
      hint: "把分數乘以 x 時，x 相當於 x/1，應該乘在分子還是分母呢？",
      solution: [
        "(A) 數字寫在字母前省略乘號：18 × x = 18x（正確）",
        "(B) 係數為 -1 時，1 可省略：(-1) × x = -x（正確）",
        "(C) 數字移到前面：y × (-13) = -13y（正確）",
        "(D) (1/5) × x = (1/5) × (x/1) = x/5，x 絕不能乘到分母變成 1/(5x)！（錯誤）"
      ],
      misconception: "最容易搞混的是把分數乘以 x 寫成 1/(5x)。記住：x 是整數身分（分母為 1），所以永遠是分子乘分子！",
      proTip: "快速驗算：代 x = 5 進去，(1/5)×5 = 1，但 1/(5×5) = 1/25，立刻抓出錯誤！"
    },
    {
      id: "q31-2",
      realm: "3-1",
      difficulty: "basic",
      ability: "symbol",
      source: "3-1 Best 基礎 選4",
      concept: "除法簡記與先乘除後加減",
      prompt: "有一個代數式 <code>y ÷ (-3) - 4</code>，可簡記為下列何者？",
      options: [
        "-<span class='frac'><span>1</span><span>3y</span></span> - 4",
        "-<span class='frac'><span>y</span><span>7</span></span>",
        "-<span class='frac'><span>1</span><span>7y</span></span>",
        "-<span class='frac'><span>y</span><span>3</span></span> - 4"
      ],
      answer: 3,
      hint: "先乘除、後加減！先處理 y ÷ (-3)，再減 4。",
      solution: [
        "依四則運算規則，先算除法：y ÷ (-3) = y × (-1/3) = -y/3",
        "再減去常數 4，得 -y/3 - 4"
      ],
      misconception: "不可把 (-3) 與 (-4) 先合併成 -7（違反先乘除後加減），也不可把 y 寫進分母！",
      proTip: "看到「÷ (-3)」馬上改寫成「乘以 -1/3」，就永遠不會擺錯位置。"
    },
    {
      id: "q31-3",
      realm: "3-1",
      difficulty: "basic",
      ability: "simplify",
      source: "3-1 Best 基礎 選8",
      concept: "求代數式的值（生活折扣）",
      prompt: "書局舉辦開學祭，原價為 <code>x</code> 元的書都改以 <code>(<span class='frac'><span>4</span><span>5</span></span>x - 20)</code> 元出售。若小豪買一本原價 300 元的書，應該付多少元？",
      options: ["220 元", "240 元", "260 元", "280 元"],
      answer: 0,
      hint: "將 x = 300 代入 (4/5)x - 20 計算即可。",
      solution: [
        "將 x = 300 代入 (4/5)x - 20",
        "= (4/5) × 300 - 20",
        "= 4 × 60 - 20 = 240 - 20 = 220（元）"
      ],
      misconception: "別忘了最後還要減 20 元（240 是只算完打八折，忘記減 20 的陷阱選項！）。",
      proTip: "4/5 就是 0.8（打八折），300 的八折是 240，再減 20 得 220。"
    },
    {
      id: "q31-4",
      realm: "3-1",
      difficulty: "basic",
      ability: "simplify",
      source: "3-1 Best 基礎 填1(3)",
      concept: "同類項合併與負數分配律",
      prompt: "化簡代數式 <code>(-5) × (x + 5 + x)</code> 的結果為何？",
      options: ["-10x - 25", "-10x + 25", "-5x - 25", "-10x - 5"],
      answer: 0,
      hint: "先把括號裡面的 x + x 合併成 2x，再將 -5 乘進每一項！",
      solution: [
        "先合併括號內同類項：x + 5 + x = 2x + 5",
        "再用分配律展開：(-5) × (2x + 5)",
        "= (-5)(2x) + (-5)(5) = -10x - 25"
      ],
      misconception: "常錯在只把 -5 乘給第一項，卻忘了乘給常數項 +5（變成 -10x + 5 或 -10x - 5）。",
      proTip: "負數乘進括號，就像幫括號內每位住戶發負號卡片，每一項都要變號！"
    },
    {
      id: "q31-5",
      realm: "3-1",
      difficulty: "basic",
      ability: "symbol",
      source: "3-1 Best 基礎 填4",
      concept: "生活數量關係列式與化簡",
      prompt: "已知奶茶每杯 <code>x</code> 元，每杯紅茶比奶茶便宜 20 元。若小軒買了 10 杯紅茶及 12 杯奶茶，總共花費多少元？（以 x 列式並化簡）",
      options: ["22x - 200", "22x + 200", "22x - 20", "12x - 200"],
      answer: 0,
      hint: "先用 x 表示「1 杯紅茶 = x - 20」，再算 10 杯紅茶 + 12 杯奶茶！",
      solution: [
        "每杯紅茶價錢為 (x - 20) 元",
        "總花費 = 10(x - 20) + 12x",
        "= 10x - 200 + 12x = 22x - 200（元）"
      ],
      misconception: "容易寫成 10x - 20 + 12x = 22x - 20，忘記 10 杯紅茶「每一杯」都便宜 20 元，所以總共便宜 200 元！",
      proTip: "先給多項式 (x - 20) 穿上括號盔甲再乘 10，絕不會漏乘！"
    },

    // ==================== 3-1 進階 (5題) ====================
    {
      id: "q31-6",
      realm: "3-1",
      difficulty: "advanced",
      ability: "simplify",
      source: "3-1 Best 進階 選4",
      concept: "雙括號分配律與負負得正",
      prompt: "化簡 <code>3(x + 2) - 5(-x + 4)</code> ＝？",
      options: ["8x + 6", "8x - 14", "-2x + 26", "-2x - 2"],
      answer: 1,
      hint: "特別留意第二個括號：-5 × (-x) 是負負得正變成 +5x 喔！",
      solution: [
        "展開第一組：3(x + 2) = 3x + 6",
        "展開第二組：-5(-x + 4) = (-5)(-x) + (-5)(4) = +5x - 20",
        "合併同類項：(3x + 5x) + (6 - 20) = 8x - 14"
      ],
      misconception: "若忘了把 -5 乘進 -x 變正，就會錯算成 3x - 5x = -2x。",
      proTip: "把減號連同後面的數字圈起來當作「-5」一起分配進去，錯率直降 90%！"
    },
    {
      id: "q31-7",
      realm: "3-1",
      difficulty: "advanced",
      ability: "simplify",
      source: "名師猜題卷(偏難) 選3",
      concept: "分數型代數式通分化簡",
      prompt: "化簡 <code><span class='frac'><span>x - 1</span><span>2</span></span> - <span class='frac'><span>x + 2</span><span>3</span></span></code> ＝？",
      options: [
        "x - 5",
        "<span class='frac'><span>x - 1</span><span>6</span></span>",
        "<span class='frac'><span>x - 5</span><span>6</span></span>",
        "<span class='frac'><span>x - 7</span><span>6</span></span>"
      ],
      answer: 3,
      hint: "沒有等號，千萬不能去分母！通分成分母 6，而且分子減法一定要加括號！",
      solution: [
        "通分，分母取 [2, 3] = 6（保留分母 6）",
        "= [3(x - 1) - 2(x + 2)] / 6",
        "= (3x - 3 - 2x - 4) / 6",
        "= (x - 7) / 6"
      ],
      misconception: "選 (A) 是犯了「把化簡當方程式去分母」；選 (B) 是 -2(x+2) 忘了變號寫成 -2x+4！",
      proTip: "分數線就是天然的括號！合併在同一條分數線時，分子務必先套上括號。"
    },
    {
      id: "q31-8",
      realm: "3-1",
      difficulty: "advanced",
      ability: "symbol",
      source: "3-1 Best 進階 選2",
      concept: "二位數的位值代數表示",
      prompt: "有一個二位數，它的個位數字是十位數字的 3 倍少 1。若十位數字為 <code>x</code>，則下列哪一個式子可以用來表示這個二位數？",
      options: ["x + (3x - 1)", "10x + (3x - 1)", "x + 3(x - 1)", "10(3x - 1) + x"],
      answer: 1,
      hint: "十位數字是 x，代表的值是 10 × x 還是 x 呢？",
      solution: [
        "十位數字為 x，代表 10x",
        "個位數字為十位數字的 3 倍少 1，即 3x - 1",
        "此二位數的值 = 10 × (十位數字) + (個位數字) = 10x + (3x - 1)"
      ],
      misconception: "最常誤選 (A) 直接把十位與個位數字相加，忘了十位數字要乘 10！",
      proTip: "舉例檢驗：若十位 x = 2，個位 3(2)-1 = 5，這個數是 25 = 10×2 + 5，馬上鎖定 (B)！"
    },
    {
      id: "q31-9",
      realm: "3-1",
      difficulty: "advanced",
      ability: "reasoning",
      source: "3-1 Best 進階 選8",
      concept: "整體代入思維（免硬算分數）",
      prompt: "若 <code>23x - 2 = 8</code>，則 <code>46x - 6 - 3(23x - 2)</code> ＝？",
      options: ["-10", "-12", "-14", "-16"],
      answer: 0,
      hint: "別急著算 x = 10/23！先把目標式展開化簡，看看它跟 23x 有什麼倍數關係！",
      solution: [
        "法一（先化簡再代入）：原式 = 46x - 6 - 69x + 6 = -23x",
        "由已知 23x - 2 = 8，得 23x = 10",
        "所以 -23x = -10！",
        "法二（整體代入）：46x - 6 = 2(23x - 2) - 2 = 16 - 2 = 14，故 14 - 3(8) = -10"
      ],
      misconception: "直接硬算 x = 10/23 代入容易算錯分數；先化簡目標式瞬間變成超乾淨的 -23x！",
      proTip: "遇到醜係數（23x、46x、69x），99% 都在暗示你「先化簡，再用整體代入」！"
    },
    {
      id: "q31-10",
      realm: "3-1",
      difficulty: "advanced",
      ability: "modeling",
      source: "3-1 Best 進階 選10",
      concept: "圖形重疊黏合規律",
      prompt: "長為 <code>x</code> 公分、寬為 3 公分的長方形紙片，相鄰兩張在邊緣重疊 1 公分黏合。若使用 13 張紙片排成一列，總長度為多少公分？",
      options: ["13x + 12", "13x + 13", "13x - 12", "13x - 11"],
      answer: 2,
      hint: "2 張紙片有 1 個重疊處，3 張紙片有 2 個重疊處……那 13 張紙片有幾個重疊處？",
      solution: [
        "13 張紙片若不重疊，總長為 13x 公分",
        "13 張相連共有 (13 - 1) = 12 個重疊黏合處",
        "每重疊 1 處會少 1 公分，共少 12 × 1 = 12 公分",
        "故總長度 = 13x - 12（公分）"
      ],
      misconception: "容易誤以為 13 張就有 13 處重疊（頭尾兩端沒有黏合），或誤把重疊用加的！",
      proTip: "口訣：「間隔數 = 張數 - 1」，用 2 張、3 張畫圖試算絕不出錯！"
    },

    // ==================== 3-2 基礎 (5題) ====================
    {
      id: "q32-1",
      realm: "3-2",
      difficulty: "basic",
      ability: "reasoning",
      source: "名師猜題卷(一般) 選2",
      concept: "一元一次方程式的定義判別",
      prompt: "下列何者是<strong>一元一次方程式</strong>？",
      options: [
        "x + 1",
        "<span class='frac'><span>1</span><span>x</span></span> = 1",
        "2x + 4 = 2(x + 2)",
        "<span class='frac'><span>x</span><span>2</span></span> + <span class='frac'><span>x</span><span>3</span></span> = x"
      ],
      answer: 3,
      hint: "檢查三條件：① 有等號、② 未知數不在分母、③ 化簡後 x 不會全部消掉！",
      solution: [
        "(A) x + 1 沒有等號，只是一元一次式（代數式）",
        "(B) 1/x = 1 未知數在分母，不是一次方程式",
        "(C) 展開得 2x + 4 = 2x + 4，化簡後 x 消掉了（變 0 = 0），不是一元一次方程式",
        "(D) 移項化簡得 (-1/6)x = 0，恰有一個未知數且為一次，正確！"
      ],
      misconception: "最常掉進 (C) 的陷阱——沒先展開化簡，看到有 x 和等號就急著選！",
      proTip: "判別是否為一元一次方程式，一定要「先展開移項化簡」看 x 還存不存在！"
    },
    {
      id: "q32-2",
      realm: "3-2",
      difficulty: "basic",
      ability: "equation",
      source: "3-2 Best 基礎 選4",
      concept: "特殊解 x = 0（切忌同除以 x）",
      prompt: "解一元一次方程式 <code>200x = 199x</code>，則 <code>x</code> ＝？",
      options: ["0", "1", "-1", "2"],
      answer: 0,
      hint: "把右邊的 199x 移項到左邊相減！",
      solution: [
        "移項得 200x - 199x = 0",
        "合併同類項得 1x = 0，即 x = 0"
      ],
      misconception: "以為 200 - 199 = 1 所以 x = 1！注意右邊移走 199x 後剩下的是 0，不是 1！",
      proTip: "看到 ax = bx 且 a ≠ b，答案秒殺就是 x = 0！"
    },
    {
      id: "q32-3",
      realm: "3-2",
      difficulty: "basic",
      ability: "equation",
      source: "3-2 Best 基礎 填1(1)",
      concept: "基本移項法則求解",
      prompt: "解一元一次方程式 <code>7x - 8 = 12 + 2x</code>，則 <code>x</code> ＝？",
      options: ["2", "4", "-4", "<span class='frac'><span>4</span><span>5</span></span>"],
      answer: 1,
      hint: "把 2x 移到左邊變 -2x，把 -8 移到右邊變 +8！",
      solution: [
        "移項：7x - 2x = 12 + 8",
        "合併：5x = 20",
        "兩邊同除以 5：x = 4"
      ],
      misconception: "移項忘記變號會算成 7x + 2x = 9x 或 12 - 8 = 4。",
      proTip: "口訣：「過任意門（等號）要變臉」，正變負、負變正！解完心算代回檢驗：28-8=20，12+8=20！"
    },
    {
      id: "q32-4",
      realm: "3-2",
      difficulty: "basic",
      ability: "equation",
      source: "名師猜題卷(一般) 選1",
      concept: "小數方程式化整（每一項皆須同乘）",
      prompt: "下列哪一個方程式的解與 <code>0.1x + 3 = 0.3x - 0.5</code> 的解相同？",
      options: [
        "x + 3 = 3x - 5",
        "x + 30 = 3x - 5",
        "x + 30 = 3x - 50",
        "x + 3 = 3x - 0.5"
      ],
      answer: 1,
      hint: "等號兩邊每一項同時乘以 10，別忘記整數 3 也要乘 10！",
      solution: [
        "依等量乘法公理，等號左右兩邊「每一項」同乘以 10：",
        "(0.1x) × 10 + 3 × 10 = (0.3x) × 10 - (0.5) × 10",
        "得 x + 30 = 3x - 5"
      ],
      misconception: "最經典錯誤就是選 (A) 漏乘了常數 3，或選 (C) 把 0.5 乘了 100！",
      proTip: "同乘 10 的時候，用手指頭一項一項點過去確認都有乘到！"
    },
    {
      id: "q32-5",
      realm: "3-2",
      difficulty: "basic",
      ability: "reasoning",
      source: "名師猜題卷(一般) 選6",
      concept: "等量公理的限制條件",
      prompt: "已知 <code>a、b、c</code> 皆為整數，則下列敘述何者<strong>錯誤</strong>？",
      options: [
        "若 a + c = b + c，則 a = b",
        "若 a - c = b - c，則 a = b",
        "若 <span class='frac'><span>a</span><span>2</span></span> = <span class='frac'><span>b</span><span>2</span></span>，則 a = b",
        "若 ac = bc，則 a = b"
      ],
      answer: 3,
      hint: "等量除法公理有一位絕對不能當除數的禁忌數字，它是誰？",
      solution: [
        "(A) 兩邊同減 c 得 a = b（恆成立）",
        "(B) 兩邊同加 c 得 a = b（恆成立）",
        "(C) 兩邊同乘 2 得 a = b（恆成立）",
        "(D) 當 c = 0 時，例如 3 × 0 = 5 × 0 成立，但 3 ≠ 5！題目未說 c ≠ 0，故不一定成立！"
      ],
      misconception: "習慣把兩邊的 c 直接約掉，卻忽略 c 可以是 0！",
      proTip: "凡是看到「兩邊同除以某個英文字母」，立刻警鈴大響檢查它有沒有可能是 0！"
    },

    // ==================== 3-2 進階 (5題) ====================
    {
      id: "q32-6",
      realm: "3-2",
      difficulty: "advanced",
      ability: "equation",
      source: "3-2 Best 基礎 填1(2)",
      concept: "含括號與負數的一元一次方程式",
      prompt: "解一元一次方程式 <code>3(2x + 8) = 2(-x - 8)</code>，則 <code>x</code> ＝？",
      options: ["-5", "5", "-10", "-2"],
      answer: 0,
      hint: "先用分配律將兩邊括號展開，再將 x 項移到左邊、常數移到右邊。",
      solution: [
        "去括號：6x + 24 = -2x - 16",
        "移項：6x + 2x = -16 - 24",
        "合併：8x = -40",
        "同除以 8：x = -5"
      ],
      misconception: "容易將 -16 - 24 誤算成 -8 或 +40。",
      proTip: "把 x = -5 代回驗算：左 3(-10+8) = -6，右 2(5-8) = -6，完美吻合！"
    },
    {
      id: "q32-7",
      realm: "3-2",
      difficulty: "advanced",
      ability: "equation",
      source: "名師猜題卷(一般) 填2(3)",
      concept: "分數方程式去分母與變號",
      prompt: "解一元一次方程式 <code><span class='frac'><span>2x - 5</span><span>2</span></span> - <span class='frac'><span>x - 2</span><span>4</span></span> = 1</code>，則 <code>x</code> ＝？",
      options: ["3", "4", "5", "<span class='frac'><span>8</span><span>3</span></span>"],
      answer: 1,
      hint: "等號兩邊同乘最小公倍數 4！記得右邊的 1 也要乘 4，且 -(x - 2) 展開要變號！",
      solution: [
        "兩邊同乘 4（去分母）：2(2x - 5) - (x - 2) = 4",
        "去括號：4x - 10 - x + 2 = 4",
        "合併同類項：3x - 8 = 4",
        "移項：3x = 12 ⇒ x = 4"
      ],
      misconception: "兩大常錯點：① 右邊常數 1 忘記乘 4；② -(x - 2) 錯寫成 -x - 2！",
      proTip: "方程式「可以」去分母（因為有等號），代數式化簡「不能」去分母，兩者千萬分清楚！"
    },
    {
      id: "q32-8",
      realm: "3-2",
      difficulty: "advanced",
      ability: "equation",
      source: "3-2 Best 進階 選7",
      concept: "同解方程式求未知參數",
      prompt: "若 <code>x</code> 的一元一次方程式 <code>-2x + 13 = 7x - 5</code> 與 <code>ax - 5 = a + 4</code> 有相同的解，則 <code>a</code> ＝？",
      options: ["-81", "-15", "-<span class='frac'><span>1</span><span>3</span></span>", "9"],
      answer: 3,
      hint: "先從沒有 a 的第一個方程式解出 x，再把這個 x 代入第二個方程式求 a！",
      solution: [
        "解 -2x + 13 = 7x - 5：13 + 5 = 7x + 2x ⇒ 18 = 9x ⇒ x = 2",
        "因為兩方程式有相同的解，將 x = 2 代入 ax - 5 = a + 4",
        "得 2a - 5 = a + 4 ⇒ 2a - a = 4 + 5 ⇒ a = 9"
      ],
      misconception: "有時同學會把 x 與 a 混在一起不知如何下手；把握「先解純 x 式，再代入求參數」的兩段步驟即可！",
      proTip: "看到「相同的解」，就是兩條方程式共享同一個 x 鑰匙！"
    },
    {
      id: "q32-9",
      realm: "3-2",
      difficulty: "advanced",
      ability: "reasoning",
      source: "3-2 Best 進階 選8",
      concept: "相反數的代數關係",
      prompt: "若 <code>5x - 9</code> 與 <code>-3x - 1</code> 互為相反數，則 <code>x</code> 的值為多少？",
      options: ["4", "5", "-4", "-5"],
      answer: 1,
      hint: "兩數互為相反數（例如 7 和 -7），把它們加起來會等於多少？",
      solution: [
        "互為相反數的兩數之和為 0",
        "列式：(5x - 9) + (-3x - 1) = 0",
        "化簡：2x - 10 = 0 ⇒ 2x = 10 ⇒ x = 5"
      ],
      misconception: "別寫成 5x - 9 = -3x - 1（那是「兩式相等」，不是「互為相反數」）。",
      proTip: "看到「A 與 B 互為相反數」，反射動作立刻寫下「A + B = 0」！"
    },
    {
      id: "q32-10",
      realm: "3-2",
      difficulty: "advanced",
      ability: "reasoning",
      source: "名師猜題卷(偏難) 選6",
      concept: "解題步驟找錯（除以未知數陷阱）",
      prompt: "解 <code>2(3x - 1) = 2x - 2</code>：<br>(A) 去括號得 <code>6x - 2 = 2x - 2</code><br>(B) 兩邊同加 2 得 <code>6x = 2x</code><br>(C) 兩邊同除以 x 得 <code>6 = 2</code><br>(D) 6 = 2 故無解，以上皆正確。<br>請問從哪一個步驟開始錯誤？",
      options: ["步驟 (A)", "步驟 (B)", "步驟 (C)", "步驟 (D) 皆正確"],
      answer: 2,
      hint: "把 x = 0 代進去試試看，它其實有解喔！是哪一步把 x = 0 消滅了？",
      solution: [
        "步驟 (A) 展開正確：6x - 2 = 2x - 2",
        "步驟 (B) 等量加法正確：6x = 2x",
        "步驟 (C) 錯誤！等量除法不能除以 0，而未知數 x 恰好就是 0，同除以 x 違反公理！",
        "正確做法是移項：6x - 2x = 0 ⇒ 4x = 0 ⇒ x = 0"
      ],
      misconception: "極易被「等量除法公理」字樣騙過，以為任何字母都可以同除。",
      proTip: "永遠記住：遇到 ax = bx，請用「移項相減」，絕不要「兩邊同除以 x」！"
    },

    // ==================== 3-3 基礎 (5題) ====================
    {
      id: "q33-1",
      realm: "3-3",
      difficulty: "basic",
      ability: "modeling",
      source: "3-3 Best 基礎 選2",
      concept: "盈虧分配問題（新生編班）",
      prompt: "暖暖國中新生編班，班級數固定。若每班 28 人，則多出 12 人；若每班 30 人，則不足 10 人。請問班級數為多少班？",
      options: ["10 班", "11 班", "12 班", "13 班"],
      answer: 1,
      hint: "設班級數為 x 班，兩種編班方式算出的「新生總人數」相等！",
      solution: [
        "設班級數為 x 班",
        "由「新生總人數不變」列式：28x + 12 = 30x - 10",
        "移項：12 + 10 = 30x - 28x ⇒ 22 = 2x ⇒ x = 11（班）"
      ],
      misconception: "容易把「不足 10 人」誤寫成 +10；「不足」表示最後一班沒坐滿，總人數要扣掉 10！",
      proTip: "盈虧口訣：「多用加、少用減」，且兩邊都是表達同一個總量！"
    },
    {
      id: "q33-2",
      realm: "3-3",
      difficulty: "basic",
      ability: "modeling",
      source: "3-3 Best 基礎 填4",
      concept: "折數與分數應用問題",
      prompt: "已知一個水壺打 8 折後的價錢，恰好比原價的一半多 48 元，則一個水壺的原價是多少元？",
      options: ["120 元", "140 元", "160 元", "180 元"],
      answer: 2,
      hint: "設原價 x 元，打 8 折是 0.8x，原價的一半是 0.5x。",
      solution: [
        "設水壺原價為 x 元",
        "依題意列式：0.8x = 0.5x + 48",
        "移項：0.3x = 48 ⇒ x = 48 ÷ 0.3 = 160（元）"
      ],
      misconception: "把「打 8 折」誤解為減 0.8x（也就是只剩 2 折）是常見誤區，打 8 折就是原價 × 0.8！",
      proTip: "驗算：160 打 8 折 = 128 元；原價一半 = 80 元；128 剛好比 80 多 48 元！"
    },
    {
      id: "q33-3",
      realm: "3-3",
      difficulty: "basic",
      ability: "modeling",
      source: "3-3 Best 基礎 選6",
      concept: "年齡問題（同步增減＋看清所求）",
      prompt: "今年小淇和媽媽的年齡和是 50 歲；7 年後，媽媽的年齡是小淇年齡的 2 倍少 2 歲。請問媽媽和小淇<strong>相差</strong>多少歲？",
      options: ["15 歲", "20 歲", "25 歲", "35 歲"],
      answer: 1,
      hint: "設小淇今年 x 歲、媽媽 (50 - x) 歲；7 年後兩人都要加 7 歲！最後記得算「相差」！",
      solution: [
        "設小淇今年 x 歲，則媽媽今年 (50 - x) 歲",
        "7 年後小淇 (x + 7) 歲，媽媽 (50 - x + 7) = (57 - x) 歲",
        "列式：57 - x = 2(x + 7) - 2 ⇒ 57 - x = 2x + 12 ⇒ 3x = 45 ⇒ x = 15",
        "媽媽今年 50 - 15 = 35 歲，兩人相差 35 - 15 = 20（歲）"
      ],
      misconception: "超多人算出 x = 15 就開心選 (A) 15 歲，或算媽媽 35 歲就選 (D)，忘了題目問「相差」！",
      proTip: "把題目最後一句「問什麼」圈起來，算完 x 一定要回頭對照！"
    },
    {
      id: "q33-4",
      realm: "3-3",
      difficulty: "basic",
      ability: "modeling",
      source: "3-3 Best 基礎 選7",
      concept: "速率、距離與時間（往返行程）",
      prompt: "小豪沿著相同的路徑上山、下山共需要 4 小時。若上山每小時可走 5 公里，下山每小時可走 7 公里，則這條山路長多少公里？",
      options: [
        "<span class='frac'><span>5</span><span>3</span></span> 公里",
        "<span class='frac'><span>7</span><span>3</span></span> 公里",
        "<span class='frac'><span>25</span><span>3</span></span> 公里",
        "<span class='frac'><span>35</span><span>3</span></span> 公里"
      ],
      answer: 3,
      hint: "時間 = 距離 ÷ 速率！設山路長 x 公里，把上山時間與下山時間相加等於 4。",
      solution: [
        "設山路長 x 公里",
        "上山時間 = x/5 小時，下山時間 = x/7 小時",
        "列式：x/5 + x/7 = 4",
        "同乘 35：7x + 5x = 140 ⇒ 12x = 140 ⇒ x = 35/3（公里）"
      ],
      misconception: "不能把速率平均成 (5+7)/2 = 6 然後乘 2 小時！因為上山花的時間比下山長！",
      proTip: "看到「相同路徑、往返總時間」，公式直接套：x/v₁ + x/v₂ = 總時間！"
    },
    {
      id: "q33-5",
      realm: "3-3",
      difficulty: "basic",
      ability: "modeling",
      source: "3-3 Best 基礎 選4",
      concept: "倍數與總價購票問題",
      prompt: "小淇與家人到遊樂園，買 2 張全票與 2 張學生票共付了 2400 元。已知全票價格是學生票的 2 倍，則一張<strong>全票</strong>多少元？",
      options: ["400 元", "600 元", "800 元", "1200 元"],
      answer: 2,
      hint: "設學生票 x 元，則全票為 2x 元。解出 x 後記得乘 2 才是全票！",
      solution: [
        "設一張學生票 x 元，則一張全票為 2x 元",
        "列式：2(2x) + 2x = 2400",
        "合併：6x = 2400 ⇒ x = 400（學生票）",
        "一張全票 = 2x = 800（元）"
      ],
      misconception: "算出 x = 400 直接選 (A)，忘了 x 設的是學生票不是全票！",
      proTip: "驗算：2 張 800（1600）+ 2 張 400（800）= 2400 元，穩穩得分！"
    },

    // ==================== 3-3 進階 (5題) ====================
    {
      id: "q33-6",
      realm: "3-3",
      difficulty: "advanced",
      ability: "modeling",
      source: "3-3 Best 進階 選3",
      concept: "競試答對得正分、答錯倒扣分",
      prompt: "小軒參加數學競試，考題共 20 題，答對一題得 5 分、答錯一題倒扣 2 分、不作答不計分。已知小軒<strong>作答 18 題</strong>共得 69 分，則他答對幾題？",
      options: ["16 題", "15 題", "14 題", "13 題"],
      answer: 1,
      hint: "注意他只作答 18 題（有 2 題未作答不計分）！設答對 x 題，答錯就是 (18 - x) 題。",
      solution: [
        "設小軒答對 x 題，因共作答 18 題，故答錯 (18 - x) 題",
        "列式：5x - 2(18 - x) = 69",
        "展開：5x - 36 + 2x = 69 ⇒ 7x = 105 ⇒ x = 15（題）"
      ],
      misconception: "最容易沒看清「作答 18 題」，誤用總題數 20 題寫成 (20 - x)！",
      proTip: "驗算：答對 15 題得 75 分，答錯 3 題扣 6 分，75 - 6 = 69 分！"
    },
    {
      id: "q33-7",
      realm: "3-3",
      difficulty: "advanced",
      ability: "modeling",
      source: "名師猜題卷(一般) 計算3",
      concept: "露營帳篷分配（空帳篷陷阱！）",
      prompt: "學生分配露營帳篷，若 7 人住一頂，有 4 人無帳篷可住；若改為 8 人住一頂，則<strong>剩餘帳篷 1 頂</strong>。請問學生共有多少人？",
      options: ["74 人", "81 人", "88 人", "96 人"],
      answer: 2,
      hint: "設帳篷有 x 頂！剩餘 1 頂空帳篷代表實際住了 (x - 1) 頂，共 8(x - 1) 人！",
      solution: [
        "設帳篷共有 x 頂",
        "由「學生總人數不變」列式：7x + 4 = 8(x - 1)",
        "展開：7x + 4 = 8x - 8 ⇒ x = 12（頂帳篷）",
        "學生人數 = 7 × 12 + 4 = 88（人）"
      ],
      misconception: "常把「剩餘 1 頂帳篷」寫成 8x - 1（錯！1 頂帳篷可住 8 人，少 1 頂代表空出 8 個床位，即 8(x - 1) = 8x - 8！）。",
      proTip: "遇到「剩餘 k 頂帳篷／k 張椅子」，一定要乘上每頂的人數：n(x - k)！"
    },
    {
      id: "q33-8",
      realm: "3-3",
      difficulty: "advanced",
      ability: "modeling",
      source: "3-3 Best 進階 填10",
      concept: "折繩測井深（繩長不變）",
      prompt: "將一條繩子摺成等長的三段去量井深，每段比井深多出 3 公尺；若摺成等長的四段再去量井深，每段比井深不足 2 公尺。請問井深多少公尺？",
      options: ["15 公尺", "17 公尺", "19 公尺", "20 公尺"],
      answer: 1,
      hint: "設井深 x 公尺！三折時每段長 (x + 3)，四折時每段長 (x - 2)，總繩長相等！",
      solution: [
        "設井深為 x 公尺",
        "摺三段時繩長 = 3(x + 3)；摺四段時繩長 = 4(x - 2)",
        "列式：3(x + 3) = 4(x - 2)",
        "展開：3x + 9 = 4x - 8 ⇒ x = 17（公尺）"
      ],
      misconception: "誤寫成 3x + 3 = 4x - 2（忘了「每一段」都多 3 公尺／少 2 公尺，必須加括號！）。",
      proTip: "驗算：井深 17 公尺 → 三段每段 20 公尺（繩長 60）；四段每段 15 公尺（繩長 60），完全一致！"
    },
    {
      id: "q33-9",
      realm: "3-3",
      difficulty: "advanced",
      ability: "modeling",
      source: "3-3 Best 進階 選9",
      concept: "二位數數字對調問題",
      prompt: "有一個二位數，其個位數字與十位數字的和為 10。若將個位與十位數字對調，所得新數比原數的 2 倍少 1，則原數是多少？",
      options: ["37", "46", "64", "73"],
      answer: 0,
      hint: "設原數十位為 x，個位為 (10 - x)，原數 = 10x + (10 - x)，新數 = 10(10 - x) + x。",
      solution: [
        "設原數十位數字為 x，個位數字為 (10 - x)",
        "原數 = 10x + (10 - x) = 9x + 10",
        "對調後新數 = 10(10 - x) + x = 100 - 9x",
        "列式：100 - 9x = 2(9x + 10) - 1 ⇒ 100 - 9x = 18x + 19 ⇒ 27x = 81 ⇒ x = 3",
        "故十位 3、個位 7，原數為 37"
      ],
      misconception: "忘記乘 10 寫出位值，或是把「新數比原數的 2 倍少 1」反寫成原數 = 2(新數) - 1。",
      proTip: "選擇題小撇步：也可以把 37 對調成 73，驗算 2×37 - 1 = 73，雙重確認零失誤！"
    },
    {
      id: "q33-10",
      realm: "3-3",
      difficulty: "advanced",
      ability: "reasoning",
      source: "3-3 Best 進階 計算1",
      concept: "解與生活情境的合理性檢驗",
      prompt: "小建告訴同學：自己生日的「日期」是「月份」的 4 倍，且「月份的 2 倍」與「日期」的和為 48。則小建的生日是幾月幾日？",
      options: ["6 月 24 日", "8 月 32 日", "12 月 24 日", "矛盾無解"],
      answer: 3,
      hint: "算出 x 月 4x 日之後，務必檢查日曆上有沒有這一天！",
      solution: [
        "設小建生日為 x 月 4x 日",
        "依題意列式：2x + 4x = 48 ⇒ 6x = 48 ⇒ x = 8",
        "得日期為 4 × 8 = 32 日，即「8 月 32 日」",
        "但 8 月最多只有 31 日，不合生活常理（矛盾），故本題無解！"
      ],
      misconception: "看到算式算出整數 8 和 32 就直接選「8 月 32 日」，忘了 3-3 最重要的第 4 步——合理性檢驗！",
      proTip: "日期、人數、硬幣枚數、邊長問題，算出解後永遠多花 2 秒檢查「現實存在嗎？」"
    },

    // ==================== 22世紀記憶吐司考場：會考素養 & 綜合魔王 (6題) ====================
    {
      id: "qex-1",
      realm: "exam",
      difficulty: "boss",
      ability: "modeling",
      source: "108 教育會考 #20（課本會考模擬）",
      concept: "會考素養｜纜車人次與費用建模",
      prompt: "旅行團參觀遊樂區，每人從以下兩種方案擇一：① 來回皆搭纜車 300 元、② 單程搭纜車單程步行 200 元。已知去程 15 人搭纜車、回程 10 人搭纜車，總纜車費為 4100 元，請問旅行團共有幾人？",
      options: ["16 人", "19 人", "22 人", "25 人"],
      answer: 0,
      hint: "去程 15 人 + 回程 10 人 = 總搭乘 25「人次」！設全團 x 人，那多出來的 (25 - x) 人次就是「來回都搭」的人數！",
      solution: [
        "總搭纜車人次 = 15 + 10 = 25（人次）",
        "設旅行團共有 x 人（每人至少搭 1 次），則來回都搭者有 (25 - x) 人",
        "只搭單程者有 x - (25 - x) = (2x - 25) 人",
        "依總費用列式：300(25 - x) + 200(2x - 25) = 4100",
        "展開：7500 - 300x + 400x - 5000 = 4100 ⇒ 100x + 2500 = 4100 ⇒ 100x = 1600 ⇒ x = 16（人）"
      ],
      misconception: "誤以為總人數就是 15 + 10 = 25 人（忽略了來回都搭的人被算了兩次！）。",
      proTip: "神級速解：把每趟單程都看成 200 元，但「搭第二趟」只要加價 100 元！200x + 100(25 - x) = 4100 ⇒ 100x = 1600 ⇒ x = 16！"
    },
    {
      id: "qex-2",
      realm: "exam",
      difficulty: "boss",
      ability: "reasoning",
      source: "名師猜題卷(偏難) 選9",
      concept: "生活素養｜賣場促銷折數比較",
      prompt: "下列是四間大賣場的優惠活動，若都滿足活動條件購買相同商品，在哪一間購買<strong>平均折數最划算</strong>？",
      options: [
        "全館打 75 折",
        "相同商品，第二件打 6 折",
        "相同商品，買四送一",
        "購物滿 500 元，折價 100 元"
      ],
      answer: 0,
      hint: "設商品原價為 x 元，把四個方案都換算成「平均每件付原價的幾%」來比較！",
      solution: [
        "(A) 打 75 折 = 75%（每件 0.75x）",
        "(B) 第二件 6 折：買 2 件付 (x + 0.6x) = 1.6x，平均每件 0.8x（80%）",
        "(C) 買四送一：拿 5 件付 4x，平均每件 (4/5)x = 0.8x（80%）",
        "(D) 滿 500 折 100：最多折抵 100/500 = 20%，等於至少付 80%（超過 500 更不划算）",
        "比較結果：75% < 80%，故 (A) 打 75 折最划算！"
      ],
      misconception: "看到「第二件 6 折」就以為是打 6 折，其實第一件還是原價，平均下來只是 8 折！",
      proTip: "生活中比價必備代數思維：統一化成「平均每件實付比例」就能識破商人話術！"
    },
    {
      id: "qex-3",
      realm: "exam",
      difficulty: "boss",
      ability: "modeling",
      source: "名師猜題卷(偏難) 計算1(2)",
      concept: "線性調分公式不動點",
      prompt: "老師以公式 <code>調整後成績 = 原分數 × 0.3 + 63</code> 調整全班數學成績。已知丙生是班上最高分，經調整後發現「成績完全沒有改變」，請問丙生原來考幾分？",
      options: ["80 分", "85 分", "90 分", "95 分"],
      answer: 2,
      hint: "「成績沒有改變」就是：原分數 × 0.3 + 63 = 原分數！",
      solution: [
        "設丙生原分數為 x 分",
        "依「調整後與原來相等」列式：0.3x + 63 = x",
        "移項：63 = x - 0.3x ⇒ 0.7x = 63",
        "兩邊同除以 0.7：x = 90（分）"
      ],
      misconception: "看到「沒有改變」不知如何列等式——其實就是「調整後 = x」！",
      proTip: "驗算：90 × 0.3 + 63 = 27 + 63 = 90 分！"
    },
    {
      id: "qex-4",
      realm: "exam",
      difficulty: "boss",
      ability: "modeling",
      source: "名師猜題卷(偏難) 填10",
      concept: "工程合做問題（單位工作量 = 1）",
      prompt: "一項工程全程由甲施作需 20 天完工；若由乙單獨施作需 30 天。現在由甲先做，中途改由乙接手完成剩下的工程，總共花了 24 天完工，請問甲做了幾天？",
      options: ["10 天", "12 天", "14 天", "16 天"],
      answer: 1,
      hint: "將全部工程設為 1！甲每天做 1/20、乙每天做 1/30，設甲做 x 天，乙做 (24 - x) 天。",
      solution: [
        "設全工程為 1，甲每天完成 1/20，乙每天完成 1/30",
        "設甲做了 x 天，則乙接手做了 (24 - x) 天",
        "列式：x/20 + (24 - x)/30 = 1",
        "兩邊同乘 60：3x + 2(24 - x) = 60 ⇒ x + 48 = 60 ⇒ x = 12（天）"
      ],
      misconception: "常忘記把總工程設為 1，而試圖用天數直接加減。",
      proTip: "驗算：甲 12 天做 12/20 = 3/5；乙 12 天做 12/30 = 2/5；合計剛好 1 份完整工程！"
    },
    {
      id: "qex-5",
      realm: "exam",
      difficulty: "boss",
      ability: "reasoning",
      source: "3-3 Best 進階 選6",
      concept: "月曆規律推理（跨週與同週差）",
      prompt: "下圖是某月月曆的一部分，<code>a、b、c、d</code> 代表日期（注意中間隔了一週）。若 <code>a + b + c + d = 64</code>，則 <code>a</code> ＝？<div class='mini-cal'><table><tr><th>日</th><th>一</th><th>二</th><th>三</th><th>四</th><th>五</th><th>六</th></tr><tr><td></td><td></td><td></td><td class='hl'>a</td><td></td><td class='hl'>b</td><td></td></tr><tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td></td><td></td><td></td><td class='hl'>c</td><td></td><td class='hl'>d</td><td></td></tr></table></div>",
      options: ["5", "6", "7", "8"],
      answer: 3,
      hint: "同週往右兩格 +2；往下隔一列（兩週後）要 +14！把 b、c、d 都用 a 表示。",
      solution: [
        "觀察月曆位置：b 在 a 右邊兩格 ⇒ b = a + 2",
        "c 在 a 正下方隔一列（兩週後）⇒ c = a + 14",
        "d 在 c 右邊兩格 ⇒ d = a + 16",
        "四數之和：a + (a + 2) + (a + 14) + (a + 16) = 64",
        "化簡：4a + 32 = 64 ⇒ 4a = 32 ⇒ a = 8"
      ],
      misconception: "若沒看仔細中間空了一列，把 c 寫成 a + 7 就會算不出整數解！",
      proTip: "月曆鐵則：「右一格 +1，下一列 +7」，對稱四格的平均值就是中心點日期！"
    },
    {
      id: "qex-6",
      realm: "exam",
      difficulty: "boss",
      ability: "equation",
      source: "名師猜題卷(偏難) 填11",
      concept: "看錯符號反推參數與正解",
      prompt: "小妍在解 <code>2x - 5 = m(x - 2)</code> 時，誤把 <code>m</code> 的正負號看錯而得到 <code>x = 3</code>，則 <code>x</code> 正確的解應該為何？",
      options: [
        "<span class='frac'><span>7</span><span>3</span></span>",
        "<span class='frac'><span>3</span><span>7</span></span>",
        "-<span class='frac'><span>7</span><span>3</span></span>",
        "1"
      ],
      answer: 0,
      hint: "看錯 m 的正負號，代表她解的是 2x - 5 = -m(x - 2) 得到 x = 3！先代入求出真正的 m！",
      solution: [
        "小妍實際解的是錯誤方程式：2x - 5 = -m(x - 2)，且得解 x = 3",
        "將 x = 3 代入錯誤方程式：2(3) - 5 = -m(3 - 2) ⇒ 1 = -m ⇒ m = -1",
        "將真正的 m = -1 代回原題：2x - 5 = -1(x - 2) = -x + 2",
        "移項求解：3x = 7 ⇒ x = 7/3"
      ],
      misconception: "把 x = 3 直接代入「原式」算出 m = 1，卻忘記要把 m 變回 -1 再重解！",
      proTip: "口訣：「錯解代錯式，先找真參數，再代回原式求正解！」"
    }
  ],

  // 3-2 秘密道具等量天平關卡預設
  balancePuzzles: [
    {
      id: "bal-1",
      title: "關卡 1｜初試平衡：基礎移項",
      equationText: "2x + 3 = 11",
      left: { x: 2, c: 3 },
      right: { x: 0, c: 11 },
      targetX: 4,
      guide: "小叮噹提示：讓左盤只剩下「1 顆藍銅鑼燒 x」！先兩邊同減 3，再兩邊同除以 2。"
    },
    {
      id: "bal-2",
      title: "關卡 2｜兩側未知數：集中 x",
      equationText: "3x + 2 = x + 10",
      left: { x: 3, c: 2 },
      right: { x: 1, c: 10 },
      targetX: 4,
      guide: "左右兩盤都有 x！先兩邊同減 1x，再同減 2，最後同除以 2！"
    },
    {
      id: "bal-3",
      title: "關卡 3｜負常數挑戰：等量加法",
      equationText: "4x - 5 = 2x + 7",
      left: { x: 4, c: -5 },
      right: { x: 2, c: 7 },
      targetX: 6,
      guide: "左盤有 -5！試試兩邊同加 5 抵消它，再同減 2x！"
    },
    {
      id: "bal-4",
      title: "關卡 4｜放大燈倍率：等量乘法",
      equationText: "0.5x + 2 = 5",
      left: { x: 0.5, c: 2 },
      right: { x: 0, c: 5 },
      targetX: 6,
      guide: "左盤只有半顆銅鑼燒 (0.5x)！先兩邊同減 2，再用放大燈兩邊同乘以 2！"
    }
  ],

  // 3-1 縮小燈化簡實驗室預設題
  simplifyLabs: [
    {
      id: "sim-1",
      title: "實驗 1｜雙括號負號顯微鏡",
      expr: "3(x + 2) - 5(-x + 4)",
      steps: [
        { label: "原式", math: "3(x + 2) - 5(-x + 4)", note: "觀察兩組括號，注意第二組前面帶著「-5」！" },
        { label: "分配律展開第一組", math: "<span class='hl-blue'>3x + 6</span> - 5(-x + 4)", note: "3 乘進 x 得 3x，3 乘進 +2 得 +6。" },
        { label: "分配律展開第二組（負負得正！）", math: "3x + 6 <span class='hl-pink'>+ 5x - 20</span>", note: "(-5)(-x) = +5x，(-5)(+4) = -20，兩項都變號！" },
        { label: "同類項分組", math: "<span class='hl-green'>(3x + 5x)</span> + <span class='hl-gold'>(6 - 20)</span>", note: "把 x 家族聚在一起，常數家族聚在一起。" },
        { label: "最終化簡結果", math: "<span class='hl-green'>8x</span> <span class='hl-gold'>- 14</span>", note: "無法再合併！可拖動下方 x 滑桿驗證原式與 8x - 14 永遠相等！" }
      ],
      evalOriginal: (x) => 3 * (x + 2) - 5 * (-x + 4),
      evalSimplified: (x) => 8 * x - 14,
      simplifiedText: "8x - 14"
    },
    {
      id: "sim-2",
      title: "實驗 2｜分數通分 vs. 錯誤去分母對照",
      expr: "(x - 1)/2 - (x + 2)/3",
      steps: [
        { label: "原式（注意：沒有等號！）", math: "<span class='frac'><span>x - 1</span><span>2</span></span> - <span class='frac'><span>x + 2</span><span>3</span></span>", note: "這是代數式化簡，不是解方程式，絕對不能消掉分母！" },
        { label: "通分（分母保留 6）", math: "<span class='frac'><span>3(x - 1)</span><span>6</span></span> - <span class='frac'><span>2(x + 2)</span><span>6</span></span>", note: "第一項上下同乘 3，第二項上下同乘 2。" },
        { label: "合併分子（補上括號！）", math: "<span class='frac'><span>3(x - 1) - 2(x + 2)</span><span>6</span></span>", note: "負號在分數線前，分子 (x + 2) 一定要穿括號！" },
        { label: "分子展開變號", math: "<span class='frac'><span>3x - 3 - 2x - 4</span><span>6</span></span>", note: "-2 乘進 +2 變成 -4！" },
        { label: "最終化簡結果", math: "<span class='frac'><span>x - 7</span><span>6</span></span>", note: "拖動 x 滑桿比較：正確答案 (x-7)/6 與原式完全重合，但錯誤去分母 (x-7) 會大 6 倍！" }
      ],
      evalOriginal: (x) => (x - 1) / 2 - (x + 2) / 3,
      evalSimplified: (x) => (x - 7) / 6,
      evalWrongNoDenom: (x) => x - 7,
      simplifiedText: "(x - 7) / 6"
    },
    {
      id: "sim-3",
      title: "實驗 3｜攝氏轉華氏溫度探測",
      expr: "(9/5)x + 32",
      steps: [
        { label: "文字敘述", math: "攝氏 x °C 換算成華氏溫度", note: "科學中常見的一次代數式模型！" },
        { label: "列出代數式", math: "<span class='frac'><span>9</span><span>5</span></span>x + 32", note: "係數 9/5 代表攝氏每升 1°C，華氏升 1.8°F。" },
        { label: "代入 x = 25（Best 基礎 填2）", math: "<span class='frac'><span>9</span><span>5</span></span> × 25 + 32 = 45 + 32 = 77°F", note: "試著滑動下方 x 到 0°C（32°F）、25°C（77°F）、100°C（212°F）！" }
      ],
      evalOriginal: (x) => (9 / 5) * x + 32,
      evalSimplified: (x) => 1.8 * x + 32,
      simplifiedText: "1.8x + 32"
    }
  ],

  // 3-3 時光機應用建模互動台
  modelingLabs: [
    {
      id: "mod-tent",
      title: "⛺ 關卡 1｜露營帳篷分配器",
      source: "名師猜題卷(一般) 計算 #3",
      problem: "小叮噹帶大家去露營：若 7 人住一頂帳篷，有 4 人無帳篷可住；若改為 8 人住一頂，會剩餘 1 頂空帳篷。滑動調整帳篷數 x，找出左右人數相等的那一刻！",
      varLabel: "帳篷數 x（頂）",
      min: 4,
      max: 16,
      answerX: 12,
      eqLeftLabel: "方案 A：7x + 4",
      eqRightLabel: "方案 B：8(x - 1)",
      calcLeft: (x) => 7 * x + 4,
      calcRight: (x) => 8 * (x - 1),
      unit: "人",
      insight: "當 x = 12 頂帳篷時，方案 A（7×12+4 = 88 人）與方案 B（8×11 = 88 人）終於完美重合！所以學生共 88 人。"
    },
    {
      id: "mod-age",
      title: "🕰️ 關卡 2｜時光機年齡差不變",
      source: "3-3 Best 基礎 選6",
      problem: "今年小淇 15 歲、媽媽 35 歲（年齡和 50 歲）。啟動時光機滑動年數 t，觀察「兩人年齡差永遠是 20 歲」，並找出媽媽剛好是小淇 2 倍少 2 歲的那一年！",
      varLabel: "時光機經過年數 t（年）",
      min: -5,
      max: 15,
      answerX: 7,
      eqLeftLabel: "媽媽當時年齡：35 + t",
      eqRightLabel: "小淇的 2 倍少 2：2(15 + t) - 2",
      calcLeft: (t) => 35 + t,
      calcRight: (t) => 2 * (15 + t) - 2,
      unit: "歲",
      insight: "不論時光機飛到哪一年，兩人永遠相差 20 歲！當 t = 7 年後，媽媽 42 歲、小淇 22 歲，恰好 2×22 - 2 = 42！"
    },
    {
      id: "mod-well",
      title: "🪢 關卡 3｜折繩測井深視覺尺",
      source: "3-3 Best 進階 填10",
      problem: "繩子摺成三段量井深，每段多出 3 公尺；摺成四段量井深，每段不足 2 公尺。滑動井深 x 公尺，看看什麼時候「三段算出的總繩長」等於「四段算出的總繩長」！",
      varLabel: "井深 x（公尺）",
      min: 8,
      max: 24,
      answerX: 17,
      eqLeftLabel: "三折總繩長：3(x + 3)",
      eqRightLabel: "四折總繩長：4(x - 2)",
      calcLeft: (x) => 3 * (x + 3),
      calcRight: (x) => 4 * (x - 2),
      unit: "公尺",
      insight: "當井深 x = 17 公尺時，三折繩長 3×20 = 60 公尺，四折繩長 4×15 = 60 公尺，繩子長度完美吻合！"
    }
  ]
};
