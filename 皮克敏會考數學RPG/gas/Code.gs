/**
 * =========================================================================
 * 皮克敏會考數學 RPG — Google Apps Script (GAS) 成績與錯題雲端同步後端
 * =========================================================================
 * 部署步驟：
 * 1. 建立一個新的 Google 試算表（Google Sheets）。
 * 2. 點選上方選單「擴充功能」→「Apps Script」。
 * 3. 將本檔案全部程式碼貼入 Code.gs 並按儲存（Ctrl+S）。
 * 4. 點選右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」。
 *    - 執行身分：我（你的 Google 帳號）
 *    - 誰可以存取：所有人
 * 5. 按「部署」並完成授權，複製產生的「網頁應用程式網址」（結尾為 /exec）。
 * 6. 將該網址貼入 RPG 網站的「js/config.js」中的 GAS_WEB_APP_URL，
 *    或在教師後台「⚙️ 雲端試算表連線設定」直接貼上儲存即可！
 */

const SHEET_RECORDS = '測驗成績紀錄';
const SHEET_WRONGS = '學生錯題本';

const RECORDS_HEADERS = [
  '提交時間',
  '紀錄ID',
  '學校',
  '班級',
  '座號',
  '主題編號',
  '主題名稱',
  '得分',
  '答對題數',
  '總題數',
  '耗時(秒)',
  '模式',
  '作答明細JSON'
];

const WRONGS_HEADERS = [
  '更新時間',
  '學校',
  '班級',
  '座號',
  '題目ID',
  '主題編號',
  '錯誤次數',
  '最近作答選項',
  '正確答案',
  '狀態'
];

function getOrInitSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    sh.getRange(1, 1, 1, headers.length)
      .setBackground('#2D5A27')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * GET 請求處理：查詢連線狀態、學生歷史紀錄、學生錯題、老師依班級查詢成績
 */
