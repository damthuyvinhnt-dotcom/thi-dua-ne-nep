'use strict';
// MODULE CÔNG KHAI (không cần đăng nhập): bảng xếp hạng lớp cho học sinh, phụ huynh; tra cứu vi phạm cá nhân bằng Mã HS + mã tra cứu.
const db = require('../db');
const A = require('../auth');
const E = require('../engine');
const { HttpError } = require('../http');
const { chuoi } = require('../tienich');
const { goiYXuLy } = require('../goiyxuly');
const PHIEN_BAN = require('../../package.json').version;

/** Chỉ dùng các tuần đã công bố. */
const tuanCongBo = () => db.all('SELECT id, so_tuan, hoc_ky, tu_ngay, den_ngay, lop_truc FROM tuan WHERE cong_bo = 1 AND tinh_diem = 1 ORDER BY so_tuan DESC');

/** Rút gọn kết quả xếp hạng: học sinh chỉ cần thấy điểm và hạng, không thấy tên GVCN hay chi tiết nội bộ. */
const rutGon = (x) => ({ lop_id: x.lop_id, ten: x.ten, khoi: x.khoi, nenep: x.nenep, hoctap: x.hoctap, tong: x.tong, hang_khoi: x.hang_khoi, hang_nenep: x.hang_nenep, hang_hoctap: x.hang_hoctap, la_lop_truc: x.la_lop_truc });

/** Chuẩn mã học sinh: bỏ khoảng trắng, dấu nháy, ="…", ký tự vô hình; gạch ngang lạ → "-"; viết hoa. */
const chuanMa = (v) => String(v ?? '').normalize('NFKC').replace(/[‐-―−]/g, '-').replace(/[^0-9A-Za-z-]/g, '').toUpperCase().slice(0, 30);

/** So mã tra cứu. Excel hay xoá số 0 ở đầu (001234 → 1234) nên gõ thiếu thì thử thêm số 0 cho đủ 6 số. */
function khopPin(nhap, bam) {
  // 1.71.4: tệp mã ghi dạng ="123456" (để Excel giữ số 0); mở bằng WPS/Notepad rồi chép thì dính cả ="…". Chỉ lấy các chữ số.
  const p = String(nhap || '').replace(/\D+/g, '');
  if (A.kiemMatKhau(p, bam)) return true;
  return /^\d{1,5}$/.test(p) && A.kiemMatKhau(p.padStart(6, '0'), bam);
}

