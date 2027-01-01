'use strict';
// MODULE DANH MỤC & CẤU HÌNH: lớp, danh mục lỗi/điểm, tiêu chí GVCN, hằng số thi đua. Chỉ admin được sửa.
const db = require('../db');
const E = require('../engine');
const { HttpError } = require('../http');
const { ghiNhatKy, chuoi, batSo } = require('../tienich');

const SO = ['diem_goc', 'he_so_dai_tra', 'he_so_lop_chon', 'nhan_hoc_tap', 'diem_goc_ld', 'top_tien_tien', 'hk_tot_min', 'hl_a_min', 'hl_b_min',
  'xung_phong', 'khong_tham_gia', 'moc_hang_gvcn', 'buoc_hang_gvcn', 'tien_bac_chat_luong', 'nguong_muon_phe_binh', 'nguong_muon_kiem_diem', 'nguong_nghi_kp_phe_binh'];
const CHUOI = ['truong', 'nam_hoc'];
const GIO = ['han_nhap_gio', 'han_duyet_gio']; // hạn giờ HH:MM (1.23.0)
const BANG_GIAI = ['giai_lop', 'giai_gvcn'];
const SQL_LOI_MOI = 'INSERT INTO danh_muc_loi (ma,nhom,ten,diem,don_vi,kieu,tham_so,ghi_chu,muc_do,ky_luat,dien_thoai,phap_luat,thu_tu) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)'; // 1.89.0

