'use strict';
// ẢNH MINH CHỨNG TIÊU CHUẨN 2 – LỚP TIÊN TIẾN (1.93.0): ảnh hiện cạnh dấu Đạt / Chưa đạt của cột 2.
// Gồm ba nguồn: (1) 'rieng' – ảnh tải thẳng ở trang Lớp tiên tiến (bảng anh_minh_chung_dh);
// (2) 'so' – ảnh sổ của lớp đã có trong tuần có lỗi thuộc tiêu chuẩn 2; (3) 'ky_thi' – ảnh biên bản kỳ thi đã có ở sổ Vi phạm quy chế thi.
// CHỈ ĐỂ XEM: không ghi gì vào lỗi, điểm, hạng; engine.tinhDanhHieu không đọc bảng này.
// Quyền: quản trị, BGH, BCH Đoàn xem và thêm ảnh của mọi lớp; GVCN chỉ xem ảnh lớp mình; ảnh chung của kỳ thi GVCN không xem (giữ như cũ).
// 1.93.1: chỉ dành cho lớp CHƯA ĐẠT tiêu chuẩn 2. Lớp chuyển sang Đạt thì ảnh đã lưu được giữ, chỉ không hiện.
const db = require('../db');
const E = require('../engine');
const { HttpError } = require('../http');
const { nhanDangAnh, TOI_DA } = require('../anhchung');
const { ghiNhatKy, batLop, batSo, chuoi } = require('../tienich');

