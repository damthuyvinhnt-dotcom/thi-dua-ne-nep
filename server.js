'use strict';
// ĐIỂM KHỞI CHẠY: node server.js  (hoặc bấm chay-web.bat)
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
// Có CSDL vừa nạp lên host (1.75.0) thì thay vào TRƯỚC khi mở CSDL.
try { require('./server/nhapcsdl').doiCsdlNeuSan(); } catch (e) { console.error('!!! Không thay được CSDL nạp lên:', e.message); }
const db = require('./server/db');
const { seed } = require('./server/seed');
const A = require('./server/auth');
const { taoRouter, taoMayChu, mayChuChuyenHuong } = require('./server/http');
const { layChungChi, THU_MUC } = require('./server/chungchi');

const PORT = Number(process.env.PORT) || 3000;
const router = taoRouter();

// Mỗi module nghiệp vụ là một tệp riêng, tự đăng ký các đường dẫn API của mình.
const MODULES = ['taikhoan', 'danhmuc', 'tuan', 'nhaplieu', 'baocaolop', 'hosolop', 'hoithi', 'laodongvs', 'gvcnds', 'anh', 'nennep', 'viphamthi', 'anhchatluong', 'minhchungdh', 'tonghop', 'hocsinh', 'khieunai', 'congkhai', 'nenanh', 'dongbo', 'hethong'];
// Mỗi module nạp riêng: một module lỗi chỉ làm chức năng đó dừng (ghi rõ ra màn hình), các chức năng còn lại vẫn chạy (1.46.7).
const MODULE_LOI = [];
for (const m of MODULES) {
  try { require(`./server/modules/${m}`).register(router); }
  catch (e) { MODULE_LOI.push(m); console.error(`!!! Module "${m}" không nạp được, bỏ qua để web vẫn chạy:`, e && e.stack ? e.stack : e); }
}
if (MODULE_LOI.length) console.error(`!!! CÁC MODULE LỖI: ${MODULE_LOI.join(', ')} - báo người quản trị.`);
// Lỗi bất ngờ ở một yêu cầu không được làm sập cả máy chủ.
process.on('uncaughtException', (e) => console.error('Lỗi bất ngờ (máy chủ vẫn chạy):', e && e.stack ? e.stack : e));
process.on('unhandledRejection', (e) => console.error('Lỗi chưa được xử lý (máy chủ vẫn chạy):', e && e.stack ? e.stack : e));

// Lần chạy đầu: nạp tiêu chí từ QĐ 174 và tạo tài khoản quản trị với mật khẩu ngẫu nhiên.
const moi = seed();
if (db.get("SELECT COUNT(*) n FROM nguoi_dung WHERE vai_tro = 'admin'").n === 0) {
  // Trên host không mở được tệp: đặt MAT_KHAU_ADMIN_DAU (>= 8 ký tự) để dùng làm mật khẩu lần đầu (1.74.5).
  const mkDat = String(process.env.MAT_KHAU_ADMIN_DAU || '');
  const mk = mkDat.length >= 8 ? mkDat : A.taoMatKhauNgauNhien(10);
  db.run('INSERT INTO nguoi_dung (ten_dang_nhap, mat_khau, ho_ten, vai_tro) VALUES (?,?,?,?)', 'admin', A.bamMatKhau(mk), 'Quản trị viên', 'admin');
  const f = path.join(path.dirname(db.file), 'TAI-KHOAN-ADMIN-LAN-DAU.txt');
  fs.writeFileSync(f, `Tài khoản quản trị lần đầu\r\nTên đăng nhập: admin\r\nMật khẩu: ${mk}\r\n\r\nĐăng nhập xong hệ thống sẽ yêu cầu đổi mật khẩu. Đổi xong hãy XOÁ file này.\r\n`, 'utf8');
  console.log(`\n>>> Đã tạo tài khoản admin. Mật khẩu lần đầu nằm trong file: ${f}\n`);
}
// Quên mật khẩu admin trên host (1.75.1): đặt DAT_LAI_MK_ADMIN (>= 8 ký tự) rồi deploy -> mật khẩu admin thành giá trị đó,
// đăng nhập xong bắt đổi. Đổi xong PHẢI xoá biến và deploy lại, nếu không mỗi lần khởi động sẽ đặt lại.
{
  const mkMoi = String(process.env.DAT_LAI_MK_ADMIN || '');
  if (mkMoi.length >= 8) {
    const r = db.run("UPDATE nguoi_dung SET mat_khau = ?, doi_mat_khau = 1, hoat_dong = 1 WHERE ten_dang_nhap = 'admin'", A.bamMatKhau(mkMoi));
    console.log(`>>> Đã đặt lại mật khẩu admin theo biến DAT_LAI_MK_ADMIN (${r.changes} tài khoản). Nhớ xoá biến này rồi deploy lại.`);
  }
}
if (moi) console.log('>>> Đã nạp 33 lớp, danh mục lỗi và tiêu chí GVCN theo QĐ 174/QĐ-THPT NT.');

