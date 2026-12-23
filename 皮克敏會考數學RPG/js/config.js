/**
 * 皮克敏會考數學 RPG — 核心設定檔
 * 老師可直接在下方填入部署好的 Google Apps Script 網頁應用程式網址（結尾為 /exec）
 */
window.APP_CONFIG = {
  // ★ 請將您的 Google Apps Script 部署網址貼於下方引號內（留空則自動啟用本機離線模式）
  GAS_WEB_APP_URL: "https://script.google.com/macros/s/AKfycbzAnK2pVTBGbDB1a6FDhAZZ6Kp2McerWIwuXIrzK-CVubGqVNBpOnO8KhyTXf_-cUTU/exec",

  // 教師後台帳密
  TEACHER_USER: "xtjh",
  TEACHER_PASS: "xtjh!",

  // 21 個會考數學主題（對應圖片 21 主題 + 補足後題數）
  TOPICS: [
    { id: 1,  name: "數的運算",           zone: "晨露三葉草草原", orig: 25, sup: 0, total: 25, color: "#ef4444", pikmin: "紅皮克敏" },
    { id: 2,  name: "一元一次方程式",      zone: "暖陽蒲公英小徑", orig: 10, sup: 0, total: 10, color: "#f59e0b", pikmin: "黃皮克敏" },
    { id: 3,  name: "二元一次聯立方程式",   zone: "雙生花蕾溪谷",   orig: 13, sup: 2, total: 15, color: "#3b82f6", pikmin: "藍皮克敏" },
    { id: 4,  name: "二元一次方程式的圖形", zone: "方格青苔庭園",   orig: 10, sup: 0, total: 10, color: "#10b981", pikmin: "羽翅皮克敏" },
    { id: 5,  name: "比例式",             zone: "花蜜天平森林",   orig: 15, sup: 0, total: 15, color: "#ec4899", pikmin: "紫皮克敏" },
    { id: 6,  name: "一元一次不等式",      zone: "荊棘邊界山丘",   orig: 14, sup: 1, total: 15, color: "#8b5cf6", pikmin: "岩石皮克敏" },
    { id: 7,  name: "乘法公式與多項式",    zone: "展開葉片營地",   orig: 9,  sup: 1, total: 10, color: "#06b6d4", pikmin: "冰凍皮克敏" },
    { id: 8,  name: "平方根與畢氏定理",    zone: "樹根直角迷宮",   orig: 13, sup: 2, total: 15, color: "#ef4444", pikmin: "紅皮克敏" },
    { id: 9,  name: "因式分解",           zone: "積木松果林地",   orig: 4,  sup: 6, total: 10, color: "#f59e0b", pikmin: "黃皮克敏" },
    { id: 10, name: "一元二次方程式",      zone: "雙根古木洞窟",   orig: 8,  sup: 2, total: 10, color: "#3b82f6", pikmin: "藍皮克敏" },
    { id: 11, name: "數列與等差級數",      zone: "石階階梯花園",   orig: 9,  sup: 1, total: 10, color: "#10b981", pikmin: "白皮克敏" },
    { id: 12, name: "線型函數",           zone: "滑翔嫩葉坡道",   orig: 4,  sup: 6, total: 10, color: "#ec4899", pikmin: "羽翅皮克敏" },
    { id: 13, name: "基本圖形與尺規作圖",   zone: "鏡像蝴蝶水池",   orig: 13, sup: 2, total: 15, color: "#8b5cf6", pikmin: "紫皮克敏" },
    { id: 14, name: "三角形的基本性質",    zone: "三角藤蔓神殿",   orig: 20, sup: 0, total: 20, color: "#06b6d4", pikmin: "冰凍皮克敏" },
    { id: 15, name: "平行與四邊形",        zone: "平行木橋濕地",   orig: 9,  sup: 1, total: 10, color: "#ef4444", pikmin: "岩石皮克敏" },
    { id: 16, name: "相似形",             zone: "樹影縮放峽谷",   orig: 14, sup: 1, total: 15, color: "#f59e0b", pikmin: "黃皮克敏" },
    { id: 17, name: "圓形",               zone: "滿月露珠池畔",   orig: 17, sup: 3, total: 20, color: "#3b82f6", pikmin: "藍皮克敏" },
    { id: 18, name: "幾何證明與三角形的心", zone: "三心星光聖地",   orig: 11, sup: 4, total: 15, color: "#10b981", pikmin: "夜光皮克敏" },
    { id: 19, name: "二次函數",           zone: "彩虹拋物線丘陵", orig: 10, sup: 0, total: 10, color: "#ec4899", pikmin: "紅皮克敏" },
    { id: 20, name: "統計與機率",         zone: "幸運蘑菇市集",   orig: 24, sup: 1, total: 25, color: "#8b5cf6", pikmin: "紫皮克敏" },
    { id: 21, name: "立體圖形",           zone: "巨岩積木遺跡",   orig: 8,  sup: 2, total: 10, color: "#06b6d4", pikmin: "岩石皮克敏" }
  ],

  // 皮克敏解說角色資料與專屬 SVG 頭像
  SPEAKERS: {
    olimar: {
      name: "歐利瑪隊長",
      role: "資深探險家",
      color: "#dc2626",
      bg: "#fef2f2",
      svg: `<svg viewBox="0 0 64 64" class="avatar-svg"><circle cx="32" cy="32" r="30" fill="#fde68a" stroke="#dc2626" stroke-width="3"/><circle cx="32" cy="32" r="24" fill="#fff7ed" opacity="0.7"/><ellipse cx="32" cy="34" rx="14" ry="13" fill="#fed7aa"/><ellipse cx="32" cy="38" rx="6" ry="4.5" fill="#fb923c"/><circle cx="25" cy="31" r="2.2" fill="#1e293b"/><circle cx="39" cy="31" r="2.2" fill="#1e293b"/><line x1="32" y1="10" x2="32" y2="4" stroke="#64748b" stroke-width="2.5"/><circle cx="32" cy="4" r="3.5" fill="#ef4444"/><path d="M18 48 Q32 56 46 48" fill="none" stroke="#dc2626" stroke-width="4" stroke-linecap="round"/></svg>`
    },
    collin: {
      name: "通訊官 柯林",
      role: "救援隊分析師",
      color: "#2563eb",
      bg: "#eff6ff",
      svg: `<svg viewBox="0 0 64 64" class="avatar-svg"><circle cx="32" cy="32" r="30" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/><ellipse cx="32" cy="35" rx="14" ry="13" fill="#fde68a"/><path d="M18 28 Q32 14 46 28 Z" fill="#1d4ed8"/><circle cx="26" cy="34" r="2.3" fill="#1e293b"/><circle cx="38" cy="34" r="2.3" fill="#1e293b"/><path d="M27 42 Q32 46 37 42" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/><rect x="44" y="31" width="6" height="9" rx="3" fill="#0ea5e9"/></svg>`
    },
    shepherd: {
      name: "謝帕德隊長",
      role: "救援隊總指揮",
      color: "#7c3aed",
      bg: "#f5f3ff",
      svg: `<svg viewBox="0 0 64 64" class="avatar-svg"><circle cx="32" cy="32" r="30" fill="#ede9fe" stroke="#7c3aed" stroke-width="3"/><ellipse cx="32" cy="36" rx="14" ry="12" fill="#ffedd5"/><path d="M16 30 Q32 10 48 30 Q40 24 32 25 Q24 24 16 30 Z" fill="#6d28d9"/><circle cx="26" cy="35" r="2.3" fill="#1e293b"/><circle cx="38" cy="35" r="2.3" fill="#1e293b"/><path d="M26 43 Q32 47 38 43" fill="none" stroke="#9333ea" stroke-width="2.2" stroke-linecap="round"/></svg>`
    },
    oatchi: {
      name: "救援犬 歐慶",
      role: "超萌領航搭檔",
      color: "#d97706",
      bg: "#fffbeb",
      svg: `<svg viewBox="0 0 64 64" class="avatar-svg"><circle cx="32" cy="32" r="30" fill="#fef3c7" stroke="#d97706" stroke-width="3"/><ellipse cx="16" cy="32" rx="7" ry="12" fill="#f59e0b" transform="rotate(-15 16 32)"/><ellipse cx="48" cy="32" rx="7" ry="12" fill="#f59e0b" transform="rotate(15 48 32)"/><circle cx="32" cy="34" r="16" fill="#fbbf24"/><ellipse cx="32" cy="40" rx="9" ry="7" fill="#fef3c7"/><ellipse cx="32" cy="37" rx="4" ry="3" fill="#78350f"/><circle cx="25" cy="31" r="2.5" fill="#1e293b"/><circle cx="39" cy="31" r="2.5" fill="#1e293b"/><path d="M22 49 Q32 54 42 49" fill="none" stroke="#16a34a" stroke-width="4.5" stroke-linecap="round"/></svg>`
    },
    pikmin: {
      name: "皮克敏小隊",
      role: "搬運解題小精靈",
      color: "#16a34a",
      bg: "#f0fdf4",
      svg: `<svg viewBox="0 0 64 64" class="avatar-svg"><circle cx="32" cy="32" r="30" fill="#dcfce7" stroke="#16a34a" stroke-width="3"/><path d="M32 24 C32 14 38 10 44 10" fill="none" stroke="#15803d" stroke-width="2.8" stroke-linecap="round"/><ellipse cx="46" cy="11" rx="8" ry="4.5" fill="#4ade80" stroke="#15803d" stroke-width="1.5" transform="rotate(-15 46 11)"/><ellipse cx="32" cy="39" rx="12" ry="15" fill="#ef4444"/><polygon points="32,37 44,41 32,44" fill="#dc2626"/><circle cx="26" cy="34" r="3.6" fill="#fff"/><circle cx="36" cy="34" r="3.6" fill="#fff"/><circle cx="26.5" cy="34" r="1.8" fill="#0f172a"/><circle cx="36.5" cy="34" r="1.8" fill="#0f172a"/></svg>`
    }
  }
};