function register(r) {
  r.get('/api/lop', { truc: true }, () => db.all('SELECT * FROM lop ORDER BY thu_tu'));

  /** Tên lớp: 2–12 ký tự, bỏ khoảng trắng, viết hoa; không trùng tên hay mã lớp khác. */
  const chuanTenLop = (v, boQuaId) => {
    const ten = chuoi(v, 12).replace(/\s+/g, '').toUpperCase();
    if (ten.length < 2) throw new HttpError(400, 'Tên lớp cần từ 2 ký tự (ví dụ 10A12)');
    if (!/^[0-9A-ZÀ-Ỹ_.\-]+$/.test(ten)) throw new HttpError(400, 'Tên lớp chỉ gồm chữ, số, dấu gạch ngang');
    if (db.get('SELECT 1 FROM lop WHERE (id = ? OR ten = ?) AND id <> ?', ten, ten, boQuaId || '')) throw new HttpError(400, `Đã có lớp ${ten}`);
    return ten;
  };
  /** Sắp lại thứ tự: theo khối, trong khối giữ thứ tự cũ, lớp mới nằm cuối khối. */
  const sapLaiThuTu = () => {
    db.all('SELECT id FROM lop ORDER BY khoi, thu_tu, id').forEach((l, i) => db.run('UPDATE lop SET thu_tu = ? WHERE id = ?', i + 1, l.id));
  };
  const BANG_THEO_LOP = ['hs', 'ghi_nhan', 'hoc_tap_tuan', 'ghi_de_tuan', 've_sinh', 'lao_dong', 'hoat_dong', 'gvcn_ghi', 'ket_qua_hk', 'chat_luong', 'diem_mon', 'khieu_nai'];

  r.post('/api/lop', { roles: [] }, ({ user, body }) => {
    const khoi = batSo(body.khoi, 'Khối', { min: 10, max: 12 });
    if (!Number.isInteger(khoi)) throw new HttpError(400, 'Khối chỉ là 10, 11 hoặc 12');
    const ten = chuanTenLop(body.ten);
    db.tx(() => {
      db.run('INSERT INTO lop (id,khoi,ten,nhom,lop_chon,si_so,thu_tu) VALUES (?,?,?,?,?,?,9999)', ten, khoi, ten, '', body.lop_chon ? 1 : 0, 0);
      sapLaiThuTu();
    });
    ghiNhatKy(user, 'Thêm lớp', ten, `khối ${khoi}`);
    return { ok: true, id: ten };
  });

  /** Đổi tên hiển thị của lớp. Mã nội bộ (và mã học sinh) giữ nguyên để dữ liệu cũ không bị mất. */
  r.put('/api/lop/:id/doi-ten', { roles: [] }, ({ user, params, body }) => {
    const l = db.get('SELECT * FROM lop WHERE id = ?', params.id);
    if (!l) throw new HttpError(404, 'Không tìm thấy lớp');
    const ten = chuanTenLop(body.ten, l.id);
    db.run('UPDATE lop SET ten = ? WHERE id = ?', ten, l.id);
    ghiNhatKy(user, 'Đổi tên lớp', l.id, `${l.ten} → ${ten}`);
    return { ok: true };
  });

  /** Xem lớp sắp xoá đang có bao nhiêu dữ liệu. */
  r.get('/api/lop/:id/du-lieu', { roles: [] }, ({ params }) => {
    const l = db.get('SELECT * FROM lop WHERE id = ?', params.id);
    if (!l) throw new HttpError(404, 'Không tìm thấy lớp');
    const dem = {}; for (const b of BANG_THEO_LOP) dem[b] = db.get(`SELECT COUNT(*) n FROM ${b} WHERE lop_id = ?`, l.id).n;
    return { lop: l.ten, so_hs: dem.hs, so_ghi_nhan: dem.ghi_nhan, so_dong_khac: Object.entries(dem).filter(([k]) => k !== 'hs' && k !== 'ghi_nhan').reduce((s, [, n]) => s + n, 0) };
  });

  /** Xoá lớp và toàn bộ dữ liệu của lớp. Phải gõ đúng tên lớp để xác nhận; tự sao lưu trước. */
  r.del('/api/lop/:id', { roles: [] }, ({ user, params, body }) => {
    const l = db.get('SELECT * FROM lop WHERE id = ?', params.id);
    if (!l) throw new HttpError(404, 'Không tìm thấy lớp');
    if (String(body.xac_nhan || '').trim().toUpperCase() !== l.ten) throw new HttpError(400, `Để xoá, hãy gõ đúng tên lớp: ${l.ten}`);
    const sl = require('./hethong').taoBanSaoLuu(`truoc-xoa-lop-${l.id}`);
    db.tx(() => {
      for (const b of BANG_THEO_LOP) db.run(`DELETE FROM ${b} WHERE lop_id = ?`, l.id);
      db.run('DELETE FROM phien WHERE nguoi_dung_id IN (SELECT id FROM nguoi_dung WHERE lop_id = ?)', l.id);
      db.run('DELETE FROM nguoi_dung WHERE lop_id = ?', l.id);
      db.run('UPDATE tuan SET lop_truc = NULL WHERE lop_truc = ?', l.id);
      db.run('DELETE FROM lop WHERE id = ?', l.id);
      sapLaiThuTu();
    });
    ghiNhatKy(user, 'Xoá lớp', l.id, `đã sao lưu ${sl.ten}`);
    return { ok: true, sao_luu: sl.ten };
  });

  r.put('/api/lop/:id', { roles: [] }, ({ user, params, body }) => {
    const l = db.get('SELECT * FROM lop WHERE id = ?', params.id);
    if (!l) throw new HttpError(404, 'Không tìm thấy lớp');
    const nhom = body.nhom === undefined ? l.nhom : chuoi(body.nhom, 1).toUpperCase();
    if (!['', 'A', 'B'].includes(nhom)) throw new HttpError(400, 'Nhóm chỉ là A, B hoặc để trống');
    db.run('UPDATE lop SET nhom = ?, lop_chon = ?, gvcn = ?, si_so = ? WHERE id = ?', nhom,
      body.lop_chon === undefined ? l.lop_chon : (body.lop_chon ? 1 : 0), chuoi(body.gvcn ?? l.gvcn, 80),
      body.si_so === undefined ? l.si_so : batSo(body.si_so, 'Sĩ số', { min: 0, max: 100 }), l.id);
    ghiNhatKy(user, 'Sửa thông tin lớp', l.id, body);
    return { ok: true };
  });

  r.get('/api/cau-hinh', { truc: true }, () => ({ ...require('../tienich').layHan(), ...E.layCauHinh() }));

  r.put('/api/cau-hinh', { roles: [] }, ({ user, body }) => {
    db.tx(() => {
      for (const [k, v] of Object.entries(body)) {
        let val;
        if (SO.includes(k)) val = batSo(v, k);
        else if (CHUOI.includes(k)) val = chuoi(v, 120);
        else if (GIO.includes(k)) { val = chuoi(v, 5); if (!/^([01]?\d|2[0-3]):[0-5]\d$/.test(val)) throw new HttpError(400, 'Giờ hạn phải dạng HH:MM, VD 17:00'); }
        else if (k === 'han_nhap_thu') val = batSo(v, 'Thứ của hạn nhập', { min: 2, max: 8 });
        else if (k === 'han_duyet_thu') { // 1.79.0: ngày hạn duyệt riêng (9 = thứ Hai tuần kế tiếp), không sớm hơn ngày hạn nhập
          val = batSo(v, 'Thứ của hạn duyệt', { min: 2, max: 9 });
          const nhapThu = Number(body.han_nhap_thu ?? require('../tienich').layHan().han_nhap_thu);
          if (val < nhapThu) throw new HttpError(400, 'Ngày hạn duyệt không được sớm hơn ngày hạn nhập');
        }
        else if (BANG_GIAI.includes(k)) {
          if (typeof v !== 'object' || !v) throw new HttpError(400, `${k} không hợp lệ`);
          val = {}; for (const g of ['nhat', 'nhi', 'ba', 'kk', 'nam', 'tren_tb']) val[g] = batSo(v[g] ?? (g === 'nam' ? (k === 'giai_lop' ? 3 : 0.5) : v[g]), `${k}.${g}`);
        } else if (k === 'quy_doi_gvcn') {
          if (!Array.isArray(v) || !v.length) throw new HttpError(400, 'Bảng quy đổi GVCN không hợp lệ');
          val = v.map((b) => ({ den: batSo(b.den, 'Hạng đến', { min: 1, max: 200 }), diem: batSo(b.diem, 'Điểm quy đổi') })).sort((a, b) => a.den - b.den);
        } else continue;
        db.run('INSERT INTO cau_hinh VALUES (?,?) ON CONFLICT(khoa) DO UPDATE SET gia_tri = excluded.gia_tri', k, JSON.stringify(val));
      }
    });
    ghiNhatKy(user, 'Sửa cấu hình thi đua', '', body);
    return E.layCauHinh();
  });

  r.get('/api/danh-muc-loi', { truc: true }, () => db.all('SELECT * FROM danh_muc_loi ORDER BY thu_tu'));

  r.put('/api/danh-muc-loi/:ma', { roles: [] }, ({ user, params, body }) => {
    const m = db.get('SELECT * FROM danh_muc_loi WHERE ma = ?', params.ma);
    if (!m) throw new HttpError(404, 'Không tìm thấy mục');
    let thamSo = m.tham_so;
    if (m.kieu === 'bac' && body.tham_so) {
      const t = body.tham_so; thamSo = JSON.stringify({ duoi5: batSo(t.duoi5, 'Dưới 5 HS', { min: 0 }), tu5: batSo(t.tu5, 'Từ 5 HS', { min: 0 }), ...(t.tu11 != null && t.tu11 !== '' ? { tu11: batSo(t.tu11, 'Từ 11 HS', { min: 0 }) } : {}) });
    }
    if (body.chi_truc !== undefined) db.run('UPDATE danh_muc_loi SET chi_truc = ? WHERE ma = ?', body.chi_truc ? 1 : 0, m.ma);
    db.run('UPDATE danh_muc_loi SET ten = ?, diem = ?, ghi_chu = ?, muc_do = ?, ky_luat = ?, dien_thoai = ?, phap_luat = ?, hoat_dong = ?, tham_so = ? WHERE ma = ?',
      chuoi(body.ten ?? m.ten, 300), body.diem === undefined || m.nhom === 'nenep_td' ? m.diem : batSo(body.diem, 'Điểm', { min: 0, max: 1000 }), chuoi(body.ghi_chu ?? m.ghi_chu, 500),
      body.muc_do === undefined ? m.muc_do : batSo(body.muc_do, 'Mức độ', { min: 1, max: 3 }),
      body.ky_luat === undefined ? m.ky_luat : (body.ky_luat ? 1 : 0), body.dien_thoai === undefined ? m.dien_thoai : (body.dien_thoai ? 1 : 0),
      body.phap_luat === undefined ? m.phap_luat : (body.phap_luat ? 1 : 0), body.hoat_dong === undefined ? m.hoat_dong : (body.hoat_dong ? 1 : 0), thamSo, m.ma);
    ghiNhatKy(user, 'Sửa danh mục lỗi/điểm', m.ma, body);
    return { ok: true };
  });

  // ── 1.89.0: THÊM LỖI / TIÊU CHÍ MỚI (khi quy chế trường đổi hoặc trường khác dùng) ──
  // Chỉ THÊM dòng mới với mã mới (TM01, TM02…), không sửa dòng cũ → điểm các tuần đã có giữ nguyên.
  // Lỗi mới tính theo đúng công thức chung (đơn: điểm × số lượng; theo bậc: dưới 5 / 5–10 / từ 11 HS).
  const NHOM_LOI = ['nenep_tru', 'nenep_cong', 'hoctap_tru', 'hoctap_cong'];
  r.post('/api/danh-muc-loi', { roles: [] }, ({ user, body }) => {
    const nhom = String(body.nhom || '');
    if (!NHOM_LOI.includes(nhom)) throw new HttpError(400, 'Chọn nhóm: nề nếp hay học tập, điểm trừ hay điểm cộng');
    const ten = chuoi(body.ten, 300);
    if (ten.length < 3) throw new HttpError(400, 'Cần nhập nội dung lỗi / việc tốt (ít nhất 3 ký tự)');
    const thuong = (s) => String(s).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
    if (db.all('SELECT ten FROM danh_muc_loi WHERE nhom = ?', nhom).some((x) => thuong(x.ten) === thuong(ten))) throw new HttpError(400, 'Nhóm này đã có mục cùng tên');
    const donVi = body.don_vi === 'lop' ? 'lop' : 'hs';
    const kieu = body.kieu === 'bac' ? 'bac' : 'don';
    let diem, thamSo = null;
    if (kieu === 'bac') {
      if (donVi !== 'hs') throw new HttpError(400, 'Kiểu "theo bậc" chỉ dùng cho lỗi tính theo học sinh');
      const t = body.tham_so || {};
      const ts = { duoi5: batSo(t.duoi5, 'Điểm mỗi HS khi dưới 5 HS', { min: 0, max: 1000 }), tu5: batSo(t.tu5, 'Điểm khi từ 5 HS', { min: 0, max: 1000 }) };
      if (nhom.endsWith('_tru') && t.tu11 != null && t.tu11 !== '') ts.tu11 = batSo(t.tu11, 'Điểm khi từ 11 HS', { min: 0, max: 1000 });
      if (!(ts.duoi5 > 0) || !(ts.tu5 > 0)) throw new HttpError(400, 'Điểm theo bậc phải lớn hơn 0');
      thamSo = JSON.stringify(ts); diem = ts.duoi5;
    } else {
      diem = batSo(body.diem, 'Điểm', { min: 0, max: 1000 });
      if (!(diem > 0)) throw new HttpError(400, 'Điểm phải lớn hơn 0 (dấu trừ hay cộng do nhóm quyết định)');
    }
    const so = db.all("SELECT ma FROM danh_muc_loi WHERE ma LIKE 'TM%'").map((x) => Number(x.ma.slice(2)) || 0);
    const ma = 'TM' + String(Math.max(0, ...so) + 1).padStart(2, '0');
    const tt = (db.get('SELECT MAX(thu_tu) n FROM danh_muc_loi').n || 0) + 1;
    db.tx(() => {
      db.run(SQL_LOI_MOI, ma, nhom, ten, diem, donVi, kieu, thamSo, chuoi(body.ghi_chu, 500), batSo(body.muc_do ?? 1, 'Mức độ', { min: 1, max: 3 }),
        body.ky_luat ? 1 : 0, body.dien_thoai ? 1 : 0, body.phap_luat ? 1 : 0, tt);
      db.run('UPDATE danh_muc_loi SET chi_truc = ? WHERE ma = ?', body.chi_truc ? 1 : 0, ma);
    });
    ghiNhatKy(user, 'Thêm lỗi/điểm mới', ma, `${nhom} · ${ten} · ${kieu === 'bac' ? thamSo : diem}`);
    return { ok: true, ma };
  });

  /** Xoá hẳn một mục ĐÃ THÊM (mã TM…) khi thêm nhầm — chỉ khi chưa từng được ghi ở đâu. Đã dùng rồi thì chỉ tắt (bỏ tích "Dùng"). */
  const loiDaDung = (ma) => db.get('SELECT COUNT(*) n FROM ghi_nhan WHERE ma_loi = ?', ma).n
    + (() => { try { return db.get('SELECT COUNT(*) n FROM bao_cao_lop WHERE dong LIKE ?', `%"${ma}"%`).n; } catch { return 0; } })(); // báo cáo cán sự đang lưu nháp/chờ duyệt
  r.del('/api/danh-muc-loi/:ma', { roles: [] }, ({ user, params }) => {
    const m = db.get('SELECT * FROM danh_muc_loi WHERE ma = ?', params.ma);
    if (!m) throw new HttpError(404, 'Không tìm thấy mục');
    if (!/^TM\d+$/.test(m.ma)) throw new HttpError(400, 'Mục có sẵn theo quy chế không xoá được; muốn ngừng dùng thì bỏ tích ở cột "Dùng"');
    if (loiDaDung(m.ma)) throw new HttpError(400, 'Mục này đã được ghi cho lớp nên không xoá được (để giữ đúng điểm cũ). Muốn ngừng dùng thì bỏ tích ở cột "Dùng"');
    db.run('DELETE FROM danh_muc_loi WHERE ma = ?', m.ma);
    ghiNhatKy(user, 'Xoá lỗi/điểm thêm nhầm', m.ma, m.ten);
    return { ok: true };
  });

  const THEO_DOI = ['BGH', 'Chuyên môn', 'Đoàn trường', 'Ban LĐ'];
  const LA_MA = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
  r.post('/api/tieu-chi-gvcn', { roles: [] }, ({ user, body }) => {
    const ten = chuoi(body.ten, 300);
    if (ten.length < 3) throw new HttpError(400, 'Cần nhập nội dung tiêu chí (ít nhất 3 ký tự)');
    const diem = batSo(body.diem, 'Điểm', { min: -500, max: 500 });
    if (!diem) throw new HttpError(400, 'Điểm khác 0: số âm là trừ, số dương là cộng');
    const theoDoi = String(body.theo_doi || '');
    if (!THEO_DOI.includes(theoDoi)) throw new HttpError(400, 'Chọn bộ phận theo dõi');
    const dsMuc = [...new Set(db.all('SELECT muc FROM tieu_chi_gvcn ORDER BY thu_tu').map((x) => x.muc))];
    const soLaMa = (muc) => String(muc).split('.')[0].trim();
    let muc = chuoi(body.muc, 120); let tienTo;
    if (dsMuc.includes(muc)) tienTo = soLaMa(muc);
    else {
      const tenMuc = chuoi(body.muc_moi, 100).replace(/^[IVXLC]+\.\s*/, '');
      if (tenMuc.length < 3) throw new HttpError(400, 'Chọn mục có sẵn hoặc nhập tên mục mới');
      const daDung = new Set(dsMuc.map(soLaMa));
      tienTo = LA_MA.find((x) => !daDung.has(x));
      if (!tienTo) throw new HttpError(400, 'Đã đủ số mục tối đa');
      muc = `${tienTo}. ${tenMuc}`;
    }
    const daCo = new Set(db.all('SELECT ma FROM tieu_chi_gvcn').map((x) => x.ma));
    let n = 1; while (daCo.has(`${tienTo}.${n}`)) n++;
    const ma = `${tienTo}.${n}`;
    const thuong = (s) => String(s).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
    if (db.all('SELECT ten FROM tieu_chi_gvcn WHERE muc = ?', muc).some((x) => thuong(x.ten) === thuong(ten))) throw new HttpError(400, 'Mục này đã có tiêu chí cùng tên');
    const tt = (db.get('SELECT MAX(thu_tu) n FROM tieu_chi_gvcn').n || 0) + 1;
    db.run('INSERT INTO tieu_chi_gvcn (ma,muc,ten,diem,theo_doi,cam_quy_doi,tu_dong,thu_tu,hoat_dong) VALUES (?,?,?,?,?,?,0,?,1)', ma, muc, ten, diem, theoDoi, body.cam_quy_doi ? 1 : 0, tt);
    db.run("INSERT INTO cau_hinh VALUES ('tc_gvcn_them', ?) ON CONFLICT(khoa) DO UPDATE SET gia_tri = excluded.gia_tri",
      JSON.stringify([...new Set([...(JSON.parse(db.get("SELECT gia_tri FROM cau_hinh WHERE khoa = 'tc_gvcn_them'")?.gia_tri || '[]')), ma])]));
    ghiNhatKy(user, 'Thêm tiêu chí GVCN', ma, `${muc} · ${ten} · ${diem}`);
    return { ok: true, ma };
  });

  const tcThem = () => JSON.parse(db.get("SELECT gia_tri FROM cau_hinh WHERE khoa = 'tc_gvcn_them'")?.gia_tri || '[]');
  r.del('/api/tieu-chi-gvcn/:ma', { roles: [] }, ({ user, params }) => {
    const t = db.get('SELECT * FROM tieu_chi_gvcn WHERE ma = ?', params.ma);
    if (!t) throw new HttpError(404, 'Không tìm thấy tiêu chí');
    if (!tcThem().includes(t.ma)) throw new HttpError(400, 'Tiêu chí có sẵn theo quy chế không xoá được; muốn ngừng dùng thì bỏ tích ở cột "Dùng"');
    if (db.get('SELECT COUNT(*) n FROM gvcn_ghi WHERE ma_tieu_chi = ?', t.ma).n) throw new HttpError(400, 'Tiêu chí này đã được ghi điểm nên không xoá được. Muốn ngừng dùng thì bỏ tích ở cột "Dùng"');
    db.tx(() => {
      db.run('DELETE FROM tieu_chi_gvcn WHERE ma = ?', t.ma);
      db.run("UPDATE cau_hinh SET gia_tri = ? WHERE khoa = 'tc_gvcn_them'", JSON.stringify(tcThem().filter((x) => x !== t.ma)));
    });
    ghiNhatKy(user, 'Xoá tiêu chí GVCN thêm nhầm', t.ma, t.ten);
    return { ok: true };
  });

  r.get('/api/tieu-chi-gvcn', { truc: true }, () => {
    const them = new Set(tcThem());
    return db.all('SELECT * FROM tieu_chi_gvcn ORDER BY thu_tu').map((t) => (them.has(t.ma) ? { ...t, them_moi: 1 } : t));
  });

  r.put('/api/tieu-chi-gvcn/:ma', { roles: [] }, ({ user, params, body }) => {
    const m = db.get('SELECT * FROM tieu_chi_gvcn WHERE ma = ?', params.ma);
    if (!m) throw new HttpError(404, 'Không tìm thấy tiêu chí');
    db.run('UPDATE tieu_chi_gvcn SET ten = ?, diem = ?, hoat_dong = ? WHERE ma = ?', chuoi(body.ten ?? m.ten, 300),
      body.diem === undefined ? m.diem : batSo(body.diem, 'Điểm', { min: -500, max: 500 }), body.hoat_dong === undefined ? m.hoat_dong : (body.hoat_dong ? 1 : 0), m.ma);
    ghiNhatKy(user, 'Sửa tiêu chí GVCN', m.ma, body);
    return { ok: true };
  });
}

module.exports = { register };
