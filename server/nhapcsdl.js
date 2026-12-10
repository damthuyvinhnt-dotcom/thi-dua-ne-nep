'use strict';
// NẠP CSDL LẦN ĐẦU LÊN HOST (1.75.0).
// Host (ZoCloud…) không cho chép tệp thẳng vào ổ dữ liệu, nên web nhận tệp CSDL qua mạng, từng phần nhỏ.
// Chỉ bật khi biến môi trường NHAP_CSDL_MA có giá trị (>= 24 ký tự); xong việc thì xoá biến và deploy lại là cửa này đóng.
//   POST /__nhap-csdl/phan?so=N        thân = phần thứ N (nhị phân, <= 20 MB), tiêu đề X-Ma = NHAP_CSDL_MA
//   POST /__nhap-csdl/xong?tong=T&sha256=H   ghép T phần, kiểm tra mã băm + toàn vẹn CSDL, đánh dấu sẵn sàng
// Lần khởi động sau, server.js gọi doiCsdlNeuSan() TRƯỚC khi mở CSDL: thay tệp cũ bằng tệp mới (tệp cũ được giữ lại).
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const THU_MUC_DL = process.env.DATA_DIR || path.join(__dirname, '..', 'du-lieu');
const DB_FILE = process.env.DB_FILE || path.join(THU_MUC_DL, 'thi-dua.sqlite');
const TAM = path.join(THU_MUC_DL, 'nhap-csdl');
const TEP_MOI = path.join(TAM, 'thi-dua.sqlite.moi');
const DAU_SAN = path.join(TAM, 'SAN-SANG');
const PHAN_MAX = 20 * 1024 * 1024;

const bat = () => String(process.env.NHAP_CSDL_MA || '').length >= 24;

function dungMa(req) {
  const a = Buffer.from(String(req.headers['x-ma'] || ''));
  const b = Buffer.from(String(process.env.NHAP_CSDL_MA || ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function traLoi(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function xuLy(req, res, url) {
  if (!bat() || req.method !== 'POST') return traLoi(res, 404, { loi: 'Không có chức năng này' });
  if (!dungMa(req)) { req.resume(); return traLoi(res, 403, { loi: 'Sai mã' }); }
  fs.mkdirSync(TAM, { recursive: true });
  if (url.pathname === '/__nhap-csdl/phan') {
    const so = Number(url.searchParams.get('so'));
    if (!Number.isInteger(so) || so < 0 || so > 9999) { req.resume(); return traLoi(res, 400, { loi: 'Số phần sai' }); }
    const dich = path.join(TAM, `phan-${String(so).padStart(4, '0')}`);
    const bam = crypto.createHash('sha256'); const ds = []; let co = 0; let hong = false;
    req.on('data', (c) => { if (hong) return; co += c.length; if (co > PHAN_MAX) { hong = true; traLoi(res, 413, { loi: 'Phần quá lớn' }); req.destroy(); return; } bam.update(c); ds.push(c); });
    req.on('end', () => {
      if (hong) return;
      fs.writeFileSync(dich + '.tam', Buffer.concat(ds)); fs.renameSync(dich + '.tam', dich);
      traLoi(res, 200, { ok: true, so, co, sha256: bam.digest('hex') });
    });
    req.on('error', () => { hong = true; });
    return;
  }
  if (url.pathname === '/__nhap-csdl/xong') {
    req.resume();
    try {
      const tong = Number(url.searchParams.get('tong'));
      const can = String(url.searchParams.get('sha256') || '').toLowerCase();
      if (!Number.isInteger(tong) || tong < 1) return traLoi(res, 400, { loi: 'Thiếu số phần' });
      for (let i = 0; i < tong; i++) if (!fs.existsSync(path.join(TAM, `phan-${String(i).padStart(4, '0')}`))) return traLoi(res, 400, { loi: `Thiếu phần ${i}` });
      // Ghép từng phần rồi xoá ngay phần đã ghép để ổ không phải chứa hai bản cùng lúc.
      try { fs.unlinkSync(TEP_MOI); } catch { /* chưa có */ }
      const bam = crypto.createHash('sha256'); const fd = fs.openSync(TEP_MOI, 'w');
      for (let i = 0; i < tong; i++) {
        const p = path.join(TAM, `phan-${String(i).padStart(4, '0')}`);
        const b = fs.readFileSync(p); bam.update(b); fs.writeSync(fd, b); fs.unlinkSync(p);
      }
      fs.closeSync(fd);
      const coBam = bam.digest('hex');
      if (can && coBam !== can) { fs.unlinkSync(TEP_MOI); return traLoi(res, 400, { loi: 'Mã băm không khớp, gửi lại từ đầu', sha256: coBam }); }
      const { DatabaseSync } = require('node:sqlite');
      const d = new DatabaseSync(TEP_MOI, { readOnly: true });
      const kiem = d.prepare('PRAGMA quick_check').get();
      const thongKe = {
        lop: d.prepare('SELECT COUNT(*) n FROM lop').get().n,
        nguoi_dung: d.prepare('SELECT COUNT(*) n FROM nguoi_dung').get().n,
        ghi_nhan: d.prepare('SELECT COUNT(*) n FROM ghi_nhan').get().n,
        tuan: d.prepare('SELECT COUNT(*) n FROM tuan').get().n,
      };
      d.close();
      const ok = Object.values(kiem)[0] === 'ok';
      if (!ok) { fs.unlinkSync(TEP_MOI); return traLoi(res, 400, { loi: 'CSDL gửi lên bị hỏng', kiem }); }
      fs.writeFileSync(DAU_SAN, coBam);
      return traLoi(res, 200, { ok: true, sha256: coBam, co: fs.statSync(TEP_MOI).size, thongKe, buocTiep: 'Khởi động lại (deploy lại) để web dùng CSDL mới' });
    } catch (e) { console.error('Nạp CSDL lỗi:', e); return traLoi(res, 500, { loi: e.message }); }
  }
  req.resume(); return traLoi(res, 404, { loi: 'Không có chức năng này' });
}

/** Gọi lúc khởi động, trước khi mở CSDL: có tệp mới đã kiểm thì thay vào, giữ tệp cũ. */
function doiCsdlNeuSan() {
  if (!fs.existsSync(DAU_SAN) || !fs.existsSync(TEP_MOI)) return false;
  const nhan = new Date().toISOString().replace(/[:.]/g, '-');
  for (const duoi of ['', '-wal', '-shm']) {
    const f = DB_FILE + duoi;
    if (fs.existsSync(f)) fs.renameSync(f, path.join(TAM, `cu-truoc-nhap-${nhan}${duoi ? duoi : '.sqlite'}`));
  }
  fs.renameSync(TEP_MOI, DB_FILE);
  fs.unlinkSync(DAU_SAN);
  console.log(`>>> Đã thay CSDL bằng bản nạp lên (bản cũ cất trong ${TAM}).`);
  return true;
}

module.exports = { xuLy, doiCsdlNeuSan, bat };
