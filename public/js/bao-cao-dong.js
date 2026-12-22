// Bảng nhập các dòng lỗi / việc tốt của LỚP TỰ BÁO CÁO: dùng chung cho trang cán sự (học sinh nhập) và trang BCH duyệt (sửa trước khi duyệt).
import { esc, ngayVN, hopThoai } from './ui.js';

const NHOM = [['nenep_tru', 'Nề nếp — điểm trừ'], ['nenep_cong', 'Nề nếp — điểm cộng'], ['hoctap_tru', 'Học tập — điểm trừ'], ['hoctap_cong', 'Học tập — điểm cộng']];
const maHs = (lop, n) => `${lop}-${String(n).padStart(2, '0')}`;
export const phanTichStt = (txt) => String(txt || '').split(/[\s,;.]+/).filter(Boolean).map(Number);
const ngan = (t) => (t.length > 60 ? t.slice(0, 58) + '…' : t);

function oNoiDung(loi, chon) {
  return `<option value="">— Chọn nội dung —</option>${NHOM.filter(([n]) => loi.some((l) => l.nhom === n)).map(([n, t]) => `<optgroup label="${t}">${loi.filter((l) => l.nhom === n).map((l) => `<option value="${l.ma}" ${l.ma === chon ? 'selected' : ''}>${esc(ngan(l.ten))}</option>`).join('')}</optgroup>`).join('')}`;
}

/** Chỉ đọc: một dòng thành chữ để xem lại. */
export function moTaDong(d, loi, lopId) {
  const l = loi.find((x) => x.ma === d.ma_loi);
  const ai = d.stt && d.stt.length ? d.stt.map((n) => maHs(lopId, n)).join(', ') + (d.so_lan > 1 ? ` (mỗi em ${d.so_lan} lượt)` : '') : `${d.so_luong} ${l && l.don_vi === 'hs' ? 'HS' : 'lần'}`;
  return `${ngayVN(d.ngay)} · <b>${esc(l ? l.ten : d.ma_loi)}</b> · ${esc(ai)}${d.ghi_chu ? ` <span class="muted small">(${esc(d.ghi_chu)})</span>` : ''}`;
}

/**
 * Vẽ bảng sửa được. opts: { loi, tuan, lopId, dong, coTick } — coTick: thêm ô tick "Ghi" (BCH bỏ tick dòng trùng / sai).
 * Trả về { doc(): dong[] } để lấy dữ liệu khi lưu.
 */
