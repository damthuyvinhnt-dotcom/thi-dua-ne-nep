'use strict';
// Luồng phụ giữ MỘT kết nối MySQL (1.71.0). Luồng chính gửi câu lệnh sang đây rồi đứng chờ kết quả (xem db-mysql.js),
// nhờ vậy toàn bộ mã web vẫn gọi db.all / db.get / db.run kiểu đồng bộ như khi dùng SQLite.
const { workerData } = require('node:worker_threads');
const { port, tin, cauHinh } = workerData;
const bao = new Int32Array(tin);

let mysql;
try { mysql = require('mysql2/promise'); } catch (e) { mysql = null; }

let ketNoi = null; let trongGiaoDich = false;

async function mo() {
  if (!mysql) throw new Error('Chưa cài thư viện mysql2. Chạy "npm install mysql2" trong thư mục web rồi bật lại.');
  const c = await mysql.createConnection({
    host: cauHinh.host, port: cauHinh.port, user: cauHinh.user, password: cauHinh.password, database: cauHinh.database,
    charset: 'utf8mb4', decimalNumbers: true, flags: ['+FOUND_ROWS'], // changes = số dòng khớp điều kiện, giống SQLite
    multipleStatements: false, dateStrings: true, enableKeepAlive: true, connectTimeout: 15000,
    ssl: cauHinh.ssl ? { rejectUnauthorized: false } : undefined,
  });
  // Không bắt lỗi kiểu dữ liệu chặt như MySQL mặc định → hành vi gần SQLite nhất; giờ Việt Nam để NOW() khớp datetime('now','localtime')
  await c.query("SET SESSION sql_mode = 'NO_ENGINE_SUBSTITUTION', time_zone = ?", [cauHinh.mui_gio || '+07:00']);
  await c.query('SET NAMES utf8mb4 COLLATE utf8mb4_bin');
  c.on('error', () => { ketNoi = null; });
  return c;
}

const MAT_KET_NOI = new Set(['PROTOCOL_CONNECTION_LOST', 'ECONNRESET', 'EPIPE', 'ETIMEDOUT', 'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR', 'ER_CON_COUNT_ERROR']);

async function chay(sql, params, boQuaLoi) {
  const thuLai = !trongGiaoDich;
  for (let lan = 0; lan < 2; lan++) {
    try {
      if (!ketNoi) ketNoi = await mo();
      const [kq] = await ketNoi.query(sql, params);
      if (/^\s*BEGIN|^\s*START\s+TRANSACTION/i.test(sql)) trongGiaoDich = true;
      else if (/^\s*(COMMIT|ROLLBACK)/i.test(sql)) trongGiaoDich = false;
      if (Array.isArray(kq)) return { rows: kq.map((r) => ({ ...r })) };
      return { info: { changes: kq.affectedRows, lastInsertRowid: kq.insertId } };
    } catch (e) {
      if (boQuaLoi && boQuaLoi.includes(e.errno)) return { info: { changes: 0, lastInsertRowid: 0 } };
      if (lan === 0 && thuLai && MAT_KET_NOI.has(e.code)) { try { ketNoi && ketNoi.destroy(); } catch { /* bỏ qua */ } ketNoi = null; continue; }
      if (MAT_KET_NOI.has(e.code)) { trongGiaoDich = false; ketNoi = null; }
      throw e;
    }
  }
}

port.on('message', async (m) => {
  let tra;
  try {
    const params = (m.params || []).map((v) => (v instanceof Uint8Array && !Buffer.isBuffer(v) ? Buffer.from(v.buffer, v.byteOffset, v.byteLength) : v));
    tra = { ok: true, ...(await chay(m.sql, params, m.boQuaLoi)) };
  } catch (e) {
    tra = { ok: false, loi: { message: e.sqlMessage || e.message, code: e.code, errno: e.errno, sql: m.sql.slice(0, 300) } };
  }
  port.postMessage(tra);
  Atomics.store(bao, 0, 1);
  Atomics.notify(bao, 0);
});
