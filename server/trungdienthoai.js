'use strict';
// CHẶN GHI TRÙNG ĐIỆN THOẠI (1.73.0): hai mục điện thoại (học tập, nề nếp) cùng trừ điểm, một vi phạm chỉ ghi ở một mục.
const db = require('./db');

const CAP = { DIEN_THOAI: ['DT_TRONG_GIO', 'Nề nếp'], DT_TRONG_GIO: ['DIEN_THOAI', 'Học tập'] };

/** Cùng học sinh, cùng ngày đã ghi ở mục kia → { chan }. Một trong hai bên không rõ ngày (cùng tuần) → { nhac }. */
function xetTrungDienThoai(tuanId, hsMa, maLoi, ngay, chuaRo) {
  const kia = CAP[maLoi];
  if (!kia || !hsMa) return {};
  const ds = db.all('SELECT ngay, ngay_chua_ro FROM ghi_nhan WHERE tuan_id = ? AND hs_ma = ? AND ma_loi = ? AND da_xoa = 0', tuanId, hsMa, kia[0]);
  if (!chuaRo && ds.some((g) => !g.ngay_chua_ro && g.ngay === ngay))
    return { chan: `Học sinh ${hsMa} đã được ghi lỗi điện thoại ngày ${ngay.split('-').reverse().join('/')} ở mục ${kia[1]}. Không ghi thêm ở mục này để lớp khỏi bị trừ hai lần.` };
  if (ds.length && (chuaRo || ds.some((g) => g.ngay_chua_ro)))
    return { nhac: `Kiểm tra lại: ${hsMa} tuần này đã có lỗi điện thoại ở mục ${kia[1]}, trong đó có dòng không rõ ngày. Nếu là cùng một lần thì xoá bớt một dòng.` };
  return {};
}

module.exports = { CAP, xetTrungDienThoai };
