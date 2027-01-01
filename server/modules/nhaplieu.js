'use strict';
// MODULE NHẬP LIỆU TUẦN: nề nếp, học tập (sổ đầu bài, giờ học), vệ sinh – bảo vệ CSVC, ghi đè điểm tuần.
const db = require('../db');
const { HttpError } = require('../http');
const { ghiNhatKy, kiemTraNhapTuan, layTuan, bat, batLop, batSo, batNgay, chuoi, batNhiemVu, homNay } = require('../tienich');

const { xetTrungDienThoai, hoiDienThoai, nhacDienThoaiLop } = require('../trungdienthoai');

/** 1.102.0 (sếp chốt 23/12/2026): BCH ghi thẳng học tập, giờ học = bỏ qua bước duyệt → chỉ đ/c được giao "Duyệt thi đua tuần" (chưa giao ai thì mọi BCH như cũ). Nề nếp không đổi. */
const batGhiHocTap = (user, nhom) => { if (user.vai_tro === 'bch' && String(nhom || '').startsWith('hoctap')) batNhiemVu(user, 'duyet', ['bch']); };
const NHOM = { nenep: ['nenep_tru', 'nenep_cong', 'nenep_td'], hoctap: ['hoctap_tru', 'hoctap_cong'] };
// Từ 1.23.0 (sếp chốt 07/11/2026): HỌC TẬP do từng lớp tự nhập (cán sự) → BCH duyệt; lớp trực tuần chỉ nhập NỀ NẾP các lớp.
const chanHocTapLopTruc = (user, nhom) => {
  if (user.vai_tro === 'gvcn' && String(nhom || '').startsWith('hoctap')) throw new HttpError(403, 'Từ bản 1.23.0, học tập do cán sự từng lớp tự nhập kèm ảnh sổ đầu bài. Lớp trực tuần chỉ nhập nề nếp và bấm "Kiểm tra" ở mục Kiểm tra học tập các lớp.');
};
// 1.99.0 (sếp chốt 22/12/2026): số giờ học là SỐ NGUYÊN, cùng quy tắc ở mọi lối nhập
const batGio = (v, ten) => { const n = batSo(v, ten, { min: 0, max: 80 }); if (!Number.isInteger(n)) throw new HttpError(400, `${ten} đang ghi ${String(n).replace('.', ',')}: số giờ phải là số nguyên`); return n; };
// 1.96.0: cùng một quy tắc cho mọi lối nhập (cán sự, lớp trực, BCH): số lượt là số nguyên từ 1; ngày chưa đến thì chưa nhập
const batLuot = (v, ten, max = 500) => { const n = batSo(v, ten, { min: 1, max }); if (!Number.isInteger(n)) throw new HttpError(400, `${ten} phải là số nguyên`); return n; };
const batLoiLopTruc = (rule, tuan, lop) => { if (rule.ma === 'KHONG_HT_TRUC' && tuan.lop_truc && tuan.lop_truc !== lop.id) throw new HttpError(400, `Lỗi này chỉ áp dụng cho lớp trực tuần (${tuan.lop_truc})`); };
const xemTen = (u, lopId) => u.vai_tro !== 'gvcn' || u.lop_id === lopId;

function quyenXemLop(user, tuan, lopId) {
  if (user.vai_tro !== 'gvcn') return true;
  return user.lop_id === lopId || (!!user.can_su && tuan && tuan.lop_truc === user.lop_id); // GVCN chỉ xem lớp mình; lớp trực = cán sự
}