function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    const action = p.action || 'ping';

    if (action === 'ping') {
      getOrInitSheet_(SHEET_RECORDS, RECORDS_HEADERS);
      getOrInitSheet_(SHEET_WRONGS, WRONGS_HEADERS);
      return jsonOut_({
        ok: true,
        service: 'Pikmin CAP Math RPG GAS API',
        time: new Date().toISOString()
      });
    }

    if (action === 'student_history') {
      const school = String(p.school || '').trim();
      const cls = String(p.className || '').trim();
      const seat = String(p.seatNo || '').trim();
      const records = readAllRecords_().filter(r =>
        r.school === school && r.className === cls && String(r.seatNo) === seat
      );
      const wrongs = readStudentWrongs_(school, cls, seat);
      return jsonOut_({ ok: true, records: records, wrongs: wrongs });
    }

    if (action === 'teacher_query') {
      // 驗證老師帳密
      const user = String(p.user || '');
      const pass = String(p.pass || '');
      if (user !== 'xtjh' || pass !== 'xtjh!') {
        return jsonOut_({ ok: false, error: '教師帳號或密碼錯誤' });
      }
      const filterClass = String(p.className || '').trim();
      const filterSchool = String(p.school || '').trim();
      const filterTopic = String(p.topicId || '').trim();

      let records = readAllRecords_();
      // 先收集所有可用班級與學校清單
      const schools = Array.from(new Set(records.map(r => r.school).filter(Boolean))).sort();
      const classes = Array.from(new Set(records.map(r => r.className).filter(Boolean))).sort();

      if (filterSchool) {
        records = records.filter(r => r.school === filterSchool);
      }
      if (filterClass) {
        records = records.filter(r => r.className === filterClass);
      }
      if (filterTopic) {
        records = records.filter(r => String(r.topicId) === filterTopic);
      }
      return jsonOut_({
        ok: true,
        schools: schools,
        classes: classes,
        records: records
      });
    }

    return jsonOut_({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

/**
 * POST 請求處理：登錄測驗成績、更新錯題狀態
 * 前端請以 Content-Type: text/plain;charset=utf-8 送出 JSON 字串以避免 CORS 預檢失敗
 */
function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    const action = data.action || 'submit_attempt';

    if (action === 'submit_attempt') {
      const shRec = getOrInitSheet_(SHEET_RECORDS, RECORDS_HEADERS);
      const nowStr = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');
      const recordId = data.recordId || ('REC_' + Date.now());
      const school = String(data.school || '').trim();
      const className = String(data.className || '').trim();
      const seatNo = String(data.seatNo || '').trim();
      const topicId = Number(data.topicId || 0);
      const topicName = String(data.topicName || '');
      const score = Number(data.score || 0);
      const correctCount = Number(data.correctCount || 0);
      const totalCount = Number(data.totalCount || 0);
      const durationSec = Number(data.durationSec || 0);
      const mode = String(data.mode || 'normal');
      const answers = Array.isArray(data.answers) ? data.answers : [];

      shRec.appendRow([
        nowStr,
        recordId,
        school,
        className,
        seatNo,
        topicId,
        topicName,
        score,
        correctCount,
        totalCount,
        durationSec,
        mode,
        JSON.stringify(answers)
      ]);

      // 同步更新學生錯題本
      syncStudentWrongs_(nowStr, school, className, seatNo, answers);

      return jsonOut_({ ok: true, recordId: recordId, timestamp: nowStr });
    }

    if (action === 'resolve_wrong') {
      const school = String(data.school || '').trim();
      const className = String(data.className || '').trim();
      const seatNo = String(data.seatNo || '').trim();
      const qid = String(data.qid || '').trim();
      markWrongResolved_(school, className, seatNo, qid);
      return jsonOut_({ ok: true });
    }

    return jsonOut_({ ok: false, error: 'Unknown POST action: ' + action });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

function readAllRecords_() {
  const sh = getOrInitSheet_(SHEET_RECORDS, RECORDS_HEADERS);
  const vals = sh.getDataRange().getValues();
  if (vals.length <= 1) return [];
  const out = [];
  for (let i = 1; i < vals.length; i++) {
    const row = vals[i];
    if (!row[1] && !row[2]) continue;
    let answers = [];
    try {
      answers = JSON.parse(row[12] || '[]');
    } catch (_) {
      answers = [];
    }
    out.push({
      timestamp: row[0] instanceof Date
        ? Utilities.formatDate(row[0], 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss')
        : String(row[0]),
      recordId: String(row[1]),
      school: String(row[2]),
      className: String(row[3]),
      seatNo: String(row[4]),
      topicId: Number(row[5]),
      topicName: String(row[6]),
      score: Number(row[7]),
      correctCount: Number(row[8]),
      totalCount: Number(row[9]),
      durationSec: Number(row[10]),
      mode: String(row[11] || 'normal'),
      answers: answers
    });
  }
  return out.reverse(); // 最新在最前
}

function readStudentWrongs_(school, className, seatNo) {
  const sh = getOrInitSheet_(SHEET_WRONGS, WRONGS_HEADERS);
  const vals = sh.getDataRange().getValues();
  const out = [];
  for (let i = 1; i < vals.length; i++) {
    const r = vals[i];
    if (String(r[1]) === school && String(r[2]) === className && String(r[3]) === seatNo) {
      out.push({
        updatedAt: String(r[0]),
        qid: String(r[4]),
        topicId: Number(r[5]),
        wrongCount: Number(r[6]),
        lastChosen: String(r[7]),
        correct: String(r[8]),
        status: String(r[9]) // 'active' or 'resolved'
      });
    }
  }
  return out;
}

function syncStudentWrongs_(nowStr, school, className, seatNo, answers) {
  const sh = getOrInitSheet_(SHEET_WRONGS, WRONGS_HEADERS);
  const vals = sh.getDataRange().getValues();
  const rowIndexMap = {};
  for (let i = 1; i < vals.length; i++) {
    const key = vals[i][1] + '|' + vals[i][2] + '|' + vals[i][3] + '|' + vals[i][4];
    rowIndexMap[key] = i + 1; // 1-based row index
  }

  answers.forEach(ans => {
    const key = school + '|' + className + '|' + seatNo + '|' + ans.qid;
    const existingRow = rowIndexMap[key];
    if (!ans.isCorrect) {
      if (existingRow) {
        const prevCount = Number(sh.getRange(existingRow, 7).getValue() || 0);
        sh.getRange(existingRow, 1, 1, 10).setValues([[
          nowStr, school, className, seatNo, ans.qid, ans.topicId || 0,
          prevCount + 1, ans.chosen || '', ans.correct || '', 'active'
        ]]);
      } else {
        sh.appendRow([
          nowStr, school, className, seatNo, ans.qid, ans.topicId || 0,
          1, ans.chosen || '', ans.correct || '', 'active'
        ]);
        rowIndexMap[key] = sh.getLastRow();
      }
    } else if (existingRow) {
      // 在複習或重新挑戰中答對，更新為已征服
      sh.getRange(existingRow, 1).setValue(nowStr);
      sh.getRange(existingRow, 10).setValue('resolved');
    }
  });
}

function markWrongResolved_(school, className, seatNo, qid) {
  const sh = getOrInitSheet_(SHEET_WRONGS, WRONGS_HEADERS);
  const vals = sh.getDataRange().getValues();
  const nowStr = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');
  for (let i = 1; i < vals.length; i++) {
    if (String(vals[i][1]) === school && String(vals[i][2]) === className &&
        String(vals[i][3]) === seatNo && String(vals[i][4]) === qid) {
      sh.getRange(i + 1, 1).setValue(nowStr);
      sh.getRange(i + 1, 10).setValue('resolved');
    }
  }
}
