// CHẤT LƯỢNG THI: điểm TB các môn của từng lớp (mốc bàn giao, HK I, HK II) → điểm TB lớp, xếp hạng trong khối, tăng/giảm bậc.
// Từ 1.52.0: nhập theo BẢNG ĐIỂM TB MÔN của cả khối (giống bảng "Thống kê điểm trung bình môn khối" của nhà trường), đọc được từ ảnh chụp.
import { get, put, post, del } from '../api.js';
import { S } from '../app.js';
import { esc, so, lam, toast, tabs, hangHtml, bang, xemAnhTo } from '../ui.js';
import { docBangDiemMon, MON_KHOI, TEN_MON } from '../doc-diem-mon.js';
import { docTepBang, phanTichDiemMon } from '../doc-excel.js';
import { thuNhoAnh } from './_anh.js';

const LOAI = { moc: 'Mốc (bàn giao đầu năm / đầu vào lớp 10)', gk1: 'Giữa kỳ I', hk1: 'Học kỳ I', gk2: 'Giữa kỳ II', hk2: 'Học kỳ II' }; // gk1, gk2 từ 1.90.0 (từ 1.92.0 tính vào điểm GVCN, mục VI.1)
const TEN_NGAN = { moc: 'Mốc', gk1: 'GK I', hk1: 'HK I', gk2: 'GK II', hk2: 'HK II' };
const TAT_CA_MON = Object.keys(TEN_MON);

const tb = (a) => { const v = a.filter((x) => x != null && Number.isFinite(x)); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null; };
const lamTron = (x, n = 2) => (x == null ? null : Math.round((x + Number.EPSILON) * 10 ** n) / 10 ** n);
/** Xếp hạng giống máy chủ: điểm cao hạng 1, bằng điểm thì cùng hạng. */
function xepHang(ds) {
  const c = ds.filter((x) => x.v != null).sort((a, b) => b.v - a.v); const out = new Map();
  c.forEach((x, i) => out.set(x.id, i > 0 && x.v === c[i - 1].v ? out.get(c[i - 1].id) : i + 1));
  return out;
}
const soDiem = (s) => { const t = String(s ?? '').trim().replace(',', '.'); if (t === '') return null; const v = Number(t); return Number.isFinite(v) ? v : null; };

