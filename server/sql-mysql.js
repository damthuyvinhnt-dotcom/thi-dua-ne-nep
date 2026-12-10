'use strict';
// Đổi câu lệnh SQL viết theo kiểu SQLite sang MySQL / MariaDB (1.71.0).
// Web giữ nguyên toàn bộ câu SQL cũ; khi chạy MySQL, mỗi câu đi qua đây trước khi gửi đi.
// Hàm thuần (không đụng mạng, không đụng tệp) nên kiểm thử được: node tests/sql-mysql.test.js

// Cột TEXT có tên dưới đây nằm trong khoá / chỉ mục → phải là VARCHAR (MySQL không đánh chỉ mục được cột TEXT dài).
const COT_KHOA = new Set(['ma', 'lop_id', 'hs_ma', 'ky_thi', 'loai', 'mon', 'khoa', 'ten_dang_nhap', 'ma_loi', 'ma_tieu_chi']);
const DO_DAI_KHOA = 120;
const KIEU_NGAY = "'%Y-%m-%d %H:%i:%s'";

/** Bỏ chú thích -- đến hết dòng (ngoài chuỗi trong dấu nháy đơn). */
function boChuThich(sql) {
  let o = ''; let nhay = false;
  for (let i = 0; i < sql.length; i++) {
    const c = sql[i];
    if (c === "'") { nhay = !nhay; o += c; continue; }
    if (!nhay && c === '-' && sql[i + 1] === '-') { while (i < sql.length && sql[i] !== '\n') i++; o += '\n'; continue; }
    o += c;
  }
  return o;
}

/** Tách nhiều câu lệnh cách nhau dấu ; (không tách trong dấu nháy). */
function tachCau(sql) {
  const s = boChuThich(sql); const ds = []; let cur = ''; let nhay = false;
  for (const c of s) {
    if (c === "'") nhay = !nhay;
    if (c === ';' && !nhay) { if (cur.trim()) ds.push(cur.trim()); cur = ''; } else cur += c;
  }
  if (cur.trim()) ds.push(cur.trim());
  return ds;
}

/** Tách theo dấu phẩy ở cấp ngoài cùng (bỏ qua phẩy trong ngoặc, trong chuỗi). */
function tachPhay(s) {
  const ds = []; let sau = 0; let cur = ''; let nhay = false;
  for (const c of s) {
    if (c === "'") nhay = !nhay;
    if (!nhay) { if (c === '(') sau++; else if (c === ')') sau--; }
    if (c === ',' && sau === 0 && !nhay) { ds.push(cur.trim()); cur = ''; } else cur += c;
  }
  if (cur.trim()) ds.push(cur.trim());
  return ds;
}

const dsCot = (s) => s.split(',').map((x) => x.trim().replace(/^["`]|["`]$/g, ''));

/** Một định nghĩa cột (không gồm tên cột): kiểu + ràng buộc. */
function doiCot(ten, phan, khoaTrongBang) {
  let p = phan.trim();
  // khoá chính tự tăng
  if (/^INTEGER\s+PRIMARY\s+KEY\s+AUTOINCREMENT\b/i.test(p)) return p.replace(/^INTEGER\s+PRIMARY\s+KEY\s+AUTOINCREMENT/i, 'BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY');
  const m = /^(INTEGER|INT|REAL|BLOB|TEXT)\b/i.exec(p);
  if (!m) return p;
  const kieu = m[1].toUpperCase(); let con = p.slice(m[0].length);
  if (kieu === 'INTEGER' || kieu === 'INT') return `BIGINT${con}`;
  if (kieu === 'REAL') return `DOUBLE${con}`;
  if (kieu === 'BLOB') return `LONGBLOB${con}`;
  // TEXT
  const laKhoa = COT_KHOA.has(ten) || khoaTrongBang.has(ten) || /\b(PRIMARY\s+KEY|UNIQUE)\b/i.test(con);
  const laNgay = /DEFAULT\s*\(\s*datetime/i.test(con) || /DEFAULT\s*\(\s*DATE_FORMAT/i.test(con);
  if (laNgay) return `VARCHAR(19)${con}`;
  if (laKhoa) return `VARCHAR(${DO_DAI_KHOA})${con}`;
  // LONGTEXT không có giá trị mặc định kiểu chữ trần → bọc trong ngoặc (MySQL ≥ 8.0.13, MariaDB ≥ 10.2.1)
  con = con.replace(/DEFAULT\s+('(?:[^']|'')*'|-?\d+(?:\.\d+)?)/i, 'DEFAULT ($1)');
  return `LONGTEXT${con}`;
}

function doiCreateTable(sql) {
  const mo = sql.indexOf('('); const dong = sql.lastIndexOf(')');
  const dau = sql.slice(0, mo); const than = sql.slice(mo + 1, dong);
  const phan = tachPhay(than);
  // gom các cột nằm trong PRIMARY KEY (...) / UNIQUE (...) của bảng
  const khoa = new Set();
  for (const p of phan) {
    const k = /^(?:PRIMARY\s+KEY|UNIQUE)\s*\(([^)]*)\)/i.exec(p);
    if (k) for (const c of dsCot(k[1])) khoa.add(c);
  }
  const ra = phan.map((p) => {
    if (/^(PRIMARY\s+KEY|UNIQUE|CHECK|FOREIGN\s+KEY|CONSTRAINT)\b/i.test(p)) return p;
    const t = /^["`]?(\w+)["`]?\s+([\s\S]*)$/.exec(p);
    return t ? `${t[1]} ${doiCot(t[1], t[2], khoa)}` : p;
  });
  return `${dau}(\n  ${ra.join(',\n  ')}\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`;
}

