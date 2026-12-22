// NHẬT KÝ & SAO LƯU (quản trị viên).
import { get, post, api, taiVe } from '../api.js';
import { esc, lam, toast, tabs, bang, hopThoai } from '../ui.js';

export async function render(root) {
  const st = { tab: 'sl' };
  root.innerHTML = '<h1>Nhật ký & sao lưu</h1><div id="tb"></div><div id="nd"></div>';
  const nd = root.querySelector('#nd');
  const veTabs = () => {
    root.querySelector('#tb').innerHTML = tabs([['sl', 'Sao lưu dữ liệu'], ['na', 'Nén ảnh, giải phóng ổ'], ['nk', 'Nhật ký thao tác']], st.tab);
    root.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => { st.tab = b.dataset.tab; veTabs(); tai(); }));
  };
  const tai = () => (st.tab === 'sl' ? veSl() : st.tab === 'na' ? veNa() : veNk()).catch((e) => { nd.innerHTML = `<div class="note bad">${esc(e.message)}</div>`; });

  async function veSl() {
    const ds = await get('/sao-luu');
    nd.innerHTML = `<div class="card"><p>Hệ thống <b>tự sao lưu mỗi ngày</b> (và mỗi lần khởi động), giữ 30 bản gần nhất trong thư mục <span class="code">du-lieu\sao-luu</span>. Nên chép định kỳ một bản ra USB hoặc ổ đám mây.</p>
      <p class="small muted">Khi web chạy trên mạng (ZoCloud): mỗi ngày tự tạo một <b>bản gọn</b> (tên có chữ <span class="code">gon</span>, chỉ có số liệu, không có ảnh, giữ 14 ngày) và mỗi tuần một <b>bản đầy đủ</b> có ảnh lúc đêm (tên có chữ <span class="code">tuan</span>, giữ 1 bản). Khôi phục bản gọn sẽ thay số liệu nhưng <b>giữ nguyên ảnh</b> đang có. Nên tải bản gọn mới nhất về máy mỗi tuần.</p>
      <div id="dongBo"></div>
      <div class="row"><button class="btn" id="tao">Tạo bản sao lưu ngay</button><label class="btn sec" style="margin:0;cursor:pointer">Tải bản sao lưu từ máy tính lên<input type="file" id="tl" accept=".sqlite,.gz" hidden></label></div></div>
      ${bang([{ t: 'Tên bản sao lưu', k: (x) => `<span class="code">${esc(x.ten)}</span>` }, { t: 'Dung lượng', k: (x) => `${(x.kich_thuoc / 1024).toFixed(0)} KB`, num: true },
        { t: '', k: (x) => `<button class="btn sm" data-kp="${esc(x.ten)}">Khôi phục</button> <button class="btn sm sec" data-t="${esc(x.ten)}">Tải về</button> <button class="btn sm ghost" data-x="${esc(x.ten)}">Xoá</button>` }], ds, { trong: 'Chưa có bản sao lưu.' })}
      <div class="note warn small" style="margin-top:14px">🔒 Chỉ <b>quản trị viên</b> mới khôi phục hoặc xoá bản sao lưu được, và phải <b>gõ lại mật khẩu</b> mỗi lần. <b>Khôi phục</b> sẽ thay toàn bộ số liệu thi đua (lớp, tuần, lỗi, điểm, học sinh, tài khoản, cấu hình) bằng nội dung bản đã chọn. Trước khi thay, hệ thống tự cất dữ liệu hiện tại thành một bản "truoc-khoi-phuc" để quay lại được. Nhật ký thao tác được giữ nguyên.</div>`;
    get('/dong-bo/trang-thai').then((t) => { // 1.83.0: máy trường tự đồng bộ từ web trên mạng mỗi tối Chủ nhật
      if (!t.co) return;
      const el = nd.querySelector('#dongBo'); if (!el) return;
      const ngay = (x) => (x ? new Date(x).toLocaleString('vi-VN', { hour12: false }) : '—');
      const k = t.ket_qua || {};
      el.innerHTML = `<div class="note ${t.loi_cuoi ? 'bad' : 'ok'} small" style="margin-bottom:10px"><b>Tự đồng bộ từ web trên mạng về máy này</b> (mỗi tối Chủ nhật): lần thành công gần nhất <b>${esc(ngay(t.lan_cuoi_ok))}</b>${k.sau ? ` · ${k.sau.ghi_nhan} lượt ghi nhận, ${k.sau.bao_cao} báo cáo lớp, thêm ${k.anh_them || 0} ảnh` : ''}.${t.loi_cuoi ? `<br>Lần thử ${esc(ngay(t.lan_cuoi_thu))} bị lỗi: ${esc(t.loi_cuoi)}` : ''}</div>`;
    }).catch(() => {});
    nd.querySelector('#tao').addEventListener('click', async (e) => { if (await lam(e.target, () => post('/sao-luu/tao'), 'Đã tạo bản sao lưu')) tai(); });
    nd.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => lam(b, () => taiVe(`/sao-luu/tai?ten=${encodeURIComponent(b.dataset.t)}`, b.dataset.t))));
    nd.querySelectorAll('[data-x]').forEach((b) => b.addEventListener('click', () => hopThoai(`<h3 style="margin-top:0">Xoá bản sao lưu?</h3><p><span class="code">${esc(b.dataset.x)}</span></p>
      <label for="mkx">Mật khẩu quản trị viên</label><input id="mkx" type="password" autocomplete="current-password">
      <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn ghost" data-dong="no">Huỷ</button><button class="btn bad" id="ok">Xoá</button></div>`, {
      onMo: (m, dong) => m.querySelector('#ok').addEventListener('click', async (e) => {
        const r = await lam(e.target, () => api(`/sao-luu/${encodeURIComponent(b.dataset.x)}`, { method: 'DELETE', body: { mat_khau: m.querySelector('#mkx').value } }), 'Đã xoá');
        if (r) { dong(null); tai(); }
      }),
    })));
    nd.querySelectorAll('[data-kp]').forEach((b) => b.addEventListener('click', () => khoiPhuc(b.dataset.kp)));
    nd.querySelector('#tl').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > 40 * 1024 * 1024) return toast('File lớn hơn 40 MB, không tải lên được', 'bad');
      const b64 = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(f); });
      const r = await lam(e.target, () => post('/sao-luu/tai-len', { noi_dung: b64 }), 'Đã tải lên và kiểm tra: đúng bản sao lưu của hệ thống');
      e.target.value = ''; if (r) tai();
    });
  }

  async function khoiPhuc(ten) {
    let tom;
    try { tom = await get(`/sao-luu/xem?ten=${encodeURIComponent(ten)}`); } catch (e) { return toast(e.message, 'bad'); }
    await hopThoai(`<h3 style="margin-top:0">Khôi phục từ bản sao lưu?</h3><p><span class="code">${esc(ten)}</span> có <b>${tom.lop}</b> lớp, <b>${tom.tuan}</b> tuần, <b>${tom.ghi_nhan}</b> dòng ghi nhận.</p>
      <div class="note bad small">Toàn bộ số liệu hiện tại sẽ bị thay bằng nội dung bản này (có cất sẵn một bản "truoc-khoi-phuc"). Tất cả người dùng nên ngừng nhập trong lúc khôi phục.</div>
      <label for="xn">Gõ <b>KHOI PHUC</b> để xác nhận</label><input id="xn" autocomplete="off">
      <label for="mk" style="margin-top:8px">Mật khẩu quản trị viên</label><input id="mk" type="password" autocomplete="current-password">
      <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn ghost" data-dong="no">Huỷ</button><button class="btn bad" id="ok">Khôi phục</button></div>`, {
      onMo: (m, dong) => m.querySelector('#ok').addEventListener('click', async (e) => {
        const r = await lam(e.target, () => post('/sao-luu/khoi-phuc', { ten, xac_nhan: m.querySelector('#xn').value.trim(), mat_khau: m.querySelector('#mk').value }));
        if (!r) return;
        dong(null);
        await hopThoai(`<h3 style="margin-top:0">Đã khôi phục xong</h3><p>Dữ liệu trước đó được cất ở <span class="code">${esc(r.ban_truoc)}</span>. Trang sẽ tải lại để nạp dữ liệu mới.</p><div class="row" style="justify-content:flex-end"><button class="btn" data-dong="ok">Tải lại</button></div>`);
        location.reload();
      }),
    });
  }
  // 1.82.0: nén lại ảnh cũ mức C (giữ kích thước, JPEG 0,7) để ổ host 1 GB đủ dùng cả năm học. Không đụng số liệu.
  async function veNa() {
    const h = await get('/nen-anh/tinh-hinh');
    const TEN = { anh_bao_cao: 'Ảnh sổ đầu bài (báo cáo lớp)', anh_nen_nep: 'Ảnh bảng tổng hợp nề nếp', tai_lieu_anh: 'Ảnh biên bản hội thi, vệ sinh, lao động', anh_vi_pham_thi: 'Ảnh vi phạm thi', anh_chat_luong: 'Ảnh bảng điểm chất lượng thi', anh_minh_chung_dh: 'Ảnh minh chứng lớp tiên tiến' };
    const conLai = h.bang.reduce((s, x) => s + x.con_lai, 0);
    nd.innerHTML = `<div class="card"><p>Ảnh chiếm gần hết ổ dữ liệu. Nút dưới đây <b>nén lại các ảnh cũ</b> giống cách web nén ảnh mới từ bản 1.82.0: <b>giữ nguyên kích thước</b>, chữ viết tay vẫn đọc được, ảnh nhẹ đi khoảng một nửa.</p>
      <p class="small muted">An toàn: chỉ thay phần dữ liệu ảnh khi ảnh nén <b>cùng kích thước</b> và <b>nhẹ hơn ít nhất 15%</b>; ảnh nào không đạt thì giữ nguyên. Không đổi số liệu, báo cáo, loại ảnh, ảnh cắt theo ngày hay chiều xoay đã nhớ. Mỗi ảnh chỉ xử lý một lần. Đang nén vẫn dùng web bình thường; đóng trang thì dừng, lần sau bấm lại sẽ làm tiếp. Nên <b>tải một bản sao lưu đầy đủ về máy trước</b> (ảnh gốc).</p>
      ${bang([{ t: 'Loại ảnh', k: (x) => esc(TEN[x.bang] || x.bang) }, { t: 'Chưa nén', k: (x) => `${x.con_lai} ảnh · ${x.mb_con_lai} MB`, num: true }, { t: 'Đã xử lý', k: (x) => `${x.da_xu_ly} ảnh`, num: true }, { t: 'Đã bớt', k: (x) => `${x.mb_bot} MB`, num: true }], h.bang)}
      ${h.mb_tep !== undefined ? `<p class="small">Tệp dữ liệu: <b>${h.mb_tep} MB</b>, trong đó <b>${h.mb_cho_trong_trong_tep} MB</b> là chỗ trống bên trong tệp (ảnh mới sẽ dùng lại chỗ này trước). Ổ còn trống: <b>${h.mb_o_con_trong} MB</b>.</p>` : ''}
      <div class="row"><button class="btn" id="nenBd" ${conLai ? '' : 'disabled'}>Nén ${conLai} ảnh cũ</button><button class="btn ghost" id="nenDung" hidden>Dừng</button>
      ${h.mb_tep !== undefined ? '<button class="btn sec" id="thuGon">Thu gọn tệp dữ liệu (trả chỗ trống về ổ)</button>' : ''}</div>
      <div id="nenTt" class="small" style="margin-top:8px"></div>
      <p class="small muted" style="margin-top:10px"><b>Thu gọn tệp dữ liệu</b>: làm sau khi nén xong, vào lúc vắng người (tối muộn). Web dừng trả lời khoảng vài chục giây trong lúc thu gọn.</p></div>`;
    const tt = nd.querySelector('#nenTt'); const nutBd = nd.querySelector('#nenBd'); const nutDung = nd.querySelector('#nenDung');
    let dung = false;
    nutDung.addEventListener('click', () => { dung = true; nutDung.disabled = true; tt.textContent = 'Đang dừng sau ảnh hiện tại…'; });
    const b64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
    async function nen1(a) {
      const res = await fetch(`/api/nen-anh/tep?bang=${a.bang}&id=${a.id}`, { credentials: 'same-origin' });
      if (!res.ok) throw new Error('Không tải được ảnh #' + a.id);
      const goc = await res.blob();
      let bmp = null; try { bmp = await createImageBitmap(goc); } catch { /* không giải mã được → giữ nguyên */ }
      if (!bmp) return post('/nen-anh/thay', { bang: a.bang, id: a.id, bo_qua: true });
      const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
      let moi = null;
      try { const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0); moi = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.7)); }
      catch { moi = null; } finally { try { bmp.close(); } catch { /* bỏ qua */ } c.width = 0; c.height = 0; }
      if (!moi || moi.size > goc.size * 0.85) return post('/nen-anh/thay', { bang: a.bang, id: a.id, bo_qua: true });
      return post('/nen-anh/thay', { bang: a.bang, id: a.id, anh: await b64(moi) });
    }
    nutBd?.addEventListener('click', async () => {
      dung = false; nutBd.disabled = true; nutDung.hidden = false; nutDung.disabled = false;
      let xong = 0; let nen = 0; let bot = 0; let loi = 0;
      try {
        while (!dung) {
          const ds = await get('/nen-anh/ds?gioi_han=20');
          if (!ds.length) break;
          for (const a of ds) {
            if (dung) break;
            try { const r = await nen1(a); if (r.ket_qua === 'da_nen') { nen++; bot += r.truoc - r.sau; } } catch (e) { loi++; if (loi > 10) throw e; }
            xong++; tt.innerHTML = `Đã xử lý <b>${xong}</b>/${conLai} ảnh · đã nén ${nen} ảnh · bớt <b>${(bot / 1048576).toFixed(1)} MB</b>${loi ? ` · ${loi} ảnh lỗi (bỏ qua)` : ''}`;
          }
          if (loi > 10) break;
        }
        if (nen) await post('/nen-anh/ghi-nhat-ky', { da_nen: nen, mb_bot: +(bot / 1048576).toFixed(1) }).catch(() => {});
        toast(dung ? 'Đã dừng. Lần sau bấm lại sẽ làm tiếp.' : `Xong: nén ${nen} ảnh, bớt ${(bot / 1048576).toFixed(1)} MB`, 'ok');
      } catch (e) { toast(e.message, 'bad'); }
      nutDung.hidden = true; await veNa().catch(() => {});
    });
    nd.querySelector('#thuGon')?.addEventListener('click', async (e) => {
      if (!(await hopThoai('<h3 style="margin-top:0">Thu gọn tệp dữ liệu?</h3><p>Web sẽ dừng trả lời khoảng vài chục giây. Nên làm lúc vắng người. Số liệu và ảnh giữ nguyên.</p><div class="row" style="justify-content:flex-end"><button class="btn ghost" data-dong="no">Huỷ</button><button class="btn" data-dong="ok">Thu gọn</button></div>'))) return;
      const r = await lam(e.target, () => post('/nen-anh/thu-gon'));
      if (r) { toast(r.bo_qua ? 'Tệp không có chỗ trống đáng kể, không cần thu gọn' : `Đã thu gọn: ${r.truoc} → ${r.sau} MB (${r.giay} giây)`, 'ok'); veNa().catch(() => {}); }
    });
  }
  async function veNk() {
    const ds = await get('/nhat-ky?gioi_han=300');
    nd.innerHTML = `<p class="muted small">300 thao tác gần nhất. Mọi thay đổi số liệu đều được ghi lại: ai, lúc nào, làm gì.</p>${bang([{ t: 'Lúc', k: (x) => esc(x.luc) }, { t: 'Người thực hiện', k: (x) => esc(x.ten) }, { t: 'Hành động', k: (x) => esc(x.hanh_dong) }, { t: 'Đối tượng', k: (x) => esc(x.doi_tuong) }, { t: 'Chi tiết', k: (x) => `<span class="small">${esc((x.chi_tiet || '').slice(0, 160))}</span>` }], ds)}`;
  }
  veTabs(); await tai();
}
