// ĐĂNG NHẬP cho quản trị viên, BGH, BCH Đoàn và GVCN.
import { post } from '../api.js';
import { S, napNguoiDung } from '../app.js';
import { lam, toast, giaTri, xemAnhTo } from '../ui.js';

export async function render(root) {
  if (S.user) await napNguoiDung().catch(() => {}); // hỏi lại máy chủ: phiên cũ có thể đã hết hạn
  if (S.user) { location.hash = S.user.doi_mat_khau ? '#/doi-mat-khau' : '#/quan-tri'; return; }
  root.innerHTML = `
    <div class="loginbox card"><h1>Đăng nhập</h1>
      <p class="muted small">Dành cho thầy cô và Ban chấp hành Đoàn trường. Học sinh không cần đăng nhập, chỉ cần vào <a href="#/">trang xếp hạng</a>.</p>
      <form id="f"><div class="fgrid" style="grid-template-columns:1fr">
        <div><label for="u">Tên đăng nhập</label><input id="u" name="ten_dang_nhap" autocomplete="username" autocapitalize="none" required></div>
        <div><label for="p">Mật khẩu</label><input id="p" name="mat_khau" type="password" autocomplete="current-password" required></div>
        <div><button class="btn" style="width:100%;justify-content:center">Đăng nhập</button></div></div></form>
      <p class="small muted">Quên mật khẩu? Nhờ quản trị viên đặt lại giúp.</p>
      <div class="qr-dn"><button type="button" id="qrTo" class="qr-anh" title="Phóng to mã QR"><img src="/qr/ma-qr-web.png" alt="Mã QR mở web thi đua" data-khong-xoay width="170" height="170"></button>
        <div><b>Quét để mở trên điện thoại</b><p class="small muted">Mở máy ảnh điện thoại, đưa vào mã rồi bấm đường dẫn hiện ra.</p><button type="button" class="btn sec sm" id="qrTo2">Phóng to</button></div></div></div>`;
  root.querySelectorAll('#qrTo,#qrTo2').forEach((b) => b.addEventListener('click', () => xemAnhTo('/qr/ma-qr-web.png', 'Quét để mở web thi đua')));
  root.querySelector('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await lam(e.submitter, () => post('/dang-nhap', giaTri(e.target)));
    if (!r) return;
    await napNguoiDung();
    toast(`Xin chào ${r.nguoi_dung.ho_ten}`, 'ok');
    location.hash = r.nguoi_dung.doi_mat_khau ? '#/doi-mat-khau' : '#/quan-tri';
  });
}
