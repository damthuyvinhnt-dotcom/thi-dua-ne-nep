// TIÊU CHÍ THI ĐUA CÁC LỚP (công khai, chỉ xem): số điểm lấy trực tiếp từ Cấu hình & danh mục nên sửa ở đó là trang này đổi theo.
import { get } from '../api.js';
import { esc } from '../ui.js';

const so = (x) => String(x).replace('.', ',');
const NHOM = [
  ['nenep_tru', 'Nề nếp – điểm trừ', '−'], ['nenep_cong', 'Nề nếp – điểm cộng', '+'],
  ['hoctap_tru', 'Học tập – điểm trừ', '−'], ['hoctap_cong', 'Học tập – điểm cộng', '+'],
];

function mucDiem(l, dau) {
  if (l.kieu === 'bac' && l.tham_so) {
    const t = JSON.parse(l.tham_so);
    const giua = t.tu11 != null ? `5–10 HS: ${dau}${so(t.tu5)} · từ 11 HS: ${dau}${so(t.tu11)}` : `từ 5 HS: ${dau}${so(t.tu5)}`;
    return `Dưới 5 HS: ${dau}${so(t.duoi5)}/HS · ${giua}`;
  }
  const donVi = { hs: '/HS/lần', lop: '/lớp/lần', nv: '/nhiệm vụ', gio: '/giờ' }[l.don_vi] || '';
  return `<b>${dau}${so(l.diem)}</b>${l.kieu === 'tu_dong' ? '/tuần (tự cộng)' : donVi}`;
}

// Bỏ phần ghi chú nội bộ (ngày bổ sung, nơi chỉnh điểm) và phần chỉ lặp lại mức điểm.
const ghiChu = (s) => {
  const t = String(s || '').replace(/\([^)]*(bổ sung|Cấu hình)[^)]*\)/gi, '').replace(/^Bổ sung từ năm học.*$/i, '').trim();
  return /^(Dưới 5 HS|[\d,]+ điểm\/)/.test(t) ? '' : t;
};

export async function render(root) {
  const d = await get('/cong-khai/tieu-chi-lop');
  const c = d.cau_hinh;
  const g = c.giai_lop || {};
  const bangNhom = ([ma, ten, dau]) => {
    const ds = d.muc.filter((l) => l.nhom === ma);
    if (!ds.length) return '';
    return `<h3>${ten}</h3><div class="tw"><table><thead><tr><th>Nội dung</th><th>Điểm</th></tr></thead><tbody>
      ${ds.map((l) => `<tr><td>${esc(l.ten)}${ghiChu(l.ghi_chu) ? `<div class="small muted">${esc(ghiChu(l.ghi_chu))}</div>` : ''}</td><td>${mucDiem(l, dau)}</td></tr>`).join('')}
    </tbody></table></div>`;
  };

  root.innerHTML = `<div class="row between noprint"><h1 style="margin:0">Tiêu chí thi đua các lớp</h1><button class="btn sec sm" id="in">🖨 In tiêu chí</button></div>
    <p class="muted">${esc(c.truong)} · Năm học ${esc(c.nam_hoc)}. Trang chỉ để xem.</p>
    <section class="card"><h2>1. Cách tính điểm tuần</h2>
      <ul>
        <li><b>Điểm nề nếp</b> = ${so(c.diem_goc)} − điểm trừ + điểm cộng.</li>
        <li><b>Điểm học tập</b> = hệ số × (${so(c.diem_goc)} − điểm trừ + điểm cộng) ÷ tổng số giờ thực học trong tuần. Hệ số: lớp chọn ${so(c.he_so_lop_chon)}, lớp đại trà ${so(c.he_so_dai_tra)}.</li>
        <li><b>Điểm thi đua tuần</b> = Điểm nề nếp + Điểm học tập × ${so(c.nhan_hoc_tap)}. Xếp hạng trong từng khối.</li>
        <li>Sổ tự quản nộp muộn hoặc kê khai sai: điểm học tập tuần = <b>0</b>.</li>
        ${d.lop_chon.length ? `<li>Lớp chọn: ${d.lop_chon.map(esc).join(', ')}.</li>` : ''}
      </ul></section>
    <section class="card"><h2>2. Mức điểm trừ, điểm cộng</h2>${NHOM.map(bangNhom).join('')}</section>
    <section class="card"><h2>3. Hội thi, hoạt động (cộng vào học kỳ)</h2>
      <div class="tw"><table><thead><tr><th>Kết quả của lớp</th><th>Điểm</th></tr></thead><tbody>
        ${[['Giải nhất', g.nhat], ['Giải nhì', g.nhi], ['Giải ba', g.ba], ['Giải tư', g.kk], ['Giải năm', g.nam ?? 3], ['Có tham gia, không có giải', 3]].map(([t, v]) => `<tr><td>${t}</td><td><b>+${so(v)}</b></td></tr>`).join('')}
        <tr><td>Xung phong gửi bài dự thi cấp trên (mỗi lần)</td><td><b>+${so(c.xung_phong)}</b></td></tr>
        <tr><td>Không tham gia hoặc làm đối phó</td><td><b>${so(c.khong_tham_gia)}</b></td></tr>
      </tbody></table></div></section>
    <section class="card"><h2>4. Tháng, học kỳ, năm học</h2>
      <ul><li><b>Tháng</b> = tổng điểm các tuần có ngày bắt đầu trong tháng.</li>
        <li><b>Học kỳ</b> = tổng điểm các tuần + điểm hội thi, hoạt động − điểm vi phạm quy chế thi.</li>
        <li><b>Cả năm</b> = Học kỳ I + Học kỳ II.</li></ul></section>
    <section class="card"><h2>5. Tiêu chuẩn lớp tiên tiến (đủ cả 6)</h2>
      <ol><li>Điểm thi đua xếp từ hạng 1 đến ${c.top_tien_tien} trong khối.</li>
        <li>Không có HS bị kỷ luật từ cảnh cáo trở lên, không dùng điện thoại trong giờ, không vi phạm giao thông, pháp luật bị công an xử lý.</li>
        <li>Công tác Đoàn xếp loại A.</li>
        <li>HS hạnh kiểm Tốt từ ${c.hk_tot_min}% và không có HS Chưa đạt.</li>
        <li>HS học lực Giỏi + Khá từ ${c.hl_a_min}% (nhóm A) hoặc ${c.hl_b_min}% (nhóm B).</li>
        <li>Chất lượng thi giữ bậc hoặc tăng bậc.</li></ol></section>`;
  root.querySelector('#in').addEventListener('click', () => window.print());
}
