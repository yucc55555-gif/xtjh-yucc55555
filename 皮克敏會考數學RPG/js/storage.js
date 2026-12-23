/**
 * 雙重資料儲存與 Google Apps Script (GAS) 雲端同步模組
 * - 已設定 GAS 網址時：自動同步至 Google 試算表 + 本地快取
 * - 未設定 GAS 網址時：純本地 localStorage 正常運作，支援完整學生/老師測試
 */
window.StorageService = (function () {
  const KEY_RECORDS = "pikmin_cap_records_v1";
  const KEY_WRONGS = "pikmin_cap_wrongs_v1";
  const KEY_GAS_URL = "pikmin_cap_gas_url_v1";
  const KEY_LAST_STUDENT = "pikmin_cap_last_student_v1";

  function getGasUrl() {
    const saved = (localStorage.getItem(KEY_GAS_URL) || "").trim();
    if (saved) return saved;
    return (window.APP_CONFIG && window.APP_CONFIG.GAS_WEB_APP_URL || "").trim();
  }

  function setGasUrl(url) {
    const clean = (url || "").trim();
    if (clean) localStorage.setItem(KEY_GAS_URL, clean);
    else localStorage.removeItem(KEY_GAS_URL);
  }

  function isCloudEnabled() {
    return /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/.test(getGasUrl());
  }

  function loadLocalRecords() {
    try {
      return JSON.parse(localStorage.getItem(KEY_RECORDS) || "[]");
    } catch (_) {
      return [];
    }
  }

  function saveLocalRecords(list) {
    localStorage.setItem(KEY_RECORDS, JSON.stringify(list));
  }

  function loadLocalWrongs() {
    try {
      return JSON.parse(localStorage.getItem(KEY_WRONGS) || "{}");
    } catch (_) {
      return {};
    }
  }

  function saveLocalWrongs(map) {
    localStorage.setItem(KEY_WRONGS, JSON.stringify(map));
  }

  function studentKey(s) {
    return `${(s.school || "").trim()}|${(s.className || "").trim()}|${String(s.seatNo || "").trim()}`;
  }

  function saveLastStudent(s) {
    localStorage.setItem(KEY_LAST_STUDENT, JSON.stringify(s));
  }

  function getLastStudent() {
    try {
      return JSON.parse(localStorage.getItem(KEY_LAST_STUDENT) || "null");
    } catch (_) {
      return null;
    }
  }

  function formatNow() {
    const d = new Date();
    const pad = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  async function pingGas(customUrl) {
    const url = (customUrl !== undefined ? customUrl : getGasUrl()).trim();
    if (!url) return { ok: false, error: "尚未填入 GAS 網址" };
    try {
      const res = await fetch(`${url}?action=ping&_t=${Date.now()}`);
      const data = await res.json();
      return data;
    } catch (err) {
      return { ok: false, error: "連線失敗：" + err.message };
    }
  }

  /**
   * 登錄一次完整測驗紀錄（同時更新本地與 Google 試算表）
   */
  async function submitAttempt(record) {
    const rec = {
      recordId: record.recordId || ("REC_" + Date.now() + "_" + Math.floor(Math.random() * 1000)),
      timestamp: record.timestamp || formatNow(),
      school: (record.school || "").trim(),
      className: (record.className || "").trim(),
      seatNo: String(record.seatNo || "").trim(),
      topicId: Number(record.topicId || 0),
      topicName: record.topicName || "",
      score: Number(record.score || 0),
      correctCount: Number(record.correctCount || 0),
      totalCount: Number(record.totalCount || 0),
      durationSec: Number(record.durationSec || 0),
      mode: record.mode || "normal",
      answers: record.answers || []
    };

    // 1. 立即存入本地紀錄與本地錯題本
    const localRecs = loadLocalRecords();
    localRecs.unshift(rec);
    saveLocalRecords(localRecs);

    const wMap = loadLocalWrongs();
    const sKey = studentKey(rec);
    if (!wMap[sKey]) wMap[sKey] = {};
    rec.answers.forEach(a => {
      if (!a.isCorrect) {
        const prev = wMap[sKey][a.qid];
        wMap[sKey][a.qid] = {
          qid: a.qid,
          topicId: a.topicId,
          wrongCount: (prev ? prev.wrongCount : 0) + 1,
          lastChosen: a.chosen,
          correct: a.correct,
          status: "active",
          updatedAt: rec.timestamp
        };
      } else if (wMap[sKey][a.qid]) {
        wMap[sKey][a.qid].status = "resolved";
        wMap[sKey][a.qid].updatedAt = rec.timestamp;
      }
    });
    saveLocalWrongs(wMap);

    // 2. 若已設定 GAS 網址，同步送往 Google 試算表
    let cloudSynced = false;
    let cloudError = "";
    if (isCloudEnabled()) {
      try {
        const resp = await fetch(getGasUrl(), {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ action: "submit_attempt", ...rec })
        });
        const j = await resp.json();
        if (j && j.ok) cloudSynced = true;
        else cloudError = (j && j.error) || "回傳狀態異常";
      } catch (err) {
        cloudError = err.message;
      }
    }

    return { record: rec, cloudSynced, cloudError };
  }

  /**
   * 查詢單一學生的歷史成績與錯題本（合併雲端與本地去重）
   */
  async function getStudentData(student) {
    const sKey = studentKey(student);
    const localRecs = loadLocalRecords().filter(r => studentKey(r) === sKey);
    const localWrongsMap = Object.assign({}, (loadLocalWrongs()[sKey] || {}));

    let cloudOk = false;
    let mergedRecs = [...localRecs];

    if (isCloudEnabled()) {
      try {
        const qs = new URLSearchParams({
          action: "student_history",
          school: student.school,
          className: student.className,
          seatNo: student.seatNo,
          _t: String(Date.now())
        });
        const res = await fetch(`${getGasUrl()}?${qs.toString()}`);
        const data = await res.json();
        if (data && data.ok) {
          cloudOk = true;
          const byId = {};
          (data.records || []).forEach(r => { byId[r.recordId] = r; });
          localRecs.forEach(r => { if (!byId[r.recordId]) byId[r.recordId] = r; });
          mergedRecs = Object.values(byId).sort((a, b) => (b.timestamp || "").localeCompare(a.timestamp || ""));

          // 合併雲端錯題
          (data.wrongs || []).forEach(w => {
            const loc = localWrongsMap[w.qid];
            if (!loc || (w.updatedAt || "") >= (loc.updatedAt || "")) {
              localWrongsMap[w.qid] = w;
            }
          });
        }
      } catch (_) {
        // 離線回退使用本地資料
      }
    }

    const wrongsList = Object.values(localWrongsMap);
    return {
      records: mergedRecs,
      wrongs: wrongsList,
      activeWrongs: wrongsList.filter(w => w.status !== "resolved"),
      cloudOk
    };
  }

  async function resolveWrong(student, qid) {
    const sKey = studentKey(student);
    const wMap = loadLocalWrongs();
    if (wMap[sKey] && wMap[sKey][qid]) {
      wMap[sKey][qid].status = "resolved";
      wMap[sKey][qid].updatedAt = formatNow();
      saveLocalWrongs(wMap);
    }
    if (isCloudEnabled()) {
      try {
        await fetch(getGasUrl(), {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            action: "resolve_wrong",
            school: student.school,
            className: student.className,
            seatNo: student.seatNo,
            qid
          })
        });
      } catch (_) {}
    }
  }

  /**
   * 老師查詢所有 / 依班級篩選成績
   */
  async function teacherQuery(user, pass, filters = {}) {
    if (user !== window.APP_CONFIG.TEACHER_USER || pass !== window.APP_CONFIG.TEACHER_PASS) {
      return { ok: false, error: "教師帳號或密碼錯誤！" };
    }
    const localRecs = loadLocalRecords();
    let allRecs = [...localRecs];
    let cloudOk = false;

    if (isCloudEnabled()) {
      try {
        const qs = new URLSearchParams({
          action: "teacher_query",
          user,
          pass,
          _t: String(Date.now())
        });
        const res = await fetch(`${getGasUrl()}?${qs.toString()}`);
        const data = await res.json();
        if (data && data.ok) {
          cloudOk = true;
          const byId = {};
          (data.records || []).forEach(r => { byId[r.recordId] = r; });
          localRecs.forEach(r => { if (!byId[r.recordId]) byId[r.recordId] = r; });
          allRecs = Object.values(byId).sort((a, b) => (b.timestamp || "").localeCompare(a.timestamp || ""));
        }
      } catch (_) {}
    }

    const schools = Array.from(new Set(allRecs.map(r => r.school).filter(Boolean))).sort();
    const classes = Array.from(new Set(allRecs.map(r => r.className).filter(Boolean))).sort();

    let filtered = allRecs;
    if (filters.school) filtered = filtered.filter(r => r.school === filters.school);
    if (filters.className) filtered = filtered.filter(r => r.className === filters.className);
    if (filters.topicId) filtered = filtered.filter(r => String(r.topicId) === String(filters.topicId));
    if (filters.keyword) {
      const kw = filters.keyword.trim().toLowerCase();
      filtered = filtered.filter(r =>
        String(r.seatNo).toLowerCase().includes(kw) ||
        String(r.className).toLowerCase().includes(kw) ||
        String(r.school).toLowerCase().includes(kw) ||
        String(r.topicName).toLowerCase().includes(kw)
      );
    }

    return { ok: true, cloudOk, schools, classes, allRecords: allRecs, records: filtered };
  }

  return {
    getGasUrl,
    setGasUrl,
    isCloudEnabled,
    saveLastStudent,
    getLastStudent,
    pingGas,
    submitAttempt,
    getStudentData,
    resolveWrong,
    teacherQuery
  };
})();
