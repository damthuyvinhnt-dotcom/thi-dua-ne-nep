// NHẬP NỀ NẾP THEO DANH SÁCH HỌC SINH (1.48.0): Khối → Lớp → danh sách học sinh, tick từng lỗi, Lưu; bảng tổng hợp tên học sinh ở dưới.
// Lưu bằng chính các API ghi nhận có sẵn (mỗi tick = một dòng ghi nhận gắn mã học sinh), nên điểm và thống kê tính như mọi dòng khác.
import { get, post, put, del, maCanSuTruc } from './api.js';
import { thuNhoAnh } from './pages/_anh.js';
import { S } from './app.js';
import { esc, lam, toast, xacNhan, xemAnhTo } from './ui.js';
import { COT_NEN_NEP } from './doc-nen-nep.js';

const GHI_CHU = 'Nhập theo danh sách lớp';

export function khungNhapDs(el, t, { bu = () => false, sauAnh = () => {} } = {}) {
  // 1.80.0: lớp trực tuần (cán sự) dùng chung khung này; bu() = đang nhập bù sau hạn → gửi kèm nhap_bu
  const nb = () => (bu() ? { nhap_bu: true } : {}); const qb = () => (bu() ? '?nhap_bu=1' : '');
  // 1.113.0 (sếp chốt 01/01/2027): cột nghỉ học tách hai: KHÔNG phép (trừ điểm như cũ, vẫn mã NGHI_KP) và CÓ phép (NGHI_CP, chỉ theo dõi, 0 điểm, không tính là vi phạm)
  const COT_NHAP = COT_NEN_NEP.flatMap((c) => (c.ma === 'NGHI_KP' ? [{ cot: 'nghi_cp', ma: 'NGHI_CP', ten: 'Nghỉ học có phép', td: true }, { ...c, ten: 'Nghỉ học không phép' }] : [c]));
  const mucCot = (c) => (c.td ? '0 đ · theo dõi' : `−${c.loi.diem} đ${c.ma === 'NGHI_KP' ? ' / 1 lần' : ''}`);
  const COT_ALL = COT_NHAP.map((c) => ({ ...c, loi: S.loi.find((l) => l.ma === c.ma && l.hoat_dong) })).filter((c) => c.loi);
  // Cột Vệ sinh KHÔNG nhập tay theo học sinh: lấy tự động từ biên bản ở tab Lao động – vệ sinh (1.49.2)
  const COT = COT_ALL.filter((c) => c.ma !== 'TRUC_NHAT');
  const LOI_KHAC = S.loi.filter((l) => l.hoat_dong && l.nhom === 'nenep_tru' && l.kieu !== 'tu_dong' && l.kieu !== 'gio' && l.don_vi === 'hs' && !COT.some((c) => c.ma === l.ma));
  const maKhac = new Set(LOI_KHAC.map((l) => l.ma));
  // 1.81.0 (sếp chốt 17/12/2026): cột "Khác" ở kiểu THEO SỐ LƯỢNG = MỌI lỗi nề nếp trừ điểm còn lại trong tiêu chí,
  // kể cả lỗi tính cho cả lớp (vẽ bậy, kê bàn ghế, tập thể vào muộn…) — mỗi lỗi một mức trừ riêng, máy chủ tính điểm như mọi dòng khác.
  const LOI_KHAC_SL = S.loi.filter((l) => l.hoat_dong && l.nhom === 'nenep_tru' && l.kieu !== 'tu_dong' && l.kieu !== 'gio' && !COT_ALL.some((c) => c.ma === l.ma));
  const maKhacSl = new Set(LOI_KHAC_SL.map((l) => l.ma));
  const khacChoLop = (l) => LOI_KHAC_SL.filter((x) => x.ma !== 'KHONG_HT_TRUC' || !t.lop_truc || t.lop_truc === l); // lỗi lớp trực chỉ áp cho lớp trực tuần
  const donVi = (l) => (l.don_vi === 'lop' ? 'lớp' : l.don_vi === 'nv' ? 'nhiệm vụ' : 'HS');
  const diemMuc = (l, n) => { n = Number(n) || 0; if (n <= 0 || !l) return 0; if (l.kieu === 'bac') { const p = typeof l.tham_so === 'string' ? JSON.parse(l.tham_so) : (l.tham_so || {}); return n < 5 ? n * p.duoi5 : n <= 10 ? p.tu5 : (p.tu11 ?? p.tu5); } return l.diem * n; }; // giống server/scoring.js (chỉ để xem trước)
  let moKhac = false; // mở sẵn danh sách lỗi Khác (khi bấm ô Khác ở bảng tổng hợp khối)
  const ngayMd = (() => { const d = new Date(`${t.tu_ngay}T00:00:00`); d.setDate(d.getDate() + 4); const x = d.toISOString().slice(0, 10); return x > t.den_ngay ? t.den_ngay : x; })();
  let anhDa = []; let chon = []; // ảnh đã lưu của tuần; tệp vừa chọn chưa lưu
  let khoi = 10; let lop = null; let dsHs = []; let cu = []; // cu: các dòng ghi nhận đã lưu của lớp đang chọn (có hs_ma)
  const sl = new Map(); // "mã HS|mã lỗi" → số lần trong tuần
  const khac = new Map(); // mã HS → { ma: mã lỗi ở cột Khác, n: số lần }
  const khacGoc = new Map(); // mã HS → mã lỗi Khác đã lưu từ trước (để sửa/xoá đúng)
  // Kiểu nhập (1.51.0): 'ten' = theo tên học sinh; 'sl' = chỉ theo số lượng (tuần thi, lớp trực không ghi tên)
  let kieu = 'ten'; let slCu = []; // slCu: dòng số lượng đã lưu của lớp (không gắn mã học sinh)
  const GHI_CHU_SL = 'Nhập theo số lượng (không có tên học sinh)';
  const nHs = (h, ma) => sl.get(`${h}|${ma}`) || 0;
  const tenHs = (m) => dsHs.find((h) => h.ma === m)?.ho_ten || m;
  const stt = (m) => Number(m.split('-').pop());
  const boDau = (x) => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();

  // Tìm theo tên: chỉ ẩn/hiện dòng, không vẽ lại bảng nên các ô đã tick không mất
  function loc() {
    const k = boDau(q('#dsTim').value).split(/\s+/).filter(Boolean); let n = 0; const dong = q('#dsBang').querySelectorAll('tbody tr[data-tim]');
    dong.forEach((tr) => { const ok = k.every((w) => tr.dataset.tim.includes(w)); tr.style.display = ok ? '' : 'none'; if (ok) n++; });
    q('#dsTimKq').textContent = k.length ? `Thấy ${n}/${dong.length} học sinh` : '';
  }
  function guiTim() {
    const o = q('#dsTim'); o.addEventListener('input', loc);
    q('#dsXoaTim').addEventListener('click', () => { o.value = ''; loc(); o.focus(); });
    const mic = q('#dsMic'); const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { mic.disabled = true; mic.title = 'Trình duyệt này không hỗ trợ nhập bằng giọng nói (dùng Chrome hoặc Edge)'; return; }
    let nghe = null;
    mic.addEventListener('click', () => {
      if (nghe) { nghe.stop(); return; }
      const r = new SR(); r.lang = 'vi-VN'; r.interimResults = true; r.maxAlternatives = 1; nghe = r;
      mic.textContent = '⏹ Đang nghe… (bấm để dừng)';
      r.onresult = (e) => { o.value = [...e.results].map((x) => x[0].transcript).join(' ').replace(/[.,!?]/g, '').trim(); loc(); };
      r.onerror = (e) => toast(e.error === 'not-allowed' ? 'Chưa cho phép dùng micro: bấm biểu tượng ổ khoá cạnh địa chỉ web → cho phép Micro' : e.error === 'no-speech' ? 'Chưa nghe thấy tiếng, hãy nói lại' : `Không nghe được: ${e.error}`, 'warn');
      r.onend = () => { nghe = null; mic.textContent = '🎤 Nói tên'; };
      try { r.start(); } catch { nghe = null; mic.textContent = '🎤 Nói tên'; }
    });
  }

  el.innerHTML = `<div><h3 style="margin:0 0 6px">Nhập nề nếp theo danh sách học sinh — tuần ${t.so_tuan}</h3>
    <p class="small muted">Chọn khối → chọn lớp → gõ <b>số lần</b> vi phạm trong tuần của từng học sinh vào cột lỗi (đi muộn 3 lần thì gõ 3; để trống là không có). Nghỉ học có hai cột: <b>có phép</b> chỉ để theo dõi, không trừ điểm; <b>không phép</b> trừ điểm → bấm <b>Lưu</b>. Lưu lại lần nữa là sửa: đổi số thì máy thêm hoặc bớt cho khớp. Xem ảnh bảng tổng hợp bên cạnh để tick cho đúng.</p>
    <div id="dsUp" style="margin-bottom:12px">
      <div id="dsAnhDa"></div>
      <details id="dsThem" style="margin-top:6px"><summary style="cursor:pointer"><b>➕ Tải thêm / thay ảnh</b> <span class="small muted">(chỉ cần khi chưa có ảnh hoặc ảnh chụp lại)</span></summary>
        <div class="hint" style="margin:6px 0"><b>Điện thoại:</b> bấm <b>📷 Chụp ảnh</b> để mở thẳng máy ảnh, hoặc chọn ảnh có sẵn, từng tờ một (khối 10, 11, 12); xong tờ này thì bấm lại để thêm tờ tiếp — các tờ đang chờ vẫn giữ. Kiểm tra khối của từng tờ rồi bấm <b>Lưu ảnh</b>.</div>
        <div style="margin-top:8px"><label for="dsFile">Chọn ảnh (được chọn cùng lúc 3 tờ: khối 10, 11, 12), kiểm tra khối rồi bấm Lưu ảnh</label>
        <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><label class="btn sec" for="dsChup" style="cursor:pointer">📷 Chụp ảnh</label><input id="dsChup" type="file" accept="image/*" capture="environment" style="position:absolute;width:1px;height:1px;opacity:0"><input id="dsFile" type="file" accept="image/*" multiple><button class="btn" id="dsLuuAnh" type="button" disabled>💾 Lưu ảnh</button><span class="small muted" id="dsLuuGy">Chọn tệp ảnh trước, nút Lưu ảnh mới sáng lên</span></div><div id="dsChon"></div></div></details></div>
    <div class="row" style="gap:12px;align-items:end;flex-wrap:wrap"><div class="seg" id="dsKhoi" role="group"></div>
    <div><label>Kiểu nhập</label><div class="seg" id="dsKieu" role="group"></div></div>
    <div><label for="dsNgay">Ngày ghi nhận (để trống nếu bảng không ghi ngày)</label><input id="dsNgay" type="date" min="${t.tu_ngay}" max="${t.den_ngay}" value=""></div></div>
    <div id="dsLop" class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"></div>
    <div id="dsBang" style="margin-top:12px"></div><div id="dsTong"></div></div>
    <div style="margin-top:16px"><h3 style="margin:0 0 6px">Số lượt vi phạm theo lớp — khối <span id="khTong"></span></h3><div id="dsKhoiTong"></div></div>`;
  const q = (s) => el.querySelector(s);

  const veKhoi = () => {
    q('#dsKhoi').innerHTML = [10, 11, 12].map((k) => `<button data-k="${k}" class="${k === khoi ? 'on' : ''}">Khối ${k}</button>`).join('');
    q('#dsKhoi').querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', async () => { if (daDoi() && !(await xacNhan('Bảng số lượt của khối này còn ô chưa lưu. Bỏ các số chưa lưu và chuyển khối?', 'Bỏ và chuyển'))) return; khoi = Number(b.dataset.k); lop = null; dsHs = []; q('#dsBang').innerHTML = ''; q('#dsTong').innerHTML = ''; veKhoi(); veLop(); tongKhoi(); }));
    q('#khTong').textContent = khoi;
  };
  const veLop = () => {
    q('#dsLop').innerHTML = S.lops.filter((l) => l.khoi === khoi).map((l) => `<button class="btn sm ${l.id === lop ? '' : 'sec'}" data-l="${l.id}">${esc(l.ten || l.id)}</button>`).join('') || '<span class="muted small">Chưa có lớp.</span>';
    q('#dsLop').querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => chonLop(b.dataset.l)));
  };

  async function chonLop(id) {
    lop = id; veLop(); q('#dsBang').innerHTML = '<div class="muted small">Đang tải danh sách…</div>';
    try {
      const [hs, gn] = await Promise.all([get(`/hoc-sinh?lop_id=${id}&tuan_id=${t.id}`), get(`/ghi-nhan?tuan_id=${t.id}&lop_id=${id}&nhom=nenep`)]);
      dsHs = hs.filter((h) => h.hoat_dong).sort((a, b) => stt(a.ma) - stt(b.ma));
      cu = gn.filter((g) => g.hs_ma);
      slCu = gn.filter((g) => !g.hs_ma && (maKhacSl.has(g.ma_loi) || COT.some((c) => c.ma === g.ma_loi)));
    } catch (e) { q('#dsBang').innerHTML = `<div class="note bad small">${esc(e.message)}</div>`; return; }
    sl.clear(); khac.clear(); khacGoc.clear();
    for (const g of cu) {
      if (maKhac.has(g.ma_loi)) { if (!khacGoc.has(g.hs_ma)) { khacGoc.set(g.hs_ma, g.ma_loi); khac.set(g.hs_ma, { ma: g.ma_loi, n: 0 }); } if (khac.get(g.hs_ma).ma === g.ma_loi) khac.get(g.hs_ma).n++; }
      else sl.set(`${g.hs_ma}|${g.ma_loi}`, nHs(g.hs_ma, g.ma_loi) + 1);
    }
    veNoiDung();
  }
  const veNoiDung = () => { if (kieu === 'sl') { q('#dsTong').innerHTML = ''; veSl(); } else { veBang(); veTong(); } };
  const veKieu = () => {
    q('#dsKieu').innerHTML = [['ten', 'Theo tên học sinh'], ['sl', 'Theo số lượng (tuần thi)']].map(([k, ten]) => `<button data-kieu="${k}" class="${k === kieu ? 'on' : ''}">${ten}</button>`).join('');
    q('#dsKieu').querySelectorAll('[data-kieu]').forEach((b) => b.addEventListener('click', () => { kieu = b.dataset.kieu; veKieu(); if (lop && dsHs) veNoiDung(); if (dl) veKhoiTong(); }));
  };

  // Kiểu theo số lượng: mỗi lỗi một ô số lượt của cả lớp; lưu thành MỘT dòng ghi nhận (không gắn học sinh) cho mỗi lỗi
  const veSl = () => {
    const tong = (ma) => slCu.filter((g) => g.ma_loi === ma).reduce((a, g) => a + Number(g.so_luong || 0), 0);
    const dsKhac = khacChoLop(lop);
    const nKhacCu = dsKhac.filter((l) => tong(l.ma) > 0).length;
    const oNhap = (l) => `<input type="number" min="0" max="500" step="1" inputmode="numeric" data-sl="${l.ma}" aria-label="${esc(l.ten)}: số lượt cả lớp" value="${tong(l.ma) || ''}" style="width:80px;text-align:center">`;
    const dongKhac = (ds, nhan) => (ds.length ? `<tr><td colspan="3" class="small" style="background:#f3f7fd;font-weight:700">${nhan}</td></tr>` + ds.map((l) => `<tr data-khac-dong><td>${esc(l.ten)}${l.ghi_chu ? `<div class="small muted">${esc(l.ghi_chu)}</div>` : ''}</td><td class="num" style="white-space:nowrap">−${l.diem} đ<div class="small muted">/ ${donVi(l)} / lần</div></td><td style="text-align:center">${oNhap(l)}</td></tr>`).join('') : '');
    q('#dsBang').innerHTML = `<div class="row" style="align-items:flex-start;gap:14px;flex-wrap:wrap"><div id="dsAnhKhoi" style="flex:1 1 260px;max-width:380px;position:sticky;top:8px"></div><div style="flex:3 1 480px;min-width:300px">
      <div class="note small">Kiểu <b>theo số lượng</b> dùng cho tuần thi, khi lớp trực chỉ ghi số lượt, không ghi tên. Gõ <b>số lượt vi phạm của cả lớp ${esc(lop)}</b> ở từng lỗi (để trống hoặc 0 là không có). Lỗi không có trong các dòng đầu thì bấm <b>Khác</b> để chọn đúng lỗi trong tiêu chí — mỗi lỗi một mức trừ riêng. Dòng nhập kiểu này không có tên học sinh nên không hiện ở danh sách học sinh vi phạm.${cu.length ? ` Lớp này còn <b>${cu.length} lượt đã nhập theo tên</b>, được cộng thêm vào.` : ''} Lỗi vệ sinh lấy từ biên bản ở tab Lao động – vệ sinh.</div>
      <div class="tw"><table class="table-in"><thead><tr><th>Lỗi</th><th>Điểm trừ</th><th>Số lượt cả lớp</th></tr></thead><tbody>
      ${COT.map((c) => `<tr><td>${esc(c.loi.ten)}</td><td class="num" style="white-space:nowrap">${c.td ? '0 đ<div class="small muted">chỉ theo dõi</div>' : `−${c.loi.diem} đ<div class="small muted">/ ${donVi(c.loi)} / lần</div>`}</td><td style="text-align:center">${oNhap(c.loi)}</td></tr>`).join('')}
      <tr><td colspan="3" style="padding:0"><button type="button" class="btn sec" id="dsMoKhac" aria-expanded="false" style="width:100%;justify-content:space-between;border-radius:0">
        <span>➕ <b>Khác</b> — chọn lỗi khác trong tiêu chí (${dsKhac.length} lỗi)</span><span id="dsKhacDem" class="small"></span></button></td></tr>
      </tbody><tbody id="dsKhacDs">
      ${dongKhac(dsKhac.filter((l) => l.don_vi === 'hs'), 'Lỗi tính cho từng học sinh — gõ số lượt (số học sinh × số lần)')}
      ${dongKhac(dsKhac.filter((l) => l.don_vi !== 'hs'), 'Lỗi tính cho cả lớp — gõ số lần lớp bị ghi')}
      </tbody></table></div>
      <div class="row between" style="margin-top:10px;flex-wrap:wrap;gap:8px"><div class="small">Lớp ${esc(lop)} · điểm trừ nề nếp đang nhập ở bảng này: <b id="dsSlTru">0</b></div><button class="btn" id="dsLuuSl">Lưu số lượng lớp ${esc(lop)}</button></div></div></div>`;
    const ds = q('#dsKhacDs'); const nut = q('#dsMoKhac');
    const hienKhac = (mo) => { ds.style.display = mo ? '' : 'none'; nut.setAttribute('aria-expanded', String(mo)); nut.querySelector('span').innerHTML = `${mo ? '➖' : '➕'} <b>Khác</b> — ${mo ? 'thu gọn danh sách lỗi khác' : `chọn lỗi khác trong tiêu chí (${dsKhac.length} lỗi)`}`; };
    const capNhat = () => {
      let tru = 0; let nK = 0; let luotK = 0;
      q('#dsBang').querySelectorAll('input[data-sl]').forEach((i) => { const n = Math.max(0, Math.floor(Number(i.value) || 0)); const l = S.loi.find((x) => x.ma === i.dataset.sl); tru += diemMuc(l, n); if (maKhacSl.has(i.dataset.sl) && n > 0) { nK++; luotK += n; } i.closest('tr').style.background = n > 0 && maKhacSl.has(i.dataset.sl) ? '#fff8e1' : ''; });
      q('#dsSlTru').textContent = tru ? `−${tru} đ` : '0';
      q('#dsKhacDem').textContent = nK ? `đã nhập ${nK} lỗi · ${luotK} lượt` : '';
    };
    nut.addEventListener('click', () => hienKhac(ds.style.display === 'none'));
    q('#dsBang').querySelectorAll('input[data-sl]').forEach((i) => i.addEventListener('input', capNhat));
    hienKhac(moKhac || nKhacCu > 0); capNhat();
    if (moKhac) { moKhac = false; nut.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    q('#dsLuuSl').addEventListener('click', (e) => luuSl(e.target, tong));
    anhBenBang();
  };
  /** 1.96.0: nhập THEO SỐ LƯỢNG mà lỗi đó đã có lượt nhập THEO TÊN → hỏi trước (chiều ngược lại đã hỏi từ 1.80.1), để không cộng hai lần. ds: [{ lop, ma, n, ten }] */
  const hoiCoTen = async (ds) => {
    const co = ds.filter((d) => d.n > 0 && d.ten > 0); if (!co.length) return true;
    return xacNhan(`Đã có lượt nhập THEO TÊN học sinh ở: ${co.slice(0, 6).map((d) => `${d.lop} ${(S.loi.find((l) => l.ma === d.ma)?.ten || d.ma).slice(0, 40)} (${d.ten} lượt có tên, đang nhập thêm ${d.n} lượt không tên)`).join('; ')}${co.length > 6 ? '…' : ''}. Hai số này được CỘNG lại. Nếu là cùng các lượt đó thì bấm Huỷ. Vẫn lưu?`, 'Vẫn lưu');
  };
  async function luuSl(btn, tong) {
    const ngay = q('#dsNgay').value; const doi = [];
    q('#dsBang').querySelectorAll('input[data-sl]').forEach((i) => { const n = Math.max(0, Math.min(500, Math.floor(Number(i.value) || 0))); if (n !== tong(i.dataset.sl)) doi.push([i.dataset.sl, n]); });
    if (!doi.length) { toast('Không có thay đổi nào để lưu', 'warn'); return; }
    if (!(await hoiCoTen(doi.map(([ma, n]) => ({ lop, ma, n, ten: cu.filter((g) => g.ma_loi === ma).length }))))) return;
    const ok = await lam(btn, () => put('/ghi-nhan/so-luong', { tuan_id: t.id, ngay, dong: doi.map(([ma, n]) => ({ lop_id: lop, ma_loi: ma, so_luong: n })), ...nb() }), `Đã lưu số lượng lớp ${lop} (${doi.length} lỗi thay đổi)`);
    if (ok === undefined) return;
    for (const n of ok?.nhac || []) toast(n, 'bad');
    await chonLop(lop); tongKhoi();
  }

  const veBang = () => {
    q('#dsBang').innerHTML = `<div class="row" style="align-items:flex-start;gap:14px;flex-wrap:wrap"><div id="dsAnhKhoi" style="flex:1 1 260px;max-width:380px;position:sticky;top:8px"></div><div style="flex:3 1 520px;min-width:300px"><div class="row" style="gap:8px;align-items:end;flex-wrap:wrap;margin-bottom:8px"><div style="flex:1 1 240px"><label for="dsTim">Tìm học sinh theo tên (hoặc số thứ tự)</label><input id="dsTim" type="search" placeholder="Gõ tên, ví dụ: Anh, Minh…" autocomplete="off"></div>
      <button class="btn sec sm" id="dsMic" type="button" title="Đọc tên học sinh bằng giọng nói">🎤 Nói tên</button><button class="btn ghost sm" id="dsXoaTim" type="button">Xoá tìm</button><span class="small muted" id="dsTimKq" aria-live="polite"></span></div>
      ${slCu.length ? `<div class="note small" style="margin-bottom:8px">Lớp này còn <b>${slCu.reduce((a, g) => a + Number(g.so_luong || 0), 0)} lượt đã nhập theo số lượng</b> (không có tên), được cộng thêm vào điểm. Xem và sửa ở kiểu <i>Theo số lượng</i>.</div>` : ''}
      <div class="tw"><table class="table-in"><thead><tr><th>STT</th><th>Họ và tên</th>${COT.map((c) => `<th title="${esc(c.loi.ten)}" style="white-space:normal;max-width:96px">${esc(c.ten)}<div class="small muted">${mucCot(c)}</div></th>`).join('')}<th>Khác</th></tr></thead><tbody>
      ${dsHs.map((h) => `<tr data-tim="${esc(boDau(`${stt(h.ma)} ${h.ho_ten || ''}`))}"><td>${stt(h.ma)}</td><td>${esc(h.ho_ten || h.ma)}</td>
        ${COT.map((c) => `<td style="text-align:center"><input type="number" min="0" max="50" step="1" inputmode="numeric" data-h="${esc(h.ma)}" data-m="${c.ma}" aria-label="${esc(c.ten)} — ${esc(h.ho_ten || h.ma)}: số lần" value="${nHs(h.ma, c.ma) || ''}" style="width:50px;padding-left:6px;padding-right:6px;text-align:center"></td>`).join('')}
        <td style="white-space:nowrap"><select data-kh="${esc(h.ma)}" style="max-width:150px"><option value="">—</option>${LOI_KHAC.map((l) => `<option value="${l.ma}" ${khac.get(h.ma)?.ma === l.ma ? 'selected' : ''}>${esc(l.ten.slice(0, 40))}</option>`).join('')}</select> <input type="number" min="1" max="50" step="1" data-kn="${esc(h.ma)}" aria-label="Số lần lỗi khác — ${esc(h.ho_ten || h.ma)}" value="${khac.get(h.ma)?.n || ''}" placeholder="lần" style="width:52px;text-align:center"${khac.get(h.ma) ? '' : ' disabled'}></td></tr>`).join('') || `<tr><td colspan="${COT.length + 3}" class="muted">Lớp chưa có học sinh.</td></tr>`}
      </tbody></table></div>
      <div class="row between" style="margin-top:10px"><div class="small muted">Lớp ${esc(lop)} · ${dsHs.length} học sinh</div><button class="btn" id="dsLuu">Lưu nề nếp lớp ${esc(lop)}</button></div></div></div>`;
    const soLan = (v) => Math.max(0, Math.min(50, Math.floor(Number(v) || 0)));
    q('#dsBang').querySelectorAll('input[data-h]').forEach((i) => i.addEventListener('input', () => { const k = `${i.dataset.h}|${i.dataset.m}`; const n = soLan(i.value); if (n) sl.set(k, n); else sl.delete(k); veTong(); }));
    q('#dsBang').querySelectorAll('select[data-kh]').forEach((x) => x.addEventListener('change', () => {
      const h = x.dataset.kh; const o = q('#dsBang').querySelector(`input[data-kn="${h}"]`);
      if (x.value) { const n = soLan(o.value) || 1; khac.set(h, { ma: x.value, n }); o.disabled = false; o.value = n; } else { khac.delete(h); o.disabled = true; o.value = ''; }
      veTong();
    }));
    q('#dsBang').querySelectorAll('input[data-kn]').forEach((o) => o.addEventListener('input', () => { const h = o.dataset.kn; if (khac.has(h)) { khac.get(h).n = soLan(o.value) || 1; veTong(); } }));
    q('#dsLuu').addEventListener('click', (e) => luu(e.target));
    guiTim(); anhBenBang();
  };

  // Bảng tên học sinh theo từng lỗi (cập nhật ngay khi tick)
  const veTong = () => {
    // 1.80.2: cộng cả lượt nhập THEO SỐ LƯỢNG (không tên) còn lại của lớp để khớp bảng tổng hợp cả khối
    const slKhong = (ma) => slCu.filter((g) => (ma === 'KHAC' ? maKhac.has(g.ma_loi) : g.ma_loi === ma)).reduce((a, g) => a + Number(g.so_luong || 0), 0);
    const dong = [...COT.map((c) => ({ ten: c.td ? `${c.ten} (theo dõi, không tính vi phạm)` : c.ten, ds: dsHs.filter((h) => nHs(h.ma, c.ma) > 0).map((h) => ({ h, n: nHs(h.ma, c.ma) })), k: slKhong(c.ma) })),
      ...LOI_KHAC.map((l) => ({ ten: l.ten.slice(0, 60), ds: dsHs.filter((h) => khac.get(h.ma)?.ma === l.ma).map((h) => ({ h, n: khac.get(h.ma).n })), k: slCu.filter((g) => g.ma_loi === l.ma).reduce((a, g) => a + Number(g.so_luong || 0), 0) })).filter((d) => d.ds.length || d.k)];
    q('#dsTong').innerHTML = `<h3 style="margin:14px 0 6px">Học sinh vi phạm, nghỉ học của lớp ${esc(lop)}</h3><div class="tw"><table class="table-in"><thead><tr><th>Lỗi</th><th>Số HS</th><th>Số lượt</th><th>Họ tên (số lần)</th></tr></thead><tbody>
      ${dong.map((d) => `<tr><td>${esc(d.ten)}</td><td class="num">${d.ds.length}</td><td class="num">${d.ds.reduce((a, x) => a + x.n, 0) + (d.k || 0)}</td><td>${d.ds.map(({ h, n }) => `${esc(h.ho_ten || h.ma)}${n > 1 ? ` <b>×${n}</b>` : ''}`).join(', ') || (d.k ? '' : '<span class="muted">—</span>')}${d.k ? ` <span class="pill warn">+${d.k} lượt nhập theo số lượng (không tên)</span>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
  };

  async function luu(btn) {
    const ngay = q('#dsNgay').value;
    // số lần mong muốn của từng ô; chỉ đụng tới các ô mà bảng đang thể hiện (lỗi Khác khác loại đã lưu từ trước thì giữ nguyên)
    const muon = new Map(sl);
    for (const [h, v] of khac) muon.set(`${h}|${v.ma}`, v.n);
    const hienThi = (g) => !maKhac.has(g.ma_loi) || g.ma_loi === khacGoc.get(g.hs_ma) || g.ma_loi === khac.get(g.hs_ma)?.ma;
    const hang = new Map(); for (const g of cu.filter(hienThi)) { const k = `${g.hs_ma}|${g.ma_loi}`; (hang.get(k) || hang.set(k, []).get(k)).push(g); }
    const bo = []; const them = [];
    for (const k of new Set([...muon.keys(), ...hang.keys()])) {
      const co = hang.get(k) || []; const can = muon.get(k) || 0;
      if (can > co.length) for (let i = co.length; i < can; i++) them.push(k);
      else if (can < co.length) bo.push(...co.slice(can));
    }
    // 1.80.1 (sếp báo 13/12/2026: tuần 14 bị gấp đôi): lỗi đã có dòng nhập THEO SỐ LƯỢNG (không tên) mà nay nhập theo tên
    // → hỏi thay dòng số lượng bằng danh sách tên, để không cộng hai lần
    const coTen = new Set([...muon].filter(([, n]) => n > 0).map(([k]) => k.split('|')[1]));
    const thaySl = slCu.filter((g) => coTen.has(g.ma_loi));
    let boSl = [];
    if (thaySl.length) {
      const ten = [...new Set(thaySl.map((g) => S.loi.find((l) => l.ma === g.ma_loi)?.ten || g.ma_loi))].map((x) => x.slice(0, 40));
      const tong = thaySl.reduce((a, g) => a + Number(g.so_luong || 0), 0);
      if (await xacNhan(`Lớp ${lop} đã có ${tong} lượt nhập THEO SỐ LƯỢNG (không có tên) ở lỗi: ${ten.join('; ')}. Nếu danh sách tên này là cùng các lượt đó thì THAY dòng số lượng bằng danh sách tên (không cộng hai lần). Bấm "Thay" để thay; bấm Huỷ để giữ cả hai (cộng thêm).`, 'Thay')) boSl = thaySl;
    }
    if (!bo.length && !them.length && !boSl.length) { toast('Không có thay đổi nào để lưu', 'warn'); return; }
    const baoLai = new Set(); let biChan = 0; const hoiDt = []; const cauDt = new Set(); // 1.97.0: điện thoại đã ghi ở mục Học tập → gom lại, hỏi một lần
    const guiMot = async (k, them = {}) => { const [hs, ma] = k.split('|'); const r = await post('/ghi-nhan', { tuan_id: t.id, lop_id: lop, ma_loi: ma, hs_ma: hs, so_luong: 1, ngay, ghi_chu: GHI_CHU, cho_phep_trung: true, ...nb(), ...them }); if (r.nhac) baoLai.add(r.nhac); };
    const ok = await lam(btn, async () => {
      for (const g of boSl) await del(`/ghi-nhan/${g.id}${qb()}`);
      for (const g of bo) await del(`/ghi-nhan/${g.id}${qb()}`);
      for (const k of them) {
        try { await guiMot(k); }
        catch (e) { if (e.status !== 409) throw e; if (e.hoi === 'dien_thoai') { hoiDt.push(k); for (const x of e.ds || []) cauDt.add(x); } else { biChan++; baoLai.add(e.message); } }
      }
      if (hoiDt.length) {
        if (await xacNhan(`Lỗi điện thoại đã được ghi ở mục Học tập: ${[...cauDt].join('; ')}. ${hoiDt.length} lượt đang nhập ở Nề nếp có phải LẦN KHÁC không? Nếu là cùng một lần thì bấm Huỷ để lớp khỏi bị trừ hai lần (các lỗi khác đã được lưu).`, 'Lần khác, vẫn ghi')) for (const k of hoiDt) await guiMot(k, { dien_thoai_lan_khac: true });
        else biChan += hoiDt.length;
      }
      return true;
    });
    if (ok) toast(`Đã lưu lớp ${lop}: thêm ${them.length - biChan} lượt, bớt ${bo.length} lượt${boSl.length ? `; thay ${boSl.reduce((a, g) => a + Number(g.so_luong || 0), 0)} lượt nhập theo số lượng bằng danh sách tên` : ''}`, 'ok');
    for (const n of baoLai) toast(n, 'bad');
    // tải lại để đồng bộ (kể cả khi lỗi giữa chừng)
    await chonLop(lop); tongKhoi();
    return ok;
  }

  // Tổng hợp cả khối: số lượt theo từng lỗi ở từng lớp (dữ liệu đã lưu).
  // 1.81.1 (sếp chốt 17/12/2026): ở kiểu THEO SỐ LƯỢNG (tuần thi) bảng này NHẬP ĐƯỢC NGAY: gõ số lượt của lớp vào ô Đi muộn, Trang phục,
  // Nghỉ học, Mũ BH; bấm Khác → chọn tiêu chí còn lại → gõ số lượt. Lưu = PUT /ghi-nhan/so-luong (một giao dịch); máy chủ tính điểm.
  const luoi = new Map(); // "lớp|mã" → số lượt không tên đang gõ
  let dl = null; // dữ liệu đã tải của khối
  const moKx = new Set(); const themKx = new Map(); // lớp đang mở Khác; lớp → các mã Khác vừa chọn (chưa có số)
  const daDoi = () => !!dl && [...luoi].some(([k, n]) => n !== (dl.slGoc.get(k) || 0));
  async function tongKhoi() {
    const box = q('#dsKhoiTong'); box.innerHTML = '<div class="muted small">Đang tính…</div>';
    try {
      const gn = await get(`/ghi-nhan?tuan_id=${t.id}&nhom=nenep`);
      let vsAll = []; try { vsAll = (await get(`/ve-sinh/dong?hoc_ky=${t.hoc_ky}`)).filter((x) => x.so_tuan === t.so_tuan && x.lop_id); } catch { /* không bắt buộc */ }
      const slGoc = new Map(); const tenN = new Map();
      for (const g of gn) { const k = `${g.lop_id}|${g.ma_loi}`; if (g.hs_ma) tenN.set(k, (tenN.get(k) || 0) + 1); else slGoc.set(k, (slGoc.get(k) || 0) + Number(g.so_luong || 0)); }
      dl = { gn, vsAll, slGoc, tenN }; luoi.clear(); moKx.clear(); themKx.clear();
      veKhoiTong();
    } catch (e) { box.innerHTML = `<div class="note bad small">${esc(e.message)}</div>`; }
  }
  function veKhoiTong(focus) {
    const box = q('#dsKhoiTong'); const { gn, vsAll, slGoc, tenN } = dl;
    const lops = S.lops.filter((l) => l.khoi === khoi); const nhap = kieu === 'sl';
    const o = 'border:1px solid #9fb0c8;padding:6px 10px;text-align:center';
    const vsLop = (l) => vsAll.filter((x) => x.lop_id === l);
    const vsO = (l) => { const d = vsLop(l); if (!d.length) return `<td style="${o}">0</td>`; const anh = [...new Set(d.filter((x) => x.anh_id).map((x) => x.anh_id))];
      return `<td style="${o};background:#fff8e1" title="Lấy tự động từ biên bản ở tab Lao động – vệ sinh"><b>${d.length}</b> lần<div class="small muted">${d.map((x) => esc(String(x.ngay).slice(8, 10) + '/' + String(x.ngay).slice(5, 7))).join(', ')}</div>${anh.map((i) => `<img src="/api/anh/${i}" data-xem="/api/anh/${i}" data-tdx="Biên bản vệ sinh (lớp ${esc(l)})" title="Bấm xem biên bản vệ sinh" alt="Biên bản vệ sinh" style="width:46px;height:46px;object-fit:cover;border:1px solid #ccc;border-radius:4px;cursor:zoom-in;margin:2px">`).join('')}</td>`; };
    const sl = (l, m) => { const k = `${l}|${m}`; return luoi.has(k) ? luoi.get(k) : (slGoc.get(k) || 0); }; // số lượt không tên (đang gõ hoặc đã lưu)
    const ten = (l, m) => tenN.get(`${l}|${m}`) || 0;
    const dem = (l, m) => sl(l, m) + ten(l, m);
    const demKhac = (l) => LOI_KHAC_SL.reduce((a, x) => a + dem(l, x.ma), 0);
    // Điểm trừ xem trước: cộng mọi lỗi nề nếp trừ điểm của lớp (gộp theo mã như máy chủ), thay số không tên bằng số đang gõ
    const tru = (l) => { const ma = new Set([...gn.filter((g) => g.lop_id === l && g.nhom === 'nenep_tru').map((g) => g.ma_loi), ...[...luoi.keys()].filter((k) => k.startsWith(`${l}|`)).map((k) => k.split('|')[1])]);
      let d = 0; for (const m of ma) d += diemMuc(S.loi.find((x) => x.ma === m), dem(l, m)); return Math.round(d * 100) / 100; };
    const oSo = (l, m, ten2) => `<input type="number" min="0" max="500" step="1" inputmode="numeric" data-o="${esc(l)}|${m}" aria-label="${esc(ten2)} — lớp ${esc(l)}: số lượt" value="${sl(l, m) || ''}" style="width:64px;text-align:center${luoi.has(`${l}|${m}`) && luoi.get(`${l}|${m}`) !== (slGoc.get(`${l}|${m}`) || 0) ? ';background:#fff3c4' : ''}">`;
    const ghiTen = (l, m) => (ten(l, m) ? `<div class="small muted" title="Lượt nhập theo tên học sinh, sửa ở kiểu Theo tên học sinh">+${ten(l, m)} theo tên</div>` : '');
    const oCot = (l, c) => (c.ma === 'TRUC_NHAT' ? vsO(l) : nhap ? `<td style="${o}">${oSo(l, c.ma, c.ten)}${ghiTen(l, c.ma)}</td>` : `<td style="${o}">${dem(l, c.ma) || ''}</td>`);
    const COT_KHOI = COT_ALL.filter((c) => !c.td); // 1.113.1 (sếp chốt 01/01/2027): Nghỉ học có phép chỉ có ở bảng nhập của lớp, không lặp lại ở bảng khối
    const tongLop = (l) => COT_KHOI.reduce((a, c) => a + (c.ma === 'TRUC_NHAT' ? vsLop(l).length : dem(l, c.ma)), 0) + demKhac(l);
    // 1.81.3 (sếp chốt 17/12/2026): bấm + ở cột Khác → khung danh sách NHỎ bật ra ngay cạnh ô (tên tiêu chí · mức trừ · ô gõ số lượt), không bung cả hàng giữa bảng
    const popKhac = (l) => { const ds = khacChoLop(l); const muc = (x) => `−${x.kieu === 'bac' ? 'theo bậc' : `${x.diem} đ`}<div class="small muted">/ ${donVi(x)} / lần</div>`;
      const nhom = (nh, tde) => (nh.length ? `<tr><td colspan="3" class="small" style="background:#f3f7fd;font-weight:700;padding:6px 10px">${tde}</td></tr>` + nh.map((x) => `<tr style="border-top:1px solid #e3e9f2"><td style="padding:8px 10px">${esc(x.ten)}</td><td class="num" style="padding:8px 6px;white-space:nowrap;text-align:right">${muc(x)}</td><td style="padding:6px 10px;text-align:center">${oSo(l, x.ma, x.ten)}${ghiTen(l, x.ma)}</td></tr>`).join('') : '');
      return `<div id="kxPop" data-kx-dong="${esc(l)}" role="dialog" aria-label="Lỗi khác lớp ${esc(l)}" style="position:absolute;z-index:60;background:#fff;border:1px solid #9fb0c8;border-radius:10px;box-shadow:0 10px 28px rgba(0,0,0,.2);width:min(560px,100%);display:flex;flex-direction:column;text-align:left">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid #d6e0ee;background:#e8f0fb;border-radius:10px 10px 0 0"><b class="small">Lỗi khác — lớp ${esc(l)} · gõ số lượt</b><button type="button" class="btn sm" data-kx-xong>Xong</button></div>
        <div style="max-height:340px;overflow:auto"><table style="border-collapse:collapse;width:100%"><tbody>${nhom(ds.filter((x) => x.don_vi === 'hs'), 'Lỗi tính theo học sinh')}${nhom(ds.filter((x) => x.don_vi !== 'hs'), 'Lỗi tính cho cả lớp / nhiệm vụ')}</tbody></table></div></div>`; };
    const tc = (f) => lops.reduce((a, l) => a + f(l.id), 0);
    box.innerHTML = `${nhap ? '<div class="note small" style="margin-bottom:8px">Kiểu <b>theo số lượng (tuần thi)</b>: gõ <b>số lượt vi phạm của từng lớp</b> ngay vào ô (để trống hoặc 0 là không có). Lỗi không có trong các cột thì bấm nút ở cột <b>Khác</b> → chọn tiêu chí → gõ số lượt. Ô vừa sửa tô vàng; bấm <b>Lưu</b> ở cuối bảng. Cột Vệ sinh tự lấy từ biên bản.</div>' : ''}
      <div class="tw"><table style="border-collapse:collapse;width:100%"><thead><tr style="background:#e8f0fb"><th style="${o}">Lớp</th>${COT_KHOI.map((c) => `<th style="${o}">${esc(c.ten)}${c.ma === 'TRUC_NHAT' ? '<div class="small muted" style="font-weight:400">từ biên bản</div>' : ''}</th>`).join('')}<th style="${o}">Khác</th><th style="${o};background:#d6e4f7">Tổng lỗi vi phạm</th>${nhap ? `<th style="${o};background:#d6e4f7">Điểm trừ<div class="small muted" style="font-weight:400">xem trước</div></th>` : ''}</tr></thead><tbody>
      ${lops.map((L) => { const l = L.id; const n = demKhac(l); const mo = moKx.has(l);
        return `<tr><td style="${o};font-weight:700">${esc(L.ten || l)}</td>${COT_KHOI.map((c) => oCot(l, c)).join('')}
          <td style="${o}"><button type="button" class="btn sm ${n ? 'sec' : 'ghost'}" data-mo-khac="${esc(l)}" aria-expanded="${mo}" title="${nhap ? 'Chọn tiêu chí khác và gõ số lượt' : 'Mở lớp này ở kiểu theo số lượng'}" aria-label="Lỗi khác lớp ${esc(L.ten || l)}: ${n} lượt">${n || '➕'}${nhap ? (mo ? ' ▴' : ' ▾') : ''}</button></td>
          <td style="${o};font-weight:700;background:#f3f7fd" data-tg="${esc(l)}">${tongLop(l)}</td>${nhap ? `<td style="${o};font-weight:700;background:#f3f7fd;color:#b3261e" data-tr="${esc(l)}">${tru(l) ? `−${tru(l)}` : '0'}</td>` : ''}</tr>`; }).join('')}
      <tr style="background:#e8f0fb;font-weight:700"><td style="${o}">Cả khối ${khoi}</td>${COT_KHOI.map((c) => `<td style="${o}">${tc((l) => (c.ma === 'TRUC_NHAT' ? vsLop(l).length : dem(l, c.ma)))}</td>`).join('')}<td style="${o}">${tc(demKhac)}</td><td style="${o}">${tc(tongLop)}</td>${nhap ? `<td style="${o}"></td>` : ''}</tr></tbody></table></div>${nhap && moKx.size ? popKhac([...moKx][0]) : ''}
      ${nhap ? `<div class="row between" style="margin-top:10px;flex-wrap:wrap;gap:8px"><span class="small" id="khDoi"></span><button class="btn" id="khLuu" type="button">💾 Lưu số lượt khối ${khoi}</button></div>` : ''}
      <div class="hint">Lớp không có vi phạm thì tổng là 0. Nghỉ học có phép không phải vi phạm nên không có ở bảng này; nhập và xem ở bảng của từng lớp phía trên. Số liệu là số lượt (một học sinh đi muộn 3 lần tính 3 lượt), đếm cả dòng nhập theo tên và dòng nhập theo số lượng. Cột <b>Khác</b> gồm mọi lỗi nề nếp ngoài các cột chính (kể cả lỗi tính cho cả lớp). ${nhap ? 'Điểm trừ xem trước gộp mọi lỗi nề nếp của lớp trong tuần; điểm chính thức do máy chủ tính sau khi lưu. ' : 'Bấm ô Khác của lớp để nhập ở kiểu theo số lượng. '}Cột <b>Vệ sinh</b> tự lấy từ biên bản kiểm tra ở tab Lao động – vệ sinh (không nhập tay); bấm ảnh nhỏ để xem biên bản.</div>`;
    guiXem(box);
    const soDoi = () => [...luoi].filter(([k, n]) => n !== (slGoc.get(k) || 0)).length;
    const baoDoi = () => { const x = q('#khDoi'); if (x) x.innerHTML = soDoi() ? `<b>${soDoi()} ô chưa lưu</b>` : '<span class="muted">Không có thay đổi chưa lưu</span>'; };
    box.querySelectorAll('input[data-o]').forEach((i) => i.addEventListener('input', () => {
      const n = Math.max(0, Math.min(500, Math.floor(Number(i.value) || 0))); luoi.set(i.dataset.o, n);
      const l = i.dataset.o.split('|')[0]; i.style.background = n !== (slGoc.get(i.dataset.o) || 0) ? '#fff3c4' : '';
      box.querySelector(`[data-tg="${CSS.escape(l)}"]`).textContent = tongLop(l); const d = tru(l); box.querySelector(`[data-tr="${CSS.escape(l)}"]`).textContent = d ? `−${d}` : '0';
      const b = box.querySelector(`[data-mo-khac="${CSS.escape(l)}"]`); if (b) { const n2 = demKhac(l); b.firstChild.textContent = `${n2 || '➕'}${moKx.has(l) ? ' ▴' : ' ▾'}`; }
      baoDoi();
    }));
    box.querySelectorAll('[data-mo-khac]').forEach((b) => b.addEventListener('click', async () => {
      const l = b.dataset.moKhac;
      if (nhap) { const mo = !moKx.has(l); moKx.clear(); if (mo) moKx.add(l); veKhoiTong(); return; }
      kieu = 'sl'; moKhac = true; veKieu(); moKx.add(l); veKhoiTong(); await chonLop(l);
    }));
    box.querySelector('[data-kx-xong]')?.addEventListener('click', () => { moKx.clear(); veKhoiTong(); });
    datKhung();
    q('#khLuu')?.addEventListener('click', (e) => luuKhoi(e.target));
    baoDoi();
    if (focus) box.querySelector(`input[data-o="${CSS.escape(focus)}"]`)?.focus();
  }
  // Đặt khung Khác ngay dưới nút + của lớp (canh phải theo nút, không tràn khỏi bảng); thiếu chỗ bên dưới thì bật lên trên
  function datKhung() {
    const box = q('#dsKhoiTong'); const p = box?.querySelector('#kxPop'); if (!p) return; const l = p.dataset.kxDong;
    const b = box.querySelector(`[data-mo-khac="${CSS.escape(l)}"]`); if (!b) return; box.style.position = 'relative';
    const br = b.getBoundingClientRect(); const xr = box.getBoundingClientRect();
    p.style.left = `${Math.max(0, Math.min(br.right - xr.left - p.offsetWidth, box.clientWidth - p.offsetWidth))}px`;
    p.style.top = `${br.bottom - xr.top + 4}px`; // luôn mở xuống dưới ô (bên trên có thanh menu dính che mất)
    if (p.getBoundingClientRect().bottom > window.innerHeight) p.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }
  const dongKhung = (e) => { const box = q('#dsKhoiTong'); if (!el.isConnected || !box || !el.contains(box)) { document.removeEventListener('mousedown', dongKhung); document.removeEventListener('touchstart', dongKhung); document.removeEventListener('keydown', dongKhung); return; } if (!moKx.size || !box.querySelector('#kxPop')) return;
    if (e.type === 'keydown' ? e.key !== 'Escape' : (e.target.closest('#kxPop') || e.target.closest('[data-mo-khac]'))) return; moKx.clear(); veKhoiTong(); };
  document.addEventListener('mousedown', dongKhung); document.addEventListener('touchstart', dongKhung, { passive: true }); document.addEventListener('keydown', dongKhung);
  async function luuKhoi(btn) {
    const dong = [...luoi].filter(([k, n]) => n !== (dl.slGoc.get(k) || 0)).map(([k, n]) => { const [lop_id, ma_loi] = k.split('|'); return { lop_id, ma_loi, so_luong: n }; });
    if (!dong.length) { toast('Không có thay đổi nào để lưu', 'warn'); return; }
    if (!(await hoiCoTen(dong.map((d) => ({ lop: d.lop_id, ma: d.ma_loi, n: d.so_luong, ten: dl.tenN.get(`${d.lop_id}|${d.ma_loi}`) || 0 }))))) return;
    const ok = await lam(btn, () => put('/ghi-nhan/so-luong', { tuan_id: t.id, ngay: q('#dsNgay').value, dong, ...nb() }), `Đã lưu ${dong.length} ô số lượt của khối ${khoi}`);
    if (ok === undefined) return;
    for (const n of ok?.nhac || []) toast(n, 'bad');
    await tongKhoi(); if (lop) await chonLop(lop);
  }

  // ---- Ảnh: chọn tệp → xem trước + chọn khối → Lưu ảnh → dùng để đối chiếu khi tick học sinh
  // 1.105.1: cán sự lớp trực không có cookie đăng nhập → ảnh phải kèm mã phiên cán sự, thiếu thì máy chủ trả 401 và ảnh không hiện
  const urlAnh = (id) => { const ma = maCanSuTruc(); return `/api/nen-nep/anh/${id}/tep${ma ? `?t=${ma}` : ''}`; };
  const optKhoi = (v) => `<option value="">— chọn khối —</option>${[10, 11, 12].map((k) => `<option value="${k}" ${Number(v) === k ? 'selected' : ''}>Khối ${k}</option>`).join('')}`;
  const guiXem = (goc) => goc.querySelectorAll('img[data-xem]').forEach((im) => im.addEventListener('click', (e) => { e.preventDefault(); xemAnhTo(im.dataset.xem, im.dataset.tdx || 'Ảnh'); }));
  const veChon = () => {
    q('#dsChon').innerHTML = chon.length ? `<div class="row" style="gap:10px;flex-wrap:wrap;margin-top:8px">${chon.map((c, i) => `<div style="width:150px"><img src="${c.url}" data-xem="${c.url}" data-tdx="Ảnh chọn ${i + 1}: ${esc(c.f.name)}" title="Bấm để xem ảnh to" alt="Ảnh chọn ${i + 1}" style="width:100%;border:1px solid #ccc;border-radius:6px;cursor:zoom-in"><select data-ck="${i}" aria-label="Khối của ảnh ${i + 1}" style="width:100%">${optKhoi(c.khoi)}</select></div>`).join('')}</div><div class="small muted" style="margin-top:4px">Bấm vào ảnh để xem to.</div><button class="btn" id="dsLuuAnh2" type="button" style="margin-top:8px">💾 Lưu ${chon.length} ảnh để đối chiếu</button>` : '';
    const nut = q('#dsLuuAnh'); nut.disabled = !chon.length; nut.textContent = chon.length ? `💾 Lưu ảnh (${chon.length}) để đối chiếu` : '💾 Lưu ảnh'; q('#dsLuuGy').textContent = chon.length ? 'Kiểm tra khối của từng ảnh rồi bấm Lưu ảnh' : 'Chọn tệp ảnh trước, nút Lưu ảnh mới sáng lên';
    q('#dsLuuAnh2')?.addEventListener('click', (e) => luuAnh(e.target));
    guiXem(q('#dsChon'));
    q('#dsChon').querySelectorAll('[data-ck]').forEach((x) => x.addEventListener('change', () => { chon[Number(x.dataset.ck)].khoi = Number(x.value) || null; }));
  };
  q('#dsLuuAnh').addEventListener('click', (e) => luuAnh(e.target));
  const themAnh = (e) => {
    // 1.80.0: điện thoại chọn / chụp từng ảnh → CỘNG THÊM vào các ảnh đang chờ lưu; khối gợi ý = khối chưa có ảnh (đã lưu hoặc đang chờ)
    const tep = [...e.target.files]; e.target.value = '';
    for (const f of tep) {
      const da = new Set([...anhDa.map((a) => a.khoi), ...chon.map((c) => c.khoi)].filter(Boolean));
      chon.push({ f, url: URL.createObjectURL(f), khoi: [10, 11, 12].find((k) => !da.has(k)) || null });
    }
    veChon();
  };
  q('#dsFile').addEventListener('change', themAnh);
  q('#dsChup').addEventListener('change', themAnh); // 1.100.0: chụp thẳng bằng máy ảnh điện thoại
  async function luuAnh(btn) {
    if (chon.some((c) => !c.khoi)) { toast('Chọn khối cho từng ảnh trước khi lưu', 'bad'); return; }
    let n = 0;
    await lam(btn, async () => { for (const c of chon) { const { b64 } = await thuNhoAnh(c.f); await post('/nen-nep/anh', { tuan_id: t.id, anh: b64, dung_ai: false, khoi: c.khoi, ...nb() }); n++; } }, null);
    if (n) { toast(`Đã lưu ${n} ảnh. Bấm khối → lớp để đối chiếu`, 'ok'); chon.forEach((c) => URL.revokeObjectURL(c.url)); chon = []; q('#dsFile').value = ''; veChon(); }
    await taiAnh(); sauAnh();
  }
  async function taiAnh() {
    try { anhDa = await get(`/nen-nep/anh?tuan_id=${t.id}`); } catch { anhDa = []; }
    q('#dsAnhDa').innerHTML = anhDa.length ? `<div class="small muted">✓ Ảnh đã lưu của tuần ${t.so_tuan} (đổi khối nếu cần; ảnh khối nào hiện cạnh bảng lớp của khối đó):</div><div class="row" style="gap:10px;flex-wrap:wrap">${anhDa.map((a) => `<div style="width:130px"><a href="${urlAnh(a.id)}" target="_blank" rel="noopener"><img src="${urlAnh(a.id)}" data-xem="${urlAnh(a.id)}" data-tdx="Ảnh đã lưu #${a.id} (khối ${a.khoi || '?'})" title="Bấm để xem ảnh to" alt="Ảnh #${a.id}" style="width:100%;border:1px solid #ccc;border-radius:6px;cursor:zoom-in"></a>
        <select data-ak="${a.id}" aria-label="Khối của ảnh ${a.id}" style="width:100%">${optKhoi(a.khoi)}</select><button class="btn sm ghost" data-ax="${a.id}" type="button">Xoá ảnh</button></div>`).join('')}</div>` : '<div class="small muted">Tuần này chưa lưu ảnh nào.</div>';
    guiXem(q('#dsAnhDa'));
    q('#dsAnhDa').querySelectorAll('[data-ak]').forEach((x) => x.addEventListener('change', async () => { if (await lam(x, () => put(`/nen-nep/anh/${x.dataset.ak}/khoi`, { khoi: Number(x.value) || null, ...nb() }), 'Đã đổi khối của ảnh') !== undefined) { await taiAnh(); anhBenBang(); sauAnh(); } }));
    q('#dsAnhDa').querySelectorAll('[data-ax]').forEach((b) => b.addEventListener('click', async () => { if (await xacNhan('Xoá ảnh này?', 'Xoá') && await lam(b, () => post(`/nen-nep/anh/${b.dataset.ax}/hoan-tac`, { ...nb() }), 'Đã xoá ảnh') !== undefined) { await taiAnh(); anhBenBang(); sauAnh(); } }));
    q('#dsThem').open = !anhDa.length || q('#dsThem').open;
    anhBenBang();
  }
  // Ảnh của khối đang chọn hiện cạnh bảng học sinh để đối chiếu
  function anhBenBang() {
    const box = q('#dsAnhKhoi'); if (!box) return;
    const ds = anhDa.filter((a) => a.khoi === khoi);
    box.innerHTML = ds.length ? ds.map((a) => `<a href="${urlAnh(a.id)}" target="_blank" rel="noopener" title="Bấm để xem ảnh to"><img src="${urlAnh(a.id)}" data-xem="${urlAnh(a.id)}" data-tdx="Ảnh bảng tổng hợp khối ${khoi}" alt="Ảnh bảng tổng hợp khối ${khoi}" style="width:100%;border:1px solid #ccc;border-radius:6px;margin-bottom:6px;cursor:zoom-in"></a>`).join('') + `<div class="small muted">Ảnh khối ${khoi} — đối chiếu với lớp ${esc(lop || '')}</div>`
      : `<div class="note warn small">Chưa có ảnh của khối ${khoi}. Chọn tệp ở trên, chọn khối rồi bấm <b>Lưu ảnh</b>.</div>`;
    guiXem(box);
  }

  veKieu(); veKhoi(); veLop(); tongKhoi(); taiAnh();
}