// 戰鬥場景與裝飾用皮克敏小隊 SVG
window.PIKMIN_ART = {
  // 單隻彩色皮克敏（含葉子／花苞／花朵）
  pikminSprite(color, topType = "leaf", extraClass = "") {
    const topSvg = topType === "flower"
      ? `<circle cx="38" cy="11" r="6" fill="#ffffff" stroke="#e2e8f0" stroke-width="1"/><circle cx="38" cy="11" r="2.5" fill="#facc15"/>`
      : topType === "bud"
      ? `<ellipse cx="38" cy="12" rx="4.5" ry="6.5" fill="#fde047" stroke="#854d0e" stroke-width="1.2" transform="rotate(20 38 12)"/>`
      : `<ellipse cx="40" cy="12" rx="8" ry="4.2" fill="#4ade80" stroke="#15803d" stroke-width="1.4" transform="rotate(-18 40 12)"/>`;
    return `<svg viewBox="0 0 56 72" class="pikmin-sprite ${extraClass}">
      <path d="M26 28 Q26 14 36 12" fill="none" stroke="#16a34a" stroke-width="2.8" stroke-linecap="round"/>
      ${topSvg}
      <ellipse cx="26" cy="40" rx="11" ry="13" fill="${color}"/>
      <ellipse cx="26" cy="54" rx="7" ry="9" fill="${color}"/>
      <line x1="22" y1="62" x2="20" y2="69" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
      <line x1="30" y1="62" x2="32" y2="69" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="22" cy="38" r="3.5" fill="#fff"/><circle cx="31" cy="38" r="3.5" fill="#fff"/>
      <circle cx="22.8" cy="38" r="1.7" fill="#0f172a"/><circle cx="31.8" cy="38" r="1.7" fill="#0f172a"/>
    </svg>`;
  },

  // 恰比風格可愛原生生物怪獸 SVG
  monsterSprite(accent = "#ef4444") {
    return `<svg viewBox="0 0 96 80" class="monster-sprite">
      <ellipse cx="54" cy="44" rx="32" ry="24" fill="${accent}" stroke="#7f1d1d" stroke-width="2.5"/>
      <circle cx="62" cy="34" r="5" fill="#fff" opacity="0.85"/>
      <circle cx="75" cy="44" r="4" fill="#fff" opacity="0.85"/>
      <circle cx="56" cy="52" r="4.5" fill="#fff" opacity="0.85"/>
      <ellipse cx="30" cy="46" rx="18" ry="16" fill="#fed7aa" stroke="#9a3412" stroke-width="2.2"/>
      <line x1="28" y1="32" x2="23" y2="18" stroke="#fed7aa" stroke-width="4" stroke-linecap="round"/>
      <line x1="38" y1="30" x2="37" y2="16" stroke="#fed7aa" stroke-width="4" stroke-linecap="round"/>
      <circle cx="23" cy="17" r="6.5" fill="#fef08a" stroke="#9a3412" stroke-width="1.8"/>
      <circle cx="37" cy="15" r="6.5" fill="#fef08a" stroke="#9a3412" stroke-width="1.8"/>
      <circle cx="21.5" cy="17" r="2.6" fill="#0f172a"/>
      <circle cx="35.5" cy="15" r="2.6" fill="#0f172a"/>
      <path d="M16 52 Q26 58 38 52" fill="none" stroke="#7c2d12" stroke-width="2.5" stroke-linecap="round"/>
      <polygon points="20,53 23,58 26,54" fill="#fff"/>
      <polygon points="30,54 33,58 36,53" fill="#fff"/>
      <line x1="42" y1="66" x2="38" y2="75" stroke="#b45309" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="64" y1="66" x2="68" y2="75" stroke="#b45309" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`;
  },

  // 小嫩葉圖示（按鈕裝飾用）
  leafIcon: `<svg viewBox="0 0 24 24" width="18" height="18" class="btn-leaf"><path d="M12 22V12M12 12C12 6 17 3 21 3C21 9 18 13 12 12ZM12 12C12 8 8 5 3 5C3 10 6 13 12 12Z" fill="#86efac" stroke="#14532d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
};
