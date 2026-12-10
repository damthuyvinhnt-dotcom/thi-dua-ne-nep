'use strict';
// CSDL MySQL / MariaDB (1.71.0). Cùng giao diện với db.js bản SQLite: db.all / get / run / exec / tx — mã nghiệp vụ không phải đổi.
// Cách làm: một luồng phụ (mysql-worker.js) giữ kết nối MySQL; luồng chính gửi câu lệnh rồi đứng chờ bằng Atomics.wait.
// Cần thư viện mysql2 (npm install mysql2). Cấu hình qua biến môi trường hoặc tệp du-lieu/mysql.json (xem HUONG-DAN-MYSQL.md).
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { Worker, MessageChannel, receiveMessageOnPort } = require('node:worker_threads');
const { doiCau, tachCau } = require('./sql-mysql');

const THU_MUC_DL = process.env.DATA_DIR || path.join(__dirname, '..', 'du-lieu');
fs.mkdirSync(THU_MUC_DL, { recursive: true });

function docCauHinh() {
  let f = {};
  const tep = process.env.MYSQL_CONFIG || path.join(THU_MUC_DL, 'mysql.json');
  if (fs.existsSync(tep)) { try { f = JSON.parse(fs.readFileSync(tep, 'utf8')); } catch (e) { throw new Error(`Tệp ${tep} không đọc được (sai dạng JSON): ${e.message}`); } }
  const e = process.env;
  const c = {
    host: e.DB_HOST || f.host || 'localhost', port: Number(e.DB_PORT || f.port) || 3306,
    user: e.DB_USER || f.user || '', password: e.DB_PASSWORD ?? f.password ?? '', database: e.DB_NAME || f.database || '',
    ssl: /^(1|true)$/i.test(String(e.DB_SSL ?? f.ssl ?? '')), mui_gio: e.DB_TIMEZONE || f.mui_gio || '+07:00',
  };
  if (!c.user || !c.database) throw new Error('Thiếu cấu hình MySQL: cần tên người dùng (DB_USER) và tên CSDL (DB_NAME), hoặc tệp du-lieu/mysql.json.');
  return c;
}

const cauHinh = docCauHinh();
const tin = new SharedArrayBuffer(4); const bao = new Int32Array(tin);
const kenh = new MessageChannel();
const worker = new Worker(path.join(__dirname, 'mysql-worker.js'), { workerData: { port: kenh.port2, tin, cauHinh }, transferList: [kenh.port2] });
worker.unref(); // luồng phụ không giữ cho tiến trình sống
worker.on('error', (e) => console.error('Luồng MySQL lỗi:', e));

const HAN_CHO_MS = 120000;

function goi(sql, params, boQuaLoi) {
  Atomics.store(bao, 0, 0);
  kenh.port1.postMessage({ sql, params, boQuaLoi });
  const kq = Atomics.wait(bao, 0, 0, HAN_CHO_MS);
  if (kq === 'timed-out') throw new Error(`MySQL không trả lời sau ${HAN_CHO_MS / 1000} giây (câu lệnh: ${sql.slice(0, 120)})`);
  const got = receiveMessageOnPort(kenh.port1);
  if (!got) throw new Error('MySQL: không nhận được kết quả');
  const t = got.message;
  if (!t.ok) { const e = new Error(t.loi.message); e.code = t.loi.code; e.errno = t.loi.errno; e.sql = t.loi.sql; throw e; }
  return t;
}

const dungBuffer = (v) => (v instanceof Uint8Array && !Buffer.isBuffer(v) ? Buffer.from(v.buffer, v.byteOffset, v.byteLength) : v);
const sachHang = (r) => { for (const k in r) r[k] = dungBuffer(r[k]); return r; };
const chuanHoaThamSo = (p) => p.map((v) => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v));

function chay(sql, p) {
  const { sql: s, boQuaLoi } = doiCau(sql);
  return goi(s, chuanHoaThamSo(p), boQuaLoi);
}

let dangGd = 0;
const db = {
  kieu: 'mysql',
  file: path.join(THU_MUC_DL, 'thi-dua.mysql'), // tệp ảo: chỉ để các module lấy thư mục dữ liệu (path.dirname)
  thuMucDuLieu: THU_MUC_DL,
  cauHinh: { host: cauHinh.host, port: cauHinh.port, database: cauHinh.database, user: cauHinh.user },
  all: (sql, ...p) => (chay(sql, p).rows || []).map(sachHang),
  get: (sql, ...p) => { const r = chay(sql, p).rows; return r && r.length ? sachHang(r[0]) : undefined; },
  run: (sql, ...p) => { const t = chay(sql, p); return t.info || { changes: 0, lastInsertRowid: 0 }; },
  exec(sql) { for (const c of tachCau(sql)) chay(c, []); },
  tx(fn) {
    if (dangGd) return fn(); // giao dịch lồng nhau: dùng chung giao dịch ngoài, giống cách SQLite xử lý ở bản cũ không lồng
    goi('BEGIN', [], null); dangGd++;
    try { const r = fn(); goi('COMMIT', [], null); return r; }
    catch (e) { try { goi('ROLLBACK', [], null); } catch { /* mất kết nối thì MySQL tự huỷ giao dịch */ } throw e; }
    finally { dangGd--; }
  },
};