function register(r) {
/** Ngày ghi nhận: để trống = bảng tổng hợp không ghi rõ ngày → lưu tạm ngày đầu tuần và đánh dấu chưa rõ (không hiển thị ngày). */
  const layNgay = (raw, tuan, ten) => {
    if (raw == null || String(raw).trim() === '') return { ngay: tuan.tu_ngay, chuaRo: 1 };
    const ngay = batNgay(raw, ten);
    if (ngay < tuan.tu_ngay || ngay > tuan.den_ngay) throw new HttpError(400, `Ngày ${ngay} nằm ngoài tuần ${tuan.so_tuan} (${tuan.tu_ngay} → ${tuan.den_ngay})`);
    if (ngay > homNay()) throw new HttpError(400, `Ngày ${ngay.split('-').reverse().join('/')} chưa đến, đến ngày nào nhập ngày đó.`);
    return { ngay, chuaRo: 0 };
  };

  r.get('/api/ghi-nhan', { truc: true }, ({ user, query }) => {
    const tuan = bat(layTuan(query.tuan_id), query.tuan_id);
    const dk = ['g.tuan_id = ?', 'g.da_xoa = 0']; const p = [tuan.id];
    if (query.lop_id) { dk.push('g.lop_id = ?'); p.push(query.lop_id); }
    if (query.nhom && NHOM[query.nhom]) dk.push(`d.nhom IN ('${NHOM[query.nhom].join("','")}')`);
    const ds = db.all(`SELECT g.*, d.ten, d.nhom, d.don_vi, d.kieu, d.diem AS diem_don, h.ho_ten AS hs_ten, n.ho_ten AS nguoi_ghi_ten
      FROM ghi_nhan g JOIN danh_muc_loi d ON d.ma = g.ma_loi LEFT JOIN hs h ON h.ma = g.hs_ma LEFT JOIN nguoi_dung n ON n.id = g.nguoi_ghi
      WHERE ${dk.join(' AND ')} ORDER BY g.ngay DESC, g.id DESC`, ...p);
    const lopTruc = user.vai_tro === 'gvcn' && !!user.can_su && tuan.lop_truc === user.lop_id; // 1.80.0: lớp trực thấy tên trong tuần mình trực
    return ds.filter((g) => quyenXemLop(user, tuan, g.lop_id)).map((g) => (lopTruc || xemTen(user, g.lop_id) ? g : { ...g, hs_ten: null }));
  });

  r.post('/api/ghi-nhan', { truc: true }, ({ user, body }) => {
    const tuan = bat(layTuan(body.tuan_id), body.tuan_id);
    kiemTraNhapTuan(user, tuan, body.nhap_bu);
    const lop = batLop(body.lop_id);
    const rule = db.get('SELECT * FROM danh_muc_loi WHERE ma = ? AND hoat_dong = 1', body.ma_loi);
    if (!rule || rule.kieu === 'tu_dong' || rule.kieu === 'gio') throw new HttpError(400, 'Mục này không nhập trực tiếp (hệ thống tự tính hoặc nhập ở bảng giờ học)');
    chanHocTapLopTruc(user, rule.nhom); batGhiHocTap(user, rule.nhom);
    const { ngay, chuaRo } = layNgay(body.ngay, tuan, 'Ngày vi phạm/ghi nhận');
    const hsMa = chuoi(body.hs_ma, 30) || null;
    // có mã học sinh: số lượng = số LƯỢT của em đó (tối đa 50, như bảng tích của cán sự)
    const soLuong = batLuot(body.so_luong ?? 1, hsMa ? 'Số lượt của một học sinh (tối đa 50)' : 'Số lượng', hsMa ? 50 : 500);
    let nhac;
    if (hsMa) {
      const h = db.get('SELECT lop_id FROM hs WHERE ma = ? AND hoat_dong = 1', hsMa);
      if (!h) throw new HttpError(400, `Mã học sinh "${hsMa}" chưa có trong danh sách`);
      if (h.lop_id !== lop.id) throw new HttpError(400, `Học sinh ${hsMa} thuộc lớp ${h.lop_id}, không phải lớp ${lop.id}`);
      if (!chuaRo && !body.cho_phep_trung && db.get('SELECT 1 FROM ghi_nhan WHERE tuan_id=? AND ma_loi=? AND hs_ma=? AND ngay=? AND da_xoa=0', tuan.id, rule.ma, hsMa, ngay))
        throw new HttpError(409, `Đã ghi lỗi "${rule.ten}" cho học sinh ${hsMa} trong ngày ${ngay}. Nếu là lần thứ hai trong ngày (sáng/chiều), tick "cho phép ghi trùng".`);
      const dt = xetTrungDienThoai(tuan.id, hsMa, rule.ma, ngay, chuaRo); // "cho phép ghi trùng" không thay cho câu hỏi này
      if (dt.hoi && !body.dien_thoai_lan_khac) hoiDienThoai([dt.hoi]); // 1.97.0: hỏi lại
      nhac = dt.nhac;
    }
    batLoiLopTruc(rule, tuan, lop);
    nhac = nhac || nhacDienThoaiLop(tuan.id, lop.id, hsMa, rule.ma);
    // 1.96.0: dòng không so trùng chính xác được (không tên, hoặc không rõ ngày) mà nội dung này đã có trong tuần (người khác / lối nhập khác ghi) → nhắc
    if (!nhac && !body.cho_phep_trung) {
      const co = db.get(`SELECT COALESCE(SUM(so_luong),0) n FROM ghi_nhan WHERE tuan_id=? AND lop_id=? AND ma_loi=? AND da_xoa=0 ${hsMa ? 'AND (hs_ma IS NULL OR (hs_ma = ? AND (ngay_chua_ro = 1 OR ? = 1)))' : ''}`, tuan.id, lop.id, rule.ma, ...(hsMa ? [hsMa, chuaRo] : [])).n;
      if (co) nhac = `Đã lưu, nhưng tuần này trước đó đã có ${co} lượt "${rule.ten}" của ${hsMa || `lớp ${lop.id}`}. Nếu là cùng một lần thì xoá bớt một dòng để khỏi tính hai lần.`;
    }
    let info;
    db.tx(() => {
      // có mã học sinh: mỗi lượt một dòng (so_luong 1), giống khi duyệt báo cáo của cán sự
      for (let i = 0; i < (hsMa ? soLuong : 1); i++) info = db.run('INSERT INTO ghi_nhan (tuan_id,lop_id,ma_loi,so_luong,hs_ma,ngay,ghi_chu,nguoi_ghi,ngay_chua_ro) VALUES (?,?,?,?,?,?,?,?,?)',
        tuan.id, lop.id, rule.ma, hsMa ? 1 : soLuong, hsMa, ngay, chuoi(body.ghi_chu, 300), user.id, chuaRo);
    });
    ghiNhatKy(user, 'Ghi nhận', `Tuần ${tuan.so_tuan} · ${lop.id}`, `${rule.ten} ×${soLuong}${hsMa ? ' · ' + hsMa : ''}${body.dien_thoai_lan_khac ? ' · xác nhận lần khác' : ''}`);
    return { id: Number(info.lastInsertRowid), nhac: nhac || undefined };
  });

  // Nhập cả lô từ bảng tổng hợp nề nếp của tuần (ảnh/giấy): mỗi dòng = một lớp + một lỗi + số học sinh. Một dòng sai thì cả lô không ghi.
  r.post('/api/ghi-nhan/lo', { truc: true }, ({ user, body }) => {
    const tuan = bat(layTuan(body.tuan_id), body.tuan_id);
    kiemTraNhapTuan(user, tuan, body.nhap_bu);
    const { ngay, chuaRo } = layNgay(body.ngay, tuan, 'Ngày ghi nhận');
    const dong = Array.isArray(body.dong) ? body.dong : [];
    if (!dong.length || dong.length > 400) throw new HttpError(400, 'Lô ghi nhận trống hoặc quá lớn (tối đa 400 dòng)');
    const hocTap = body.nhom === 'hoctap'; // bảng lỗi / điểm tốt học tập; mặc định là bảng tổng hợp nề nếp
    if (hocTap) { chanHocTapLopTruc(user, 'hoctap'); batGhiHocTap(user, 'hoctap'); }
    const nhan = hocTap ? `Từ bảng học tập tuần ${tuan.so_tuan}` : `Từ bảng tổng hợp nề nếp tuần ${tuan.so_tuan}`;
    const anhId = !hocTap && body.anh_id ? Number(body.anh_id) : null;
    const batAnh = (id) => { if (id && !db.get('SELECT 1 FROM anh_nen_nep WHERE id = ? AND tuan_id = ? AND da_xoa = 0', id, tuan.id)) throw new HttpError(400, 'Ảnh không thuộc tuần này hoặc đã bị huỷ'); return id || null; };
    batAnh(anhId);
    // 1.79.2 (sếp báo 12/12/2026: lớp trực lưu lại bảng thì khối 12 không vào): thay_the = LƯU / CẬP NHẬT bảng tổng hợp nề nếp —
    // ô (lớp, lỗi) đã lưu từ bảng tổng hợp tuần này thì thay bằng số mới thay vì báo trùng. Cả 3 khối gửi một lần, lưu trọn hoặc không lưu gì.
    const thayThe = !hocTap && !!body.thay_the;
    const cuThay = [];
    const nhac = []; const hoiDt = [];
    const ds = dong.map((d, i) => {
      const lop = batLop(d.lop_id);
      const rule = db.get(`SELECT * FROM danh_muc_loi WHERE ma = ? AND hoat_dong = 1 AND nhom IN (${hocTap ? "'hoctap_tru','hoctap_cong'" : "'nenep_tru','nenep_td'"})`, d.ma_loi);
      if (!rule || rule.kieu === 'tu_dong' || rule.kieu === 'gio') throw new HttpError(400, `Dòng ${i + 1}: lỗi "${d.ma_loi}" không nhập được theo lô`);
      batLoiLopTruc(rule, tuan, lop);
      // Gắn với học sinh bằng MÃ: "stt" là số thứ tự trong lớp (5 → 10A2-05). Không cần tên học sinh.
      let stt = Array.isArray(d.stt) ? d.stt.map(Number) : [];
      if (stt.length) {
        if (rule.don_vi !== 'hs') throw new HttpError(400, `Dòng ${i + 1}: "${rule.ten}" tính cho cả lớp, không gắn mã học sinh được`);
        if (stt.some((n) => !Number.isInteger(n) || n < 1 || n > 99)) throw new HttpError(400, `Dòng ${i + 1} (${lop.id}): số thứ tự học sinh phải là số nguyên từ 1 đến 99`);
        stt = [...new Set(stt)];
      }
      const maHs = stt.map((n) => `${lop.id}-${String(n).padStart(2, '0')}`);
      const sl = maHs.length ? maHs.length : batLuot(d.so_luong, `Số lượng dòng ${i + 1}`);
      for (const m of maHs) {
        if (db.get('SELECT 1 FROM hs WHERE ma = ? AND hoat_dong = 0', m)) throw new HttpError(400, `Học sinh ${m} đã thôi học / chuyển lớp, không ghi được. Kiểm tra lại số thứ tự.`);
        const dt = xetTrungDienThoai(tuan.id, m, rule.ma, ngay, chuaRo);
        if (dt.hoi) hoiDt.push(dt.hoi);
        if (dt.nhac) nhac.push(dt.nhac);
      }
      const nl = nhacDienThoaiLop(tuan.id, lop.id, maHs[0] || null, rule.ma); if (nl) nhac.push(nl);
      if (thayThe) {
        const cu = db.all('SELECT id, nguoi_ghi FROM ghi_nhan WHERE tuan_id=? AND lop_id=? AND ma_loi=? AND ghi_chu LIKE ? AND da_xoa=0', tuan.id, lop.id, rule.ma, `${nhan}%`);
        if (user.vai_tro === 'gvcn' && cu.some((g) => g.nguoi_ghi != null && g.nguoi_ghi !== user.id)) throw new HttpError(409, `Ô ${lop.id} · "${rule.ten}" đã được BCH Đoàn / quản trị viên nhập. Lớp trực không ghi đè được, nhờ BCH Đoàn sửa.`);
        cuThay.push(...cu.map((g) => g.id));
      } else if (!body.cho_phep_trung) {
        if (maHs.length) {
          const trung = maHs.filter((m) => db.get('SELECT 1 FROM ghi_nhan WHERE tuan_id=? AND ma_loi=? AND hs_ma=? AND ghi_chu LIKE ? AND da_xoa=0', tuan.id, rule.ma, m, `${nhan}%`));
          if (trung.length) throw new HttpError(409, `${trung.join(', ')} đã được ghi lỗi "${rule.ten}" ở tuần ${tuan.so_tuan}. Nếu cần ghi thêm, xoá dòng cũ trước hoặc cho phép ghi trùng.`);
        } else if (db.get('SELECT 1 FROM ghi_nhan WHERE tuan_id=? AND lop_id=? AND ma_loi=? AND ghi_chu LIKE ? AND da_xoa=0', tuan.id, lop.id, rule.ma, `${nhan}%`)) {
          throw new HttpError(409, `Lớp ${lop.id} đã có dòng "${rule.ten}" nhập từ "${nhan}". Nếu cần nhập thêm, tick "cho phép ghi trùng" hoặc xoá dòng cũ trước.`);
        }
      }
      return { lop, rule, sl, maHs, ghiChu: chuoi(d.ghi_chu, 200), anh: d.anh_id != null && !hocTap ? batAnh(Number(d.anh_id)) : anhId };
    });
    if (!body.dien_thoai_lan_khac) hoiDienThoai(hoiDt); // 1.97.0
    // học sinh chưa có trong danh sách lớp: BCH/quản trị tự thêm theo mã (không tên); GVCN lớp trực không được tạo học sinh lớp khác
    const moi = [];
    for (const d of ds) for (const m of d.maHs) {
      if (!db.get('SELECT 1 FROM hs WHERE ma = ?', m) && !moi.some((x) => x.ma === m)) {
        if (user.vai_tro !== 'admin' && user.vai_tro !== 'bch') throw new HttpError(403, `Mã ${m} chưa có trong danh sách lớp. Nhờ BCH Đoàn hoặc GVCN lớp ${d.lop.id} thêm học sinh này trước.`);
        moi.push({ ma: m, lop_id: d.lop.id });
      }
    }
    const sqlGn = 'INSERT INTO ghi_nhan (tuan_id,lop_id,ma_loi,so_luong,hs_ma,ngay,ghi_chu,nguoi_ghi,anh_nn_id,ngay_chua_ro) VALUES (?,?,?,?,?,?,?,?,?,?)';
    db.tx(() => {
      for (const id of cuThay) { db.run('UPDATE ghi_nhan SET da_xoa = 1 WHERE id = ?', id); db.run('UPDATE ve_sinh SET da_xoa = 1 WHERE ghi_nhan_id = ?', id); }
      for (const h of moi) db.run("INSERT INTO hs (ma, lop_id, ho_ten, pin) VALUES (?,?,'',NULL)", h.ma, h.lop_id);
      for (const l of new Set(moi.map((h) => h.lop_id))) db.run('UPDATE lop SET si_so = (SELECT COUNT(*) FROM hs WHERE lop_id = ? AND hoat_dong = 1) WHERE id = ?', l, l);
      for (const d of ds) {
        const gc = d.ghiChu ? `${nhan} · ${d.ghiChu}` : nhan;
        if (d.maHs.length) for (const m of d.maHs) db.run(sqlGn, tuan.id, d.lop.id, d.rule.ma, 1, m, ngay, gc, user.id, d.anh, chuaRo);
        else db.run(sqlGn, tuan.id, d.lop.id, d.rule.ma, d.sl, null, ngay, gc, user.id, d.anh, chuaRo);
      }
    });
    ghiNhatKy(user, 'Ghi nhận theo lô', `Tuần ${tuan.so_tuan}`, `${ds.length} dòng từ ${hocTap ? 'bảng học tập' : 'bảng tổng hợp nề nếp'}${cuThay.length ? `; cập nhật (thay ${cuThay.length} dòng cũ)` : ''}${moi.length ? `; thêm ${moi.length} mã học sinh mới` : ''}${hoiDt.length ? `; điện thoại, xác nhận lần khác: ${hoiDt.join('; ')}` : ''}`);
    return { ok: true, so_dong: ds.length, thay: cuThay.length, hs_moi: moi.map((h) => h.ma), nhac };
  });

  // 1.81.1 (sếp chốt 17/12/2026): NHẬP THEO SỐ LƯỢNG (tuần thi) ngay trên bảng số lượt của khối — mỗi ô (lớp, lỗi) = TỔNG số lượt
  // KHÔNG GẮN TÊN của lớp đó. Lưu = đặt lại: các dòng không tên cũ của ô bị thay bằng một dòng mới (0 = xoá hết). Dòng nhập theo tên
  // học sinh KHÔNG bị đụng tới. Cả lô lưu trong một giao dịch: một ô sai thì không lưu ô nào. Điểm vẫn do scoring.js tính như mọi dòng.
  r.put('/api/ghi-nhan/so-luong', { truc: true }, ({ user, body }) => {
    const tuan = bat(layTuan(body.tuan_id), body.tuan_id);
    kiemTraNhapTuan(user, tuan, body.nhap_bu);
    const { ngay, chuaRo } = layNgay(body.ngay, tuan, 'Ngày ghi nhận');
    const dong = Array.isArray(body.dong) ? body.dong : [];
    if (!dong.length || dong.length > 600) throw new HttpError(400, 'Không có ô nào để lưu (hoặc quá nhiều ô, tối đa 600)');
    const gc = 'Nhập theo số lượng (không có tên học sinh)';
    const da = new Set(); const nhac = [];
    const ds = dong.map((d, i) => {
      const lop = batLop(d.lop_id);
      const rule = db.get("SELECT * FROM danh_muc_loi WHERE ma = ? AND hoat_dong = 1 AND nhom IN ('nenep_tru','nenep_td')", d.ma_loi);
      if (!rule || rule.kieu === 'tu_dong' || rule.kieu === 'gio') throw new HttpError(400, `Ô ${i + 1}: lỗi "${d.ma_loi}" không nhập theo số lượng được`);
      if (rule.ma === 'TRUC_NHAT') throw new HttpError(400, 'Lỗi vệ sinh lấy từ biên bản ở tab Lao động – vệ sinh, không nhập ở bảng này');
      if (rule.ma === 'KHONG_HT_TRUC' && tuan.lop_truc && tuan.lop_truc !== lop.id) throw new HttpError(400, `"${rule.ten}" chỉ áp dụng cho lớp trực tuần (${tuan.lop_truc})`);
      const n = Number(d.so_luong);
      if (!Number.isInteger(n) || n < 0 || n > 500) throw new HttpError(400, `Lớp ${lop.id} · "${rule.ten}": số lượt phải là số nguyên từ 0 đến 500`);
      const k = `${lop.id}|${rule.ma}`; if (da.has(k)) throw new HttpError(400, `Ô lớp ${lop.id} · "${rule.ten}" bị gửi hai lần`); da.add(k);
      const cu = db.all('SELECT id, nguoi_ghi FROM ghi_nhan WHERE tuan_id=? AND lop_id=? AND ma_loi=? AND hs_ma IS NULL AND da_xoa=0', tuan.id, lop.id, rule.ma);
      if (user.vai_tro === 'gvcn' && cu.some((g) => g.nguoi_ghi !== user.id)) throw new HttpError(409, `Ô ${lop.id} · "${rule.ten}" đã được BCH Đoàn / quản trị viên nhập. Lớp trực không sửa được, nhờ BCH Đoàn sửa.`);
      if (n > 0) { const nl = nhacDienThoaiLop(tuan.id, lop.id, null, rule.ma); if (nl) nhac.push(nl); }
      return { lop, rule, n, cu };
    });
    const sqlGn = 'INSERT INTO ghi_nhan (tuan_id,lop_id,ma_loi,so_luong,hs_ma,ngay,ghi_chu,nguoi_ghi,ngay_chua_ro) VALUES (?,?,?,?,NULL,?,?,?,?)';
    db.tx(() => {
      for (const d of ds) {
        for (const g of d.cu) db.run('UPDATE ghi_nhan SET da_xoa = 1 WHERE id = ?', g.id);
        if (d.n > 0) db.run(sqlGn, tuan.id, d.lop.id, d.rule.ma, d.n, ngay, gc, user.id, chuaRo);
      }
    });
    ghiNhatKy(user, 'Nhập nề nếp theo số lượng', `Tuần ${tuan.so_tuan}`, ds.map((d) => `${d.lop.id} ${d.rule.ma}=${d.n}`).join('; ').slice(0, 900));
    return { ok: true, so_o: ds.length, nhac };
  });

  r.del('/api/ghi-nhan/:id', { truc: true }, ({ user, params, query }) => {
    const g = db.get('SELECT * FROM ghi_nhan WHERE id = ? AND da_xoa = 0', params.id);
    if (!g) throw new HttpError(404, 'Không tìm thấy dòng ghi nhận');
    const tuan = layTuan(g.tuan_id);
    kiemTraNhapTuan(user, tuan, query.nhap_bu);
    if (user.vai_tro === 'gvcn' && g.nguoi_ghi !== user.id) throw new HttpError(403, 'Chỉ xoá được dòng do chính mình nhập');
    batGhiHocTap(user, db.get('SELECT nhom FROM danh_muc_loi WHERE ma = ?', g.ma_loi)?.nhom);
    db.run('UPDATE ghi_nhan SET da_xoa = 1 WHERE id = ?', g.id);
    db.run('UPDATE ve_sinh SET da_xoa = 1 WHERE ghi_nhan_id = ?', g.id);
    ghiNhatKy(user, 'Xoá ghi nhận', `Tuần ${tuan.so_tuan} · ${g.lop_id}`, `${g.ma_loi} ×${g.so_luong}`);
    return { ok: true };
  });

  // ---- Bảng giờ học & sổ tự quản của từng lớp trong tuần
  r.get('/api/hoc-tap-tuan', ({ query }) => db.all('SELECT * FROM hoc_tap_tuan WHERE tuan_id = ?', query.tuan_id));

  r.put('/api/hoc-tap-tuan', ({ user, body }) => {
    const tuan = bat(layTuan(body.tuan_id), body.tuan_id);
    kiemTraNhapTuan(user, tuan); chanHocTapLopTruc(user, 'hoctap'); batGhiHocTap(user, 'hoctap');
    const lop = batLop(body.lop_id);
    const g = {
      tong: batGio(body.tong_gio, 'Tổng số giờ thực học'),
      tot: batGio(body.gio_tot ?? 0, 'Giờ Tốt'), kha: batGio(body.gio_kha ?? 0, 'Giờ Khá'),
      tb: batGio(body.gio_tb ?? 0, 'Giờ Đạt (Đ)'), yeu: batGio(body.gio_yeu ?? 0, 'Giờ Chưa đạt (CĐ)'),
    };
    // 1.80.6 (12A6 tuần 14 bị lưu tổng giờ = 0): tổng giờ 0 chỉ hợp lệ khi lớp bị đánh dấu nộp sổ muộn / kê khai sai (học tập = 0 theo quy chế)
    if (!(g.tong > 0) && !(body.nop_so_dung_han === 0 || body.nop_so_dung_han === false || body.ke_khai_sai)) throw new HttpError(400, `Lớp ${lop.id}: tổng số giờ thực học phải lớn hơn 0 (xem trang Tổng hợp chung của sổ đầu bài)`);
    if (g.tot + g.kha + g.tb + g.yeu > g.tong) throw new HttpError(400, `Tổng giờ Tốt+Khá+Đ+CĐ (${g.tot + g.kha + g.tb + g.yeu}) đang lớn hơn tổng số giờ thực học (${g.tong})`);
    db.run(`INSERT INTO hoc_tap_tuan (tuan_id,lop_id,tong_gio,gio_tot,gio_kha,gio_tb,gio_yeu,nop_so_dung_han,ke_khai_sai,ghi_chu) VALUES (?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(tuan_id,lop_id) DO UPDATE SET tong_gio=excluded.tong_gio, gio_tot=excluded.gio_tot, gio_kha=excluded.gio_kha, gio_tb=excluded.gio_tb,
      gio_yeu=excluded.gio_yeu, nop_so_dung_han=excluded.nop_so_dung_han, ke_khai_sai=excluded.ke_khai_sai, ghi_chu=excluded.ghi_chu`,
    tuan.id, lop.id, g.tong, g.tot, g.kha, g.tb, g.yeu, body.nop_so_dung_han === 0 || body.nop_so_dung_han === false ? 0 : 1, body.ke_khai_sai ? 1 : 0, chuoi(body.ghi_chu, 200));
    ghiNhatKy(user, 'Nhập giờ học', `Tuần ${tuan.so_tuan} · ${lop.id}`, g);
    return { ok: true };
  });

  // 1.98.0 (sếp yêu cầu 22/12/2026): xoá giờ học nhập nhầm của một lớp → lớp về "chưa nhập". Số cũ lưu trong nhật ký.
  // Lớp có báo cáo ĐÃ DUYỆT kèm giờ học: xoá phần BCH sửa tay, trả về đúng giờ trong báo cáo đã duyệt (muốn bỏ hẳn thì huỷ duyệt báo cáo).
  r.del('/api/hoc-tap-tuan', ({ user, query }) => {
    const tuan = bat(layTuan(query.tuan_id), query.tuan_id);
    kiemTraNhapTuan(user, tuan); chanHocTapLopTruc(user, 'hoctap'); batGhiHocTap(user, 'hoctap');
    const lop = batLop(query.lop_id);
    const cu = db.get('SELECT * FROM hoc_tap_tuan WHERE tuan_id = ? AND lop_id = ?', tuan.id, lop.id);
    if (!cu) throw new HttpError(404, `Lớp ${lop.id} chưa có số liệu giờ học ở tuần ${tuan.so_tuan}`);
    const bc = db.get("SELECT gio FROM bao_cao_lop WHERE tuan_id = ? AND lop_id = ? AND trang_thai = 'da_duyet' AND gio IS NOT NULL AND gio_cu IS NOT NULL", tuan.id, lop.id);
    let g = bc ? JSON.parse(bc.gio) : null; if (g && !(Number(g.tong_gio) > 0)) g = null;
    const COT = ['tong_gio', 'gio_tot', 'gio_kha', 'gio_tb', 'gio_yeu'];
    if (g && cu.nop_so_dung_han && !cu.ke_khai_sai && COT.every((k) => Number(cu[k]) === Number(g[k] || 0))) throw new HttpError(409, `Giờ học của lớp ${lop.id} lấy từ báo cáo lớp đã duyệt, không xoá ở đây. Nếu sai thì sửa ngay ở bảng này, hoặc mở báo cáo ở trang duyệt để sửa / huỷ duyệt.`);
    if (g) db.run("UPDATE hoc_tap_tuan SET tong_gio=?, gio_tot=?, gio_kha=?, gio_tb=?, gio_yeu=?, nop_so_dung_han=1, ke_khai_sai=0, ghi_chu='' WHERE tuan_id=? AND lop_id=?", ...COT.map((k) => Number(g[k] || 0)), tuan.id, lop.id);
    else db.run('DELETE FROM hoc_tap_tuan WHERE tuan_id = ? AND lop_id = ?', tuan.id, lop.id);
    ghiNhatKy(user, g ? 'Xoá giờ học sửa tay (trả về báo cáo đã duyệt)' : 'Xoá giờ học', `Tuần ${tuan.so_tuan} · ${lop.id}`, cu);
    return { ok: true, con_lai: g ? db.get('SELECT * FROM hoc_tap_tuan WHERE tuan_id = ? AND lop_id = ?', tuan.id, lop.id) : null };
  });

  // ---- Ghi đè điểm tuần (dùng khi nhà trường đã chấm bằng bảng Excel riêng). Chỉ admin, bắt buộc có lý do.
  r.put('/api/ghi-de-tuan', { roles: [] }, ({ user, body }) => {
    const tuan = bat(layTuan(body.tuan_id), body.tuan_id);
    const lop = batLop(body.lop_id);
    const nn = body.nenep === '' || body.nenep == null ? null : batSo(body.nenep, 'Điểm nề nếp');
    const ht = body.hoctap === '' || body.hoctap == null ? null : batSo(body.hoctap, 'Điểm học tập');
    if (nn == null && ht == null) { db.run('DELETE FROM ghi_de_tuan WHERE tuan_id=? AND lop_id=?', tuan.id, lop.id); ghiNhatKy(user, 'Bỏ ghi đè điểm', `Tuần ${tuan.so_tuan} · ${lop.id}`); return { ok: true }; }
    if (!chuoi(body.ly_do, 200)) throw new HttpError(400, 'Cần ghi rõ lý do ghi đè điểm');
    db.run('INSERT INTO ghi_de_tuan VALUES (?,?,?,?,?) ON CONFLICT(tuan_id,lop_id) DO UPDATE SET nenep=excluded.nenep, hoctap=excluded.hoctap, ly_do=excluded.ly_do',
      tuan.id, lop.id, nn, ht, chuoi(body.ly_do, 200));
    ghiNhatKy(user, 'Ghi đè điểm tuần', `Tuần ${tuan.so_tuan} · ${lop.id}`, body);
    return { ok: true };
  });

  // ---- Biên bản kiểm tra vệ sinh, bảo vệ CSVC
  r.get('/api/ve-sinh', ({ user, query }) => {
    const tuan = bat(layTuan(query.tuan_id), query.tuan_id);
    return db.all('SELECT v.*, n.ho_ten AS nguoi_ghi_ten FROM ve_sinh v LEFT JOIN nguoi_dung n ON n.id = v.nguoi_ghi WHERE v.tuan_id = ? AND v.da_xoa = 0 ORDER BY v.ngay DESC, v.id DESC', tuan.id)
      .filter((v) => quyenXemLop(user, tuan, v.lop_id));
  });

  r.post('/api/ve-sinh', { roles: ['bch'] }, ({ user, body }) => {
    batNhiemVu(user, 'ldvs_cl', ['bch']);
    const tuan = bat(layTuan(body.tuan_id), body.tuan_id);
    kiemTraNhapTuan(user, tuan);
    const lop = batLop(body.lop_id);
    const ngay = batNgay(body.ngay);
    if (ngay < tuan.tu_ngay || ngay > tuan.den_ngay) throw new HttpError(400, `Ngày ${ngay} nằm ngoài tuần ${tuan.so_tuan}`);
    const nd = chuoi(body.noi_dung, 300);
    if (!nd) throw new HttpError(400, 'Cần ghi nội dung vi phạm');
    const diemTru = batSo(body.diem_tru ?? 1, 'Số điểm trừ', { min: 0, max: 10 });
    db.tx(() => {
      let gnId = null;
      if (body.tru_nenep) {
        gnId = Number(db.run('INSERT INTO ghi_nhan (tuan_id,lop_id,ma_loi,so_luong,ngay,ghi_chu,nguoi_ghi) VALUES (?,?,?,?,?,?,?)',
          tuan.id, lop.id, 'TRUC_NHAT', 1, ngay, `Từ biên bản vệ sinh: ${nd}`, user.id).lastInsertRowid);
      }
      db.run('INSERT INTO ve_sinh (tuan_id,lop_id,ngay,noi_dung,diem_tru,ghi_nhan_id,nguoi_kt,nguoi_ghi) VALUES (?,?,?,?,?,?,?,?)',
        tuan.id, lop.id, ngay, nd, diemTru, gnId, chuoi(body.nguoi_kt, 80), user.id);
    });
    ghiNhatKy(user, 'Biên bản vệ sinh', `Tuần ${tuan.so_tuan} · ${lop.id}`, nd);
    return { ok: true };
  });

  r.del('/api/ve-sinh/:id', { roles: ['bch'] }, ({ user, params }) => {
    batNhiemVu(user, 'ldvs_cl', ['bch']);
    const v = db.get('SELECT * FROM ve_sinh WHERE id = ? AND da_xoa = 0', params.id);
    if (!v) throw new HttpError(404, 'Không tìm thấy biên bản');
    kiemTraNhapTuan(user, layTuan(v.tuan_id));
    db.tx(() => { db.run('UPDATE ve_sinh SET da_xoa = 1 WHERE id = ?', v.id); if (v.ghi_nhan_id) db.run('UPDATE ghi_nhan SET da_xoa = 1 WHERE id = ?', v.ghi_nhan_id); });
    ghiNhatKy(user, 'Xoá biên bản vệ sinh', v.lop_id, v.noi_dung);
    return { ok: true };
  });
}

module.exports = { register };