export async function render(root) {
  // 1.23.0: đồng chí BCH được giao "Nhập lao động – vệ sinh, chất lượng thi" nhận số liệu từ BGH để nhập; chưa giao thì BGH nhập như cũ
  const sua = !!S.user.quyen?.chat_luong;
  const giaoCl = (S.user.giao?.ldvs_cl || []).join(', ');
  const st = { loai: sua ? 'moc' : 'kq', khoi: 10 }; // 1.106.0: người chỉ xem mở sẵn Kết quả so sánh
  root.innerHTML = `<h1>Chất lượng thi các lớp</h1>${!sua ? `<div class="note small">Điểm chất lượng thi ${giaoCl ? `do đ/c <b>${esc(giaoCl)}</b> nhập (nhận số liệu từ Ban giám hiệu)` : 'do Ban giám hiệu nhập'}. Tài khoản của thầy cô chỉ xem.</div>` : ''}<div id="tb"></div><div id="nd"></div>`;
  const veTabs = () => {
    root.querySelector('#tb').innerHTML = tabs(sua ? [['moc', 'Nhập mốc'], ['gk1', 'Nhập GK I'], ['hk1', 'Nhập HK I'], ['gk2', 'Nhập GK II'], ['hk2', 'Nhập HK II'], ['kq', 'Kết quả so sánh']]
      : [['kq', 'Kết quả so sánh'], ['moc', 'Điểm mốc'], ['gk1', 'Điểm GK I'], ['hk1', 'Điểm HK I'], ['gk2', 'Điểm GK II'], ['hk2', 'Điểm HK II']], st.loai);
    root.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => {
      if (daSua && st.loai !== 'kq' && !confirm('Bảng điểm đang có thay đổi chưa lưu. Chuyển tab sẽ mất phần chưa lưu. Chuyển không?')) return;
      st.loai = b.dataset.tab; veTabs(); tai();
    }));
  };
  const nd = root.querySelector('#nd');
  let grid = {}; let nghi = new Set(); let cu = {}; let anh = {}; let daSua = false; let kqCl = null; let daLuu = []; let tbTr = {}; let tbNghi = new Set(); // tbTr['10|TOAN'] = TB môn theo bảng của trường (1.87.0) // daLuu: ảnh bảng điểm đã lưu trên web (1.84.0)
  const bac = (b) => (b == null ? '<span class="muted">—</span>' : b > 0 ? `<span class="pos">+${b}</span>` : b < 0 ? `<span class="neg">${b}</span>` : '0');

  async function tai() {
    kqCl = await get('/tong-hop/chat-luong');
    daLuu = await get('/chat-luong/anh').catch(() => []);
    if (st.loai === 'kq') {
      nd.innerHTML = `<div class="note small">Bậc tăng/giảm = thứ hạng mốc − thứ hạng hiện tại (trong khối). Dương là tăng bậc; mỗi bậc tăng được GVCN +${S.cfg.tien_bac_chat_luong} điểm (mục VI.1). Lớp tiên tiến cần giữ bậc hoặc tăng bậc. Điểm TB lớp = trung bình các môn có điểm trong bảng nhập. <b>Mốc khối 10</b> = Toán, Văn, Anh đầu vào + các môn tự chọn thi 8 tuần (giữa kỳ I); mốc khối 11, 12 = điểm bàn giao đầu năm. HK I và HK II đều so với mốc này. Điểm GVCN <b>cộng riêng từng lần thi</b>: học kỳ I = bậc tăng của GK I + bậc tăng của HK I; học kỳ II = GK II + HK II; giảm bậc không bị trừ. Xét Lớp tiên tiến chỉ dùng bậc HK I, HK II.</div>` +
        [10, 11, 12].map((k) => `<h3>Khối ${k}</h3>${anhKq(k)}${bang([{ t: 'Lớp', k: (x) => `<b>${esc(x.ten)}</b>` }, { t: 'Mốc', k: (x) => so(x.moc), num: true }, { t: 'Hạng', k: (x) => hangHtml(x.hang_moc), num: true },
          ...['gk1', 'hk1', 'gk2', 'hk2'].flatMap((d) => [{ t: TEN_NGAN[d], k: (x) => so(x[d]), num: true }, { t: 'Hạng', k: (x) => hangHtml(x[`hang_${d}`]), num: true }, { t: 'Bậc so mốc', k: (x) => bac(x[`bac_${d}`]), num: true }])], kqCl.ds.filter((x) => x.khoi === k))}`).join('');
      nd.querySelectorAll('img[data-xem]').forEach((im) => im.addEventListener('click', () => xemAnhTo(im.dataset.xem, im.alt)));
      return;
    }
    const dm = (await get('/diem-mon')).filter((r) => r.loai === st.loai);
    const tt = (await get('/tb-mon-truong').catch(() => [])).filter((r) => r.loai === st.loai);
    grid = {}; nghi = new Set(); cu = {}; daSua = false; tbTr = {}; tbNghi = new Set();
    for (const r of tt) tbTr[`${r.khoi}|${r.mon}`] = Number(r.diem).toFixed(2);
    for (const l of S.lops) grid[l.id] = {};
    for (const r of dm) if (grid[r.lop_id]) grid[r.lop_id][r.mon] = Number(r.diem).toFixed(2);
    for (const x of kqCl.ds) if (!Object.keys(grid[x.lop_id] || {}).length && x[st.loai] != null) cu[x.lop_id] = x[st.loai]; // điểm TB nhập thẳng theo cách cũ
    veBang();
  }

  /** 1.91.0: tab Mốc, khối 10 — môn tự chọn chưa nhập ở mốc thì lấy điểm giữa kỳ I (máy chủ tính, chỉ hiển thị, không ghi vào bảng mốc). */
  const themGk1 = (lopId, m) => (st.loai === 'moc' && Object.keys(grid[lopId] || {}).length ? kqCl?.ds.find((x) => x.lop_id === lopId)?.moc_them?.[m] ?? null : null);
  const monKhoi = (k) => { const ds = [...MON_KHOI[k]]; for (const l of S.lops.filter((x) => x.khoi === k)) for (const m of Object.keys(grid[l.id] || {})) if (!ds.includes(m)) ds.push(m); return TAT_CA_MON.filter((m) => ds.includes(m)); };

  function veBang() {
    const k = st.khoi; const lops = S.lops.filter((l) => l.khoi === k); const mons = monKhoi(k);
    nd.innerHTML = `<div class="card"><h2>${esc(LOAI[st.loai])}</h2>
      ${sua ? '' : '<p class="small muted">Điểm trung bình từng môn của từng lớp (ô trống là lớp không thi môn đó). Xếp thứ, Điểm TB lớp và Hạng do máy tự tính.</p>'}
      <p class="small muted" ${sua ? '' : 'hidden'}>Nhập <b>điểm trung bình từng môn của từng lớp</b> như bảng <i>Thống kê điểm trung bình môn khối</i> của nhà trường (ô trống là lớp không thi môn đó). Cột <b>Xếp thứ</b>, <b>Điểm TB lớp</b> và <b>Hạng</b> do máy tự tính. Dòng <b>TB môn</b> ghi đúng số trên bảng của trường (máy đọc từ ảnh, sửa được); ô tô vàng là máy đọc chưa chắc hoặc lệch nhiều so với trung bình cộng các lớp, hãy đối chiếu ảnh; ô để trống thì máy ghi trung bình cộng các lớp. Dòng TB môn chỉ để đối chiếu, không ảnh hưởng điểm TB lớp, hạng, bậc. Điểm TB lớp (dùng để so bậc tăng/giảm với mốc) = trung bình các môn lớp có điểm. Nếu thi cả đề Sở và đề trường cùng kỳ thì dùng đề trường.</p>
      ${sua && st.loai === 'moc' && k === 10 ? '<div class="note small"><b>Mốc khối 10</b> = Toán, Văn, Anh đầu vào + các môn tự chọn thi 8 tuần (giữa kỳ I). Chỉ cần nhập Toán, Văn, Anh ở đây; điểm môn tự chọn máy tự lấy từ tab <b>Nhập GK I</b> (số chữ nghiêng, màu nhạt trong ô). Gõ số vào ô nào thì máy dùng số đó thay cho điểm giữa kỳ I.</div>' : ''}
      ${sua ? `<details id="docAnh" ${Object.keys(anh).length ? 'open' : ''} style="margin-bottom:10px"><summary style="cursor:pointer"><b>📷 Nhập từ ảnh chụp bảng điểm</b> <span class="small muted">(chọn ảnh từng khối; máy đọc điểm điền vào bảng, ô chưa chắc tô vàng; kiểm tra rồi bấm Lưu)</span></summary>
        <div style="margin-top:8px"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><input id="fAnh" type="file" accept="image/*" multiple><label class="btn sm sec" for="cAnh" style="cursor:pointer">📸 Chụp ảnh</label><input id="cAnh" type="file" accept="image/*" capture="environment" hidden><span class="small muted">Chọn cùng lúc 3 ảnh (khối 10, 11, 12) hoặc từng ảnh một; trên điện thoại bấm Chụp ảnh để chụp thẳng bảng điểm khối đang chọn</span></div>
        <div id="dsAnh" class="row" style="gap:12px;flex-wrap:wrap;margin-top:8px"></div><div id="ttDoc" class="note small" style="margin-top:8px;display:none" aria-live="polite"></div></div></details>
      <details id="docXl" style="margin-bottom:10px"><summary style="cursor:pointer"><b>📄 Nhập từ tệp Excel</b> <span class="small muted">(một tệp cho cả 3 khối cũng được; máy điền vào bảng, kiểm tra rồi bấm Lưu)</span></summary>
        <div style="margin-top:8px"><label for="fXl">Tệp Excel (.xlsx) hoặc .csv</label> <input id="fXl" type="file" accept=".xlsx,.csv,.txt"><div class="small muted" style="margin-top:4px">Cần có dòng tiêu đề ghi tên môn (Toán, Văn, T. Anh…) và cột Lớp (10A1…). Thứ tự cột, thứ tự lớp tuỳ ý; cột Xếp thứ máy bỏ qua. Ô trống trong tệp thì điểm đang có trong bảng giữ nguyên.</div>
        <div id="ttXl" class="note small" style="margin-top:8px;display:none" aria-live="polite"></div></div></details>` : ''}
      <div class="seg" id="khoi" role="group" style="margin-bottom:10px">${[10, 11, 12].map((x) => `<button data-k="${x}" class="${x === k ? 'on' : ''}">Khối ${x}</button>`).join('')}</div>
      <div id="anhLuu"></div>
      ${daSua ? '<div class="note warn small" id="chuaLuu">Bảng có thay đổi <b>chưa lưu</b>. Bấm <b>Lưu bảng điểm</b> ở dưới để ghi vào hệ thống.</div>' : '<div id="chuaLuu"></div>'}
      ${anh[k] ? `<div style="margin:8px 0"><div class="small muted">Ảnh đã chọn của khối ${k} (bấm để xem to, đối chiếu với bảng bên dưới):</div><img src="${anh[k].url}" data-xem="${anh[k].url}" alt="Ảnh bảng điểm khối ${k}" style="max-width:100%;max-height:340px;border:1px solid #ccc;border-radius:6px;cursor:zoom-in"></div>` : ''}
      <div class="tw"><table class="table-in" id="bd"><thead><tr><th>STT</th><th>Lớp</th>${mons.map((m) => `<th>${TEN_MON[m]}</th><th class="small muted">Xếp thứ</th>`).join('')}<th style="background:#d6e4f7">Điểm TB lớp</th><th style="background:#d6e4f7">Hạng</th></tr></thead><tbody>
      ${lops.map((l, i) => `<tr><td>${i + 1}</td><td><b>${esc(l.ten || l.id)}</b></td>${mons.map((m) => `<td style="text-align:center"><input type="number" step="0.01" min="0" max="10" inputmode="decimal" data-l="${l.id}" data-m="${m}" aria-label="${TEN_MON[m]} lớp ${esc(l.ten || l.id)}" value="${esc(grid[l.id]?.[m] ?? '')}" ${themGk1(l.id, m) != null ? `placeholder="${themGk1(l.id, m).toFixed(2)}" title="Lấy từ điểm giữa kỳ I" class="tu-gk1"` : ''} ${sua ? '' : 'disabled'} style="width:68px;text-align:center${nghi.has(`${l.id}|${m}`) ? ';background:#fff3b0;border-color:#d9a400' : ''}"></td><td class="num" data-xt="${l.id}|${m}" style="background:#eef3fb"></td>`).join('')}<td class="num" data-tbl="${l.id}" style="background:#f3f7fd;font-weight:700"></td><td class="num" data-hl="${l.id}" style="background:#f3f7fd;font-weight:700"></td></tr>`).join('')}
      <tr style="background:#e8f0fb;font-weight:700"><td colspan="2">TB môn</td>${mons.map((m) => `<td class="num" style="text-align:center">${sua ? `<input type="number" step="0.01" min="0" max="10" inputmode="decimal" data-tbt="${m}" aria-label="TB môn ${TEN_MON[m]} khối ${k} (số của trường)" value="${esc(tbTr[`${k}|${m}`] ?? '')}" style="width:68px;text-align:center;font-weight:700">` : `<span data-tbm="${m}"></span>`}</td><td></td>`).join('')}<td class="num" data-tball></td><td></td></tr>
      </tbody></table></div>
      ${sua ? `<div class="row between" style="margin-top:12px;align-items:center;flex-wrap:wrap;gap:8px"><span class="small muted">Lưu ghi cả 3 khối của tab này một lần.</span><button class="btn" id="luu">💾 Lưu bảng điểm (cả 3 khối)</button></div>` : ''}</div>`;
    tinh();
    nd.querySelectorAll('#khoi [data-k]').forEach((b) => b.addEventListener('click', () => { st.khoi = Number(b.dataset.k); veBang(); }));
    nd.querySelectorAll('input[data-l]').forEach((i) => i.addEventListener('input', () => {
      const l = i.dataset.l; const m = i.dataset.m;
      if (String(i.value).trim() === '') delete grid[l][m]; else grid[l][m] = i.value;
      nghi.delete(`${l}|${m}`); i.style.background = ''; i.style.borderColor = ''; datSua(); tinh();
    }));
    nd.querySelectorAll('input[data-tbt]').forEach((i) => i.addEventListener('input', () => {
      const key = `${k}|${i.dataset.tbt}`;
      if (String(i.value).trim() === '') delete tbTr[key]; else tbTr[key] = i.value;
      tbNghi.delete(key); datSua(); tinh();
    }));
    nd.querySelectorAll('img[data-xem]').forEach((im) => im.addEventListener('click', () => xemAnhTo(im.dataset.xem, `Ảnh bảng điểm khối ${k}`)));
    if (sua) { nd.querySelector('#luu').addEventListener('click', (e) => luu(e.target)); guiAnh(); veDsAnh(); nd.querySelector('#fXl').addEventListener('change', docExcel); }
    veAnhLuu();
  }

  // ---- 1.84.0: ảnh bảng điểm ĐÃ LƯU trên web (mỗi đợt + khối một ảnh) để đối chứng
  const anhCua = (loai, k) => daLuu.find((a) => a.loai === loai && a.khoi === k);
  /** Tab Kết quả so sánh: ảnh mốc / HK I / HK II của một khối. */
  function anhKq(k) {
    const co = Object.keys(TEN_NGAN).map((l) => [l, anhCua(l, k)]).filter((x) => x[1]);
    if (!co.length) return '<p class="small muted">Chưa lưu ảnh bảng điểm của khối này.</p>';
    const ten = TEN_NGAN;
    return `<div class="row" style="gap:12px;flex-wrap:wrap;margin:6px 0 10px"><span class="small muted" style="align-self:center">📷 Ảnh bảng điểm để đối chứng (bấm để xem to):</span>${co.map(([l, a]) => `<div style="width:130px"><img src="/api/chat-luong/anh/${a.id}" data-xem="/api/chat-luong/anh/${a.id}" alt="Ảnh bảng điểm ${ten[l]} khối ${k}" title="Bấm để xem to" loading="lazy" style="width:100%;border:1px solid #ccc;border-radius:6px;cursor:zoom-in"><div class="small"><b>${ten[l]}</b></div></div>`).join('')}</div>`;
  }
  /** Tab nhập: ảnh đã lưu của đợt + khối đang xem; người nhập được tải ảnh khác / xoá ảnh. */
  function veAnhLuu() {
    const box = nd.querySelector('#anhLuu'); if (!box) return;
    const k = st.khoi; const a = anhCua(st.loai, k);
    const docMoi = anh[k] && anh[k].file && anh[k].loai === st.loai && !anh[k].daGui ? anh[k] : null; // ảnh vừa đọc điểm, chưa lưu
    box.innerHTML = `<div class="card" style="margin:8px 0;padding:10px 12px"><div class="small"><b>📷 Ảnh bảng điểm đã lưu — ${esc(LOAI[st.loai])}, khối ${k}</b> <span class="muted">(để mọi người đối chứng điểm)</span></div>
      ${a ? `<div class="row" style="gap:12px;align-items:flex-end;flex-wrap:wrap;margin-top:6px"><img src="/api/chat-luong/anh/${a.id}" data-xem="/api/chat-luong/anh/${a.id}" alt="Ảnh bảng điểm đã lưu khối ${k}" title="Bấm để xem to" style="max-width:260px;max-height:200px;border:1px solid #ccc;border-radius:6px;cursor:zoom-in">${sua ? '<button class="btn sm ghost" id="xoaAnhLuu" type="button">Xoá ảnh</button>' : ''}</div>` : '<div class="small muted" style="margin-top:4px">Chưa có ảnh.</div>'}
      ${sua && docMoi ? `<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px"><span class="small">Ảnh vừa dùng để đọc điểm khối ${k} <b>chưa lưu</b>:</span><button class="btn sm" id="luuAnhDoc" type="button">💾 Lưu ảnh vừa đọc</button></div>` : ''}
      ${sua ? `<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px"><label class="small" for="fAnhLuu">${a ? 'Thay bằng ảnh khác' : 'Chọn ảnh'} (chỉ lưu ảnh, không đọc điểm, không đổi bảng điểm):</label><input id="fAnhLuu" type="file" accept="image/*"><label class="btn sm sec" for="cAnhLuu" style="cursor:pointer">📸 Chụp ảnh</label><input id="cAnhLuu" type="file" accept="image/*" capture="environment" hidden><button class="btn sm" id="luuAnhChon" type="button" disabled>💾 Lưu ảnh</button></div>
        <div id="xemAnhChon" style="margin-top:6px"></div><div class="small muted">Dùng <b>📷 Nhập từ ảnh chụp</b> ở trên rồi bấm <b>Lưu bảng điểm</b> thì ảnh cũng tự được lưu.</div>` : ''}</div>`;
    box.querySelectorAll('img[data-xem]').forEach((im) => im.addEventListener('click', () => xemAnhTo(im.dataset.xem, im.alt)));
    const luuMot = async (btn, f, sau) => { // lưu một ảnh cho đợt + khối đang xem
      if (a && !confirm(`Khối ${k} — ${LOAI[st.loai]} đã có ảnh. Thay bằng ảnh mới?`)) return;
      btn.disabled = true; const cu = btn.textContent; btn.textContent = 'Đang lưu…';
      try { const { b64 } = await thuNhoAnh(f); await post('/chat-luong/anh', { loai: st.loai, khoi: k, anh: b64 }); if (sau) sau(); toast(`Đã lưu ảnh bảng điểm khối ${k}`); }
      catch (er) { toast(er.message || 'Không lưu được ảnh', 'bad'); btn.disabled = false; btn.textContent = cu; return; }
      await taiLaiAnh();
    };
    let urlChon = ''; let fChon = null;
    const chonTep = (e) => {
      const f = e.target.files[0]; fChon = f || null; const xem = box.querySelector('#xemAnhChon'); const nut = box.querySelector('#luuAnhChon');
      if (urlChon) URL.revokeObjectURL(urlChon); urlChon = f ? URL.createObjectURL(f) : '';
      xem.innerHTML = f ? `<img src="${urlChon}" alt="Ảnh vừa chọn khối ${k}" style="max-width:260px;max-height:200px;border:1px dashed #d9a400;border-radius:6px"> <span class="small muted">Ảnh vừa chọn (chưa lưu) — bấm <b>💾 Lưu ảnh</b>.</span>` : '';
      nut.disabled = !f;
    };
    box.querySelector('#fAnhLuu')?.addEventListener('change', chonTep);
    box.querySelector('#cAnhLuu')?.addEventListener('change', chonTep); // chụp bằng máy ảnh điện thoại
    box.querySelector('#luuAnhChon')?.addEventListener('click', (e) => { if (fChon) luuMot(e.target, fChon); });
    box.querySelector('#luuAnhDoc')?.addEventListener('click', (e) => luuMot(e.target, docMoi.file, () => { docMoi.daGui = true; }));
    box.querySelector('#xoaAnhLuu')?.addEventListener('click', async (e) => {
      if (!confirm(`Xoá ảnh bảng điểm khối ${k} — ${LOAI[st.loai]}? (Chỉ xoá ảnh, điểm đã nhập giữ nguyên.)`)) return;
      e.target.disabled = true;
      try { await del(`/chat-luong/anh/${a.id}`); toast('Đã xoá ảnh'); } catch (er) { toast(er.message || 'Không xoá được ảnh', 'bad'); }
      await taiLaiAnh();
    });
  }
  /** Chỉ tải lại danh sách ảnh đã lưu — KHÔNG vẽ lại bảng điểm (giữ phần đang nhập chưa lưu). */
  async function taiLaiAnh() { daLuu = await get('/chat-luong/anh').catch(() => daLuu); veAnhLuu(); }
  /** Sau khi lưu bảng điểm: lưu luôn các ảnh đã dùng để đọc điểm của đợt này (mỗi khối một ảnh). */
  async function guiAnhDaDoc() {
    const loi = []; let n = 0;
    for (const [k, a] of Object.entries(anh)) {
      if (a.daGui || !a.file || a.loai !== st.loai) continue;
      try { const { b64 } = await thuNhoAnh(a.file); await post('/chat-luong/anh', { loai: a.loai, khoi: Number(k), anh: b64 }); a.daGui = true; n++; }
      catch (er) { loi.push(`khối ${k}: ${er.message || er}`); }
    }
    if (loi.length) toast(`Điểm đã lưu, nhưng chưa lưu được ảnh ${loi.join('; ')}. Có thể tải ảnh lên lại ở mục Ảnh bảng điểm đã lưu.`, 'bad');
    else if (n) toast(`Đã lưu bảng điểm và ${n} ảnh bảng điểm để đối chứng`);
  }
  function datSua() { if (!daSua) { daSua = true; const c = nd.querySelector('#chuaLuu'); if (c) { c.className = 'note warn small'; c.innerHTML = 'Bảng có thay đổi <b>chưa lưu</b>. Bấm <b>Lưu bảng điểm</b> ở dưới để ghi vào hệ thống.'; } } }

  /** Tính lại cột Xếp thứ, Điểm TB lớp, Hạng, dòng TB môn theo các ô đang nhập. */
  function tinh() {
    const k = st.khoi; const lops = S.lops.filter((l) => l.khoi === k); const mons = monKhoi(k);
    const val = (l, m) => soDiem(grid[l.id]?.[m]) ?? themGk1(l.id, m);
    for (const m of mons) {
      const h = xepHang(lops.map((l) => ({ id: l.id, v: val(l, m) })));
      for (const l of lops) { const c = nd.querySelector(`[data-xt="${l.id}|${m}"]`); if (c) c.textContent = h.get(l.id) ?? ''; }
      // 1.87.0: TB môn của trường (nếu có) đứng trước. 1.87.1: bỏ dòng "cộng lớp"; chỉ tô vàng khi máy đọc chưa chắc hoặc lệch quá 0,3 so với trung bình cộng các lớp (dễ là đọc nhầm chữ số)
      const vt = lamTron(tb(lops.map((l) => val(l, m)))); const vs = soDiem(tbTr[`${k}|${m}`]);
      const t = nd.querySelector(`[data-tbm="${m}"]`);
      if (t) { t.textContent = vs != null ? vs.toFixed(2) : vt == null ? '' : vt.toFixed(2); t.style.fontStyle = vs == null ? 'italic' : ''; }
      const ip = nd.querySelector(`[data-tbt="${m}"]`); const lech = vs != null && vt != null && Math.abs(vs - vt) > 0.3;
      if (ip) { ip.placeholder = vt == null ? '' : vt.toFixed(2); const vang = lech || tbNghi.has(`${k}|${m}`); ip.style.background = vang ? '#fff3b0' : ''; ip.style.borderColor = vang ? '#d9a400' : ''; ip.title = lech ? `Lệch nhiều so với trung bình cộng các lớp (${vt.toFixed(2)}): kiểm tra lại số đọc từ ảnh` : ''; }
    }
    const tl = lops.map((l) => ({ id: l.id, v: tb(mons.map((m) => val(l, m))) ?? cu[l.id] ?? null }));
    const hl = xepHang(tl.map((x) => ({ id: x.id, v: x.v == null ? null : lamTron(x.v, 3) })));
    for (const x of tl) {
      const a = nd.querySelector(`[data-tbl="${x.id}"]`); const b = nd.querySelector(`[data-hl="${x.id}"]`);
      if (a) a.innerHTML = x.v == null ? '' : `${lamTron(x.v).toFixed(2)}${cu[x.id] != null && !mons.some((m) => val({ id: x.id }, m) != null) ? ' <span class="small muted" title="Điểm TB nhập thẳng theo cách cũ">(nhập thẳng)</span>' : ''}`;
      if (b) b.textContent = hl.get(x.id) ?? '';
    }
    const t = nd.querySelector('[data-tball]'); if (t) { const v = lamTron(tb(tl.map((x) => x.v))); t.textContent = v == null ? '' : v.toFixed(2); }
  }

  async function luu(btn) {
    const kiem = [];
    for (const l of S.lops) for (const [m, v] of Object.entries(grid[l.id] || {})) { const d = soDiem(v); if (d == null || d < 0 || d > 10) kiem.push(`${l.id} ${TEN_MON[m]}: "${v}"`); }
    for (const [key, v] of Object.entries(tbTr)) { const d = soDiem(v); if (d == null || d < 0 || d > 10) kiem.push(`TB môn khối ${key.split('|')[0]} ${TEN_MON[key.split('|')[1]]}: "${v}"`); }
    if (kiem.length) { toast(`Điểm không hợp lệ (phải từ 0 đến 10): ${kiem.slice(0, 4).join('; ')}`, 'bad'); return; }
    if (nghi.size + tbNghi.size && !confirm(`Còn ${nghi.size + tbNghi.size} ô tô vàng (máy chưa chắc chắn) mà chưa sửa hoặc chưa xác nhận. Vẫn lưu?`)) return;
    const ds = [];
    for (const l of S.lops) for (const m of TAT_CA_MON) { const d = soDiem(grid[l.id]?.[m]); ds.push({ lop_id: l.id, mon: m, diem: d == null ? '' : d }); }
    const dsTb = []; for (const k of [10, 11, 12]) for (const m of TAT_CA_MON) { const d = soDiem(tbTr[`${k}|${m}`]); dsTb.push({ khoi: k, mon: m, diem: d == null ? '' : d }); }
    const ok = await lam(btn, async () => { const kq = await put('/diem-mon', { loai: st.loai, ds }); await put('/tb-mon-truong', { loai: st.loai, ds: dsTb }); return kq; }, 'Đã lưu bảng điểm. Điểm TB lớp và thứ hạng đã cập nhật');
    if (ok !== undefined) { daSua = false; await guiAnhDaDoc(); await tai(); }
  }

  // ---- đọc ảnh: chọn tệp → chọn khối cho từng ảnh → Đọc điểm → điền vào bảng (chưa lưu)
  let chon = [];
  function guiAnh() {
    const f = nd.querySelector('#fAnh'); if (!f) return;
    f.addEventListener('change', () => {
      for (const c of chon) URL.revokeObjectURL(c.url);
      chon = [...f.files].map((file, i) => ({ file, url: URL.createObjectURL(file), khoi: [10, 11, 12][i] || st.khoi }));
      veDsAnh();
    });
    nd.querySelector('#cAnh')?.addEventListener('change', (e) => { // 1.84.0: chụp bằng máy ảnh điện thoại — một ảnh của khối đang xem
      const file = e.target.files[0]; if (!file) return;
      for (const c of chon) URL.revokeObjectURL(c.url);
      chon = [{ file, url: URL.createObjectURL(file), khoi: st.khoi }]; e.target.value = '';
      veDsAnh();
    });
  }
  /** 1.105.0: đọc tệp Excel → điền vào bảng (chưa lưu). Chỉ đổi những ô tệp có số. */
  async function docExcel(e) {
    const f = e.target.files[0]; if (!f) return; const loai = st.loai; let kq;
    const hien = (h, lop) => { const x = nd.querySelector('#docXl'); if (!x) return; x.open = true; const t = x.querySelector('#ttXl'); t.style.display = ''; t.className = `note ${lop} small`; t.innerHTML = h; };
    try { kq = phanTichDiemMon(await docTepBang(f), S.lops.map((l) => l.id)); } catch (er) { hien(`Không đọc được tệp: ${esc(er.message)}`, 'bad'); return; } finally { e.target.value = ''; }
    if (loai !== st.loai) return;
    const canh = kq.canhBao.map((c) => esc(c.replace(/\b(?:TOAN|VAN|ANH|LI|HOA|SINH|SU|DIA|GDCD|TIN|CN)\b/g, (m) => TEN_MON[m])));
    const cacLop = Object.keys(kq.lop);
    if (!cacLop.length) { hien(['Không thấy điểm nào. Tệp cần có dòng tiêu đề ghi tên các môn và cột Lớp ghi 10A1, 10A2…', ...canh].join('<br>'), 'bad'); return; }
    let n = 0; let doi = 0; const thayDoi = (a, b) => soDiem(a) != null && soDiem(a) !== soDiem(b);
    for (const l of cacLop) for (const [m, v] of Object.entries(kq.lop[l])) { n++; if (thayDoi(grid[l][m], v)) doi++; grid[l][m] = v; nghi.delete(`${l}|${m}`); }
    for (const x of kq.nghi) nghi.add(x);
    for (const [key, v] of Object.entries(kq.tb)) { if (thayDoi(tbTr[key], v)) doi++; tbTr[key] = v; tbNghi.delete(key); }
    const khoi = [10, 11, 12].filter((k) => cacLop.some((l) => l.startsWith(String(k)))); if (!khoi.includes(st.khoi)) st.khoi = khoi[0];
    daSua = true; veBang();
    hien(`✓ Đã điền ${n} ô điểm của ${cacLop.length} lớp (khối ${khoi.join(', ')}) vào <b>${esc(LOAI[st.loai])}</b>, <b>chưa lưu</b>.${doi ? ` <b>${doi} ô khác với điểm đang có.</b> Không muốn đổi thì tải lại trang, đừng bấm Lưu.` : ''} Kiểm tra từng khối rồi bấm Lưu bảng điểm.${canh.length ? `<br>${canh.join('<br>')}` : ''}`, canh.length || doi ? 'warn' : 'ok');
  }
  function veDsAnh() {
    const box = nd.querySelector('#dsAnh'); if (!box) return;
    box.innerHTML = chon.length ? chon.map((c, i) => `<div style="width:190px"><img src="${c.url}" data-xem="${c.url}" alt="Ảnh ${i + 1}" title="Bấm để xem to" style="width:100%;border:1px solid #ccc;border-radius:6px;cursor:zoom-in"><label class="small" for="ck${i}">Ảnh này là khối</label><select id="ck${i}" data-ck="${i}" style="width:100%">${[10, 11, 12].map((k) => `<option value="${k}" ${c.khoi === k ? 'selected' : ''}>Khối ${k}</option>`).join('')}</select></div>`).join('') +
      `<div style="align-self:end"><button class="btn" id="docNut" type="button">🔍 Đọc điểm từ ${chon.length} ảnh</button><div class="small muted" style="margin-top:4px">Máy đọc trên máy tính này, không gửi ảnh đi đâu. Mỗi ảnh khoảng nửa phút.</div></div>` : '';
    box.querySelectorAll('[data-xem]').forEach((im) => im.addEventListener('click', () => xemAnhTo(im.dataset.xem, 'Ảnh bảng điểm')));
    box.querySelectorAll('[data-ck]').forEach((s) => s.addEventListener('change', () => { chon[Number(s.dataset.ck)].khoi = Number(s.value); }));
    box.querySelector('#docNut')?.addEventListener('click', (e) => doc(e.target));
  }
  async function doc(btn) {
    const tt = nd.querySelector('#ttDoc'); const hien = (h, lop = 'note small') => { tt.style.display = ''; tt.className = lop; tt.innerHTML = h; };
    if (new Set(chon.map((c) => c.khoi)).size !== chon.length) { hien('Hai ảnh đang cùng một khối. Chọn lại khối cho từng ảnh.', 'note bad small'); return; }
    btn.disabled = true; const canh = []; let nDoc = 0;
    try {
      for (const c of chon) {
        const lops = S.lops.filter((l) => l.khoi === c.khoi); const mons = MON_KHOI[c.khoi];
        hien(`Đang đọc ảnh khối ${c.khoi}… <span id="pc">0</span>%`);
        const kq = await docBangDiemMon(c.file, c.khoi, (p) => { const e = tt.querySelector('#pc'); if (e) e.textContent = p; }, lops.length);
        canh.push(...kq.canhBao.map((x) => `Khối ${c.khoi}: ${x}`));
        if (!kq.dong.length) continue;
        // điền vào bảng: các môn của mẫu khối đó được thay bằng số đọc được (ô trống trong ảnh = bỏ điểm cũ của ô đó)
        lops.forEach((l, i) => {
          const d = kq.dong[i]; if (!d) return;
          for (const m of mons) {
            const x = d[m]; if (!x) continue;
            if (x.v) grid[l.id][m] = x.v; else delete grid[l.id][m];
            if (x.nghi) nghi.add(`${l.id}|${m}`); else nghi.delete(`${l.id}|${m}`);
          }
        });
        if (kq.tbMon) for (const m of mons) { // 1.87.0: dòng TB môn của trường
          const x = kq.tbMon[m]; if (!x) continue; const key = `${c.khoi}|${m}`;
          if (x.v) tbTr[key] = x.v; else delete tbTr[key];
          if (x.nghi) tbNghi.add(key); else tbNghi.delete(key);
        } else canh.push(`Khối ${c.khoi}: máy chưa nhận ra dòng TB môn trong ảnh, dòng TB môn đang ghi trung bình cộng các lớp (có thể gõ số của trường vào).`);
        anh[c.khoi] = { url: c.url, file: c.file, loai: st.loai }; nDoc++; daSua = true; st.khoi = c.khoi;
      }
    } catch (e) { hien(`Không đọc được ảnh: ${esc(e.message || e)}`, 'note bad small'); btn.disabled = false; return; }
    chon = chon.filter((c) => !anh[c.khoi] || anh[c.khoi].url !== c.url);
    veBang(); // vẽ lại (đóng khung chọn ảnh)
    const t2 = nd.querySelector('#ttDoc'); const k0 = nd.querySelector('#docAnh'); if (k0) k0.open = true;
    if (t2) { t2.style.display = ''; t2.className = canh.length ? 'note warn small' : 'note small'; t2.innerHTML = nDoc ? `✓ Đã điền điểm từ ${nDoc} ảnh vào bảng (<b>chưa lưu</b>). ${canh.length ? canh.map(esc).join('<br>') : 'Đối chiếu với ảnh rồi bấm Lưu.'}` : canh.map(esc).join('<br>') || 'Không đọc được ảnh nào.'; }
  }

  veTabs(); await tai().catch((e) => { nd.innerHTML = `<div class="note bad">${esc(e.message)}</div>`; });
}