// ===== Sao lưu / khôi phục (thay cho VACUUM INTO + ATTACH của SQLite) =====
// Tệp .dulieu.gz: mỗi dòng JSON là một nhóm dòng của một bảng; nén gzip từng đoạn nối nhau (gunzip đọc được cả tệp).
const BANG_GIU_KHI_KHOI_PHUC = new Set(['nhat_ky', 'phien']);
const dsBang = () => db.all("SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME").map((r) => r.name);
const dsCot = (b) => db.all(`SELECT COLUMN_NAME AS name FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${b}' ORDER BY ORDINAL_POSITION`).map((r) => r.name);
const maHoa = (v) => (Buffer.isBuffer(v) ? { $b: v.toString('base64') } : v);
const giaiMa = (v) => (v && typeof v === 'object' && typeof v.$b === 'string' ? Buffer.from(v.$b, 'base64') : v);

db.sapLuu = function sapLuu(dich) {
  const fd = fs.openSync(dich, 'w');
  try {
    for (const b of dsBang()) {
      const cot = dsCot(b); const nhom = []; let dem = 0; let byte = 0;
      const xa = () => { if (!nhom.length) return; fs.writeSync(fd, zlib.gzipSync(JSON.stringify({ b, c: cot, r: nhom }) + '\n')); nhom.length = 0; byte = 0; };
      // đọc theo từng khúc 200 dòng để không dồn cả bảng ảnh vào bộ nhớ
      for (let tu = 0; ; tu += 200) {
        const rows = db.all(`SELECT * FROM \`${b}\` ORDER BY 1 LIMIT 200 OFFSET ${tu}`);
        if (!rows.length) break;
        for (const r of rows) { const d = cot.map((c) => maHoa(r[c])); nhom.push(d); dem++; byte += JSON.stringify(d).length; if (byte > 8e6) xa(); }
        if (rows.length < 200) break;
      }
      if (!dem) fs.writeSync(fd, zlib.gzipSync(JSON.stringify({ b, c: cot, r: [] }) + '\n'));
      xa();
    }
  } finally { fs.closeSync(fd); }
};

function* docBanSaoLuu(file) {
  const dau = Buffer.alloc(2); const fd = fs.openSync(file, 'r'); fs.readSync(fd, dau, 0, 2, 0); fs.closeSync(fd);
  if (dau[0] !== 0x1f || dau[1] !== 0x8b) throw new Error('Không phải tệp sao lưu (.dulieu.gz) của hệ thống');
  const text = zlib.gunzipSync(fs.readFileSync(file)).toString('utf8');
  for (const dong of text.split('\n')) if (dong.trim()) yield JSON.parse(dong);
}

db.kiemTraSaoLuu = function kiemTraSaoLuu(file) {
  const dem = {}; const cot = {};
  for (const n of docBanSaoLuu(file)) { dem[n.b] = (dem[n.b] || 0) + n.r.length; cot[n.b] = n.c; }
  for (const t of ['cau_hinh', 'nguoi_dung', 'lop', 'tuan', 'ghi_nhan']) if (!(t in dem)) throw new Error(`File thiếu bảng "${t}" nên không phải bản sao lưu của hệ thống`);
  const iVt = cot.nguoi_dung.indexOf('vai_tro'); const iHd = cot.nguoi_dung.indexOf('hoat_dong');
  let nAdmin = 0;
  for (const n of docBanSaoLuu(file)) if (n.b === 'nguoi_dung') for (const r of n.r) if (r[iVt] === 'admin' && Number(r[iHd]) === 1) nAdmin++;
  if (!nAdmin) throw new Error('Bản sao lưu không có tài khoản quản trị nào đang dùng, khôi phục sẽ không ai đăng nhập được');
  return { lop: dem.lop, tuan: dem.tuan, ghi_nhan: dem.ghi_nhan };
};

/** Nạp dữ liệu từ các nhóm dòng {b, c, r} vào bảng cùng tên (bỏ cột không còn). Giữ nhat_ky và phien nếu giu = true. */
db.nap = function nap(nguon, { giu = true, boBang = [] } = {}) {
  const bo = new Set(boBang);
  const coSan = new Set(dsBang()); const daXoa = new Set();
  db.tx(() => {
    for (const n of nguon) {
      if (!coSan.has(n.b) || bo.has(n.b) || (giu && BANG_GIU_KHI_KHOI_PHUC.has(n.b))) continue;
      if (!daXoa.has(n.b)) { db.run(`DELETE FROM \`${n.b}\``); daXoa.add(n.b); }
      const cotMay = new Set(dsCot(n.b)); const dung = n.c.map((c, i) => [c, i]).filter(([c]) => cotMay.has(c));
      if (!dung.length || !n.r.length) continue;
      const tenCot = dung.map(([c]) => `\`${c}\``).join(',');
      const motDong = `(${dung.map(() => '?').join(',')})`;
      const coAnh = n.r.some((r) => dung.some(([, i]) => Buffer.isBuffer(giaiMa(r[i])) || r[i] instanceof Uint8Array));
      const lo = coAnh ? 1 : 100;
      for (let i = 0; i < n.r.length; i += lo) {
        const phan = n.r.slice(i, i + lo);
        db.run(`INSERT INTO \`${n.b}\` (${tenCot}) VALUES ${phan.map(() => motDong).join(',')}`, ...phan.flatMap((r) => dung.map(([, k]) => giaiMa(r[k]))));
      }
    }
  });
};

db.khoiPhuc = function khoiPhuc(file) { db.nap(docBanSaoLuu(file), { giu: true }); };
db.docBanSaoLuu = docBanSaoLuu;
db.tenBang = dsBang;

// Thử kết nối ngay khi nạp: lỗi cấu hình hiện rõ thay vì treo ở câu lệnh đầu tiên.
try { db.get('SELECT 1 AS ok'); } catch (e) {
  throw new Error(`Không kết nối được MySQL (${cauHinh.user}@${cauHinh.host}:${cauHinh.port}/${cauHinh.database}): ${e.message}`);
}

module.exports = db;