function register(r) {
  r.get('/api/cong-khai/thong-tin', { public: true }, () => {
    const cfg = E.layCauHinh();
    return {
      truong: cfg.truong, nam_hoc: cfg.nam_hoc, tuan: tuanCongBo(),
      thong_bao: db.all('SELECT id, tieu_de, noi_dung, ghim, luc FROM thong_bao WHERE da_xoa = 0 ORDER BY ghim DESC, id DESC LIMIT 8')
        .map((t) => ({ ...t, anh: db.all('SELECT id FROM anh_thong_bao WHERE thong_bao_id = ? ORDER BY thu_tu, id', t.id).map((a) => a.id) })),
    };
  });
  // 1.85.0: ảnh kèm thông báo — công khai như chính thông báo (chỉ ảnh của thông báo đang hiển thị).
  r.get('/api/cong-khai/thong-bao-anh/:id', { public: true }, ({ params }) => {
    const a = db.get('SELECT a.mime, a.du_lieu FROM anh_thong_bao a JOIN thong_bao t ON t.id = a.thong_bao_id WHERE a.id = ? AND t.da_xoa = 0', Number(params.id));
    if (!a) throw new HttpError(404, 'Không tìm thấy ảnh (thông báo có thể đã được gỡ)');
    return { __raw: { type: a.mime, body: Buffer.from(a.du_lieu) } };
  });

  r.get('/api/cong-khai/lop-ds', { public: true }, () => db.all('SELECT id, ten, khoi FROM lop ORDER BY thu_tu'));
  r.get('/api/cong-khai/cau-hinh', { public: true }, () => {
    const c = E.layCauHinh();
    // Kèm các thông số cách tính điểm (công khai trong trang Hướng dẫn cho học sinh); không có thông tin riêng tư.
    const QUY_TAC = ['diem_goc', 'he_so_dai_tra', 'he_so_lop_chon', 'nhan_hoc_tap', 'hk_tot_min', 'hl_a_min', 'hl_b_min', 'xung_phong', 'khong_tham_gia', 'giai_lop', 'moc_hang_gvcn', 'buoc_hang_gvcn', 'nguong_muon_phe_binh', 'nguong_muon_kiem_diem', 'nguong_nghi_kp_phe_binh'];
    const qt = Object.fromEntries(QUY_TAC.filter((k) => c[k] !== undefined).map((k) => [k, c[k]]));
    const han = require('../tienich').layHan(); // giờ hạn nhập / duyệt (1.23.0) — để trang Hướng dẫn, trang cán sự hiện đúng
    return { ...qt, ...han, ...Object.fromEntries(['han_nhap_thu', 'han_nhap_gio', 'han_duyet_gio'].filter((k) => c[k] !== undefined).map((k) => [k, c[k]])), truong: c.truong, nam_hoc: c.nam_hoc, top_tien_tien: c.top_tien_tien, phien_ban: PHIEN_BAN, ban_dung: require('../banmoi').maBan() };
  });

  // Tiêu chí thi đua các lớp để học sinh, giáo viên xem (chỉ mục đang dùng; không có thông tin riêng tư)
  r.get('/api/cong-khai/tieu-chi-lop', { public: true }, () => {
    const c = E.layCauHinh();
    const KHOA = ['truong', 'nam_hoc', 'diem_goc', 'he_so_dai_tra', 'he_so_lop_chon', 'nhan_hoc_tap', 'giai_lop', 'xung_phong', 'khong_tham_gia', 'top_tien_tien', 'hk_tot_min', 'hl_a_min', 'hl_b_min'];
    return {
      cau_hinh: Object.fromEntries(KHOA.map((k) => [k, c[k]])),
      muc: db.all('SELECT nhom, ten, diem, kieu, don_vi, tham_so, ghi_chu FROM danh_muc_loi WHERE hoat_dong = 1 ORDER BY thu_tu'),
      lop_chon: db.all('SELECT ten FROM lop WHERE lop_chon = 1 ORDER BY thu_tu').map((l) => l.ten),
    };
  });

  r.get('/api/cong-khai/xep-hang-tuan', { public: true }, ({ query }) => {
    const ds = tuanCongBo();
    const t = query.tuan_id ? ds.find((x) => String(x.id) === String(query.tuan_id)) : ds[0];
    if (!t) return { tuan: null, ds: [] };
    const kq = E.tinhTuan(t.id);
    return { tuan: t, ds: kq.ds.map(rutGon) };
  });

  r.get('/api/cong-khai/xep-hang-ky', { public: true }, ({ query }) => {
    const hk = Number(query.hoc_ky) === 2 ? 2 : 1;
    const kq = E.tinhKy(hk, true);
    return { hoc_ky: hk, so_tuan: kq.so_tuan, ds: kq.ds.map((x) => ({ lop_id: x.lop_id, ten: x.ten, khoi: x.khoi, tong: x.tong, hang_khoi: x.hang_khoi })) };
  });

  r.get('/api/cong-khai/xep-hang-thang', { public: true }, ({ query }) => {
    const thang = /^\d{4}-\d{2}$/.test(query.thang || '') ? query.thang : null;
    if (!thang) throw new HttpError(400, 'Tháng không hợp lệ');
    const kq = E.tinhThang(thang, true);
    return { thang, so_tuan: kq.so_tuan, ds: kq.ds.map((x) => ({ lop_id: x.lop_id, ten: x.ten, khoi: x.khoi, tong: x.tong, hang_khoi: x.hang_khoi })) };
  });

  /** Trang của 1 lớp: điểm từng tuần đã công bố + các điểm trừ cấp lớp (không nêu tên học sinh). */
  r.get('/api/cong-khai/lop/:id', { public: true }, ({ params }) => {
    const l = db.get('SELECT id, ten, khoi FROM lop WHERE id = ?', params.id);
    if (!l) throw new HttpError(404, 'Không có lớp này');
    const tuans = tuanCongBo().reverse();
    const ctx = { cfg: E.layCauHinh(), rules: E.layQuyTac(), lops: E.dsLop() };
    const tungTuan = tuans.map((t) => {
      const kq = E.tinhTuan(t.id, ctx); const x = kq.ds.find((d) => d.lop_id === l.id);
      return {
        so_tuan: t.so_tuan, tu_ngay: t.tu_ngay, den_ngay: t.den_ngay, nenep: x.nenep, hoctap: x.hoctap, tong: x.tong, hang_khoi: x.hang_khoi, la_lop_truc: x.la_lop_truc,
        tru_lop: x.nenep_ct.chi_tiet.filter((c) => c.diem < 0).map((c) => ({ ten: c.ten, so_luong: c.so_luong, diem: c.diem })),
      };
    });
    return { lop: l, tung_tuan: tungTuan };
  });

  /** Học sinh tự đổi mã tra cứu sang mã dễ nhớ (4–6 số). Phải đúng Mã HS + mã hiện tại. Chặn mã dễ đoán. */
  r.post('/api/cong-khai/doi-ma-tra-cuu', { public: true }, ({ body, ip }) => {
    const ma = chuanMa(body.ma);
    const khoa = `hs|${ip}`;
    A.kiemTraKhoa(khoa, 8, 10);
    const h = db.get('SELECT * FROM hs WHERE ma = ? AND hoat_dong = 1', ma);
    if (!h || !h.pin || !khopPin(body.pin, h.pin)) {
      A.ghiThatBai(khoa, 10);
      throw new HttpError(401, 'Mã học sinh hoặc mã tra cứu hiện tại chưa đúng.');
    }
    A.xoaThatBai(khoa);
    const moi = String(body.pin_moi || '');
    if (!/^\d{4,6}$/.test(moi)) throw new HttpError(400, 'Mã mới gồm 4 đến 6 chữ số.');
    const stt = Number((ma.split('-').pop() || '').replace(/\D/g, ''));
    const day = '01234567890123456789876543210987654321';
    if (/^(\d)\1+$/.test(moi) || day.includes(moi) || Number(moi) === stt) {
      throw new HttpError(400, 'Mã này quá dễ đoán (số lặp, số liền nhau hoặc trùng số thứ tự). Em chọn mã khác, ví dụ ngày tháng sinh nhật.');
    }
    db.run('UPDATE hs SET pin = ? WHERE ma = ?', A.bamMatKhau(moi), h.ma);
    return { ok: true };
  });

  /** Học sinh tự tra cứu: Mã HS + mã tra cứu (6 số do GVCN phát, hoặc mã em tự đổi). Chỉ thấy dữ liệu của chính mình. */
  r.post('/api/cong-khai/tra-cuu-hs', { public: true }, ({ body, ip }) => {
    const ma = chuanMa(body.ma);
    const khoa = `hs|${ip}`;
    A.kiemTraKhoa(khoa, 8, 10);
    const h = db.get('SELECT * FROM hs WHERE ma = ? AND hoat_dong = 1', ma);
    if (!h || !h.pin || !khopPin(body.pin, h.pin)) {
      A.ghiThatBai(khoa, 10);
      throw new HttpError(401, 'Mã học sinh hoặc mã tra cứu chưa đúng. Nhờ GVCN kiểm tra lại giúp em nhé.');
    }
    A.xoaThatBai(khoa);
    const tuans = tuanCongBo();
    const ghi = db.all(`SELECT g.id, CASE WHEN g.ngay_chua_ro = 1 THEN '' ELSE g.ngay END AS ngay, g.ghi_chu, g.ma_loi, g.so_luong, d.ten, d.diem AS diem_don, d.muc_do, d.nhom, t.so_tuan
      FROM ghi_nhan g JOIN danh_muc_loi d ON d.ma = g.ma_loi JOIN tuan t ON t.id = g.tuan_id
      WHERE g.hs_ma = ? AND g.da_xoa = 0 AND t.cong_bo = 1 ORDER BY g.ngay DESC, g.id DESC`, h.ma);
    const lop = db.get('SELECT ten FROM lop WHERE id = ?', h.lop_id);
    let xepHang = null;
    if (tuans.length) {
      const kq = E.tinhTuan(tuans[0].id); const x = kq.ds.find((d) => d.lop_id === h.lop_id);
      xepHang = { so_tuan: tuans[0].so_tuan, lop: lop.ten, tong: x.tong, hang_khoi: x.hang_khoi, tong_lop_khoi: kq.ds.filter((d) => d.khoi === x.khoi).length };
    }
    // 1.71.6 (chị yêu cầu 03/12/2026): điểm + hạng của lớp và lỗi / việc tốt của em TỪNG TUẦN đã công bố (trước chỉ thấy hạng tuần mới nhất)
    const ctx = { cfg: E.layCauHinh(), rules: E.layQuyTac(), lops: E.dsLop() };
    const tungTuan = tuans.map((t) => {
      const kq = E.tinhTuan(t.id, ctx); const x = kq.ds.find((d) => d.lop_id === h.lop_id);
      const cua = ghi.filter((g) => g.so_tuan === t.so_tuan);
      const phep = cua.filter((g) => g.ma_loi === 'NGHI_CP'); // 1.114.0 (sếp yêu cầu 01/01/2027): báo em số buổi nghỉ học có phép, không phải lỗi
      return {
        so_tuan: t.so_tuan, tu_ngay: t.tu_ngay, den_ngay: t.den_ngay,
        tong: x ? x.tong : null, hang_khoi: x ? x.hang_khoi : null, tong_lop_khoi: x ? kq.ds.filter((d) => d.khoi === x.khoi).length : null, la_lop_truc: !!(x && x.la_lop_truc),
        loi: cua.filter((g) => g.nhom.endsWith('_tru')), tot: cua.filter((g) => g.nhom.endsWith('_cong')),
        nghi_phep: { so_buoi: phep.reduce((a, g) => a + Number(g.so_luong || 1), 0), ngay: [...new Set(phep.map((g) => g.ngay).filter(Boolean))].sort() },
      };
    });
    return {
      ma: h.ma, ho_ten: h.ho_ten || '', lop: lop.ten, xep_hang: xepHang, tung_tuan: tungTuan,
      vi_pham: ghi.filter((g) => g.nhom.endsWith('_tru')),
      viec_tot: ghi.filter((g) => g.nhom.endsWith('_cong')),
      goi_y: goiYXuLy(h.ma, true),
    };
  });
}

module.exports = { register };