/**
 * Đổi một câu SQL. Trả về { sql, boQuaLoi } — boQuaLoi là danh sách mã lỗi MySQL được phép bỏ qua
 * (VD tạo chỉ mục đã có).
 */
function doiCau(sql) {
  let s = String(sql).trim().replace(/;+\s*$/, '');
  let boQuaLoi = [];

  // PRAGMA
  let m = /^PRAGMA\s+table_info\(\s*["'`]?(\w+)["'`]?\s*\)\s*$/i.exec(s);
  if (m) return { sql: `SELECT COLUMN_NAME AS name, DATA_TYPE AS type FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${m[1]}' ORDER BY ORDINAL_POSITION`, boQuaLoi };
  if (/^PRAGMA\b/i.test(s)) return { sql: 'SELECT 1', boQuaLoi };

  // thời gian
  s = s.replace(/datetime\(\s*'now'\s*,\s*'localtime'\s*(?:,\s*'([+-]?\d+)\s+(\w+?)s?'\s*)?\)/gi, (_, n, don) => {
    if (!n) return `DATE_FORMAT(NOW(), ${KIEU_NGAY})`;
    const so = Number(n);
    return `DATE_FORMAT(NOW() ${so < 0 ? '-' : '+'} INTERVAL ${Math.abs(so)} ${String(don).toUpperCase()}, ${KIEU_NGAY})`;
  });
  s = s.replace(/datetime\(\s*'now'\s*\)/gi, `DATE_FORMAT(UTC_TIMESTAMP(), ${KIEU_NGAY})`);

  // ghi đè khi trùng khoá
  s = s.replace(/ON\s+CONFLICT\s*\([^)]*\)\s*DO\s+UPDATE\s+SET/gi, 'ON DUPLICATE KEY UPDATE');
  s = s.replace(/\bexcluded\.(\w+)/gi, 'VALUES($1)');
  s = s.replace(/^INSERT\s+OR\s+IGNORE\b/i, 'INSERT IGNORE').replace(/^INSERT\s+OR\s+REPLACE\b/i, 'REPLACE');

  // cấu trúc bảng
  if (/^CREATE\s+TABLE\b/i.test(s)) return { sql: doiCreateTable(s), boQuaLoi };
  m = /^ALTER\s+TABLE\s+(\w+)\s+ADD\s+COLUMN\s+(\w+)\s+([\s\S]*)$/i.exec(s);
  if (m) return { sql: `ALTER TABLE ${m[1]} ADD COLUMN ${m[2]} ${doiCot(m[2], m[3], new Set())}`, boQuaLoi };
  if (/^CREATE\s+(UNIQUE\s+)?INDEX\s+IF\s+NOT\s+EXISTS\b/i.test(s)) { s = s.replace(/IF\s+NOT\s+EXISTS\s+/i, ''); boQuaLoi = [1061]; } // ER_DUP_KEYNAME
  return { sql: s, boQuaLoi };
}

module.exports = { doiCau, tachCau, boChuThich };