// HTTPS (mã hoá đường truyền) nếu có chứng chỉ; cổng HTTP cũ chỉ chuyển người dùng sang HTTPS.
const tls = layChungChi();
A.dungHttps.bat = !!tls;
const srv = taoMayChu({ router, publicDir: path.join(__dirname, 'public'), xacThuc: A.xacThuc, tls });
// Cổng bị chiếm (đã mở web lần nữa) thì báo rõ rồi thoát, không treo ngầm không phục vụ ai.
srv.on('error', (e) => { console.error(`!!! Không mở được cổng (${e.code || e.message}). Có thể web đã đang chạy ở cửa sổ khác. Đóng cửa sổ cũ rồi chạy lại.`); process.exit(1); });
const CONG_HTTPS = Number(process.env.HTTPS_PORT) || 3443;
const dsIp = Object.values(os.networkInterfaces()).flat().filter((i) => i && i.family === 'IPv4' && !i.internal).map((i) => i.address);
if (tls) {
  srv.listen(CONG_HTTPS, '0.0.0.0', () => {
    console.log(`THI ĐUA NỀ NẾP – đang chạy HTTPS tại https://localhost:${CONG_HTTPS}`);
    for (const ip of dsIp) console.log(`  Các máy trong trường mở: https://${ip}:${CONG_HTTPS}`);
    console.log(`  (Cổng cũ ${PORT} tự chuyển sang HTTPS. Chứng chỉ tự ký: lần đầu trình duyệt sẽ cảnh báo, xem ${THU_MUC})`);
  });
  const chuyenHuong = mayChuChuyenHuong(CONG_HTTPS);
  chuyenHuong.on('error', (e) => console.error(`Cổng chuyển hướng ${PORT} không mở được (${e.code || e.message}); web vẫn chạy ở cổng HTTPS ${CONG_HTTPS}.`));
  chuyenHuong.listen(PORT, '0.0.0.0');
} else {
  console.warn('!!! CHƯA CÓ HTTPS (không tìm thấy OpenSSL để tạo chứng chỉ) – đang chạy HTTP, dữ liệu đi không mã hoá.');
  srv.listen(PORT, '0.0.0.0', () => {
    console.log(`THI ĐUA NỀ NẾP – đang chạy tại http://localhost:${PORT}`);
    for (const ip of dsIp) console.log(`  Các máy trong trường mở: http://${ip}:${PORT}`);
  });
}

// Sao lưu tự động mỗi ngày (và một lần lúc khởi động).
// Module hệ thống hỏng thì chỉ mất sao lưu tự động, máy chủ vẫn chạy (1.67.0).
const sl = () => { try { require('./server/modules/hethong').taoBanSaoLuu(); } catch (e) { console.error('Sao lưu lỗi:', e.message); } };
if (!process.env.KHONG_SAO_LUU) { sl(); setInterval(sl, 24 * 3600e3).unref(); }
// Trên host (SAO_LUU_GON=1, 1.76.0): sao lưu gọn mỗi ngày + đầy đủ mỗi tuần lúc đêm — xem hethong.tuDongTrenHost.
else if (process.env.SAO_LUU_GON) {
  const slHost = () => { try { require('./server/modules/hethong').tuDongTrenHost(); } catch (e) { console.error('Sao lưu trên host lỗi:', e.message); } };
  setTimeout(slHost, 60e3).unref(); setInterval(slHost, 3600e3).unref();
}
