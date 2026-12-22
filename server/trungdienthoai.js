'use strict';
// CHẶN GHI TRÙNG ĐIỆN THOẠI (1.73.0): hai mục điện thoại (học tập, nề nếp) cùng trừ điểm, một vi phạm chỉ ghi ở một mục.
// 1.97.0 (sếp chốt 22/12/2026): không chặn hẳn nữa mà HỎI LẠI — một em có thể bị bắt nhiều lần trong ngày (thầy cô, rồi ban giám hiệu);
// người nhập xác nhận là LẦN KHÁC (dien_thoai_lan_khac) thì ghi được ở cả hai mục.
const db = require('./db');
const { HttpError } = require('./http');

const CAP = { DIEN_THOAI: ['DT_TRONG_GIO', 'Nề nếp'], DT_TRONG_GIO: ['DIEN_THOAI', 'Học tập'] };

/** Cùng học sinh, cùng ngày đã ghi ở mục kia → { hoi }. Một trong hai bên không rõ ngày (cùng tuần) → { nhac }. */
function xetTrungDienThoai(tuanId, hsMa, maLoi, ngay, chuaRo) {
  const kia = CAP[maLoi];
  if (!kia || !hsMa) return {};
  const ds = db.all('SELECT ngay, ngay_chua_ro FROM ghi_nhan WHERE tuan_id = ? AND hs_ma = ? AND ma_loi = ? AND da_xoa = 0', tuanId, hsMa, kia[0]);
  const cungNgay = chuaRo ? 0 : ds.filter((g) => !g.ngay_chua_ro && g.ngay === ngay).length;
  if (cungNgay) return { hoi: `${hsMa} ngày ${ngay.split('-').reverse().join('/')} đã có ${cungNgay} lượt ở mục ${kia[1]}` };
  if (ds.length && (chuaRo || ds.some((g) => g.ngay_chua_ro)))
    return { nhac: `Kiểm tra lại: ${hsMa} tuần này đã có lỗi điện thoại ở mục ${kia[1]}, trong đó có dòng không rõ ngày. Nếu là cùng một lần thì xoá bớt một dòng.` };
  return {};
}

/** Dừng lại để hỏi người nhập (gom mọi em vào một câu hỏi). Gửi lại kèm dien_thoai_lan_khac = true thì ghi được. */
function hoiDienThoai(ds) {
  if (!ds.length) return;
  const u = [...new Set(ds)];
  const e = new HttpError(409, `Lỗi điện thoại đã được ghi ở mục khác: ${u.join('; ')}. Đây có phải LẦN KHÁC không? Nếu là cùng một lần thì không ghi thêm, để lớp khỏi bị trừ hai lần.`);
  e.hoi = 'dien_thoai'; e.ds = u; throw e;
}

/** 1.96.0: một trong hai bên KHÔNG gắn tên học sinh thì không so được từng em → chỉ nhắc theo lớp. hsMa = null: dòng đang ghi không có tên. */
function nhacDienThoaiLop(tuanId, lopId, hsMa, maLoi) {
  const kia = CAP[maLoi];
  if (!kia) return '';
  const n = db.get(`SELECT COALESCE(SUM(so_luong),0) n FROM ghi_nhan WHERE tuan_id = ? AND lop_id = ? AND ma_loi = ? AND da_xoa = 0 ${hsMa ? 'AND hs_ma IS NULL' : ''}`, tuanId, lopId, kia[0]).n;
  return n ? `Kiểm tra lại: lớp ${lopId} tuần này đã có ${n} lượt lỗi điện thoại ở mục ${kia[1]}${hsMa ? ' (không ghi tên)' : ''}. Nếu là cùng một lần thì xoá bớt một dòng để lớp khỏi bị trừ hai lần.` : '';
}

module.exports = { CAP, xetTrungDienThoai, hoiDienThoai, nhacDienThoaiLop };