export function bangDong(el, { loi, tuan, lopId, dong = [], coTick = false }) {
  const ngayMd = (() => { const h = new Date(); const s = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`; return s >= tuan.tu_ngay && s <= tuan.den_ngay ? s : tuan.tu_ngay; })();
  el.innerHTML = `<div class="tw"><table class="table-in"><thead><tr>${coTick ? '<th>Ghi</th>' : ''}<th>Ngày</th><th>Nội dung</th><th>STT học sinh / số lượng</th><th>Ghi chú</th><th></th></tr></thead><tbody></tbody></table></div>
    <div class="row" style="margin-top:8px"><button type="button" class="btn sec sm" data-them>+ Thêm dòng</button><span class="hint">Lỗi của từng bạn: gõ <b>số thứ tự</b> trong danh sách lớp, cách nhau dấu phẩy (VD: 5, 12 → ${esc(maHs(lopId, 5))}, ${esc(maHs(lopId, 12))}). Lỗi tính cho cả lớp: gõ số lần.</span></div>`;
  const tb = el.querySelector('tbody');
  const capNhat = (tr) => {
    const l = loi.find((x) => x.ma === tr.querySelector('.nd').value);
    const theoHs = !l || l.don_vi === 'hs';
    tr.querySelector('.stt').style.display = theoHs ? '' : 'none';
    tr.querySelector('.sl').style.display = theoHs ? 'none' : '';
    tr.querySelector('.ma').textContent = theoHs ? phanTichStt(tr.querySelector('.stt').value).filter((n) => Number.isInteger(n) && n >= 1 && n <= 99).map((n) => maHs(lopId, n)).join(', ') : (l ? 'tính cho cả lớp' : '');
  };
  const them = (d = {}) => {
    tb.insertAdjacentHTML('beforeend', `<tr>${coTick ? '<td><input type="checkbox" class="giu" checked aria-label="Ghi dòng này"></td>' : ''}
      <td><input type="date" class="ng" min="${tuan.tu_ngay}" max="${tuan.den_ngay}" value="${esc(d.ngay || ngayMd)}" style="width:150px"></td>
      <td><select class="nd" style="min-width:220px;max-width:340px">${oNoiDung(loi, d.ma_loi)}</select></td>
      <td><input class="stt" placeholder="VD: 5, 12" value="${esc((d.stt || []).join(', '))}" style="width:130px" autocomplete="off"><input class="sl" type="number" min="1" max="100" value="${esc(d.so_luong || 1)}" style="width:80px"><div class="hint ma"></div></td>
      <td><input class="gc" maxlength="200" value="${esc(d.ghi_chu || '')}" style="min-width:140px"></td>
      <td><button type="button" class="btn sm ghost" data-bo title="Bỏ dòng này">✕</button></td></tr>`);
    const tr = tb.lastElementChild;
    tr.querySelector('.nd').addEventListener('change', () => capNhat(tr));
    tr.querySelector('.stt').addEventListener('input', () => capNhat(tr));
    tr.querySelector('[data-bo]').addEventListener('click', () => tr.remove());
    capNhat(tr);
  };
  dong.forEach(them);
  el.querySelector('[data-them]').addEventListener('click', () => them());
  return {
    /** caDong = true: lấy cả dòng đang bỏ tick (BCH bấm "Lưu" giữa chừng — chưa duyệt thì không bỏ dòng nào). */
    doc(caDong = false) {
      return [...tb.querySelectorAll('tr')].filter((tr) => caDong || !coTick || tr.querySelector('.giu').checked).map((tr) => {
        const l = loi.find((x) => x.ma === tr.querySelector('.nd').value);
        const theoHs = !l || l.don_vi === 'hs';
        return { ngay: tr.querySelector('.ng').value, ma_loi: tr.querySelector('.nd').value, stt: theoHs ? phanTichStt(tr.querySelector('.stt').value) : [], so_luong: theoHs ? 1 : Number(tr.querySelector('.sl').value || 1), ghi_chu: tr.querySelector('.gc').value };
      }).filter((d) => d.ma_loi || d.stt.length);
    },
  };
}

/**
 * 1.94.0: Tổng số giờ thực học phải = Tốt + Khá + Đạt + Chưa đạt. Trả null khi khớp (hoặc chưa nhập gì), ngược lại { cong, tong, chan, chu }.
 * chan = true: máy chủ không nhận (tổng 4 loại lớn hơn tổng giờ, có từ trước); false: chỉ nhắc, vẫn lưu được.
 */
export function lechGio(g) {
  if (!g || ['tong_gio', 'gio_tot', 'gio_kha', 'gio_tb', 'gio_yeu'].every((k) => g[k] === '' || g[k] == null)) return null;
  const n = (k) => Number(g[k]) || 0; const vn = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
  // 1.99.0: số giờ phải là số nguyên → báo và không cho lưu
  const le = [['tong_gio', 'Tổng số giờ'], ['gio_tot', 'Tốt'], ['gio_kha', 'Khá'], ['gio_tb', 'Đạt'], ['gio_yeu', 'Chưa đạt']].filter(([k]) => !Number.isInteger(n(k)));
  if (le.length) return { cong: 0, tong: 0, chan: true, le: true, chu: `Số giờ phải là số nguyên. Đang ghi lẻ: ${le.map(([k, t]) => `${t} ${vn(n(k))}`).join(', ')}.` };
  const cong = n('gio_tot') + n('gio_kha') + n('gio_tb') + n('gio_yeu'); const tong = n('tong_gio');
  if (Math.abs(cong - tong) < 0.001) return null;
  const phep = `Tốt ${vn(n('gio_tot'))} + Khá ${vn(n('gio_kha'))} + Đạt ${vn(n('gio_tb'))} + Chưa đạt ${vn(n('gio_yeu'))} = ${vn(cong)} giờ`;
  if (g.tong_gio === '' || g.tong_gio == null) return { cong, tong: null, chan: false, chu: `${phep}, nhưng chưa nhập Tổng số giờ thực học. Để trống ô này thì giờ học mục 3 không được lưu.` };
  return { cong, tong, chan: cong > tong, chu: `${phep}, nhưng Tổng số giờ thực học đang ghi ${vn(tong)} giờ (${cong > tong ? 'thừa' : 'thiếu'} ${vn(Math.abs(cong - tong))} giờ).` };
}

/** 1.96.0: hộp báo lệch giờ DÙNG CHUNG cho cán sự, lớp trực, BCH. Trả true nếu được lưu / duyệt tiếp. l = kết quả lechGio; nhan = chữ nút đi tiếp. */
export async function hoiLechGio(l, tieuDe, nhan = 'Vẫn lưu') {
  if (!l) return true;
  const tiep = await hopThoai(`<h3 style="margin-top:0">⚠ ${esc(tieuDe)}: ${l.le ? 'số giờ chưa đúng' : 'giờ học chưa khớp'}</h3><p>${esc(l.chu)}</p>
    <p class="small muted">Tổng số giờ thực học phải bằng số giờ Tốt + Khá + Đạt + Chưa đạt. Đối chiếu lại với ô “Tổng hợp chung” của sổ đầu bài.</p>
    <div class="row" style="justify-content:flex-end;margin-top:16px">${l.chan ? '' : `<button type="button" class="btn ghost" data-dong="ok">${esc(nhan)}</button>`}<button type="button" class="btn" data-dong="no">Quay lại sửa</button></div>`);
  return !!tiep && !l.chan;
}

/** Ô nhập bảng giờ học (sổ đầu bài). */
export function oGio(el, g = {}, { khoa = false } = {}) {
  const o = (k, t) => `<div><label>${t}</label><input type="number" min="0" max="80" step="1" inputmode="numeric" data-g="${k}" value="${g && g[k] != null ? esc(g[k]) : ''}" ${khoa ? 'disabled' : ''}></div>`;
  el.innerHTML = `<div class="fgrid">${o('tong_gio', 'Tổng số giờ thực học')}${o('gio_tot', 'Giờ Tốt (T)')}${o('gio_kha', 'Giờ Khá (K)')}${o('gio_tb', 'Giờ Đạt (Đ)')}${o('gio_yeu', 'Giờ Chưa đạt (CĐ)')}</div><div class="note bad small" data-lech role="status" style="margin-top:8px" hidden></div>`;
  const lech = () => {
    if (khoa) return null;
    const g = Object.fromEntries([...el.querySelectorAll('[data-g]')].map((i) => [i.dataset.g, i.value]));
    return lechGio(g) || (g.tong_gio !== '' && !(Number(g.tong_gio) > 0) ? { cong: 0, tong: 0, chan: false, chu: 'Tổng số giờ thực học đang ghi 0. Phải lớn hơn 0; để 0 thì giờ học mục 3 không được lưu.' } : null); // 1.96.0
  };
  const baoLech = () => { const l = lech(); const n = el.querySelector('[data-lech]'); n.hidden = !l; n.textContent = l ? `⚠ ${l.le ? '' : 'Giờ học chưa khớp: '}${l.chu}` : ''; };
  el.addEventListener('input', baoLech); baoLech();
  return {
    /** Tổng giờ không bằng Tốt + Khá + Đạt + Chưa đạt → { chan, chu }; khớp → null. */
    lech,
    doc: () => { const v = Object.fromEntries([...el.querySelectorAll('[data-g]')].map((i) => [i.dataset.g, i.value === '' ? '' : Number(i.value)])); return v.tong_gio === '' ? null : v; },
    /** Điền số (VD máy đọc từ ảnh sổ đầu bài); giá trị null giữ nguyên ô. nghi[k] = true → tô vàng ô máy chưa chắc (sửa ô là hết vàng). */
    dat: (v, nghi = {}) => {
      for (const i of el.querySelectorAll('[data-g]')) {
        if (i.disabled || !v) continue;
        if (v[i.dataset.g] != null) { i.value = v[i.dataset.g]; i.dispatchEvent(new Event('input', { bubbles: true })); }
        i.style.background = nghi[i.dataset.g] ? '#fff3c4' : ''; i.title = nghi[i.dataset.g] ? 'Máy chưa chắc — em xem lại ảnh' : '';
        i.addEventListener('input', () => { i.style.background = ''; i.title = ''; }, { once: true });
      }
    },
    trong: () => [...el.querySelectorAll('[data-g]')].every((i) => i.value === ''),
  };
}