const TOI_DA_ANH = 6; // mỗi lớp, mỗi học kỳ
const KY = { gk1: 'Thi giữa kỳ I', hk1: 'Thi học kỳ I', gk2: 'Thi giữa kỳ II', hk2: 'Thi học kỳ II' };
/** Lý do chưa đạt của từng lớp: lỗi gì, tuần / ngày nào, số lượt, nguồn ghi. Cùng điều kiện đếm với engine.tinhDanhHieu. KHÔNG trả tên, mã học sinh. */
function lyDo(hk) {
  const o = {}; const them = (id, x) => (o[id] ||= []).push(x);
  for (const g of db.all(`SELECT g.lop_id, d.ten, d.ky_luat, d.dien_thoai, t.so_tuan, CASE WHEN g.ngay_chua_ro = 1 THEN '' ELSE g.ngay END AS ngay,
        CASE WHEN g.bao_cao_id IS NOT NULL THEN 'báo cáo của lớp' WHEN g.anh_nn_id IS NOT NULL THEN 'ảnh bảng tổng hợp nề nếp' ELSE 'nhập ở Nhập số liệu tuần' END AS nguon, SUM(g.so_luong) AS so
      FROM ghi_nhan g JOIN tuan t ON t.id = g.tuan_id JOIN danh_muc_loi d ON d.ma = g.ma_loi
      WHERE t.hoc_ky = ? AND g.da_xoa = 0 AND (d.ky_luat = 1 OR d.dien_thoai = 1 OR d.phap_luat = 1)
      GROUP BY 1, 2, 3, 4, 5, 6, 7 ORDER BY t.so_tuan, 6`, hk)) {
    if (g.so > 0) them(g.lop_id, { ngan: g.dien_thoai ? 'Điện thoại' : g.ten.replace(/\s*\(.*$/, ''), loi: g.ten, khi: `tuần ${g.so_tuan}`, ngay: g.ngay, so: g.so, dv: 'lượt', nguon: g.nguon });
  }
  for (const v of db.all(`SELECT v.lop_id, v.ky_thi, COUNT(DISTINCT COALESCE(v.hs_ma, v.ho_ten)) AS so FROM vi_pham_thi v
      WHERE v.da_xoa = 0 AND v.loai = 'quy_che' AND v.ky_thi IN (${hk === 1 ? "'gk1','hk1'" : "'gk2','hk2'"})
        AND NOT EXISTS (SELECT 1 FROM ghi_nhan g JOIN tuan t ON t.id = g.tuan_id WHERE g.da_xoa = 0 AND g.ma_loi = 'QUY_CHE_THI' AND g.hs_ma = v.hs_ma AND t.hoc_ky = ?)
      GROUP BY v.lop_id, v.ky_thi ORDER BY v.ky_thi`, hk)) them(v.lop_id, { ngan: 'Quy chế thi', loi: 'Vi phạm quy chế thi', khi: KY[v.ky_thi].replace('Thi ', ''), ngay: '', so: v.so, dv: 'HS', nguon: 'sổ Vi phạm quy chế thi' });
  for (const k of db.all('SELECT lop_id, hs_ky_luat_them AS so FROM ket_qua_hk WHERE hoc_ky = ? AND hs_ky_luat_them > 0', hk)) them(k.lop_id, { ngan: 'Kỷ luật', loi: 'HS bị kỷ luật thêm', khi: `học kỳ ${hk}`, ngay: '', so: k.so, dv: 'HS', nguon: 'nút Nhập ở trang Lớp tiên tiến' });
  return o;
}
const lopChuaDat = (hk) => new Set(E.tinhDanhHieu(hk).ds.filter((x) => !x.tieu_chuan[1].dat).map((x) => x.lop_id));
const hocKy = (v) => batSo(v, 'Học kỳ', { min: 1, max: 2 });

function register(r) {
  r.get('/api/danh-hieu/minh-chung', { roles: ['bch', 'bgh', 'gvcn'] }, ({ user, query }) => {
    const hk = hocKy(query.hoc_ky); const gvcn = user.vai_tro === 'gvcn';
    const lop = {}; const chuaDat = lopChuaDat(hk);
    const them = (id, a) => { if (chuaDat.has(id) && (!gvcn || id === user.lop_id)) (lop[id] ||= []).push(a); };
    for (const a of db.all(`SELECT a.id, a.lop_id, a.ghi_chu, a.tao_luc, n.ho_ten AS nguoi_tai FROM anh_minh_chung_dh a LEFT JOIN nguoi_dung n ON n.id = a.tao_boi
        WHERE a.hoc_ky = ? AND a.da_xoa = 0 ORDER BY a.id`, hk)) them(a.lop_id, { nguon: 'rieng', id: a.id, ghi_chu: a.ghi_chu, luc: a.tao_luc, nguoi_tai: a.nguoi_tai || '' });
    try { // ảnh có sẵn: thiếu bảng của module khác thì vẫn trả ảnh tải riêng
      const so = new Map();
      for (const a of db.all(`SELECT DISTINCT a.id, g.lop_id, t.so_tuan, d.ten FROM ghi_nhan g JOIN tuan t ON t.id = g.tuan_id JOIN danh_muc_loi d ON d.ma = g.ma_loi
          JOIN bao_cao_lop b ON b.tuan_id = g.tuan_id AND b.lop_id = g.lop_id JOIN anh_bao_cao a ON a.bao_cao_id = b.id
          WHERE t.hoc_ky = ? AND g.da_xoa = 0 AND a.da_xoa = 0 AND (d.ky_luat = 1 OR d.dien_thoai = 1 OR d.phap_luat = 1) ORDER BY t.so_tuan, a.id, d.ten`, hk)) {
        const c = so.get(a.id); if (c) { c.loi.push(a.ten); continue; }
        const x = { nguon: 'so', id: a.id, so_tuan: a.so_tuan, loi: [a.ten] }; so.set(a.id, x); them(a.lop_id, x);
      }
    } catch (e) { console.error('Ảnh sổ minh chứng:', e.message); }
    if (!gvcn) {
      // Lỗi không đi từ báo cáo của lớp: kèm ảnh bảng tổng hợp nề nếp của tuần, đúng khối (ảnh chung nhiều lớp nên GVCN không xem).
      for (const a of db.all(`SELECT DISTINCT a.id, g.lop_id, t.so_tuan FROM ghi_nhan g JOIN tuan t ON t.id = g.tuan_id JOIN danh_muc_loi d ON d.ma = g.ma_loi JOIN lop l ON l.id = g.lop_id
          JOIN anh_nen_nep a ON a.tuan_id = g.tuan_id AND (a.khoi IS NULL OR a.khoi = l.khoi)
          WHERE t.hoc_ky = ? AND g.da_xoa = 0 AND g.bao_cao_id IS NULL AND a.da_xoa = 0 AND (d.ky_luat = 1 OR d.dien_thoai = 1 OR d.phap_luat = 1) ORDER BY t.so_tuan, a.id`, hk)) them(a.lop_id, { nguon: 'ne_nep', id: a.id, so_tuan: a.so_tuan });
      for (const a of db.all(`SELECT DISTINCT a.id, a.ky_thi, v.lop_id FROM vi_pham_thi v JOIN anh_vi_pham_thi a ON a.ky_thi = v.ky_thi
          WHERE v.da_xoa = 0 AND a.da_xoa = 0 AND v.loai = 'quy_che' AND v.ky_thi IN (${hk === 1 ? "'gk1','hk1'" : "'gk2','hk2'"}) ORDER BY a.id`)) them(a.lop_id, { nguon: 'ky_thi', id: a.id, ky_thi: KY[a.ky_thi] });
    }
    return { hoc_ky: hk, toi_da: TOI_DA_ANH, them_duoc: !gvcn, lop, ly_do: Object.fromEntries(Object.entries(lyDo(hk)).filter(([id]) => chuaDat.has(id) && (!gvcn || id === user.lop_id))) };
  });

  r.post('/api/danh-hieu/minh-chung', { roles: ['bch', 'bgh'], bodyMax: 14 * 1024 * 1024 }, ({ user, body }) => {
    const hk = hocKy(body.hoc_ky); const lop = batLop(body.lop_id);
    const buf = Buffer.from(String(body.anh || ''), 'base64');
    if (buf.length < 200) throw new HttpError(400, 'Ảnh rỗng hoặc quá nhỏ');
    if (buf.length > TOI_DA) throw new HttpError(400, 'Ảnh lớn hơn 8 MB, hãy chụp lại ở độ phân giải thấp hơn');
    const mime = nhanDangAnh(buf);
    if (!mime) throw new HttpError(400, 'Chỉ nhận ảnh JPG, PNG hoặc WebP');
    if (!lopChuaDat(hk).has(lop.id)) throw new HttpError(400, 'Lớp này đang đạt tiêu chuẩn 2 nên không cần ảnh minh chứng');
    if (db.get('SELECT COUNT(*) n FROM anh_minh_chung_dh WHERE hoc_ky = ? AND lop_id = ? AND da_xoa = 0', hk, lop.id).n >= TOI_DA_ANH) throw new HttpError(400, `Mỗi lớp tối đa ${TOI_DA_ANH} ảnh minh chứng một học kỳ. Hãy xoá bớt ảnh không cần rồi thêm.`);
    const id = Number(db.run('INSERT INTO anh_minh_chung_dh (hoc_ky, lop_id, mime, du_lieu, ghi_chu, tao_boi) VALUES (?,?,?,?,?,?)', hk, lop.id, mime, buf, chuoi(body.ghi_chu, 200), user.id).lastInsertRowid);
    ghiNhatKy(user, 'Thêm ảnh minh chứng lớp tiên tiến', `${lop.id} · HK${hk}`, `ảnh #${id}`);
    return { id };
  });

  r.get('/api/danh-hieu/minh-chung/:id', { roles: ['bch', 'bgh', 'gvcn'] }, ({ user, params, res }) => {
    const a = db.get('SELECT lop_id, mime, du_lieu FROM anh_minh_chung_dh WHERE id = ? AND da_xoa = 0', Number(params.id));
    if (!a) throw new HttpError(404, 'Không tìm thấy ảnh');
    if (user.vai_tro === 'gvcn' && user.lop_id !== a.lop_id) throw new HttpError(403, 'Giáo viên chủ nhiệm chỉ xem được ảnh của lớp mình');
    res.setHeader('Cache-Control', 'private, no-store'); // máy dùng chung: đăng xuất rồi thì không mở lại được từ bộ nhớ đệm
    return { __raw: { type: a.mime, body: Buffer.from(a.du_lieu) } };
  });

  r.del('/api/danh-hieu/minh-chung/:id', { roles: ['bch', 'bgh'] }, ({ user, params }) => {
    const a = db.get('SELECT id, lop_id, hoc_ky FROM anh_minh_chung_dh WHERE id = ? AND da_xoa = 0', Number(params.id));
    if (!a) throw new HttpError(404, 'Không tìm thấy ảnh');
    db.run('UPDATE anh_minh_chung_dh SET da_xoa = 1 WHERE id = ?', a.id);
    ghiNhatKy(user, 'Xoá ảnh minh chứng lớp tiên tiến', `${a.lop_id} · HK${a.hoc_ky}`, `ảnh #${a.id}`);
    return { ok: true };
  });
}

module.exports = { register };
