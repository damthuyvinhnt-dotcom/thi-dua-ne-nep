# Chạy web thi đua bằng MySQL để đưa lên hosting (từ bản 1.71.0)

Web vẫn chạy SQLite như cũ ở máy trường. Khi có cấu hình MySQL thì tự chuyển sang MySQL, không phải sửa chương trình.
Gói hosting cần: **Linux Hosting / NVMe Hosting có «Setup Node.js App»** (nhà cung cấp đã xác nhận) và **MySQL hoặc MariaDB** (MySQL ≥ 8.0.13 hoặc MariaDB ≥ 10.2.1).

> Tình trạng (02/12/2026): đã thử trên **MariaDB 10.11** với dữ liệu thật: nạp đủ 29 bảng khớp số dòng (17 giây, kể cả ảnh), điểm tuần/kỳ/năm/GVCN/danh hiệu **giống hệt từng byte** so với SQLite, bộ kiểm API cho kết quả như SQLite (57 đạt, 7 lỗi do đã quá hạn nhập tuần 10), sao lưu → làm hỏng → khôi phục đúng. **Chưa thử trên MySQL 8** (nếu host dùng MySQL thay vì MariaDB). Lần đầu lên host nên chạy thử bằng một CSDL trống rồi mới nạp dữ liệu thật.

## 1. Tạo CSDL trên cPanel
1. cPanel → **MySQL® Databases** → tạo CSDL (VD `tenhost_thidua`), tạo người dùng + mật khẩu, **gán toàn quyền** người dùng cho CSDL.
2. Ghi lại 3 thứ: tên CSDL, tên người dùng (đều có tiền tố `tenhost_`), mật khẩu.

## 2. Đưa chương trình lên
1. Nén thư mục web **bỏ `du-lieu/` và bỏ ảnh `.jpg` ở gốc** (bản `thi-dua-v1.71.0-ma-nguon-….zip` đã bỏ sẵn), tải lên File Manager, giải nén vào một thư mục, VD `thidua`.
2. cPanel → **Setup Node.js App** → Create Application:
   - Node.js version: chọn **bản cao nhất có** (từ 20 trở lên).
   - Application root: `thidua` · Application startup file: `server.js`.
   - Environment variables (thêm từng dòng):

| Tên | Giá trị |
|---|---|
| `DB_DRIVER` | `mysql` |
| `DB_HOST` | `localhost` |
| `DB_NAME` | tên CSDL ở bước 1 |
| `DB_USER` | tên người dùng ở bước 1 |
| `DB_PASSWORD` | mật khẩu ở bước 1 |
| `KHONG_HTTPS` | `1` (HTTPS do host lo, không tạo chứng chỉ tự ký) |

3. Bấm **Run NPM Install** (cài thư viện `mysql2`, khoảng 1 MB) rồi **Restart**.
4. Lần chạy đầu web tự tạo bảng và tài khoản `admin`; mật khẩu lần đầu nằm trong `du-lieu/TAI-KHOAN-ADMIN-LAN-DAU.txt` (xem bằng File Manager, xem xong xoá tệp).
5. Gắn tên miền cho ứng dụng ở cPanel, bật SSL (AutoSSL) cho tên miền.

Có thể thay các biến môi trường bằng tệp `du-lieu/mysql.json` (không để tệp này trong gói zip gửi người khác):

```json
{ "host": "localhost", "database": "tenhost_thidua", "user": "tenhost_thidua", "password": "..." }
```

## 3. Chuyển dữ liệu đang có (SQLite → MySQL)
Dùng bản sao lưu `.sqlite` (tạo trong web: Quản trị → Nhật ký & sao lưu, hoặc tệp trong `du-lieu/sao-luu`). Công cụ **chỉ đọc** tệp SQLite, không sửa nó.

**Cách A – chạy trên máy trường, nối từ xa vào MySQL của host** (cần host cho nối từ xa: cPanel → **Remote MySQL**, thêm IP máy trường; một số host chặn):

```powershell
cd D:\THI-DUA-NAM-TRUC
npm install mysql2
$env:DB_HOST="tên-máy-chủ-mysql-của-host"; $env:DB_NAME="tenhost_thidua"; $env:DB_USER="tenhost_thidua"; $env:DB_PASSWORD="..."
node tools/chuyen-sqlite-sang-mysql.js "D:\sao-luu\tep-sao-luu.sqlite" --khong-anh
```

**Cách B – chạy ngay trên host** (cPanel → Terminal hoặc SSH): tải tệp `.sqlite` lên, vào môi trường Node của ứng dụng (cPanel hiện sẵn dòng lệnh `source .../activate` ở trang Setup Node.js App), rồi chạy `node tools/chuyen-sqlite-sang-mysql.js tep.sqlite --khong-anh`. Cách này cần Node ≥ 22.5 (để đọc SQLite).

Cuối lệnh có bảng **đối chiếu số dòng** từng bảng; chỉ dùng khi toàn bộ báo `ĐÚNG`.
- `--khong-anh`: bỏ 4 bảng ảnh (ảnh sổ đầu bài, ảnh biên bản…). **Dữ liệu thật hiện 232 MB, trong đó khoảng 216 MB là ảnh sổ đầu bài**; gói hosting thường giới hạn dung lượng CSDL nên nên bỏ ảnh cũ. Bỏ `--khong-anh` nếu muốn giữ hết.
- MySQL đã có dữ liệu thì công cụ từ chối; thêm `--ghi-de` để xoá và nạp lại.

## 4. Sao lưu khi chạy MySQL
- Web vẫn tự sao lưu vào `du-lieu/sao-luu`, nhưng tệp là **`.dulieu.gz`** (JSON nén), không phải `.sqlite`. Nút **Khôi phục / Tải lên / Tải về** hoạt động như cũ với loại tệp này.
- Bản sao lưu `.sqlite` cũ **không khôi phục được** trong chế độ MySQL; dùng công cụ ở mục 3.
- Nên bật thêm sao lưu CSDL của chính host (cPanel → Backup, hoặc phpMyAdmin → Export).

## 5. Khác biệt cần biết
- Mọi câu SQL cũ được tự đổi sang MySQL khi chạy (`datetime('now','localtime')`, `ON CONFLICT`, kiểu cột…). Chi tiết trong `server/sql-mysql.js`; kiểm bằng `node --test tests/sql-mysql.test.js`.
- Kết nối dùng một luồng riêng giữ một phiên MySQL (`server/mysql-worker.js`), giờ Việt Nam (+07:00), so sánh chữ phân biệt hoa/thường và dấu như SQLite.
- Tính năng cần Python/Tesseract trên máy (đọc ảnh bằng máy) có thể không chạy trên host dùng chung; số liệu thi đua vẫn nhập tay bình thường.
- Quay về SQLite: bỏ các biến `DB_*` (hoặc xoá `du-lieu/mysql.json`) và chạy lại; dữ liệu SQLite cũ còn nguyên.
