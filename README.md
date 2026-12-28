# Thi đua nề nếp — Trường THPT Nam Trực (2026–2027)

Web quản lý nề nếp, tính thi đua 33 lớp và 33 GVCN theo tuần, tháng, học kỳ, năm học. Học sinh xem xếp hạng và tra cứu lỗi của mình. Xem đầy đủ chức năng ở [docs/MO-TA-CHUC-NANG.md](docs/MO-TA-CHUC-NANG.md).

> ✅ **BẢN NHÁP — thầy/cô duyệt trước khi dùng.** Hãy chạy thử bản demo và đối chiếu với bảng thi đua cũ của trường trước khi dùng thật.

## Chạy thử trong 1 phút (bản DEMO, dữ liệu giả)

1. Cài **Node.js bản LTS (22 trở lên)** từ https://nodejs.org (chỉ cài một lần).
2. Bấm đúp **`chay-demo.bat`**, mở trình duyệt vào **http://localhost:3001**.
3. Tài khoản demo: `admin`, `bch1`, `bgh1`, `gvcn10a1`… — mật khẩu `Demo12345`. Học sinh tra cứu thử: Mã `10A1-01`, mã tra cứu `123456`.

## Dùng thật

1. Bấm đúp **`chay-web.bat`** (để cửa sổ đen mở suốt thời gian dùng web).
2. Lần đầu, mật khẩu `admin` nằm trong **`du-lieu\TAI-KHOAN-ADMIN-LAN-DAU.txt`**. ãăng nhập, đổi mật khẩu, xoá file đó.
3. Làm theo mục **Hướng dẫn → Quản trị viên** (đổi tên GVCN/nhóm lớp → tạo lịch tuần → tạo tài khoản → GVCN nhập danh sách lớp và phát mã tra cứu).
4. Các máy khác trong mạng trường mở địa chỉ `https://IP-máy-chủ:3443` (IP in trong cửa sổ đen; địa chỉ cũ http…:3000 tự chuyển sang). Lần đầu trình duyệt báo "không an toàn" vì chứng chỉ tự ký: bấm Nâng cao → Tiếp tục (hoặc cài file `du-lieu/chung-chi/cai-vao-may-tin-cay.crt` vào máy để hết cảnh báo). Cần mở thêm cổng 3443 trong tường lửa Windows. Nếu Windows hỏi tường lửa, chọn *Cho phép* mạng riêng.

## Ảnh chụp bảng kết quả hội thi — máy tự đọc (miễn phí, không cần Internet)

Trang **Hội thi** → "Tải ảnh kết quả hội thi" → chọn ảnh chụp hoặc ảnh chụp màn hình bảng thông báo kết quả (có kẻ ô, cột Lớp và Xếp thứ) → máy đọc từng ô bằng **Tesseract.js** chạy ngay trên trình duyệt (thư viện nằm sẵn trong `public/vendor/tesseract`, nguồn và mã kiểm tra ghi ở `NGUON.txt`). Xếp thứ 1/2/3/4 → giải nhất/nhì/ba/khuyến khích, thứ khác không có giải (sửa được khi duyệt). Ô máy chưa chắc hoặc phá thứ tự tăng dần trong khối được đánh dấu ⚠. ãã thử: ảnh thông báo kết quả hội thi phòng chống ma tuý 2026 đọc đúng 33/33 lớp. Ảnh nhoè hoặc quá nhỏ (dưới khoảng 1000 px chiều ngang) sẽ đọc kém, máy báo để chụp lại hoặc dán bảng chữ.

## Duyệt số liệu các lớp (học sinh cán sự nhập, BCH ãoàn duyệt) — từ bản 1.10.0

1. **GVCN** → menu **Duyệt số liệu các lớp** → chọn mã học sinh → *Giao & cấp mã nhập liệu* (mã 8 ký tự, chỉ hiện một lần; mỗi lớp tối đa 3 em).
2. **Học sinh** → mục **Lớp nhập số liệu (cán sự)** → Mã HS + mã nhập liệu → tải ảnh sổ theo dõi nề nếp / sổ đầu bài (không bắt buộc từ 1.80.7) → nhập lỗi, việc tốt (gõ số thứ tự HS), giờ học → *Lưu & gửi BCH ãoàn*.
3. **BCH ãoàn** → **Duyệt số liệu các lớp** → *ãối chiếu & duyệt*: ảnh bên trái, số liệu bên phải → bỏ tick / sửa dòng sai → *Duyệt & ghi điểm*; hoặc *Trả lại* kèm lý do; duyệt nhầm thì *Hoàn tác duyệt*; phát hiện sai sót sau khi duyệt thì *✏️ Sửa sau duyệt* (chỉ BCH ãoàn trường và admin, bắt buộc ghi lý do). **Chưa duyệt thì không tính điểm.**
4. Ảnh sổ giữ suốt năm học, chỉ BCH, BGH, quản trị, GVCN lớp đó và cán sự lớp đó xem được.


### Mã tra cứu có số 0 ở đầu — từ bản 1.14.2

Mã tra cứu luôn **6 chữ số**; Excel tự xoá số 0 ở đầu khi mở file CSV (VD `001234` hiện thành `1234`). Từ bản này: file mã tải từ web ghi dạng `="001234"` để Excel giữ đủ số; trang tra cứu **tự thêm số 0** nếu học sinh gõ thiếu. Ba file cũ đã có bản Excel giữ đủ số 0: `du-lieu\MA-TRA-CUU-1xA1-1xA11.xlsx` (mỗi lớp 1 trang tính) — in từ các file .xlsx này.

### Cấp mã tra cứu cả lớp (GVCN tự làm) — từ bản 1.14.1

Nhập lại danh sách: học sinh **đã có mã tra cứu** được giữ nguyên và web báo rõ *"mã tra cứu đã tạo từ trước"* (web chỉ lưu dạng mã hoá nên không in lại được). Lớp **chưa phát** mã hoặc mất file in: **Học sinh → Danh sách → Cấp mã tra cứu cả lớp & tải file in** (mã cũ hết hiệu lực; file có cột Họ tên nếu đã nạp tên).

### Họ tên học sinh — từ bản 1.14.0

**Học sinh** → **Nhập danh sách từ Excel** → file 2 cột `Mã HS,Họ tên` (tải *file mẫu*). Lớp đã có mã thì nạp lại file có tên để bổ sung — **mã tra cứu cũ giữ nguyên**. Sửa lẻ: tab *Danh sách* → **Sửa tên**. Tên chỉ hiện cho BCH, BGH, quản trị, GVCN lớp đó và cán sự của chính lớp; trang tra cứu học sinh không hiện tên.

### Sửa sau duyệt — bản 1.37.0 (08/11/2026)
- Báo cáo lớp **đã duyệt** có nút **✏️ Sửa sau duyệt**: sửa bảng tích, lỗi cả lớp, giờ học rồi *Lưu chỉnh sửa & cập nhật điểm* (không cần hoàn tác trước). **Chỉ BCH ãoàn trường và quản trị viên** (GVCN, cán sự, lớp trực không có). Bắt buộc ghi lý do; nhật ký lưu lý do và số dòng trước → sau. Tuần đã khoá thì chỉ admin. API: `POST /api/bao-cao-lop/:id/sua-sau-duyet`.

### Tổng hợp nhắc "chờ BCH duyệt" — bản 1.36.0 (07/11/2026)
- Tổng hợp & xếp hạng chỉ cộng số liệu **đã duyệt** (sếp chọn giữ cách này). Lớp đã lưu báo cáo tuần mà BCH chưa bấm **Duyệt** nay hiện nhãn **“chờ BCH duyệt”** (hoặc “đang soạn, chưa duyệt”, “bị trả lại”) thay vì chỉ “chưa nhập”, để khỏi tưởng số liệu bị mất. Bấm **Duyệt** ở *Duyệt số liệu các lớp* thì học tập, nề nếp, giờ học của lớp mới vào Tổng hợp.

### Mục 3 Giờ học chỉ cắt ảnh, không đọc số — bản 1.35.0 (07/11/2026)
- Nút ở mục 3 đổi thành **📷 Xem ô Tổng hợp chung**: máy chỉ **cắt và phóng to** ô (đủ 7 dòng, ảnh màu rõ nét, bấm để xem cả màn hình), **không điền số** nữa; em nhìn ảnh và tự gõ số rồi bấm *Lưu mục 3*. Trang BCH duyệt cũng vậy (không tự tick ghi giờ học).

### Bỏ "ãọc ảnh sổ đầu bài → tự tích theo ngày" — bản 1.34.0 (07/11/2026)
- Máy đọc chữ viết tay chưa chuẩn, tích linh tinh nên **bỏ hẳn nút này ở mọi trang** (trang cán sự và trang BCH duyệt) cùng hai đường gọi đọc ở máy chủ. Mục 2 chỉ còn **ảnh cắt theo ngày** ngay trên bảng tích (bấm tab Thứ Hai… thấy ảnh ngày đó) để người nhập tự tích bằng tay. Mục 3 vẫn tự điền giờ học từ ô Tổng hợp chung (ô tô vàng là chỗ cần soát).

### Không lưu tên tệp ảnh, tự nhận trang Tổng hợp theo nội dung — bản 1.33.0 (07/11/2026)
- Mỗi lớp, mỗi đồng chí đặt tên tệp một kiểu (1, 2, A, B, C…) nên web **không lưu và không dựa vào tên tệp** nữa (đã xoá tên tệp ở các ảnh cũ). Chỉ lấy dữ liệu trong ảnh.
- Máy tự nhận ảnh nào là **trang Tổng hợp chung** (ô số tiết Tốt/Khá/ãạt/Cã) và ảnh nào là **trang ngày** (Thứ Hai … Thứ Bảy) **theo nội dung**: đọc chữ in "Thứ …" hoặc dòng tiêu đề "Tên học sinh nghỉ" của trang ngày; trang tổng hợp thì không cắt ngày. Tải ảnh theo thứ tự nào cũng được. Thử 45 ảnh: nhận đúng 45/45. Kết quả lưu ở cột `anh_bao_cao.loai`; ảnh cũ chưa nhận thì nhận lần đầu khi mở mục ảnh theo ngày.
- Chỗ tải ảnh có dòng nhắc: tải lên xong có thể xoá ảnh gốc trên điện thoại / máy tính.

### Cắt ảnh sổ đầu bài chuẩn hơn: ảnh lẹm mép trái, ô Tổng hợp chung — bản 1.32.0 (07/11/2026)
- **Ảnh theo ngày (mục 2):** trước đây ảnh chụp lẹm mép trái (khung bảng ra ngoài ảnh, cột Thứ mất một phần hoặc mất hẳn) bị báo "không nhận ra các cột bên trái" — 8 trong 30 trang sổ đã tải bị vậy; nay chỉ cần thấy cột *Tên học sinh nghỉ*. Ngày cuối bị bóng đổ làm đứt đường kẻ cột Thứ (10A1 tuần 2 mất Thứ Tư) nay vẫn có. Ảnh cắt được **nắn thẳng theo bốn góc** nên không còn lẹm sang dòng ngày bên cạnh hay lộ nửa tiêu đề khi chụp nghiêng.
- **Ảnh mất cả cột Thứ:** máy chia ngày theo bề cao (mỗi ngày 8 dòng tiết) và suy Thứ theo trang còn lại của tuần (trang kia có Hai–Tư thì trang này là Năm–Bảy).
- **Ô Tổng hợp chung (mục 3):** khung mở **đủ 7 dòng** (Số tiết dạy … Số tiết dạy thay) thay vì chỉ ôm 2–3 dòng máy nhận ra; chữ nhỏ / ảnh chụp xa thì phóng riêng cột Tổng hợp lên rồi đọc lại; ảnh cắt lấy từ **ảnh màu gốc**, trải đều bóng đổ, làm đậm nét mực (trước là ảnh xám xịt); bấm ảnh để phóng to.
- Thử 30 trang sổ (10A1, 10A10 tuần 1–9): cả 30 ra đủ 3 ngày; 15 ảnh Tổng hợp: 14 ra khung đủ dòng, 1 (ảnh chụp rất xa) vẫn lấy khung mặc định góc phải trang. **Chưa đổi** cách máy đọc chữ số viết tay (vẫn hay nhầm, ô tô vàng là chỗ cần soát).

### Cắt ảnh theo ngày cho ảnh chụp nghiêng, chụp thiếu mép — bản 1.31.1 (07/11/2026)
- Sửa lỗi 10A1 tuần 1: ảnh chụp nghiêng nhiều không cắt được, ảnh chụp sát mép trái chỉ ra Thứ Hai. Nay nhận được đường kẻ nghiêng, khung bảng chạy ra ngoài mép ảnh, ngày cuối trang bị ảnh cắt ngang (vẫn lấy phần còn thấy); đọc chữ in "Thứ…" chắc hơn nên ảnh nộp theo thứ tự nào cũng ra đúng ngày. Thử lại cả 18 ảnh trang sổ đã có (10A1, 10A10 tuần 1–9): đúng ngày hết.

### Có lại tab Thứ Bảy — bản 1.31.0 (07/11/2026)
- Bảng tích học tập (và 2b, 2c) có tab **Thứ Bảy** cho những tuần trường dạy bù; tuần không học Thứ Bảy để trống. Ảnh sổ đầu bài có ngày Thứ Bảy thì tab đó cũng có ảnh cắt.
- Tuần có Thứ Bảy: quản trị viên dời **Hạn nhập** sang Thứ Bảy ở *Cấu hình & danh mục* để cán sự kịp nhập.

### Ảnh cắt theo ngày đúng và rõ hơn — bản 1.30.2 (07/11/2026)
- Sửa lỗi ảnh chụp sát mép bàn bị cắt lệch ngày (mất dòng điểm), không lẫn trang bên, ảnh tăng tương phản và làm nét; bấm vào ảnh để phóng to cả màn hình.

### Phiếu tự tính lại khi sửa số — bản 1.30.1 (07/11/2026)
- Phiếu thống kê giờ học (mục 4) đã hiện mà sửa số ở mục 2, 3 thì phiếu tự tính lại theo số mới (trước đây giữ số cũ, VD máy đọc 28 giờ Tốt, sửa 29 mà phiếu vẫn 28).

### Nhập số lần cho từng học sinh — bản 1.48.6 (14/11/2026)
Ô số lần thay ô tick; Lưu = thêm/bớt dòng ghi nhận cho khớp số lần. ãã thử trên bản sao CSDL.

### Lưu ảnh theo khối để đối chiếu — bản 1.48.3 (nút Lưu ảnh luôn hiện cạnh ô chọn tệp từ 1.48.4) (14/11/2026)
Tải 3 ảnh, gán khối, bấm Lưu ảnh (cột `anh_nen_nep.khoi`, API `PUT /api/nen-nep/anh/:id/khoi`); ảnh khối hiện cạnh bảng học sinh. Lớp trực (GVCN) giữ bảng số lượng cũ.

### Tìm học sinh theo tên và giọng nói — bản 1.48.2 (14/11/2026)
Ô tìm (không phân biệt dấu) + nút 🎤 (Web Speech API, vi-VN) trong bảng học sinh của lớp.

### Nề nếp nhập theo danh sách học sinh — bản 1.48.1 (14/11/2026)
Tab Nề nếp (admin/BCH): Khối → Lớp → danh sách học sinh, tick ãi muộn / Trang phục / Vệ sinh / Nghỉ học / Mũ BH / Khác, Lưu và sửa lại được; bảng tên học sinh theo lỗi và bảng đếm cả khối. Mã: `public/js/nhap-ds-hs.js`. Admin/BCH nhập được cả tuần quá hạn.

### Nhập số liệu tuần bỏ tab con — bản 1.47.1 (14/11/2026)
- Các tab: Nề nếp · Học tập & giờ học (cán sự lớp nhập) · Duyệt số liệu các lớp · Vệ sinh – CSVC · Ghi trực tiếp (BCH) · Xem điểm tạm tính. Dữ liệu cũ giữ nguyên.

### Học tập & giờ học: lớp nhập số liệu nằm trong Nhập số liệu tuần, lớp trực tuần duyệt — bản 1.47.0 (14/11/2026)
- Tab *Lớp nhập số liệu (cán sự)* chuyển vào *Nhập số liệu tuần → Học tập & giờ học*; lớp trực tuần (GVCN hoặc cán sự) đối chiếu và **duyệt / trả lại** học tập của các lớp khác trước hạn duyệt; báo cáo của chính lớp trực do BCH/admin duyệt. Nề nếp do lớp trực nhập, không cần duyệt lại. Dữ liệu cũ giữ nguyên (đã sao lưu trước khi sửa).

### Biên bản vệ sinh chỉ trừ nề nếp; mọi ảnh đều được giữ — bản 1.46.5 (12/11/2026)
- Lớp bị ghi trong biên bản vệ sinh chỉ bị trừ điểm **nề nếp** (trực nhật bẩn… 5 điểm/lần theo tiêu chí), **không còn trừ điểm lao động** riêng (cột "Trừ Lã" đã bỏ; 4 dòng đã lưu đưa về 0).
- Mọi ảnh biên bản vệ sinh tải lên đều được lưu trên web, không tự xoá sau 3 ngày. Ảnh chưa lưu thành lần kiểm tra hiện ở khung **"Ảnh biên bản đã tải lên, chưa lưu"** (nút Mở lại / Xem ảnh / Xoá). Ảnh mờ không đọc được thì nhập tay; mạng chập chờn tự gửi lại 3 lần.

### ãọc biên bản vệ sinh giấy kẻ dòng cong, chụp nghiêng, cắt mép — bản 1.46.4 (12/11/2026)
Bộ đọc biên bản vệ sinh theo dõi từng đường kẻ cong thay vì giả định thẳng; chịu được ảnh bị cắt mép trái/dưới (tự báo lớp không thấy); không tính mẩu đường kẻ cong là chữ viết. Thử trên ảnh thật 12/11: ra đúng 10A1 và 11A3. Không đọc được thì vẫn lưu ảnh và báo "ảnh mờ hoặc nghiêng quá" để nhập tay.

### Tải ảnh luôn được, ảnh mờ thì nhập tay — bản 1.46.3 (12/11/2026)
Tải ảnh (biên bản vệ sinh, hội thi, kế hoạch lao động…) không còn bị bỏ khi máy đọc lỗi: ảnh vẫn được lưu và chuyển sang nhập tay; nhận cả file không có kiểu, ảnh nặng tự thu nhỏ, giới hạn 2 phút đọc.

### Cắt ảnh đúng từng ngày, không lẫn ngày — bản 1.46.2 (11/11/2026)
Tab Thứ Hai chỉ hiện ô Thứ Hai, Thứ Ba ô Thứ Ba… Trước đây khi đường ranh ngày ở cột Thứ mờ, đứt, máy cắt dồn 2–3 ngày vào một ảnh; ảnh dính trang bên thì lệch cột và cắt vụn theo buổi; ảnh chụp dọc lẫn cây cối bị nhận thành "Thứ Ba, Thứ Tư". Nay máy đo bề cao chuẩn một ngày (≈ 0,64 bề rộng cột 5) để tách / gộp, và bỏ khung không có dòng kẻ tiết. Thử trên 410 ảnh trang ngày đã nạp.

### Sửa cắt ảnh sổ đầu bài theo ngày — bản 1.46.1 (11/11/2026)
Ảnh chụp nhỏ, trang Thứ Hai–Thứ Tư (VD 11A10 tuần 2) trước đây bị nhận nhầm là trang Tổng hợp nên các ngày không có ảnh cắt. Nay máy nhận ra trang ngày nhờ đường kẻ cột Thứ và dò ranh ngày chịu được ảnh lệch mép (`server/ocr/doc_sdb.py`).

### Tổng hợp điểm tốt – vi phạm theo học sinh — bản 1.46.0 (11/11/2026)
- Học sinh → tab **Tốt – vi phạm của học sinh**: mỗi em một dòng, cột theo tháng / tuần / học kỳ / cả năm; lọc, sắp xếp; bấm mã xem từng lần + gợi ý nhận xét cho GVCN; xuất bảng và chi tiết (Excel), BCH/BGH/admin xuất cả trường. Chỉ tính số liệu đã duyệt, có gắn mã HS.

### Lớp không thi bị trừ ngay — bản 1.45.1 (09/11/2026)
Trong khối có thi, bỏ lựa chọn “— (lớp không thi)”: chỉ còn “Lớp không thi / không tham gia / đối phó” = −50 (lớp), −5 (GVCN IV.4). Ô trống chỉ còn ở khối không thi hoặc khi nhập tay.

### Xung phong gửi bài dự thi cấp trên — bản 1.45.0 (09/11/2026)
Khung mới ở Kết quả hội thi: chọn cuộc thi, tick lớp được chọn gửi bài → mã `xung_phong`, lớp +10 (`cfg.xung_phong`), GVCN +2 (VI.3, tự tính). Một lớp được có cả dòng xung phong và dòng giải cùng nội dung. Sửa VI.2b để tính đúng giải năm (`S.diemHoatDong`); “Không có giải” không cộng GVCN (chỉ cộng lớp +3).

### Hội thi: lớp vắng mặt bị trừ — bản 1.44.0 (09/11/2026)
Trong khối có thi, lớp không có trong ảnh/bảng được đặt sẵn “Không tham gia / làm đối phó” (lớp −50 theo Cấu hình `khong_tham_gia`; GVCN −5 theo tiêu chí IV.4, tự tính); khối không thi để “— (lớp không thi)”. Sếp duyệt rồi mới lưu.

### Hội thi theo khối thi — bản 1.43.0 (09/11/2026)
Hội thi chỉ một số khối: bước duyệt chỉ lưu các lớp có trong ảnh/bảng dán; lớp còn lại mặc định “— (lớp không thi)”, không tick, không cộng điểm; ảnh chỉ có một khối thì tự lọc khối đó. Hạng 1–5 = nhất…năm, hạng thấp hơn = không có giải +3.

### Hội thi: “Không có giải” tự +3 — bản 1.42.0 (09/11/2026)
Lớp có tham gia nhưng không có giải (mã `tham_gia`) được cộng +3 điểm lớp / +0,5 GVCN (trước là 0), sửa ở `diemHoatDong` (server/scoring.js) và cột điểm ở trang Kết quả hội thi.

### Giải hội thi nhất–nhì–ba–tư–năm — bản 1.41.0 (09/11/2026)
Bỏ “khuyến khích”/“tham gia không điểm”; thêm Giải năm (mã `nam`, mặc định +3 lớp / +0,5 GVCN). Giải tư dùng mã cũ `kk` nên dữ liệu đã lưu giữ nguyên. Sửa thêm lỗi nhận chữ “ba” khi dán bảng.

### Kết quả hội thi theo khối — bản 1.40.0 (09/11/2026)
Bước duyệt ở `public/js/pages/hoithi.js` hiện đủ 33 lớp theo cột Khối · Lớp · Giải, có lọc theo khối và nút nhập tay theo khối.

### Bảng tổng hợp theo ngày — bản 1.39.0 (09/11/2026)
Dưới bảng tích mỗi ngày có bảng liệt kê các học sinh vừa tích (họ tên, nội dung, số lượt), cập nhật ngay khi gõ. Sửa trong `public/js/bang-tich.js` (`veTomTat`).

### Chỉ nhập ngày đã đến — bản 1.38.1 (09/11/2026)
Tuần mở từ thứ Hai; từng dòng chỉ nhập được cho ngày đã đến (hôm nay trở về trước), kể cả admin nhập thử. ãã xoá báo cáo tuần 10 lớp 12A9 nhập sớm.

### Tìm bằng giọng nói — bản 1.38.0 (08/11/2026)
- Cạnh ô **🔍 Tìm tên học sinh** có nút **🎤**: nói tên gọi hoặc "số mười hai" → chữ tự điền vào ô, bộ lọc chạy như khi gõ. Dùng nhận giọng của Chrome/Edge (miễn phí, không khoá API; cần https hoặc localhost).
- **Module độc lập** `public/js/tim-giong-noi.js` (`ganGiongNoi(oNhap)`): không phụ thuộc module khác, gắn được vào ô tìm bất kỳ; bang-tich.js nạp bằng `import()` có bắt lỗi nên module hỏng/không hỗ trợ cũng không ảnh hưởng bảng. Chữ trơn như "Nam", "Tám" luôn hiểu là TÊN; chỉ đổi thành số khi có chữ "số" hoặc đọc kiểu mười/hai mươi lăm.

### Tìm theo tên trong bảng tích — bản 1.30.0 (07/11/2026)
- Ô **🔍 Tìm tên học sinh** trên mọi bảng tích: gõ tên gọi (không dấu cũng được, có dấu thì so đúng dấu) hoặc số thứ tự → chỉ còn các bạn khớp; **Enter** nhảy vào ô để gõ số lượt; **Esc** hiện lại cả lớp.

### Ảnh sổ đầu bài theo từng ngày ngay trên bảng tích — bản 1.29.0 (07/11/2026)
- Mục 2 (học tập tích theo ngày): bấm tab **Thứ Hai** thấy ngay ảnh cắt cột *Tên học sinh nghỉ* + *Kiểm tra, đánh giá* của Thứ Hai phía trên bảng; Thứ Ba, Thứ Tư… tương tự (như mục 3 cắt ô Tổng hợp). Bấm ảnh để phóng to. Máy chỉ cắt ảnh, không đọc chữ nên nhanh (vài giây) và miễn phí.

### Soát kết quả đọc sổ đầu bài theo từng dòng — bản 1.28.0 (07/11/2026)
- ãọc xong, mỗi dòng ghi điểm trong sổ hiện **ảnh cắt của dòng đó** và ngay dưới là bạn + điểm máy đã điền; chỗ máy chưa chắc **tô vàng**. Sai tên thì chọn lại bạn (máy gợi ý 3 tên giống nhất lên đầu), sai điểm thì gõ lại, sót bạn thì **+ Thêm bạn** — bảng tích tự đổi theo.
- Máy đọc kỹ hơn: mỗi dòng đọc 3 cách cắt và giữ cách khớp nhất; nhận chữ viết tắt tên đệm (“H. Hạnh”) để phân biệt bạn trùng tên.
- Vẫn là **bản nháp**: chữ số viết tay máy trường còn hay nhầm — người nhập so với ảnh dòng trước khi bấm *Lưu mục 2*.

### ãọc sổ đầu bài MIỄN PHÍ ngay trên máy trường — từ bản 1.27.0 (sếp chọn 07/11/2026)
- Nút **📷 ãọc ảnh sổ đầu bài → tự tích theo ngày** chạy được **không cần khoá API**: máy chủ đọc chữ viết tay bằng **VietOCR** (mã nguồn mở, chạy trên CPU), ảnh **không gửi ra ngoài**. Có khoá API thì vẫn ưu tiên dịch vụ đọc ảnh (chính xác hơn).
- Cách đọc: tìm khung bảng → cột Tên HS nghỉ, cột Kiểm tra, từng ngày → tách từng dòng viết (mực xanh) → đọc **theo khuôn** “Tên điểm, Tên điểm…” / “V1: Tên, Tên (P)” với tên lấy từ **danh sách lớp** → chấm lại từng tên, từng điểm theo cả dòng. Mỗi trang khoảng 20–60 giây (lần đầu nạp bộ đọc thêm ~20 giây).
- **ãộ chính xác còn hạn chế** (thử 2 ảnh 10A10 tuần 1): tên đọc khá, **chữ số viết tay hay nhầm** (9 → 1, 3, 7). Vì vậy: **điểm kém không bao giờ tự tích** khi đọc bằng máy trường (chỉ nhắc kèm nút bấm), mọi ô đã tích được liệt kê để đối chiếu, tên trùng vẫn nhắc như bản 1.26.0.
- **Cài một lần** trên máy chủ (đã cài sẵn trên máy này): thư mục `D:\THI-DUA-NAM-TRUC-OCR` gồm `venv` (Python 3.12 + torch CPU + vietocr + opencv-python-headless), `vgg_transformer.pth` và `configase.yml`, `configgg-transformer.yml` tải từ vocr.vn. Lệnh: `python -m venv venv` → `venv\Scripts\python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu` → `pip install vietocr --no-deps` → `pip install einops pyyaml pillow opencv-python-headless requests gdown prefetch_generator`. ãổi chỗ cài: biến môi trường `OCR_GOC`, `OCR_PYTHON`. **Khi chuyển lên máy chủ có tên miền phải cài lại bộ này** (khoảng 1 GB); thư mục này không nằm trong bản nén mã nguồn.
- Chạy thử riêng bộ đọc: `venv\Scripts\python server\ocr\doc_sdb.py --thu anh.jpg "Tài,Uyên,Huy,…"`.

### Mục 2 Học tập tự tích theo ngày từ ảnh sổ đầu bài — từ bản 1.26.0 (sếp yêu cầu 07/11/2026)
- Mục 2 (trang cán sự) và mục 2a (BCH đối chiếu) có nút **📷 ãọc ảnh sổ đầu bài → tự tích theo ngày**. Máy chọn sẵn các ảnh trang ngày (ảnh 1, 2), bỏ ảnh tổng hợp. Lớp vừa tải ảnh lên mà bảng tích còn trống thì máy tự chạy.
- Máy đọc cột **Tên học sinh nghỉ** và **Kiểm tra, đánh giá** của từng ngày Thứ Hai – Thứ Bảy, ghép **tên gọi** với danh sách lớp (cần GVCN đã nạp họ tên), rồi tích:
  **điểm 10** → ãạt điểm 10 · **8 đến dưới 10** → ãạt điểm 8–9 · **dưới 5** → ãiểm kém · 5–7 không tích · phê bình, bỏ giờ, điện thoại, thiếu sách vở, thái độ sai trong KT → cột cùng tên.
- **Tên trùng** (lớp có nhiều bạn cùng tên, sổ không ghi chữ viết tắt họ đệm): máy **không tích**, hiện lời nhắc “tên học sinh trùng nhau — kiểm tra lại” kèm nút tích nhanh cho từng bạn. Tên không có trong danh sách, chữ máy đọc chưa chắc cũng có lời nhắc. Có chữ viết tắt (VD “BQ Anh”) thì máy lọc theo chữ đầu họ đệm.
- **Học sinh vắng** (có phép / không phép) chỉ liệt kê để đối chiếu, không tích (nghỉ học do lớp trực tuần ghi ở nề nếp). ãọc lại thì máy gỡ các ô lần trước đã tích rồi tích lại, không cộng hai lần.
- ãọc tên **viết tay tiếng Việt** cần bật **đọc ảnh tự động** (khoá API, có phí theo ảnh, ảnh có tên gọi học sinh được gửi tới dịch vụ đọc ảnh của Claude — nhà trường tick đồng ý trong *Cài đặt AI*). Chưa bật: nút báo cần bật, lớp tích tay như cũ.

### Mục 3 Giờ học TỰ ãIỀN từ ảnh sổ đầu bài, không cần khoá API — từ bản 1.25.0 (sếp yêu cầu 07/11/2026)
- Máy **tự đọc số viết tay** trong ô Tổng hợp chung ngay trên trình duyệt (không cần Internet, không cần khoá API) và **điền luôn** vào Tổng số giờ thực học (= số sau "Tuần …/"), Tốt, Khá, ãạt, Cã. Tự chạy khi mở trang mà mục 3 còn trống và đã có ảnh tổng hợp, hoặc khi vừa tải ảnh ".3" lên.
- Ô máy chưa chắc **tô vàng**; sửa ô là hết vàng. Tổng số tiết đọc ra mà nhỏ hơn Tốt + Khá + ãạt + Cã hoặc lệch quá 10 thì máy tạm lấy tổng 4 loại và nhắc xem lại (VD số "29" viết dính nét).
- ãiền xong máy **tự tính lại phiếu** (mục 4). Ở trang BCH đối chiếu, máy **tự tick "Ghi bảng giờ học này vào số liệu tuần"** để khi bấm Duyệt thì giờ học được ghi vào điểm.
- Sửa xong bấm **💾 Lưu mục 3** (hoặc Lưu & gửi).
- Bộ nhận dạng: `public/js/chu-so-viet-tay.js` + 400 mẫu `public/js/mau-chu-so.json` (tạo lại bằng `tools/tao-mau-chu-so.html`, cách chạy ghi trong tệp).

### Mục 3 Giờ học lấy số từ ảnh sổ đầu bài — từ bản 1.24.0 (sếp yêu cầu 07/11/2026)
- Ảnh **thứ 3** của tuần (đặt tên kiểu **"tuần 1.3"**, **"5.3"**) là trang có ô **Tổng hợp chung**: Số tiết dạy (Tuần …/…), số tiết Tốt, Khá, ãạt, Cã.
- Trang cán sự, mục 3 có nút **📷 Lấy số từ ảnh sổ đầu bài**. Tải ảnh tên ".3" (hoặc vừa đủ 3 ảnh) mà mục 3 còn trống thì máy **tự chạy**. Máy chọn sẵn ảnh tên ".3"; không có tên thì lấy ảnh thứ 3, đổi được ở ô chọn ảnh.
- **ãã bật đọc ảnh tự động** (quản trị viên bấm *Cài đặt AI* ở trang Kết quả hội thi, nhập khoá API): máy đọc số viết tay → điền **Tổng số giờ thực học** (= số tiết dạy), **Tốt, Khá, ãạt, Cã**; báo ⚠ nếu Tốt + Khá + ãạt + Cã khác tổng. ãây là **bản nháp**, cán sự so lại rồi mới lưu.
- **Chưa bật**: máy tự cắt ô Tổng hợp chung, phóng to ngay trên các ô giờ học để gõ theo (máy đọc offline chữ số viết tay chưa đủ chính xác nên không tự điền).
- BCH ãoàn khi đối chiếu báo cáo (chưa duyệt) cũng có nút này ở mục 3.

### Chia việc nhập – kiểm tra – duyệt, hạn thứ Sáu — từ bản 1.23.0 (ãoàn trường chốt 07/11/2026)
1. **Mỗi lớp** (cán sự) nhập **học tập** + giờ học từ sổ đầu bài, tải **ảnh sổ đầu bài** (không bắt buộc từ 1.80.7: không có ảnh vẫn nhập, tính, lưu, gửi được), gửi **trước 17h thứ Sáu**. Cán sự không nhập nề nếp nữa.
2. **Lớp trực tuần** (GVCN hoặc **cán sự của lớp trực** — vào từ trang cán sự, không cần tài khoản) nhập **nề nếp** các lớp, tải **ảnh bảng tổng hợp nề nếp** của tuần, và bấm **Kiểm tra** báo cáo học tập của từng lớp (✓ khớp với ảnh / ⚠ có sai sót kèm ghi chú). Lớp sửa lại thì phải kiểm tra lại.
3. Quá **17h thứ Sáu**: cán sự và lớp trực không sửa được (lớp bị trả lại được sửa đến giờ hạn duyệt); BCH ãoàn, admin vẫn sửa.
4. **Một đồng chí BCH** được giao **Duyệt thi đua tuần** duyệt trước **21h thứ Sáu**; BCH khác chỉ xem. Trang Duyệt có khung **Tiến độ tuần** (hạn còn bao lâu, số lớp đã gửi / đã kiểm tra / đã duyệt, ảnh nề nếp của lớp trực).
5. **Lao động – vệ sinh, chất lượng thi**: một đồng chí BCH được giao nhập (nhận số liệu từ BGH).
- Giao nhiệm vụ: Quản trị → Tài khoản → *Giao nhiệm vụ cho BCH ãoàn*. Chưa giao thì mọi BCH làm như cũ. Giờ hạn: Cấu hình & danh mục → Hằng số thi đua.

### Nút con mắt hiện/ẩn mật khẩu — từ bản 1.22.0
Mọi ô mật khẩu (đăng nhập GVCN/BCH/BGH/admin, đổi mật khẩu, mật khẩu quản trị ở Sao lưu), **mã nhập liệu** của cán sự và **mã tra cứu** của học sinh có nút **con mắt** ở cuối ô: bấm để xem lại điều vừa gõ, bấm lần nữa để ẩn. Bấm gửi thì ô tự ẩn lại. Mã tra cứu học sinh nay hiện dạng dấu chấm (trước hiện chữ số).

### Lưu từng mục, xem tuần đã nhập — từ bản 1.21.0

- Trang nhập của lớp (và trang BCH đối chiếu): mỗi mục **1, 2a, 2b, 2c, 2d, 3, 4** có nút **💾 Lưu mục**. Lưu chưa phải là gửi; báo cáo đã gửi bấm lưu vẫn giữ *chờ duyệt*. BCH lưu phần đã sửa mà chưa duyệt, chưa tính điểm.
- **2c Việc làm tốt** = việc tốt của từng học sinh (từ 1.21.1 bỏ phần việc tốt tính cho cả lớp — mỗi bạn làm việc tốt đã cộng điểm cho lớp). **2d** chỉ còn **lỗi tính cho cả lớp** (hỏng tài sản, vẽ bậy, kê bàn ghế sai, không tắt điện…).
- ãầu trang nhập: **Lớp đã nhập: ✓ Tuần 1 · ✓ Tuần 2…** (bấm để mở tuần). Mục *Duyệt số liệu các lớp*: cột **ãã nhập tuần** (T1, T2… — xanh đã duyệt, vàng chờ duyệt, đỏ trả lại, xám đang soạn).

### Chọn nhiều ảnh một lượt ở mọi nơi — từ bản 1.20.0

| Nơi tải ảnh | Chọn nhiều ảnh thì máy làm gì |
|---|---|
| Lớp nhập số liệu (cán sự) — ảnh sổ | tải lần lượt (tối đa 6 ảnh/tuần) |
| Giáo viên chủ nhiệm — ảnh danh sách | đọc lần lượt, gộp, mỗi lớp một dòng; không thấy khung bảng thì đọc theo dòng chữ |
| Nhập số liệu tuần → Nề nếp — ảnh bảng tổng hợp | chọn cùng lúc tờ khối 10, 11, 12: máy tự nhận khối của từng tờ; Lưu thì mỗi khối một lô gắn với ảnh của khối đó (hoàn tác riêng từng tờ); ô ⚠ chưa chắc không tự điền số |
| Kết quả hội thi · Lao động – vệ sinh | đọc hết các ảnh, rồi duyệt **lần lượt** (lưu ảnh 1 → *Duyệt ảnh tiếp theo*) |
| Tài khoản → BCH ãoàn / BGH | đọc lần lượt, gộp, bỏ người trùng |

Sửa kèm: bộ đọc chữ dùng chung luôn được trả về chế độ đọc cả trang (trước đây đọc từng ô xong để lại chế độ 1 dòng → ảnh sau không đọc được).

### Tạo tài khoản BCH ãoàn / BGH từ file Excel hoặc ảnh — từ bản 1.19.0

Admin → **Quản trị → Tài khoản → Tạo tài khoản BCH ãoàn / BGH** → chọn vai trò → nạp một trong ba: **file Excel (.xlsx/.csv)** có cột *Họ tên* (và *Chức vụ*), **ảnh chụp danh sách** (chọn được **nhiều ảnh** cùng lúc — từ bản 1.19.1; bản 1.19.2 sửa lỗi ảnh thứ hai trở đi không đọc được, đọc được cả danh sách không kẻ ô, ảnh nhỏ, bảng mất đường kẻ; bảng kẻ ô hoặc chữ thường; đọc ngay trên trình duyệt; người trùng giữa các ảnh chỉ giữ một), hoặc **dán / gõ** (mỗi dòng `Họ tên, Chức vụ`). Máy hiện bảng xem trước: họ tên, chức vụ (chuẩn hoá: Bí thư, Phó Bí thư, Ủy viên Ban Thường vụ, Ủy viên BCH…), tên đăng nhập gợi ý `bch.<tên><chữ đầu họ đệm>` (không trùng); người đã có tài khoản cùng vai trò tự bỏ tick. Bấm **Tạo tài khoản** → tải bảng mật khẩu tạm (chỉ hiện một lần). Họ tên lưu kèm chức vụ, VD *Nguyễn Văn An (Bí thư)*.

### Mỗi chức năng một module độc lập — bản 1.67.0 (21/11/2026, chị yêu cầu kiểm tra kỹ)
ãã thử làm hỏng **từng module trong 17 module máy chủ** (ném lỗi ngay khi nạp): trước khi sửa, hỏng `anh` kéo chết thêm `hoithi, laodongvs, baocaolop, nennep, viphamthi`, hỏng `hocsinh` kéo chết `congkhai`. Nay tách phần dùng chung thành tệp riêng, **mỗi module hỏng chỉ chết đúng chức năng đó** (17/17 đạt):
- `server/anhchung.js` (nhận dạng ảnh JPG/PNG/WebP, giới hạn 8 MB, `layAnh`) — `anh`, `hoithi`, `laodongvs`, `baocaolop`, `nennep`, `viphamthi` dùng chung; `anh.js` vẫn xuất lại tên cũ.
- `server/goiyxuly.js` (gợi ý biện pháp xử lý học sinh) — `hocsinh`, `congkhai` dùng chung.
- `server.js`: sao lưu tự động gọi `hethong` khi chạy, không còn nạp ở đầu tệp (module hệ thống hỏng chỉ mất sao lưu tự động).
- Giao diện: `public/js/pages/_tonghopchung.js` (bảng tuần, xếp hạng chung, hộp Chi tiết) dùng chung cho trang Tổng hợp và Nhập tuần; không trang nào import trực tiếp trang khác.
Công cụ kiểm tra mới: `node tests/doc-lap-module.js` (làm hỏng từng module trên bản sao tạm), `node tests/kiem-import-giao-dien.js` (mọi `import` giao diện trỏ đúng tệp và tên).
Kết quả kiểm tra toàn bộ (dữ liệu demo): tính điểm 30/30, tải ảnh→đọc→duyệt→lưu 37/37, API + phân quyền 64/64 (giả lập ngày trong hạn nhập; ngoài hạn thì 7 phép nhập bị chặn đúng quy định), 858 phép đối chiếu điểm (nề nếp = gốc − trừ + cộng, tổng tuần = nề nếp + học tập, hạng trong khối, học kỳ = các tuần + hội thi − vi phạm thi, cả năm = HK1 + HK2), 25 trang giao diện mở không lỗi, máy đọc ảnh bảng 7 lớp đọc đúng 7/7 lớp và thứ hạng.

### Nút hình ảnh trong bảng tổng hợp hội thi — bản 1.66.0 (21/11/2026, chị yêu cầu)
Bảng tổng hợp điểm các hội thi: ô điểm của hội thi lưu từ ảnh có nút **🖼 Ảnh** (mở `xemAnh(anh_id)` như ở Kết quả đã lưu), tiêu đề cột có nút 🖼 của ảnh đại diện; hội thi dán bảng/nhập tay không có `anh_id` thì không có nút. Bảng vẽ lại sau mỗi `taiDs()` nên tự cập nhật khi lưu từ ảnh, dán bảng, nhập tay, sửa, xoá, hoàn tác cả lô. ãã thử luồng thật trên trình duyệt: tải ảnh → duyệt (tick khối 11) → Lưu → cột mới và 11 nút ảnh xuất hiện, tổng điểm đúng. Chỉ đổi `public/js/pages/hoithi.js`. (Cột Hạng từng thử rồi bỏ theo yêu cầu, không có trong bản này.)

### Bảng tổng hợp điểm các hội thi — bản 1.65.0 (21/11/2026, chị yêu cầu)
Kết quả hội thi → **Bảng tổng hợp điểm các hội thi** (trên mục Kết quả đã lưu): STT · Lớp · một cột cho **mỗi nội dung hội thi đã lưu** (thứ tự theo lần nhập đầu tiên; thêm hội thi mới là tự thêm cột) · **Tổng điểm**. Ô ghi giải rút gọn (Nhất, Nhì, Ba, Tư, Năm, Trên TB, Không giải, Xung phong, Không thi) kèm điểm cộng của lớp; dòng xung phong và dòng giải cùng nội dung gộp một ô. Lọc Cả 3 khối / 10 / 11 / 12; nút **Tải bảng (Excel/CSV)** (có BOM, cột điểm là số). Theo từng học kỳ. Chỉ đổi giao diện (`public/js/pages/hoithi.js`, `public/css/app.css`); điểm tính bằng `diemLop` như máy chủ, đã đối chiếu **33/33 lớp** khớp `diem_hoat_dong` của Tổng hợp → Học kỳ.

### Chọn khối thi khi nhập kết quả hội thi — bản 1.64.0 (21/11/2026, chị yêu cầu)
Kết quả hội thi → duyệt/nhập tay theo khối: ô **"Khối nào tham gia hội thi này?"** (tick 10, 11, 12). Chỉ hiện lớp của khối được tick; khối không tick ẩn, đặt về "— (khối không thi)" và không lưu. Ảnh/bảng dán: tick sẵn theo lớp đọc được; nhập tay: chưa tick khối nào thì chưa hiện lớp. Lớp khối có thi chưa có kết quả mặc định `khong_tham_gia` (trừ điểm theo cấu hình) kèm nhãn "⚠ chưa có kết quả"; bấm **Lưu** sẽ hiện hộp xác nhận nêu tên các lớp bị trừ. Ô *Nhập tay nhanh* có tick khối (ẩn khối bỏ tick); danh sách *Kết quả đã lưu* hiện nhãn "Khối …" cạnh tên cuộc thi. Chỉ đổi giao diện `public/js/pages/hoithi.js`, máy chủ không đổi.

### Nút Chỉnh sửa kết quả hội thi — bản 1.63.0 (21/11/2026, chị yêu cầu)
Kết quả hội thi → Kết quả đã lưu: mỗi dòng của mọi cuộc thi có nút **✏️ Chỉnh sửa** (cạnh Xoá) để đổi giải của lớp (VD nhập nhầm giải nhì, đúng là giải ba). Máy chủ: `PUT /api/hoat-dong/:id` (BCH/admin) trong `server/modules/hoithi.js`, ghi nhật ký "Sửa kết quả hoạt động" (giải cũ → mới). ãiểm học kỳ tính trực tiếp từ bảng `hoat_dong` nên tự cập nhật. Dòng `xung_phong` không đổi loại (chỉ xoá). Giao diện: sửa ngay tại dòng — ô Kết quả thành hộp chọn, cột nút thành **💾 Lưu / Huỷ** (`public/js/pages/hoithi.js`); bấm Lưu mới ghi vào cơ sở dữ liệu.

### Tổng hợp theo tháng hiện từng tuần — bản 1.62.0 (17/11/2026, chị yêu cầu)
Tổng hợp → Tháng: mỗi khối có cột Tuần n của các tuần thuộc tháng, cuối cùng là Tổng điểm; dưới có Xếp hạng chung toàn trường. Máy chủ: `tinhThang` (server/engine.js) trả thêm `cac_tuan`, `cac_tuan_ngay`, `tuan_diem`.

### Xếp hạng chung toàn trường — bản 1.61.0 (17/11/2026, chị yêu cầu)
Tổng hợp → Tuần / Tháng / Học kỳ / Cả năm: dưới ba bảng theo khối có bảng 33 lớp xếp chung theo điểm giảm dần (đồng điểm = đồng hạng), cột Hạng chung · Lớp · Khối · ãiểm · Hạng trong khối. Hàm `bangChung` trong `public/js/pages/tonghop.js`. Chưa có trong tệp Excel (CSV) xuất ra.

### Nhập số liệu tuần bỏ tab Duyệt — từ bản 1.60.0
Việc duyệt học tập các lớp chỉ còn ở menu Nhập liệu → Duyệt số liệu các lớp.

### Menu: khôi phục «Duyệt số liệu các lớp» — từ bản 1.59.0
Mục này có lại trong menu Nhập liệu (bản 1.58.0 từng ẩn đi).

### (ãã thu hồi ở 1.59.0) Menu bỏ mục trùng — bản 1.58.0
Mục «Duyệt số liệu các lớp» chỉ còn là tab trong Nhập số liệu tuần (BGH vẫn có mục riêng). Dữ liệu, chức năng không đổi.


Menu Danh sách → Ban chấp hành ãoàn trường: họ tên, lớp, nhiệm vụ được giao của các đồng chí BCH đang hoạt động.

### Menu gom nhóm theo việc — từ bản 1.56.0
Sau khi đăng nhập, menu gồm Tổng quan · Nhập liệu · Kết quả & thi đua · Danh sách · Phản hồi · Quản trị, và mục tên người dùng (ãổi mật khẩu, ãăng xuất). Không đổi địa chỉ trang nào.

### Tự đánh dấu trùng khi duyệt · đổi tên menu — từ bản 1.18.0

- Menu: **Lớp nhập số liệu (cán sự)** (trước là "Cán sự lớp nhập") và **Duyệt số liệu các lớp** (trước là "Lớp tự nhập").
- BCH mở báo cáo để duyệt: ô trùng với số liệu chính thức đã có (cùng ngày, học sinh, lỗi) **viền đỏ, ghi "đã có"**, tab ngày hiện "trùng n"; ô *Khi duyệt, không ghi lại phần trùng* tích sẵn → chỉ ghi phần chưa có. Dòng lỗi tập thể trùng ngày + nội dung được bỏ tick sẵn.

### Ai ghi lỗi nào — từ bản 1.17.0

Lỗi **ở cổng trường, lúc tập trung, vệ sinh** (đi muộn có/không phép, trang phục – đầu tóc, mũ bảo hiểm, đi xe trong sân, mất trật tự khi tập trung cá nhân/tập thể, lớp vào muộn, trực nhật, khu cây vườn) **chỉ lớp trực tuần và BCH ãoàn ghi** ở *Nhập số liệu tuần*. Trang cán sự lớp không hiện và máy chủ không nhận các lỗi này → không bị trừ hai lần. ãổi danh sách: admin → *Cấu hình & danh mục* → tab danh mục lỗi → cột **Trực ghi**.

### Lỗi nề nếp, việc làm tốt: bảng riêng theo học sinh — từ bản 1.16.0

Trang nhập của lớp chia: **2a** Học tập · **2b Lỗi nề nếp** (bảng STT · Mã HS · Họ tên × các lỗi tính cho từng học sinh trong danh mục điểm trừ, mỗi cột ghi số điểm trừ; gõ số lượt theo ngày Thứ Hai – Thứ Bảy) · **2c Việc làm tốt** (bảng riêng, điểm cộng, theo từng học sinh) · **2d Lỗi tính cho cả lớp** (làm hỏng tài sản, vẽ bậy… — các mục danh mục tính cho tập thể, nhập theo dòng). Thêm lỗi mới vào danh mục (đơn vị “học sinh”) thì cột tự hiện. BCH duyệt cũng thấy đúng 4 phần này.

### Bảng tích: Thứ Hai – Thứ Bảy, gõ số lượt — từ bản 1.15.0 (Thứ Bảy có lại từ 1.31.0)

Bảng tích có **Thứ Hai → Thứ Bảy** (từ 1.31.0 có lại Thứ Bảy vì một số tuần trường dạy bù; tuần không học Thứ Bảy thì để trống; CN chỉ hiện nếu đã có số liệu cũ). Tuần có dạy Thứ Bảy: quản trị viên dời *Hạn nhập* sang Thứ Bảy ở *Cấu hình & danh mục* để cán sự kịp nhập. Mỗi ô **gõ số lượt** (0–50) thay cho bấm ✓/2/3, VD một em bị ghi tên SãB 5 lượt thì gõ 5; Enter / mũi tên lên xuống để sang bạn khác cùng cột. Khi duyệt, mỗi lượt ghi thành một lần vi phạm của học sinh.

### Bảng tích theo ngày (học tập) — từ bản 1.13.0

Trang nhập của lớp → mục **2a. Học tập — tích theo từng ngày**: chọn tab ngày (Thứ Hai… CN) → cả danh sách lớp hiện ra với các cột theo mẫu BCH (Bỏ giờ, Ghi tên PB trong SãB, SD ãTDã, Thái độ sai trong KT, Thái độ sai trong kì thi chung, ãiểm kém, Thiếu sách vở/ãDHT, ãiểm 10, ãiểm 8–9) → **bấm vào ô của học sinh để tích** (bấm tiếp = 2, 3 lượt, bấm lần 4 = xoá). Tab **Tổng cả tuần** cộng số lượt từng em; **Tính phiếu** ra phiếu thống kê giờ học. BCH khi đối chiếu cũng thấy và sửa được bảng này.

### Admin nhập thử thay lớp (giai đoạn chạy thử) — từ bản 1.12.0

ãăng nhập **admin** → **Duyệt số liệu các lớp** → ô *Nhập thử thay lớp* → chọn lớp → *Mở trang nhập của lớp* → nhập lỗi, việc tốt (theo STT học sinh), giờ học → *Tính phiếu* → *Lưu & gửi* (không bắt buộc ảnh) → *Thoát* → duyệt ở danh sách. Người gửi hiện `ADMIN-THU`. Khi có tên miền và giao cho lớp trưởng nhập thì không dùng ô này nữa.

### Phiếu thống kê giờ học tuần (mẫu BCH ãoàn) — từ bản 1.11.0

- **Cán sự**: ở trang nhập, mục 4 → *Tính phiếu* → ra phiếu tạm tính đúng mẫu BCH (A = 100, B, C, D = tổng giờ có xếp loại, **điểm thi đua = 1,1 × (A − B + C) / D × 10**, lớp chọn hệ số 1, làm tròn 0,0) → đối chiếu với phiếu giấy của lớp rồi mới gửi. *In phiếu* để in A4.
- **BCH ãoàn**: khi *ãối chiếu & duyệt* → *Tính phiếu theo số liệu đang xem* (tính lại theo các dòng còn tick).
- **BCH / BGH / GVCN**: danh sách lớp trong tuần → nút **Phiếu** → phiếu **chính thức** (số liệu đã ghi của tuần) → *In phiếu*.

## Phiếu in có ô tô — máy tự đọc ảnh chụp (miễn phí, không cần Internet)

1. Vào menu **Biểu mẫu in**, bấm **In / Lưu PDF** (lề Không, tỉ lệ 100%, khổ A4). Hoặc dùng file PDF dựng sẵn trong thư mục `bieu-mau\` (phieu-hoi-thi.pdf, phieu-ve-sinh.pdf).
2. Người chấm **tô kín** ô tròn bằng bút đậm, chụp ảnh thẳng góc, thấy đủ **4 ô vuông đen** ở góc.
3. Tải ảnh lên trang **Kết quả hội thi** hoặc **Lao động – vệ sinh**: máy đọc ô đã tô ngay trên trình duyệt, điền vào bảng cạnh ảnh để duyệt rồi lưu.
4. Muốn đổi mẫu phiếu (thêm loại lỗi, đổi cột): sửa `public/js/mau-phieu.js`, chạy `node tools/tao-bieu-mau.js` rồi `python tools/svg-sang-pdf.py` để dựng lại SVG/PDF; việc in và việc đọc dùng chung một bản mô tả nên luôn khớp nhau.

## (Tuỳ chọn) ãọc ảnh biên bản viết tay bằng AI

Không bắt buộc. Chỉ cần khi sau này nhà trường muốn tải ảnh viết tay thay vì phiếu in. Cần mã khoá API (có phí):
1. Nhà trường đăng ký mã khoá API tại console.anthropic.com (có tính phí theo số ảnh, cần Internet ở máy chủ).
2. ãăng nhập admin → trang **Kết quả hội thi** (hoặc **Lao động – vệ sinh**) → nút **Cài đặt** → dán mã khoá, tick đồng ý, Lưu.
3. Mã khoá lưu ở `du-lieu\bi-mat.json` (không vào CSDL, không vào bản sao lưu). Chỉ tải ảnh không có tên học sinh.
4. Kết quả đọc luôn là **bản nháp**: người duyệt đối chiếu với ảnh rồi mới lưu; lưu nhầm thì "Hoàn tác cả lô".

## Muốn học sinh vào từ nhà

Cần đặt chương trình trên một máy chủ luôn bật có tên miền và **HTTPS** (ví dụ VPS + Caddy/Nginx làm proxy tới cổng 3000). Không nên mở thẳng cổng ra Internet không có HTTPS vì mật khẩu GVCN sẽ đi không mã hoá. Khi cần, em hướng dẫn riêng từng bước.

## Chạy bằng MySQL để đưa lên hosting — bản 1.71.0 (02/12/2026)

Web giữ SQLite làm mặc định (máy trường, không cần cài gì). Khi đặt biến `DB_DRIVER=mysql` (kèm `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`) hoặc tạo `du-lieu/mysql.json` thì tự chạy bằng MySQL / MariaDB; mã nghiệp vụ không đổi (câu SQL tự được đổi, xem `server/sql-mysql.js`). Cần `npm install mysql2`. Chuyển dữ liệu cũ: `node tools/chuyen-sqlite-sang-mysql.js <tệp.sqlite> [--khong-anh]`. Hướng dẫn từng bước cho cPanel «Setup Node.js App»: `docs/HUONG-DAN-MYSQL.md`. **Chưa chạy thử trên MySQL thật.**

## Admin đăng nhập thẳng ở trang cán sự — bản 1.70.0 (02/12/2026)

Giai đoạn chạy thử: ở **Lớp nhập số liệu (cán sự)**, quản trị viên gõ **tên đăng nhập admin** vào ô *Mã học sinh*, **mật khẩu admin** vào ô *Mã nhập liệu* → *Vào nhập* → chọn lớp → *Vào nhập* lần nữa. Vẫn là nhập thử như cách cũ (người gửi `ADMIN-THU`, không bắt buộc ảnh, phải duyệt mới tính điểm). Học sinh cán sự đăng nhập như trước. Sai mật khẩu bị khoá thử như đăng nhập cán sự.

## Cột Họ tên ở «Vi phạm theo tuần» — bản 1.69.0 (30/11/2026)

Trang **Danh sách → Học sinh → Vi phạm theo tuần** có thêm cột **Họ tên** ngay sau Mã HS; hộp chi tiết từng lần vi phạm ghi cả họ tên. Chỉ quản trị, BCH ãoàn và GVCN (lớp mình) thấy, đúng quyền đang có; học sinh chưa nhập tên hiện «chưa có».

## Bản MỘT TỆP index.html để thử trên host miễn phí (từ 1.68.0)

Host miễn phí (GitHub Pages, Netlify, Cloudflare Pages…) chỉ chứa được tệp tĩnh, không chạy được máy chủ Node. Vì vậy có sẵn công cụ gói **cả giao diện lẫn máy chủ** thành MỘT tệp, chạy ngay trong trình duyệt:

```
node tools/xuat-index-html.js        →  ban-len-host\index.html   (khoảng 0,5 MB; bản đầy đủ nén zip là 8,5 MB)
```

- ãưa `index.html` lên host là chạy. Lần mở đầu cần Internet (nạp thư viện SQLite sql.js từ cdnjs, trình duyệt nhớ lại các lần sau).
- **Dữ liệu nằm trong trình duyệt của từng máy** (IndexedDB): máy khác, trình duyệt khác không thấy; xoá dữ liệu duyệt web là mất. Dải xanh góc dưới bên trái có **Tải bản sao lưu**, **Nạp file .sqlite** (nạp được cả file `thi-dua.sqlite` của bản thật, đăng nhập bằng mật khẩu cũ), **Xoá hết, làm lại**.
- Lần đầu: tài khoản `admin`, mật khẩu ngẫu nhiên hiện ngay trên dải xanh; vào xong hệ thống bắt đổi mật khẩu.
- Chưa có trong bản này: đọc chữ từ ảnh (Tesseract), đọc sổ đầu bài bằng Python/AI, nút **Khôi phục** trong Nhật ký & sao lưu (dùng «Nạp file .sqlite» thay thế). Muốn nhiều người cùng nhập số liệu thì vẫn phải chạy bản máy chủ.
- Cách làm: `tools/doc-lap/nen.js` (máy chủ thu nhỏ: giả lập fs/crypto/Buffer, scrypt thuần JS khớp Node, bộ phân phối `/api/*`), `tools/doc-lap/trinh-duyet.js` (sql.js, IndexedDB, nạp giao diện). Thử không đụng dữ liệu thật: `node tools/doc-lap/thu-node.js`. Dữ liệu giả để thử nạp: `du-lieu-mau\du-lieu-mau.sqlite` (admin / `Demo12345`).

## Dữ liệu và sao lưu

- Toàn bộ dữ liệu ở **một file** `du-lieu\thi-dua.sqlite`. Sao lưu tự động hằng ngày vào `du-lieu\sao-luu` (giữ 30 bản). Nên chép định kỳ ra USB.
- **Khôi phục:** vào *Quản trị → Nhật ký & sao lưu*, bấm **Khôi phục** ở bản cần dùng, gõ `KHOI PHUC` để xác nhận. Hệ thống tự cất dữ liệu hiện tại thành bản `truoc-khoi-phuc` để quay lại được. Có thể **tải bản sao lưu từ máy tính lên** (khi chuyển máy hoặc sau sự cố) rồi khôi phục. Cách thủ công: tắt chương trình, chép đè file sao lưu lên `du-lieu\thi-dua.sqlite`, chạy lại.
- Chuyển sang máy khác: chép cả thư mục này (hoặc chỉ file `.sqlite`).

## Cấu trúc (mỗi module một tệp)

```
server.js                 điểm khởi chạy
server/
  scoring.js              CÔNG THỨC điểm (thuần, có kiểm thử)
  engine.js               đọc dữ liệu → tổng hợp tuần/tháng/kỳ/năm, GVCN, danh hiệu
  db.js, seed.js          CSDL SQLite, nạp 33 lớp + danh mục theo Qã 174
  auth.js, http.js        đăng nhập/phiên, máy chủ + bộ định tuyến (không thư viện ngoài)
  trichxuat.js            kiểm tra kết quả đọc ảnh; (tuỳ chọn) đọc ảnh viết tay bằng AI
  modules/                taikhoan · danhmuc · tuan · nhaplieu · baocaolop (lớp tự nhập, BCH duyệt) · hoithi · laodongvs · anh · hosolop · tonghop
                          hocsinh · khieunai · congkhai · hethong
bieu-mau/                phiếu A4 để in (SVG, PDF)
public/js/mau-phieu.js    bản mô tả phiếu (vị trí ô) · omr.js bộ đọc ô tô trên ảnh chụp
public/                   giao diện (index.html, css, js/pages/*.js — mỗi trang một module,
                          huongdan.js là mục Hướng dẫn sử dụng)
tests/                    scoring.test.js (công thức), smoke.js (toàn bộ API trên bản demo)
tools/du-lieu-mau.js      tạo dữ liệu demo giả
docs/MO-TA-CHUC-NANG.md   mô tả chức năng, đề xuất, điểm cần xác nhận
```

## Kiểm thử

```
node --test tests/scoring.test.js tests/trichxuat.test.js tests/omr.test.js tests/phieu.test.js   # 30 phép: công thức, kiểm tra kết quả đọc, đọc phiếu tô ô trên ảnh chụp giả lập
node tests/smoke-anh.js               # 37 phép: ảnh → đọc → duyệt → lưu → tính điểm → hoàn tác (dùng máy đọc AI GIẢ, không tốn tiền)
node tests/smoke.js                   # (khi bản demo đang chạy ở cổng 3001) 64 phép kiểm API và phân quyền
```

## Quyền riêng tư

Học sinh chỉ được định danh bằng **mã**; họ tên là tuỳ chọn. Trang công khai không nêu tên học sinh hay GVCN. Mật khẩu được băm (scrypt). ãăng nhập sai hoặc tra cứu sai nhiều lần bị tạm khoá. Mọi thao tác sửa số liệu có nhật ký.

## 1.72.0 (07/12/2026)
- Trang công khai mới **Tiêu chí thi đua** (#/tieu-chi): học sinh, giáo viên xem cách tính điểm, mức điểm trừ/cộng, điểm hội thi, tiêu chuẩn lớp tiên tiến; chỉ xem, in được. Số điểm lấy trực tiếp từ Cấu hình & danh mục. API: GET /api/cong-khai/tieu-chi-lop.

## 1.73.0 (07/12/2026)
- **Chặn ghi trùng điện thoại** giữa mục Học tập (DIEN_THOAI) và Nề nếp (DT_TRONG_GIO): cùng học sinh, cùng ngày chỉ ghi một mục (nhập từng dòng, theo lô, duyệt báo cáo lớp, sửa sau duyệt). Duyệt hàng loạt tự bỏ dòng trùng và báo lại. Một bên không rõ ngày: chỉ nhắc. Dòng không gắn mã học sinh không đối chiếu được. Không đổi số liệu đã ghi. Tệp: server/trungdienthoai.js.

## 1.74.0 (07/12/2026)
- **Năm học mới:** bấm đúp `tao-nam-hoc-moi.bat` (tools/tao-nam-hoc-moi.js) tạo thư mục `du-lieu-<năm>` trống và `chay-web-<năm>.bat`. Giữ cấu hình, điểm lỗi, tiêu chí GVCN, tên lớp, tài khoản quản trị, chứng chỉ HTTPS; không sửa dữ liệu năm cũ. Chuyển máy phải chép cả các thư mục `du-lieu-<năm>`.
- **Menu hai dòng** khi đã đăng nhập: trên là Tổng quan · Nhập liệu · Kết quả & thi đua · Danh sách · Phản hồi · Quản trị · tài khoản; dưới là Xếp hạng · Tiêu chí thi đua · Tra cứu · Hướng dẫn.

## 1.74.1 (07/12/2026)

- Khi đã đăng nhập, **Tiêu chí thi đua** chuyển vào đầu nhóm **Kết quả & thi đua**; dòng dưới của menu còn Xếp hạng · Tra cứu của em · Hướng dẫn. Người chưa đăng nhập vẫn thấy mục này ngoài menu.

## 1.74.2 (07/12/2026)

- Menu khi đã đăng nhập gộp **một dòng**: Tổng quan · Nhập liệu · Kết quả & thi đua · Xếp hạng · Danh sách · Tra cứu của em · Phản hồi · Quản trị · Hướng dẫn · tài khoản. Màn hình hẹp thì tự xuống dòng. Thay cho cách xếp hai dòng ở 1.74.0.

## 1.74.3 (07/12/2026)

- Rà soát toàn bộ chức năng trên bản sao đã che tên. Sửa: gọi trang duyệt số liệu, phiếu học tập mà thiếu mã tuần thì báo "Không tìm thấy tuần" thay vì "Lỗi hệ thống". Cập nhật bộ thử tests/smoke.js theo quy định chủ nhiệm không nhập số liệu.

## 1.74.4 (07/12/2026)

- Bỏ tab **Vệ sinh – CSVC** trong Nhập số liệu tuần vì trùng với trang **Lao động – vệ sinh**. Biên bản vệ sinh chỉ nhập ở trang này (tải ảnh hoặc nhập tay). Dữ liệu đã nhập giữ nguyên.


## 1.74.5 (10/12/2026)

- Chuẩn bị chạy trên host đám mây (ZoCloud): thêm `Dockerfile`, `.dockerignore` (không đưa dữ liệu, ảnh có tên người lên). Biến môi trường mới: `SAU_PROXY=1` (lấy địa chỉ thật của người dùng sau proxy, một người gõ sai mật khẩu không khoá đăng nhập cả trường); `MAT_KHAU_ADMIN_DAU` (mật khẩu admin lần đầu khi CSDL trống, ít nhất 8 ký tự; đăng nhập xong vẫn bắt đổi). Chạy trên máy trường không đổi gì.


## 1.75.0 (10/12/2026)

- Nạp CSDL lần đầu lên host (ZoCloud): host không cho chép tệp thẳng vào ổ dữ liệu, nên web có thêm cửa `/__nhap-csdl/` nhận tệp CSDL từng phần 6 MB, kiểm mã băm và độ toàn vẹn; lần khởi động sau web tự thay CSDL mới, bản cũ cất trong `nhap-csdl/`. Cửa chỉ mở khi có biến `NHAP_CSDL_MA` (≥ 24 ký tự); xoá biến và deploy lại là cửa đóng. Gửi từ máy trường: `node tools/nap-csdl-len-host.js <địa chỉ web> <mã nạp>`. Chạy trên máy trường không đổi gì.


## 1.75.1 (10/12/2026)

- Đặt lại mật khẩu admin trên host khi quên: đặt biến `DAT_LAI_MK_ADMIN` (≥ 8 ký tự) rồi deploy — mật khẩu admin thành giá trị đó, đăng nhập xong bắt đổi. Đổi xong phải xoá biến và deploy lại.


## 1.76.0 (10/12/2026)

- Tự sao lưu khi chạy trên host (ZoCloud, biến `SAO_LUU_GON=1` đã có trong Dockerfile): mỗi ngày một **bản gọn** (tên có `-gon`, chỉ số liệu, bỏ các bảng ảnh, khoảng 2 MB, giữ 14 bản); mỗi tuần một **bản đầy đủ** có ảnh lúc 1–4 giờ sáng (tên có `-tuan`, giữ 1 bản, chỉ làm khi ổ còn đủ chỗ). Khôi phục bản gọn thay số liệu nhưng giữ nguyên ảnh đang có. Chạy trên máy trường không đổi gì.


## 1.76.1 (11/12/2026)

- Tổng quan → Việc cần làm: lớp đã gửi báo cáo có giờ học đang **chờ duyệt** được tính là đã nhập (trước chỉ đếm lớp đã duyệt nên tuần 14 báo 32/33 lớp chưa nhập dù 3 lớp đã gửi). Thêm dòng "x lớp đã gửi giờ học, đang chờ duyệt"; dòng "chưa nhập" ghi kèm tổng số lớp lấy từ danh sách lớp (thêm/bớt lớp tự đúng).


## 1.77.0 (11/12/2026)

- Xoay ảnh sổ đầu bài: nút ⟲ Xoay trái / ⟳ Xoay phải trên từng ảnh ở Duyệt số liệu các lớp (ảnh bên cạnh và khung phóng to) và khung phóng to ở trang cán sự. Xoay trên trình duyệt (canvas), nhớ góc theo từng ảnh trong localStorage của máy đang dùng; không sửa ảnh gốc trên máy chủ. Tệp mới `public/js/xoay-anh.js`.

## 1.78.0 (11/12/2026)

- **Mọi ảnh trên web đều xoay được** (sếp yêu cầu): ảnh nào hiện ra (ảnh sổ đầu bài, ô Tổng hợp chung ở mục 3, ảnh cắt theo ngày ở mục 2, ảnh bảng tổng hợp nề nếp, hội thi, biên bản vệ sinh, chất lượng thi, vi phạm quy chế thi, ảnh vừa chọn trước khi tải, khung xem ảnh to…) tự có hai nút ⟲ ⟳ ngay trên ảnh. Ảnh đã lưu trên web được nhớ chiều xoay trên máy đang dùng; ảnh tạm chỉ xoay để xem. Không sửa ảnh gốc, không đổi ảnh gửi lên. `public/js/xoay-anh.js` (`tuDongXoay`, gọi trong `app.js`).
- **Cắt ảnh theo ngày chạy được trên ZoCloud**: trước đây phần cắt cần bộ đọc ảnh cài ở ổ D: của máy trường nên trên host mục 2 không có ảnh từng thứ (VD lớp 12A11 tuần 14). Nay `Dockerfile` cài bản nhẹ (Python + OpenCV + tesseract đọc chữ in "Thứ …"), `server/ocr/may-doc.js` có `coSanCat()`; `doc_sdb.py` chạy chế độ `OCR_NHE=1` khi không có mô hình đọc chữ viết tay.
- **Tự xoay ảnh chụp ngang / ngược rồi mới cắt theo thứ**: `chon_chieu()` thử 0°, 90°, 270°, 180°, nhận chiều đọc được chữ in "Thứ …". Trả `xoay` về trình duyệt; ảnh lớn ở mục 1 cũng tự hiện đúng chiều (nếu người dùng chưa tự xoay).
- Mục 3 (Giờ học): máy **tự dò mọi ảnh** của tuần, tìm trang có chữ “Tổng hợp chung / Số tiết xếp loại…”, tự xoay nếu chụp ngang/ngược rồi mới cắt ô — không còn lấy nhầm trang ngày khi ảnh tổng hợp không nằm ở vị trí thứ 3. Chọn tay ảnh khác ở ô bên cạnh thì máy cắt ngay ảnh đó.
- Quản trị viên: nút **📅 Chuyển sang tuần khác** ở chi tiết báo cáo lớp (Duyệt số liệu các lớp) — dùng khi lớp nhập nhầm tuần. Chuyển cả số liệu, giờ học, ảnh; ngày dời theo đúng thứ. Báo cáo đã duyệt thì gỡ điểm ở tuần cũ và về *chờ duyệt* ở tuần mới. Tuần mới đã có báo cáo của lớp thì không chuyển.

## 1.79.0 (12/12/2026)

- **Nới hạn hằng tuần**: lớp trực tuần, cán sự các lớp nhập đến **23:59 Chủ nhật**; duyệt thi đua đến **23:59 thứ Hai tuần kế tiếp**. Web tự đặt một lần khi khởi động; quản trị viên vẫn đổi được ở *Cấu hình & danh mục* (có thêm ô **Ngày hạn duyệt**, chọn được "Thứ Hai tuần sau").
- **Lớp trực nhập bù nề nếp sau hạn**: nút **📝 Nhập bù (đã quá hạn)** ở trang *Nhập số liệu tuần*. Lưu được đến khi tuần bị khoá, tính điểm như thường; mỗi lần lưu web ghi nhật ký "Nhập bù sau hạn" để BCH Đoàn biết.

## 1.79.1 (12/12/2026)

- **Tải ảnh bảng tổng hợp nề nếp bằng điện thoại** (sếp báo: điện thoại chỉ cho chọn 1 ảnh mà cần 3 tờ cho 3 khối): mỗi lần chụp / chọn ảnh, tờ mới **cộng thêm** vào các tờ đã tải, không xoá tờ trước; ô chọn ảnh tự trống lại để chụp tiếp. Hướng dẫn ghi rõ cách làm trên điện thoại.
- Mỗi tờ có ô **"Tờ này là khối 10 / 11 / 12"**: máy đọc ra khối thì chọn sẵn; không đọc ra thì đoán theo thứ tự tải (khối còn thiếu đầu tiên), sai thì chọn lại. Khối được lưu cùng ảnh (lớp trực được ghi khối cho ảnh mình tải). Trước đây tờ không nhận ra khối đều bị coi là khối 10.
- Dòng trạng thái đầu trang của lớp trực: đã gửi mấy ảnh, đã nhận tờ khối nào, **còn thiếu tờ khối nào** (cần đủ 3 tờ).

## 1.79.2 (12/12/2026)

- **Sửa lỗi lớp trực lưu bảng tổng hợp nề nếp không vào khối 12** (sếp báo, lớp trực 11A10 thử trên điện thoại): trước đây bấm *Lưu* gửi lần lượt từng khối; bảng còn ô đã lưu lần trước thì máy chủ báo trùng ở khối đầu và **dừng, các khối sau không được gửi**. Nay:
  - Bấm **Lưu số liệu vào tuần** = **lưu / cập nhật**: ô (lớp, lỗi) đã lưu từ bảng tổng hợp tuần này được **thay bằng số mới** (không cộng dồn, không báo trùng); nhật ký ghi "cập nhật (thay N dòng cũ)".
  - Cả 3 khối gửi **một lần, lưu trọn hoặc không lưu gì** — không còn cảnh lưu dở khối 10, 11 mà sót khối 12.
  - Ô do BCH Đoàn / quản trị viên đã nhập thì lớp trực không ghi đè (báo rõ ô nào, nhờ BCH sửa).
  - Mỗi dòng gắn đúng tờ ảnh của khối đó; lưu lần sau (đã tải lại trang) vẫn gắn vào tờ mới nhất của khối trên máy chủ.

## 1.80.0 (13/12/2026)

- **Lớp trực tuần nhập nề nếp theo danh sách học sinh** (sếp chốt 13/12/2026): trên điện thoại và máy tính, cán sự lớp trực dùng cùng màn hình với BCH — chọn **Khối → Lớp**, danh sách học sinh có **họ tên**, **gõ tên** để tìm (không cần dấu), **🎤 Nói tên**, **Xoá tìm**, gõ số lần vi phạm ở từng cột, **Lưu nề nếp lớp …**; có kiểu **Theo số lượng (tuần thi)** (từ 1.81.0 có nút **➕ Khác** chọn mọi lỗi trong tiêu chí, kể cả lỗi tính cho cả lớp), bảng tổng hợp số lượt cả khối, ảnh của khối hiện cạnh bảng để đối chiếu. Lưu lại = cập nhật (thêm / bớt đúng số lượt).
- Quyền xem họ tên: cán sự lớp trực xem được danh sách (có họ tên) các lớp **chỉ trong tuần mình trực, khi tuần chưa khoá** (`/api/hoc-sinh?lop_id=&tuan_id=`); tuần khác bị chặn.
- Ảnh bảng tổng hợp: điện thoại chọn / chụp từng tờ, các tờ đang chờ được **cộng dồn**, khối tự gợi ý theo tờ còn thiếu; lớp trực **xoá được ảnh mình tải nhầm**. Đầu trang báo đủ / thiếu tờ khối nào.
- Nhập bù sau hạn dùng được cả ở màn hình này (nút 📝 Nhập bù ở đầu trang).

## 1.80.1 (13/12/2026)

- **Sửa số liệu nề nếp tuần 14 (khối 10, 11) bị gấp đôi**: lớp trực đã nhập bảng *số lượng* (không tên) rồi nhập lại *theo tên*, hai loại dòng cộng dồn. Khi khởi động, web chạy MỘT lần `sua1801Tuan14` (server/seed.js): ô (lớp, lỗi) nào có tổng lượt số lượng **bằng đúng** số lượt theo tên thì xoá mềm dòng số lượng; ô lệch số giữ nguyên. Kết quả ghi Nhật ký: "Sửa trùng nề nếp tuần 14 (khối 10, 11)".
- **Chặn cộng trùng từ nay**: nhập theo tên ở lớp đã có dòng nhập theo số lượng cùng lỗi → web hỏi **Thay** dòng số lượng bằng danh sách tên (hoặc Huỷ để giữ cả hai). Lưu lại một lớp đang bị gấp đôi cũng hiện câu hỏi này để sửa tay.

## 1.80.2 (13/12/2026)

- **Tuần 14 — danh sách tên là số đúng** (sếp chốt 13/12/2026, VD 11A4 Trang phục: bảng chi tiết 1 nhưng tổng hợp 3): khi khởi động, web chạy MỘT lần `sua1802Tuan14` — ô (lớp, lỗi) nào đã có dòng nhập theo tên thì xoá mềm MỌI dòng nhập theo số lượng của ô đó (kể cả lệch số), mọi khối. Nhật ký: "Sửa trùng nề nếp tuần 14 (lần 2: tên là số đúng)".
- Bảng **Học sinh vi phạm của lớp** cộng cả lượt nhập theo số lượng còn lại (ghi "+N lượt nhập theo số lượng (không tên)") để khớp bảng **Số lượt vi phạm theo lớp** của cả khối.

## 1.80.3 (13/12/2026)

- **Nhãn ở Tổng hợp thống nhất** (sếp hỏi 13/12/2026): nhãn xám đổi thành **"chưa nhập giờ học"** và chỉ dựa vào số liệu giờ học (sổ đầu bài) của tuần. Trước đây lớp không có lỗi nề nếp hiện "chưa nhập", còn lớp có lỗi nề nếp mà chưa có giờ học lại không hiện nhãn nào. Nhãn "chờ BCH duyệt" giữ nguyên: lớp đã gửi báo cáo, BCH chưa bấm Duyệt.

## 1.80.4 (13/12/2026)

- **Nhãn đỏ "thiếu tổng hợp xếp loại giờ học"** ở trang Tổng hợp (tên do sếp đặt): lớp đã gửi báo cáo tuần nhưng không có bảng tổng hợp xếp loại giờ học (số tiết Tốt, Khá, Đạt, Chưa đạt). Trước đây lớp này cũng hiện "chờ BCH duyệt" như lớp đủ số liệu. BCH mở báo cáo, bấm **Trả lại** để lớp bổ sung. Engine trả thêm `bc_co_gio`.

## 1.80.5 (13/12/2026)

- **Bảng giờ học rỗng = chưa nhập** (VD 12A6 tuần 14, sếp phát hiện): lớp có dòng giờ học nhưng tổng giờ = 0 và không bị đánh dấu nộp sổ muộn hay kê khai sai thì Tổng hợp hiện "chưa nhập giờ học". Trước đây lớp này không có nhãn nào.

## 1.80.6 (13/12/2026)

- **Không nhận tổng giờ = 0**: bảng Giờ học (BCH / quản trị nhập) chặn tổng số giờ thực học bằng 0, trừ lớp bị đánh dấu nộp sổ muộn hoặc kê khai sai. Đây là nguyên nhân 12A6 tuần 14 bị lưu bảng rỗng. Báo cáo cán sự có tổng giờ 0 thì coi như chưa có bảng giờ học (không ghi bảng rỗng khi duyệt).
- **Bộ kiểm tra mới `tests/luong-ghi.js`** (45 mục) cho các luồng ghi, sửa, xoá:
  - giờ học: tổng 0, nộp muộn, sửa, tuần khoá;
  - báo cáo lớp: cần ảnh, gửi, sửa sau gửi, lớp trực duyệt, duyệt hai lần, sửa sau duyệt, hoàn tác;
  - nề nếp theo lô (cập nhật không cộng dồn), theo tên, xoá; ảnh nề nếp: tải, đổi khối, xoá;
  - phản hồi, cấu hình, học sinh, khoá tuần.
  Chạy sau `tools/du-lieu-mau.js`: `node tests/luong-ghi.js`.
- Rà soát 13/12/2026: mở 24 trang theo 4 vai (quản trị, BCH, BGH, GVCN), ở cỡ máy tính và điện thoại 375 px. Không lỗi JS, không tràn ngang. Luồng cán sự gửi báo cáo → lớp trực trả lại → gửi lại → duyệt chạy được trên điện thoại, điểm học tập khớp công thức.

## 1.80.7 (13/12/2026)

- **Ảnh sổ đầu bài không còn bắt buộc** (sếp chốt 13/12/2026): cán sự không tải được ảnh vẫn nhập, tính phiếu, lưu và gửi báo cáo. Khi gửi mà chưa có ảnh, máy hỏi lại một lần. Lớp trực tuần / BCH thấy nhãn "Báo cáo không kèm ảnh sổ đầu bài, hãy đối chiếu trực tiếp với sổ". Báo cáo trống (không có dòng nào, tổng giờ 0) vẫn không gửi được.
- **Sửa lỗi điện thoại báo "Hãy chọn file ảnh (JPG, PNG)" dù đúng là ảnh**: chọn ảnh qua "Tệp", Zalo, Google Photos trên Android thường không có đuôi tên hoặc mang nhãn "application/octet-stream", nên trước đây bị chặn oan. Giờ web không xét nhãn hay đuôi nữa: cứ mở thử ảnh, mở được thì đổi sang JPG rồi gửi. Không mở được thì xét byte đầu tệp: ảnh HEIC/HEIF thì hướng dẫn chụp bằng "Máy ảnh" ngay trong web hoặc tắt HEIF.
- `tests/luong-ghi.js` nay có 47 mục: chưa có ảnh vẫn tính phiếu, lưu nháp và gửi được.

## 1.80.8 (13/12/2026)

- **Sửa lỗi dùng một điện thoại tải ảnh cho lớp thứ hai thì báo lỗi**: web thu nhỏ ảnh xong không trả bộ nhớ, điện thoại yếu tải 4–5 ảnh liền (lớp này xong sang lớp khác) là hết bộ nhớ ảnh. Nay mỗi ảnh xử lý xong được giải phóng ngay. Giải mã đầy đủ không được thì giải mã thẳng ở cỡ nhỏ; vẽ không được thì tự thu nhỏ dần. Đã thử: 12 ảnh 12 MP liền nhau, và tải 4 ảnh lớp 11A3 → thoát → đăng nhập 10A4 → tải 3 ảnh trên cùng một trang, không lỗi.
- **Nút "📷 Chụp ảnh sổ"** ở trang cán sự (mục 1): mở thẳng máy ảnh sau của điện thoại, chụp xong ảnh tự tải lên; bấm lại để chụp trang tiếp. Nút "🖼️ Chọn ảnh có sẵn" vẫn chọn được nhiều ảnh trong máy.
- Lỗi tải ảnh hiện lại ngay dưới nút (thông báo nổi tắt nhanh, các em không kịp đọc).
- **Nhật ký lỗi ảnh**: điện thoại không xử lý được ảnh thì gửi về máy chủ một dòng `[loi-anh]` (nội dung lỗi, kiểu tệp, dung lượng, loại máy; không có ảnh, không có tên). Xem trong nhật ký ZoCloud để biết chính xác máy nào lỗi gì. Mỗi máy tối đa 30 dòng / 10 phút.

## 1.81.0 (17/12/2026)

- **Cột "Khác" khi nhập nề nếp theo số lượng (tuần thi)** (sếp chốt 17/12/2026): dưới 4 lỗi chính có nút **➕ Khác** mở danh sách **mọi lỗi nề nếp trừ điểm trong tiêu chí** còn lại, kể cả lỗi tính cho cả lớp (vẽ bậy, kê bàn ghế, tập thể vào muộn…), chia hai nhóm "tính cho từng học sinh" / "tính cho cả lớp", mỗi lỗi ghi mức trừ. Ô có số được tô vàng; dòng cuối hiện ngay tổng điểm trừ đang nhập (xem trước, máy chủ vẫn là nơi tính chính thức). Lỗi "Lớp trực tuần không hoàn thành nhiệm vụ" chỉ hiện cho lớp trực tuần. Mỗi lỗi lưu thành một dòng ghi nhận không tên, máy chủ tính điểm như mọi dòng khác.
- **Bảng "Số lượt vi phạm theo lớp" của khối**: ô **Khác** đếm mọi lỗi ngoài cột chính (cả dòng theo tên lẫn theo số lượng) và **bấm được** — mở thẳng lớp đó ở kiểu theo số lượng, danh sách Khác mở sẵn.
- `tests/luong-ghi.js` nay có 54 mục: nhập Khác theo số lượng (một lỗi cả lớp, một lỗi từng học sinh), điểm trừ máy chủ = mức trừ × số lượt, xoá thì hết trừ.

## 1.81.1 (17/12/2026)

- **Nhập tuần thi ngay trên bảng "Số lượt vi phạm theo lớp" của khối** (sếp chốt 17/12/2026): ở kiểu *Theo số lượng (tuần thi)*, các ô Đi muộn, Trang phục, Nghỉ học, Mũ BH của từng lớp là ô gõ số lượt (Vệ sinh vẫn lấy từ biên bản). Cột **Khác**: bấm dấu + của lớp → khung danh sách nhỏ bật ra cạnh ô, mỗi dòng: tiêu chí · mức trừ · ô số (từ 1.81.3) → gõ số lượt vào tiêu chí cần nhập (mọi lỗi nề nếp trừ điểm còn lại trong tiêu chí, kể cả lỗi tính cho cả lớp) → gõ số lượt; ✕ để bỏ. Ô sửa tô vàng, cột **Điểm trừ (xem trước)** gộp mọi lỗi nề nếp của lớp theo đúng công thức máy chủ. Nút **💾 Lưu số lượt khối**; chuyển khối khi còn ô chưa lưu thì máy hỏi lại.
- **Cửa lưu mới `PUT /api/ghi-nhan/so-luong`**: mỗi ô (lớp, lỗi) = tổng số lượt không tên; lưu = thay các dòng không tên cũ của ô bằng một dòng mới (0 = xoá), **cả lô trong một giao dịch**. Không đụng dòng nhập theo tên học sinh. Chặn: Vệ sinh, số âm / số lẻ, lỗi lớp trực cho lớp khác, lớp trực sửa ô BCH đã nhập, GVCN. Bảng của từng lớp (kiểu số lượng) cũng lưu qua cửa này thay cho xoá – thêm từng dòng.
- `tests/luong-ghi.js` nay có 78 mục: điểm từng lỗi = `scoring.diemMuc(mức trừ, số lượt)`, tổng trừ khớp, lưu lại là thay không cộng dồn, theo tên + số lượng cộng đúng, ô sai thì cả lô không lưu, quyền lớp trực / GVCN, dọn xong điểm về như cũ.

## 1.81.2 (17/12/2026)

- **Cột Khác ở bảng khối (tuần thi): bấm là hiện ngay danh sách tiêu chí** (sếp báo 17/12/2026 bấm dấu + không thấy danh sách): bỏ ô thả xuống "Chọn tiêu chí khác…" (phải bấm thêm lần nữa mới thấy); nay các tiêu chí còn lại hiện thành nút, chia nhóm *lỗi tính theo học sinh* / *lỗi tính cho cả lớp / nhiệm vụ*, ghi mức trừ; bấm tiêu chí → ô gõ số lượt hiện ra và được chọn sẵn. Hàng mở ra tự cuộn vào tầm nhìn. Cách lưu, cách tính điểm không đổi.

## 1.81.3 (17/12/2026)

- **Cột Khác ở bảng khối (tuần thi): khung danh sách nhỏ bật ra ngay cạnh ô** (theo ảnh minh hoạ sếp gửi 17/12/2026): bấm dấu **+** → khung nổi ngay dưới ô (không bung cả hàng giữa bảng), mỗi dòng một tiêu chí còn lại: tên · mức trừ (/ HS hoặc / lớp / lần) · ô gõ số lượt; khung cao tối đa ~340 px, cuộn bên trong; nút **Xong**, bấm ra ngoài hoặc Esc để đóng, số đã gõ vẫn giữ. Mỗi lúc chỉ mở khung của một lớp. Bỏ cách bấm chọn tiêu chí của 1.81.2. Cách lưu, cách tính điểm không đổi.

## 1.82.0 (17/12/2026)

- **Nén ảnh mức C** (sếp chốt 17/12/2026 sau khi so 5 cặp ảnh thử trên máy tính và điện thoại): ổ dữ liệu trên ZoCloud chỉ 1 GB, ảnh sổ đầu bài chiếm gần hết.
  - **Ảnh mới:** mọi chỗ tải ảnh (cán sự, lớp trực, BCH, hội thi, vi phạm thi) nén JPEG chất lượng **0,7** thay cho 0,88, vẫn giữ cạnh dài tối đa 1.800 px; ảnh nhẹ đi khoảng một nửa, chữ viết tay vẫn đọc được.
  - **Ảnh cũ:** Nhật ký & sao lưu → thẻ **Nén ảnh, giải phóng ổ** (quản trị viên) → *Nén … ảnh cũ*: trình duyệt tải từng ảnh, nén lại, gửi lên. Máy chủ chỉ thay dữ liệu ảnh khi ảnh mới **cùng chiều rộng × chiều cao** và **nhẹ hơn ít nhất 15 %**; ảnh PNG/WebP, ảnh có chiều xoay EXIF, ảnh không giải mã được thì giữ nguyên. Không đổi id, loại ảnh, báo cáo, số liệu; ảnh cắt theo ngày và chiều xoay đã nhớ vẫn đúng. Mỗi ảnh xử lý một lần (bảng `anh_da_nen`); dừng giữa chừng bấm lại làm tiếp.
  - **Thu gọn tệp dữ liệu** (SQLite): sau khi nén, trả chỗ trống trong tệp về cho ổ (VACUUM). Web dừng trả lời vài giây đến vài chục giây; chỉ chạy khi ổ còn trống ≥ cỡ tệp sau thu gọn + 50 MB. Chưa thu gọn thì ảnh mới vẫn dùng lại chỗ trống trong tệp.
  - Thử trên bản sao dữ liệu thật (1.268 ảnh): bớt 138 MB (tệp 332 → 194 MB), mọi bảng số liệu giống hệt trước khi nén, 1.337 ảnh mở được, đúng kích thước cũ. Kiểm thử: smoke 65/65, luồng ghi 78/78, ảnh 37/37, module 17/17, công thức 37/37.
  - Module mới `server/modules/nenanh.js` (nạp riêng, lỗi không ảnh hưởng chức năng khác).

## 1.83.0 (17/12/2026)

- **Tự đồng bộ web trên mạng → máy trường mỗi tối Chủ nhật** (sếp chốt 17/12/2026: máy trường https://localhost:3443 là bản DỰ PHÒNG khi mạng gặp sự cố).
  - Trên web (ZoCloud): cửa **chỉ đọc** `/api/dong-bo/gon` (làm bản gọn mới, tải về), `/api/dong-bo/anh-ds` (danh sách ảnh, không kèm ảnh), `/api/dong-bo/anh` (một ảnh). Chỉ mở khi có biến **DONG_BO_MA** (≥ 24 ký tự) và yêu cầu gửi đúng mã ở tiêu đề `X-Dong-Bo`; không có biến → 404; sai mã 10 lần/giờ → tạm khoá theo địa chỉ máy. Module `server/modules/dongbo.js`.
  - Trên máy trường: **tu-dong-bo.bat** (gọi `tools/tu-dong-bo.js`, cấu hình `du-lieu/dong-bo.json` gồm địa chỉ web + mã, không đưa lên GitHub). Mỗi lần: tải bản gọn → kiểm tra → **sao lưu dữ liệu máy trường vào D:\sao-luu\dong-bo** (giữ 3 bản) → thay số liệu (giữ nhật ký, phiên đăng nhập của máy trường) → **thêm ảnh còn thiếu**, cập nhật trạng thái ảnh (đã xoá…); ảnh đã có **giữ nguyên bản gốc** (không thay bằng ảnh đã nén) → kiểm tra tệp. Ghi `du-lieu/dong-bo.log`, `du-lieu/dong-bo-trang-thai.json`.
  - Windows Task Scheduler: việc **ThiDua-DongBo** chạy `tu-dong-bo.bat --neu-can` lúc 22:00 hằng ngày; `--neu-can` chỉ đồng bộ khi hôm nay là Chủ nhật mà chưa chạy, hoặc đã quá 7 ngày (máy tắt tối Chủ nhật thì hôm sau làm bù). Bấm đúp **tu-dong-bo.bat** để đồng bộ ngay.
  - Nhật ký & sao lưu (máy trường) hiện dòng **Tự đồng bộ từ web trên mạng về máy này**: lần thành công gần nhất, số lượt ghi nhận, báo cáo, ảnh thêm; lỗi thì tô đỏ.
  - Thử: "web" giả trên bản sao dữ liệu 17/12, "máy trường" là bản 10/12 → ghi nhận 4.134 → 6.177, báo cáo 376 → 434, thêm 166 ảnh (48,8 MB), 11 giây; sau đồng bộ 27/28 bảng giống hệt (bảng anh_da_nen chưa có ở bản cũ), ảnh giống từng byte; chạy lại không thêm trùng; ảnh xoá trên web → máy cập nhật; sai mã / không mã → chặn; mất mạng → báo lỗi, không hỏng dữ liệu. smoke 65/65, luồng ghi 78/78, ảnh 37/37, module 17/17, công thức 37/37.

## 1.111.0 (28/12/2026)

- **Mã QR mở web**: trang Đăng nhập có mã QR dưới nút Đăng nhập, bấm **Phóng to** để chiếu cho cả lớp quét (tự ẩn trên điện thoại). Hướng dẫn, phần 1 có nút **Tải tờ A4 để in** và **Tải ảnh mã QR**. Mã dẫn thẳng tới https://web-thi-dua.zocloud.app/, không tự đăng nhập; đổi tên miền thì thay hai tệp trong `public/qr/`. Chỉ đổi giao diện, không đổi máy chủ, dữ liệu, cách tính.

## 1.110.0 (28/12/2026)

- **Bảng Kết quả lao động – vệ sinh đếm cả lỗi vệ sinh, bảo vệ CSVC ghi ngoài biên bản** (mã TRUC_NHAT, KHONG_TAT_DIEN, HONG_TAI_SAN, VE_BAY, KE_BAN_GHE, CAY_VUON nhập ở bảng nề nếp hoặc nhập tay). Trước đây 10A8 (trực nhật, 05/11) và 12A8 (không tắt điện, 07/9) đã trừ điểm nề nếp nhưng không hiện ở bảng này. Dòng đã gắn với biên bản không đếm lại. Điểm tuần, học kỳ, cả năm, GVCN không đổi; chỉ đổi số lần bị ghi và hạng vệ sinh. Không sửa dữ liệu (`lanVeSinh` trong `server/engine.js`).

## 1.109.0 (28/12/2026)

- **Menu Kết quả & thi đua giống nhau ở mọi vai trò**: admin, BCH, BGH, GVCN đều thấy đủ 8 mục (thêm Kết quả hội thi, Chất lượng thi, Vi phạm quy chế thi cho người được giao nhập; trước đây người được nhập chỉ thấy ba mục này ở Nhập liệu). Nhập liệu giữ nguyên. Chỉ đổi menu (`public/js/app.js`), không đổi máy chủ, quyền sửa, số liệu.

## 1.108.0 (27/12/2026)

- **Duyệt số liệu các lớp: việc còn phải làm lên đầu danh sách.** Lớp trực: chưa đối chiếu → báo sai sót → đã khớp chờ duyệt → báo cáo của chính lớp trực → đang soạn → bị trả lại → chưa có → đã duyệt. BCH được giao duyệt: lớp duyệt được ngay lên trước lớp còn chờ lớp trực. Cùng nhóm giữ thứ tự lớp. Chỉ đổi thứ tự hiển thị (`public/js/pages/baocaolop.js`), không đổi máy chủ, quyền, số liệu.

## 1.107.0 (27/12/2026)

- **Kết quả lao động – vệ sinh thành mục riêng trong menu Kết quả & thi đua** (trang `#/ket-qua-ld-vs`, tệp `public/js/pages/ketqualdvs.js`), bỏ tab cùng tên ở Tổng hợp. Admin, BCH, BGH, GVCN xem được. Chỉ đổi giao diện; cách tính, xếp hạng, quyền nhập không đổi.

## 1.106.0 (27/12/2026)

- **GVCN, BCH, BGH đều xem được Kết quả hội thi, Chất lượng thi, Vi phạm quy chế thi; không được giao nhiệm vụ thì không sửa được** (nhà trường chốt 27/12/2026). Không đổi số liệu, cách tính điểm, cấu trúc dữ liệu.
  - *Hội thi, vi phạm quy chế thi*: nhập, sửa, xoá, tải ảnh, hoàn tác chỉ còn quản trị viên và đ/c BCH được giao nhiệm vụ (Duyệt thi đua tuần hoặc Nhập lao động – vệ sinh, chất lượng thi). Trước đây mọi BCH sửa được cả hai, BGH sửa được vi phạm quy chế thi. Chưa giao nhiệm vụ cho ai thì theo vai trò như cũ. Máy chủ chặn (`batSuaKetQua` trong `server/tienich.js`), giao diện ẩn ô nhập và nút.
  - *Chất lượng thi*: quyền sửa giữ nguyên (đ/c được giao; chưa giao ai thì BGH). GVCN nay mở được trang; người chỉ xem vào thẳng Kết quả so sánh.
  - *GVCN*: hội thi, chất lượng thi xem mọi lớp; vi phạm quy chế thi máy chủ chỉ trả học sinh lớp mình, không trả ảnh biên bản chung; ảnh hội thi chỉ mở được ảnh có kết quả lớp mình.
  - Menu: người được nhập thấy ba mục ở Nhập liệu; người chỉ xem thấy ở Kết quả & thi đua. Thử: `tests/xem-ket-qua.js`.
- **Tổng hợp → Lao động – vệ sinh: ảnh biên bản cạnh Số lần bị ghi** cho lớp bị ghi từ 1 lần, kèm ngày, bấm xem to. GVCN nay xem được ảnh biên bản vệ sinh đã lưu; cán sự lớp trực vẫn không. Cách tính, xếp hạng không đổi.

## 1.105.1 (27/12/2026)

- **Sửa lỗi: cán sự lớp trực lưu được ảnh nề nếp nhưng không xem được** (trang Nhập nề nếp theo danh sách học sinh báo "Không mở được ảnh này"). Đường dẫn ảnh thiếu mã phiên cán sự nên máy chủ từ chối; ảnh đã lưu vẫn còn nguyên, không phải tải lại. BCH, admin không bị ảnh hưởng. Chỉ sửa giao diện (`public/js/nhap-ds-hs.js`), không đổi số liệu, cách tính điểm, quyền xem.

## 1.105.0 (23/12/2026)

- **Bổ sung năm chỗ nhập còn thiếu** (nhà trường yêu cầu 23/12/2026; không đổi cách tính điểm, không đổi cấu trúc và số liệu đã có).
  - *Vi phạm quy chế thi*: nút **Sửa** từng dòng đã lưu (kỳ thi, lớp, học sinh, loại, ghi chú). Giữ người ghi, ngày ghi; nhật ký lưu cũ → mới; điểm học kỳ của lớp tính lại ngay. API `PUT /api/vi-pham-thi/:id`.
  - *Lao động*: nút **Sửa** đủ các ô (ngày, lớp, nội dung, dụng cụ, phụ trách, kết quả, ghi chú); trùng buổi khác thì chặn; đổi ngày thì học kỳ theo tuần chứa ngày mới. Chỉ đồng chí được giao.
  - *Danh sách học sinh*: nhận thẳng tệp Excel (.xlsx). Có cột Mã HS thì theo mã; không có thì khớp họ tên, em mới nhận mã sau số lớn nhất lớp từng dùng (kể cả em đã chuyển đi). Hỏi lại trước khi đổi tên em đang có.
  - *Chất lượng thi*: **Nhập từ tệp Excel**, nhận theo tên lớp và tên môn, nhiều trang tính; bỏ cột Xếp thứ; ô trống giữ điểm đang có; điền vào bảng, bấm Lưu mới ghi.
  - *Danh sách GVCN, BCH*: nút **📷 Chụp ảnh**.
  - Bộ đọc Excel: `public/js/doc-excel.js`, chạy trên trình duyệt, không gửi tệp đi đâu. Tệp .xls đời cũ cần lưu lại thành .xlsx.
  - Kiểm thử mới: `tests/doc-excel.test.js`, `tests/sua-thi-lao-dong.js` (chạy trên bản sao dữ liệu).

## 1.104.2 (23/12/2026)

- **Nhập số liệu tuần → Học tập & giờ học, mục 3**: tuần đã gửi hoặc đã duyệt (ô bị khoá) cũng hiện ảnh ô *Tổng hợp chung* để đối chiếu; trước đây chỉ hiện khi còn nhập được. Báo cáo có 1–2 ảnh cũng tự hiện nếu có trang tổng hợp. Chỉ giao diện, không đổi số liệu.

## 1.104.1 (23/12/2026)

- Máy chủ web: giữ thư viện xử lý ảnh OpenCV dòng 4.x (bản 5.1 tốn thêm khoảng 140 MB bộ nhớ, sát mức 512 MB). Không đổi chức năng, không đổi số liệu.

## 1.104.0 (23/12/2026)

- **Ảnh sổ đầu bài cắt đúng từng thứ, mỗi thứ một ảnh rõ nét** (sếp yêu cầu 23/12/2026).
  - *Theo ngày*: mỗi tab ngày hiện đúng khung 8 tiết của ngày đó, từ cột Sáng/Chiều, Tiết, Môn học, Tiết theo KHDH, Tên học sinh nghỉ đến Kiểm tra đánh giá; ảnh chụp ngang, ngược được xoay thẳng.
  - Lớp gửi nhiều ảnh cùng một thứ: chỉ hiện **một** ảnh (đọc chắc thứ, đủ ngày, nét nhất). Các ảnh khác vẫn xem được ở khung *Ảnh sổ của lớp*.
  - *Ảnh tổng hợp*: cắt đúng vùng Xếp loại tiết dạy, Ký tên, Tổng hợp chung (số tiết dạy/tuần, số tiết xếp loại Tốt, Khá, Đạt, CĐ…), hiện sẵn ở mục Giờ học khi mở báo cáo để đối chiếu, kể cả báo cáo đã duyệt.
  - Cách làm: `server/ocr/khuon_so.py` so ảnh với khuôn trang sổ in sẵn (`server/ocr/khuon/`, không có tên học sinh) rồi nắn phẳng và cắt. Không nhận ra khuôn thì dùng cách dò dòng kẻ cũ; vẫn không đọc được thứ thì không cắt bừa, xem ảnh gốc.
  - Đổi khuôn sổ: thay ảnh trong `server/ocr/khuon/` rồi chạy `python server/ocr/khuon_so.py --dung-khuon`.
- **Trang Duyệt số liệu các lớp mở nhanh**: thêm chỉ mục cho bảng ảnh (danh sách tuần từ 4 giây còn dưới 0,1 giây trên bản sao dữ liệu).
- Không đổi điểm, không đổi ảnh gốc. Thử trên bản sao: 193/194 ảnh tuần 14, 15 nhận đúng khuôn, ảnh còn lại là trang phụ không có phần ngày.

## 1.103.0 (23/12/2026)

- **Thi đua GVCN → Nhập điểm theo tiêu chí: thêm nút Sửa và hỏi lại khi ghi trùng** (sếp yêu cầu 23/12/2026).
  - *Sửa*: bấm ở khung *Đã ghi*, dòng hiện lên khung phía trên, chỉnh lớp, tiêu chí, số lần, ngày, ghi chú rồi *Lưu sửa* (hoặc *Huỷ sửa*). Giữ học kỳ và người ghi ban đầu; nhật ký lưu số cũ → số mới. Quyền như khi ghi: phải được ghi cả tiêu chí cũ lẫn mới; mục tự tính không chọn được.
  - *Ghi trùng*: cùng học kỳ, lớp, tiêu chí, ngày thì hỏi "Lần khác, vẫn ghi" hoặc Huỷ, cả khi sửa làm trùng dòng khác.
  - Sửa lỗi có sẵn: bấm sang tab khác khi *Bảng xếp loại* chưa tải xong thì bảng hiện đè lên khung nhập.
  - Không đổi công thức, không đổi điểm đã ghi. Thử: `tests/sua-gvcn-ghi.js` (chỉ chạy trên bản sao dữ liệu).

## 1.102.0 (23/12/2026)

- **Ghi thẳng học tập, giờ học (tab *BCH ghi trực tiếp*) chỉ dành cho đồng chí BCH được giao "Duyệt thi đua tuần" và quản trị viên** (sếp chốt 23/12/2026), vì ghi ở đây vào điểm ngay, không qua bước duyệt. Thay cho dòng "ghi học tập trực tiếp như cũ" của 1.101.0.
  - Chặn ở máy chủ (`batGhiHocTap`): ghi từng dòng, ghi theo lô, xoá dòng học tập, lưu và xoá giờ học.
  - BCH không được giao: tab chỉ xem (giờ học, các dòng đã ghi), có ghi tên đồng chí được giao; vẫn nhập, xoá nề nếp như cũ. Chưa giao cho ai thì mọi BCH ghi được như cũ.
  - Không đổi công thức, không đổi số liệu đã có. Thử: `tests/giao-nhiem-vu.js`.

## 1.101.0 (23/12/2026)

- **Chỉ đồng chí BCH được giao mới làm được việc của nhiệm vụ** (sếp chốt 23/12/2026). Trước đó duyệt, trả lại, hoàn tác và nhập lao động – vệ sinh, chất lượng thi đã giới hạn; nay khoá nốt các chỗ còn hở:
  - *Duyệt thi đua tuần*: thêm **sửa sau duyệt, công bố / gỡ công bố, khoá tuần**, ghi kết quả kiểm tra báo cáo.
  - *Nhập lao động – vệ sinh, chất lượng thi*: thêm **tải ảnh, xoá ảnh chưa lưu, hoàn tác lô ảnh** của lao động, vệ sinh.
  - BCH không được giao: vẫn xem, nhập nề nếp, hội thi, ghi học tập trực tiếp như cũ. Chưa giao cho ai thì mọi BCH làm được như cũ. Quản trị viên luôn làm được. Lớp trực tuần duyệt học tập như cũ.
  - Chặn ở máy chủ (`batNhiemVu`), nút công bố / khoá / sửa sau duyệt ẩn theo `quyen.duyet`. Thử: `tests/giao-nhiem-vu.js` (chỉ chạy trên bản sao dữ liệu).

## 1.100.0 (23/12/2026)
- **Nút 📷 Chụp ảnh** (điện thoại mở thẳng máy ảnh) ở: *Lao động – vệ sinh*, *Kết quả hội thi*, *Vi phạm quy chế thi*, nề nếp *theo danh sách học sinh*. Cách chọn tệp có sẵn giữ nguyên.
  - Lao động – vệ sinh, Hội thi (khung chung `pages/_anh.js`): chụp xong ảnh tự tải lên và đọc, vẫn phải duyệt rồi mới lưu. Đang có bản duyệt chưa lưu thì hỏi trước khi thay.
  - Vi phạm quy chế thi: chụp xong ảnh tự lưu; phần đang nhập dở giữ nguyên; lưu lỗi thì ảnh vào hàng chờ để bấm Lưu ảnh lại.
  - Nề nếp: ảnh chụp vào hàng chờ, kiểm tra khối rồi bấm Lưu ảnh.
- Chỉ đổi giao diện: không đổi máy chủ, API, công thức, số liệu.

## 1.99.0 (22/12/2026)
- **Giờ học là số nguyên**: Tổng giờ, Tốt, Khá, Đạt, Chưa đạt. Áp dụng như nhau cho cán sự, trang duyệt, sửa sau duyệt và bảng BCH ghi trực tiếp: gõ lẻ thì hiện dòng đỏ, không cho lưu; máy chủ cũng chặn. Số liệu đã có không có số lẻ nên không đổi.
- Bảng «Giờ học & Sổ tự quản»: thu gọn cột để nút **Xoá** hiện đủ trên màn hình máy tính.

## 1.98.0 (22/12/2026)
- **Nút Xoá ở bảng «Giờ học & Sổ tự quản»** (BCH ghi trực tiếp): gỡ giờ học nhập thử, nhập nhầm của một lớp. Hỏi lại trước khi xoá, lớp trở về "chưa nhập"; số cũ lưu trong nhật ký. Lỗi, điểm tốt đã ghi giữ nguyên.
- Lớp có báo cáo đã duyệt: Xoá chỉ bỏ phần sửa tay, trả về giờ trong báo cáo. Số đang đúng theo báo cáo thì không xoá ở đây (sửa hoặc huỷ duyệt ở trang duyệt).
- API: `DELETE /api/hoc-tap-tuan?tuan_id=&lop_id=`, quyền và hạn nhập như khi lưu. Không đổi công thức, số liệu đã có.

## 1.97.0 (22/12/2026)
- **Lỗi điện thoại: hỏi lại thay vì chặn hẳn.** Cùng học sinh, cùng ngày đã ghi ở mục Học tập mà ghi tiếp ở Nề nếp (hoặc ngược lại) thì trang hỏi có phải lần khác không. Bấm *Lần khác, vẫn ghi* thì ghi và trừ điểm riêng từng lần; bấm Huỷ thì không ghi. Áp dụng cho ghi riêng, theo tên, bảng học tập, duyệt và sửa sau duyệt. Xác nhận được ghi vào nhật ký.
- *Duyệt cùng lúc*: lớp có trường hợp này được để lại, nêu lý do, để duyệt riêng (trước đây máy tự bỏ dòng đó).
- API: lỗi 409 kèm `hoi: 'dien_thoai'`, gửi lại với `dien_thoai_lan_khac: true`. Công thức điểm và số liệu đã có không đổi.

## 1.96.0 (22/12/2026)
- **Đồng nhất các lối nhập cùng một loại số liệu** (cán sự lớp, lớp trực tuần, BCH Đoàn). Công thức điểm vốn dùng chung một nơi (`server/scoring.js`), không đổi.
- **Giờ học:** hộp báo lệch dùng chung (`hoiLechGio`) cho cán sự, bảng BCH ghi trực tiếp, và trang duyệt (Lưu mục 3, Duyệt, Sửa sau duyệt). *Duyệt cùng lúc* để lại lớp lệch giờ, nêu lý do. Tổng giờ ghi 0 cũng được báo. Sửa sau duyệt lấy giờ chính thức nếu BCH đã sửa ở bảng giờ học.
- **Số lượt, ngày:** mọi lối chỉ nhận số nguyên từ 1, không nhận ngày chưa đến. *Ghi riêng từng học sinh* gõ 3 lượt thì ghi đủ 3 (trước chỉ ghi 1). Tối đa 50 lượt mỗi em, 500 lượt mỗi lớp. Lỗi chỉ dành cho lớp trực, học sinh đã thôi học: chặn như nhau.
- **Tránh tính hai lần:** bảng học tập của BCH hỏi khi ô đã có số liệu; nhập theo số lượng hỏi khi lỗi đã có lượt theo tên; duyệt báo cáo nhắc dòng BCH ghi không rõ tên/ngày; điện thoại không ghi tên nhắc theo lớp; vi phạm thi nhắc khi em đó đã có; lao động nhập tay chặn buổi giống hệt.
- Phiếu tạm tính xét cả "nộp sổ không đúng hạn / kê khai sai" như điểm chính thức. Không đổi cấu trúc và số liệu đã có.

## 1.95.0 (22/12/2026)
- **Bảng Giờ học & Sổ tự quản (tab *BCH ghi trực tiếp*) cũng báo khi giờ học không khớp**, giống trang cán sự: Tổng giờ phải bằng Tốt + Khá + Đạt + Chưa đạt. Lệch thì hiện dòng đỏ ngay dưới lớp đó; bấm **Lưu** thì hiện hộp ghi rõ phép cộng và số giờ thừa/thiếu, chọn *Quay lại sửa* hoặc *Vẫn lưu*. Bốn loại cộng lại lớn hơn tổng giờ thì không lưu được (như trước).
- Chỉ sửa giao diện (`public/js/pages/nhaptuan.js`: `gioHoc`, dùng chung `lechGio`). Không đổi máy chủ, cách tính điểm, dữ liệu đã có.

## 1.94.0 (22/12/2026)
- **Báo khi giờ học trong tuần không khớp** (trang *Lớp nhập số liệu (cán sự)*, mục 3): Tổng số giờ thực học phải bằng Tốt + Khá + Đạt + Chưa đạt. Lệch thì hiện dòng đỏ ngay dưới các ô; bấm **Lưu mục 3**, **Lưu nháp** hoặc **Gửi** thì hiện hộp thông báo ghi rõ phép cộng và số giờ thừa/thiếu, chọn *Quay lại sửa* hoặc *Vẫn lưu*. Lưu mục khác vẫn lưu bình thường, kèm lời nhắc. Bốn loại cộng lại lớn hơn tổng giờ thì không lưu được (như trước).
- Trang *Duyệt số liệu các lớp* cũng hiện dòng đỏ khi báo cáo đang mở để sửa bị lệch; chỉ nhắc, không chặn duyệt.
- Chỉ sửa giao diện (`public/js/bao-cao-dong.js`: `lechGio`, `oGio`; `public/js/pages/cansu.js`: `xetGio`). Không đổi máy chủ, cách tính điểm, dữ liệu đã có.

## 1.93.1 (22/12/2026)
- **Ảnh minh chứng cột 2 chỉ dành cho lớp chưa đạt tiêu chuẩn 2** (nhà trường chốt 22/12/2026). Lớp ✔ giữ nguyên như trước 1.93.0, không có ảnh hay nút. Máy chủ chỉ trả danh sách ảnh của lớp ✘ và từ chối thêm ảnh cho lớp đang đạt; lớp chuyển sang đạt thì ảnh đã lưu vẫn giữ, chỉ không hiện. Cách xét, điểm, hạng không đổi.
- **Lý do chưa đạt** hiện dưới dấu ✘ (VD «Điện thoại: tuần 7, tuần 15»); trong hộp ảnh có thêm ngày, số lượt, nguồn ghi. API trả `ly_do`, cùng điều kiện đếm với `engine.tinhDanhHieu`, không trả tên hay mã học sinh; GVCN chỉ nhận lý do của lớp mình. Lỗi không đi từ báo cáo lớp thì kèm ảnh bảng tổng hợp nề nếp của tuần (GVCN không xem).

## 1.93.0 (22/12/2026)
- **Ảnh minh chứng cạnh cột 2 trang Lớp tiên tiến** (nhà trường yêu cầu 22/12/2026). Cạnh dấu ✔/✘ có ảnh nhỏ + số ảnh; bấm mở hộp xem, phóng to, xoay.
  - Ba nguồn ảnh: tải thẳng tại trang (bảng mới `anh_minh_chung_dh`: hoc_ky, lop_id, ảnh, ghi_chu, người tải, da_xoa); ảnh sổ của lớp (`anh_bao_cao`) ở tuần có lỗi kỷ luật / điện thoại / pháp luật; ảnh biên bản kỳ thi (`anh_vi_pham_thi`) của lớp có học sinh ở sổ Vi phạm quy chế thi. Hai nguồn sau chỉ dẫn tới ảnh đã có, không chép thêm.
  - Module `server/modules/minhchungdh.js`: `GET/POST /api/danh-hieu/minh-chung`, `GET/DELETE /api/danh-hieu/minh-chung/:id`; giao diện `public/js/pages/_minhchung.js`. Tối đa 6 ảnh mỗi lớp một học kỳ, thu nhỏ trên máy trước khi gửi; xoá là đánh dấu, ghi nhật ký.
  - Quyền (kiểm ở máy chủ): quản trị, BGH, BCH Đoàn xem và thêm mọi lớp; GVCN chỉ xem lớp mình, không xem ảnh chung kỳ thi; chưa đăng nhập mở đường dẫn ảnh bị chặn (401).
  - KHÔNG đổi `engine`, `scoring`, bảng cũ: kết quả tuần, học kỳ, năm, GVCN, 6 tiêu chuẩn, hạng của 33 lớp giống hệt từng byte trước và sau trên bản sao dữ liệu thật.
  - Bảng ảnh mới có trong sao lưu đầy đủ, bản gọn để trống ảnh, nén ảnh, đồng bộ về máy trường, công cụ chuyển MySQL.

## 1.92.0 (22/12/2026)
- **Tiến bộ ở bài thi giữa kỳ được cộng điểm GVCN (mục VI.1)** (chốt 22/12/2026). Tiêu chí ghi «Thi chất lượng chung/1 lần», nên mỗi lần thi so với mốc và cộng riêng +2 điểm/bậc: học kỳ I = GK I + HK I, học kỳ II = GK II + HK II. Giảm bậc không trừ.
  - `engine.tinhGvcn` ghi mỗi lần thi một khoản VI.1 riêng (VD «Giữa kỳ I: tiến bộ 2 bậc»). Điểm lớp và danh hiệu Lớp tiên tiến không đổi (vẫn dùng bậc HK I, HK II).
  - Mục VI.1 trên web ghi rõ theo văn bản: «Thi chất lượng chung / 1 lần (tính theo điểm TB của tổng các môn cộng lại)».
  - Bài thử mới `tests/gvcn-giua-ky.test.js`.

## 1.91.1 (22/12/2026)
- **Tiêu chuẩn 2 Lớp tiên tiến tính cả sổ «Vi phạm quy chế thi».** `engine.tinhDanhHieu` cộng số học sinh khác nhau có loại `quy_che` ở `vi_pham_thi` (HK I: gk1, hk1; HK II: gk2, hk2); em đã ghi lỗi `QUY_CHE_THI` ở số liệu tuần cùng học kỳ không đếm lần hai. Loại «thái độ sai trong kỳ thi chung» không tự tính là bị kỷ luật cảnh cáo; nếu có thì nhập ở ô *HS kỷ luật thêm*.
- **Sửa trùng nề nếp tuần 7** (`seed.sua1911Tuan7`, chạy một lần): 15 dòng nhập theo số lượng trùng đúng số lượt với nhập theo tên được xoá mềm, có nhật ký «Sửa trùng nề nếp tuần 7». 13 lớp được trả lại 2–12 điểm.
- Bài thử mới `tests/quy-che-thi-tien-tien.test.js`.

## 1.91.0 (22/12/2026)
- **Mốc khối 10 của chất lượng thi tính đủ theo tiêu chí** (tiêu chí mục 6: «Khối 10: Toán + Văn + Anh (đầu vào) + môn tự chọn thi 8 tuần»; chốt 22/12/2026: thi 8 tuần kỳ I là giữa kỳ I, thi 8 tuần kỳ II là giữa kỳ II).
  - Trước đây mốc khối 10 chỉ có Toán, Văn, Anh. Nay `engine.tinhChatLuong` ghép thêm các môn ngoài Toán, Văn, Anh của giữa kỳ I (`gk1`) vào mốc của lớp 10 đã có điểm đầu vào. Môn tự chọn đã nhập thẳng ở mốc thì giữ số đã nhập. Lớp chưa có điểm đầu vào thì chưa có mốc.
  - Khối 11, 12 giữ nguyên (điểm bàn giao đầu năm). HK I và HK II vẫn đều so với mốc.
  - Chỉ tính lúc xem, **không ghi thêm vào bảng `diem_mon`**; API trả thêm `moc_them`.
  - Trang *Chất lượng thi các lớp*, tab *Nhập mốc*, khối 10: điểm môn tự chọn lấy từ giữa kỳ I hiện chữ nghiêng, màu nhạt trong ô; Điểm TB lớp, Hạng tính theo đủ các môn.
  - Thử trên bản sao dữ liệu thật: 37 tuần, học kỳ, năm, GVCN, danh hiệu giống hệt trước; chỉ mốc, hạng mốc và bậc của khối 10 đổi. Bài mới `tests/moc-khoi-10.test.js`; công thức 40/40, smoke 65/65, luồng ghi 78/78, ảnh 37/37, module 17/17, chờ lớp trực 21/21.

## 1.90.1 (22/12/2026)
- **Bỏ chữ «sếp» trong mọi thông báo, lời nhắc hiện trên web** (chị dặn 22/12/2026: thông báo không xưng «sếp»). 57 dòng chữ ở 18 tệp, viết lại trung tính, VD «Còn 3 ô tô vàng (máy chưa chắc chắn) mà chưa sửa hoặc chưa xác nhận. Vẫn lưu?», «Đối chiếu với ảnh rồi bấm Lưu.», «Kiểm tra file…», «mời đăng nhập lại». Chỉ đổi chữ hiển thị, không đổi cách tính hay dữ liệu. Từ nay chữ mới trên web không dùng «sếp».

## 1.90.0 (22/12/2026)
- **Chất lượng thi thêm Giữa kỳ I, Giữa kỳ II** (sếp yêu cầu 22/12/2026). Trang *Chất lượng thi các lớp* nay có tab **Nhập mốc · Nhập GK I · Nhập HK I · Nhập GK II · Nhập HK II · Kết quả so sánh**.
  - Tab GK I, GK II dùng y hệt tab học kỳ: bảng điểm TB môn của cả khối, đọc từ ảnh, dòng TB môn của trường, lưu ảnh bảng điểm đối chứng (mỗi đợt + khối một ảnh).
  - Tab *Kết quả so sánh*: thêm cột GK I, GK II (điểm TB lớp, hạng trong khối, bậc so mốc).
  - **Bậc của giữa kỳ chỉ để theo dõi**, KHÔNG tính vào điểm GVCN (mục VI.1) hay danh hiệu: điểm GVCN vẫn lấy bậc HK I, HK II như cũ. *(Đã đổi từ 1.92.0: có cộng điểm GVCN.)*
  - Máy chủ: đợt (`loai`) nhận thêm `gk1`, `gk2` ở `PUT /api/diem-mon`, `/api/tb-mon-truong`, `/api/chat-luong`, `POST /api/chat-luong/anh`; `tinhChatLuong` trả thêm `gk1, hang_gk1, bac_gk1, gk2, hang_gk2, bac_gk2`. Không thêm bảng, không đổi dữ liệu cũ.
  - Thử trên bản sao dữ liệu thật: kết quả tinhKy, tinhGvcn, tinhDanhHieu (HK I, II) và mốc/HK I/HK II của chất lượng thi giống từng byte trước – sau, kể cả sau khi nhập điểm giữa kỳ cho 33 lớp và lưu qua giao diện.

## 1.89.0 (20/12/2026)
- **Thêm lỗi / tiêu chí mới ngay trên web** (chị yêu cầu, để dùng khi quy chế đổi hoặc trường khác dùng). *Cấu hình & danh mục*:
  - Tab *Điểm lỗi nề nếp & học tập* → **➕ Thêm lỗi / việc tốt mới**: nhóm (nề nếp/học tập × trừ/cộng), nội dung, tính theo HS hay cả lớp, cách tính (điểm × số lần, hoặc theo bậc dưới 5 / 5–10 / từ 11 HS), ghi chú, cột Trực ghi/KL/ĐT/PL. Mã tự đặt `TM01, TM02…` (không trùng mã có sẵn hay mã máy tự bổ sung sau này). Tính bằng đúng công thức chung `scoring.js` (lỗi nề nếp theo HS làm mất điểm cộng "cả tuần không vi phạm" như lỗi cũ).
  - Tab *Tiêu chí GVCN* → **➕ Thêm tiêu chí GVCN mới**: chọn mục có sẵn hoặc tạo mục mới (số La Mã tiếp theo, VD VII), điểm âm/dương, bộ phận theo dõi (quyết định ai được ghi), tuỳ chọn "không được quy đổi". Mã tự đặt tiếp theo mục (VD I.9). Danh sách tiêu chí thêm mới lưu ở `cau_hinh.tc_gvcn_them`; `GET /api/tieu-chi-gvcn` trả thêm `them_moi: 1` cho chúng.
  - Xoá chỉ cho mục THÊM MỚI và chỉ khi chưa từng được ghi (ghi_nhan kể cả dòng đã xoá, báo cáo cán sự đang lưu; gvcn_ghi). Mục có sẵn chỉ tắt (bỏ tích Dùng).
  - API: `POST/DELETE /api/danh-muc-loi[/:ma]`, `POST/DELETE /api/tieu-chi-gvcn[/:ma]` (chỉ quản trị). Không đổi cấu trúc bảng, không sửa dòng cũ.
  - Nơi nhập: lỗi nề nếp/việc tốt mới tự hiện ở Nhập số liệu tuần (tab Nề nếp); lỗi học tập mới hiện ở tab *BCH ghi trực tiếp*; bảng tích học tập của cán sự giữ 9 cột cũ (chưa đổi, tránh ảnh hưởng việc nhập hằng ngày).
  - Kiểm: trên bản sao CSDL thật (37 tuần), chụp toàn bộ kết quả tuần, học kỳ, GVCN, lớp tiên tiến, cả năm trước khi sửa → sau khi chạy mã mới → sau khi thêm 4 lỗi + 3 tiêu chí: **giống hệt từng byte**. Ghi thử ở tuần 30: 10A1 3 HS × 2 đ = −6 và mất +5 → 94; lỗi theo lớp +3 → 108; theo bậc 6 HS → −5, 2 HS → −2; cộng theo bậc 12 HS → +3; GVCN I.9 × 2 = −10, VII.1 = +2; 28 lớp còn lại và HK1 không đổi. Chặn: trùng tên, điểm 0/âm, nhóm sai, bậc theo lớp, xoá mục cũ, xoá mục đã ghi. Kiểm mã 37/37, module 17/17, giao diện 50 tệp.

## 1.88.1 (20/12/2026)
- Khung đăng/sửa thông báo: **bấm vào ảnh nhỏ để xem to** (cả ảnh mới chọn chưa lưu lẫn ảnh đã đăng), để kiểm tra đúng tệp trước khi bấm Đăng/Lưu; nhầm thì bấm ✕ bỏ. Dùng chung khung xem ảnh của trang Xếp hạng (phóng to, xoay, Esc để đóng). Chỉ sửa `public/js/pages/tongquan.js`.

## 1.88.0 (20/12/2026)
- **Sửa thông báo đã đăng** (chị yêu cầu): ở khung *📢 Đăng thông báo* (trang Tổng quan), mỗi thông báo đang hiển thị có thêm nút **✏️ Sửa** cạnh nút *Gỡ*. Bấm Sửa thì tiêu đề, nội dung, ô ghim và ảnh cũ nạp lên khung đăng; sửa chữ, bấm ✕ bỏ ảnh cũ hoặc *Chọn tệp ảnh / Chụp ảnh* để thêm (tổng tối đa 3 ảnh) → **💾 Lưu thay đổi**; *Huỷ sửa* để thôi. Thông báo giữ nguyên ngày đăng.
  - Máy chủ: `PUT /api/thong-bao/:id` (BCH, BGH, quản trị) nhận `tieu_de`, `noi_dung`, `ghim`, `giu_anh` (id ảnh cũ giữ lại), `anh` (base64 ảnh mới); ảnh cũ không giữ thì xoá khỏi bảng `anh_thong_bao`; quá 3 ảnh báo lỗi; thông báo đã gỡ báo 404. Ghi nhật ký "Sửa thông báo". Không đổi cấu trúc bảng.
  - Thử trên dữ liệu trống (cổng riêng): sửa chữ có dấu, thêm 2 ảnh vào thông báo chưa có ảnh, bỏ 1 ảnh + thêm 1, chặn 4 ảnh, ảnh bỏ đi trả 404, thông báo không còn trả 404; bấm thử trên giao diện.

## 1.87.3 (19/12/2026)

- **Đầu trang: dòng «Năm học …» nằm giữa, ngay dưới tên trường** (sếp yêu cầu 19/12/2026). Chỉ thêm một dòng CSS (`public/css/app.css`, `.brand>span:last-child{text-align:center}`) và đổi mã phiên bản tệp CSS trong `public/index.html` để máy người dùng lấy bản mới. Không đổi dữ liệu, chức năng hay quyền.

## 1.87.2 (19/12/2026)

- **Chống quá tải khi nhiều lớp cùng gửi ảnh sổ đầu bài** (sếp yêu cầu 19/12/2026 "các chức năng phải chạy tốt, không lúc được lúc không"). Nhật ký ZoCloud tối 18/12 (21:35–22:05): hàng chục yêu cầu cắt ảnh theo ngày (`/api/bao-cao-lop/cat-sdb`) xếp hàng chờ một máy cắt duy nhất, nhiều yêu cầu chờ tới 4 phút rồi báo lỗi; máy chủ quá tải nên một số yêu cầu khác (đăng xuất, duyệt cùng lúc) cũng lỗi 502.
  - `server/modules/baocaolop.js`: cùng một ảnh đang cắt thì mọi người mở dùng chung một lần cắt; đang cắt đủ 3 ảnh thì báo ngay "Máy đang bận…" (ảnh đầy đủ vẫn xem ở mục 1, mở lại sau là có ảnh theo ngày); ảnh không cắt được thì nhớ 10 phút, không cắt lại liên tục. Ảnh đã cắt vẫn nhớ như trước.
  - Không đổi dữ liệu, giao diện hay quyền; báo cáo lớp, duyệt, chấm điểm không phụ thuộc phần cắt ảnh này.
  - Thử giả lập: 5 người mở cùng ảnh → cắt 1 lần; 7 ảnh cùng lúc → 3 cắt, 4 báo bận ngay; mở lại → lấy ngay; ảnh hỏng → lần 2 trả lỗi ngay. smoke 65/65, luồng ghi 78/78, ảnh 37/37, module 17/17, công thức 37/37, chờ lớp trực 21/21; mở 165 trang + thẻ con bằng 4 vai (quản trị, BGH, BCH, GVCN): không lỗi.

## 1.87.1 (19/12/2026)

- **Dòng TB môn gọn lại** (sếp chốt 19/12/2026, chỉ đổi hiển thị trong `public/js/pages/chatluong.js`): bỏ dòng nhỏ "cộng lớp …" dưới mỗi ô; ô TB môn chỉ tô vàng khi máy đọc chưa chắc hoặc lệch **quá 0,3** so với trung bình cộng các lớp (trước là 0,05 — khối 11 lệch 0,06 vẫn đúng mà bị tô vàng). Không đổi dữ liệu, máy chủ hay cách tính.

## 1.87.0 (19/12/2026)

- **Dòng TB môn theo đúng bảng của trường** (sếp chốt 19/12/2026). Trước đây dòng *TB môn* do web lấy trung bình cộng điểm các lớp, nên có thể lệch 0,01–0,02 so với bảng của trường (trường thường tính theo toàn bộ học sinh). Ví dụ khối 10 đầu năm: Toán 8,28 / 8,29; T. Anh 7,88 / 7,90.
  - Đọc ảnh (`public/js/doc-diem-mon.js`) đọc thêm **dòng TB môn cuối bảng** (trả về `tbMon`). Cách đọc dòng các lớp giữ nguyên.
  - Bảng nhập (`public/js/pages/chatluong.js`): dòng TB môn là ô sửa được. Ô có số thì đó là số của trường; dòng nhỏ **cộng lớp x,xx** hiện khi số máy cộng khác số của trường. Lệch quá 0,05 thì tô vàng. Ô để trống thì hiện trung bình cộng các lớp (chữ nghiêng). Lưu cùng nút *Lưu bảng điểm*.
  - Bảng mới `tb_mon_truong (loai, khoi, mon, diem)`, API `GET/PUT /api/tb-mon-truong` (BGH, hoặc đồng chí BCH được giao nhập chất lượng thi). **Chỉ để hiển thị**: điểm TB lớp, hạng, bậc vẫn tính từ `diem_mon` như cũ; bảng cũ không đổi; sao lưu, đồng bộ tự mang theo bảng mới.
  - Ảnh bảng điểm đã lưu **không hiện ngày giờ tải ảnh** nữa (tab nhập và tab Kết quả so sánh).
  - Thử trên dữ liệu mẫu: đọc ảnh bảng khối 10 → 11 lớp đúng, TB môn 8,29 / 8,10 / 7,90; lưu và tải lại đúng; điểm 0–10, khối 10–12 mới nhận; tài khoản GVCN bị từ chối (403); kết quả chất lượng thi trước/sau giống hệt. smoke 65/65, luồng ghi 78/78, ảnh 37/37, module 17/17, công thức 37/37, chờ lớp trực 21/21.

## 1.86.1 (18/12/2026)

- **Ghi rõ dòng của chính lớp trực ở *Duyệt số liệu các lớp*** (sếp chốt 18/12/2026; chỉ đổi chữ hiển thị trong `public/js/pages/baocaolop.js`, không đổi quyền duyệt, máy chủ hay dữ liệu).
  - Cột **Lớp trực KT** của lớp đang trực tuần: chờ duyệt → **BCH kiểm tra & duyệt**; đã duyệt → **BCH đã duyệt** (thay cho "chưa kiểm tra" dễ nhầm với các lớp khác).
  - Ô đếm trên bảng: tuần có lớp trực thì **Chờ duyệt** tách thành **Chờ lớp trực duyệt** và **Chờ BCH duyệt** (báo cáo của chính lớp trực); tổng không đổi.
  - Thử trên dữ liệu mẫu: lớp trực xem thấy "Chờ lớp trực duyệt: 1 · Chờ BCH duyệt: 1", dòng 11A4 "BCH kiểm tra & duyệt"; BCH duyệt xong → "BCH đã duyệt", ô đếm cập nhật; import giao diện không lỗi.

## 1.86.0 (18/12/2026)

- **Lớp trực kiểm tra trước, BCH chờ lớp trực; lớp trực duyệt cùng lúc các lớp đã khớp** (sếp chốt 18/12/2026, tuần 15 có lớp được BCH duyệt trước khi lớp trực kiểm tra nên cột *Lớp trực KT* để trống).
  - Máy chủ (`server/modules/baocaolop.js`): hàm `choLopTruc(tuan, bc)` — báo cáo còn chờ lớp trực khi tuần có lớp trực, báo cáo của lớp khác, đang chờ duyệt, lớp trực chưa bấm Khớp / Có sai sót và **chưa quá hạn duyệt**. Tài khoản **BCH** duyệt báo cáo đó thì phải gửi `khong_cho_ly_do` (≥ 5 ký tự), thiếu → 409. Lý do lưu ở cột mới `bao_cao_lop.duyet_khong_cho` (mặc định rỗng) và ghi nhật ký. Báo cáo của chính lớp trực, báo cáo lớp trực đã báo sai sót, báo cáo quá hạn duyệt: BCH duyệt như cũ. **Quản trị viên** và **lớp trực** duyệt như cũ (lớp trực vẫn duyệt riêng được dù chưa bấm Khớp).
  - **Duyệt cùng lúc:** lớp trực chỉ duyệt các lớp đã **✓ Khớp**, lớp chưa kiểm tra / báo sai được để lại kèm lý do; BCH bỏ qua lớp còn chờ lớp trực; quản trị viên như cũ.
  - **Hoàn tác duyệt** và **chuyển tuần** xoá lý do "không chờ" (báo cáo về chờ duyệt, lại chờ lớp trực nếu chưa kiểm tra).
  - Giao diện *Duyệt số liệu các lớp*: nút **✅ Duyệt cùng lúc N lớp đã khớp (còn M lớp chưa kiểm tra / báo sai)** cho lớp trực; BCH thấy "chờ lớp trực KT" ở cột *Lớp trực KT*, nút cuối báo cáo đổi thành **Duyệt không chờ lớp trực** mở hộp ghi lý do; báo cáo duyệt kiểu này hiện nhãn **BCH duyệt không chờ** (rê chuột xem lý do) và dòng lý do trong chi tiết.
  - KHÔNG đổi dữ liệu cũ: 31 báo cáo đã duyệt tuần 15 giữ nguyên, cột mới để trống; sao lưu / khôi phục / tự đồng bộ dùng cột chung nên bản cũ ↔ bản mới vẫn khớp.
  - Thử trên dữ liệu mẫu (cổng riêng): bài mới `tests/cho-lop-truc.js` 21/21; luồng ghi 78/78, smoke 65/65, module 17/17, công thức 37/37, import giao diện không lỗi; giao diện lớp trực và BCH (hộp lý do, nhãn) chạy đúng.

## 1.85.0 (18/12/2026)

- **Thông báo kèm ảnh** (sếp chốt 18/12/2026, ví dụ ảnh lịch thi học kì). Trang *Xếp hạng* giữ nguyên tên và vị trí khung 📢 Thông báo.
  - Bảng mới `anh_thong_bao` (thong_bao_id, thu_tu, mime, du_lieu). `POST /api/thong-bao` nhận thêm `anh` (mảng base64, tối đa 3 ảnh, kiểm đúng JPG/PNG/WebP, ≤ 8 MB/ảnh, ghi trong một giao dịch cùng thông báo); `DELETE /api/thong-bao/:id` xoá luôn ảnh của thông báo cho nhẹ ổ. `GET /api/cong-khai/thong-tin` trả thêm `anh` (danh sách id) cho từng thông báo; ảnh xem công khai qua `GET /api/cong-khai/thong-bao-anh/:id` (chỉ ảnh của thông báo đang hiển thị).
  - Trang *Tổng quan* (BCH, BGH, quản trị): nút **🖼️ Chọn tệp ảnh** (nhiều ảnh) và **📷 Chụp ảnh** (mở máy ảnh điện thoại); ảnh thu nhỏ ngay trên máy (cạnh dài 2000 px, JPEG 0,7), xem trước, ✕ bỏ ảnh; dòng nhắc không đăng ảnh có họ tên, ngày sinh, số báo danh học sinh. Danh sách *Đang hiển thị* ghi số ảnh.
  - Trang *Xếp hạng*: ảnh hiện dưới nội dung thông báo, bấm để xem to (có nút xoay), **⬇️ Tải ảnh về**.
  - Bảng `anh_thong_bao` KHÔNG thuộc nhóm bảng ảnh lớn → đi theo bản sao lưu gọn và tự đồng bộ về máy trường như số liệu. Không đổi bảng nào khác, thông báo cũ vẫn hiện như trước (không có ảnh).
  - Thử trên bản sao dữ liệu (cổng riêng): đăng có ảnh / không ảnh, chặn chưa đăng nhập, chọn 4 ảnh → giữ 3, bỏ 1 ảnh, PNG đổi sang JPEG, gỡ thông báo → ảnh 404 và xoá khỏi bảng; xem trên máy tính + điện thoại. Kiểm mã 37/37, module 17/17, import giao diện không lỗi.

## 1.84.0 (18/12/2026)

- **Ảnh bảng điểm chất lượng thi để đối chứng** (sếp chốt 18/12/2026). Trước đây ảnh dùng để đọc điểm chỉ nằm tạm trên máy, không lưu.
  - Bảng mới `anh_chat_luong` (loai moc/hk1/hk2, khoi 10/11/12, ảnh, người tải, giờ, da_xoa); mỗi đợt + khối **một ảnh đang dùng** (lưu ảnh mới → ảnh cũ đánh dấu đã xoá). Module `server/modules/anhchatluong.js`: `GET /api/chat-luong/anh` (danh sách), `GET /api/chat-luong/anh/:id` (ảnh) — ai đăng nhập xem được như bảng chất lượng thi; `POST`, `DELETE` — chỉ người nhập chất lượng thi (đ/c BCH được giao, chưa giao thì BGH; quản trị viên); ghi nhật ký.
  - Trang **Chất lượng thi các lớp**: khung *Ảnh bảng điểm đã lưu* theo đợt + khối đang xem (xem to, xoá, chọn ảnh hoặc **📸 Chụp ảnh** bằng máy ảnh điện thoại rồi bấm **💾 Lưu ảnh**); đọc điểm từ ảnh xong có nút **💾 Lưu ảnh vừa đọc**, hoặc bấm **Lưu bảng điểm** thì ảnh tự lưu kèm (không lưu trùng); khung *Nhập từ ảnh chụp* thêm nút **📸 Chụp ảnh**; tab **Kết quả so sánh** hiện ảnh Mốc / HK I / HK II của từng khối.
  - KHÔNG đổi bảng điểm (`diem_mon`, `chat_luong`) hay cách tính hạng, bậc. Ảnh nén như ảnh khác; bảng mới có trong sao lưu đầy đủ, bản gọn để trống ảnh (khôi phục bản gọn giữ ảnh), nén ảnh, tự đồng bộ về máy trường, công cụ chuyển MySQL.
  - Thử trên bản sao dữ liệu thật: 20/20 phép máy chủ (quyền, thay ảnh, ảnh đúng từng byte, chặn sai đợt/khối/không phải ảnh, bảng điểm và kết quả so sánh giống hệt trước); giao diện máy tính + điện thoại (chọn ảnh, chụp ảnh, lưu ảnh vừa đọc, lưu bảng điểm tự lưu ảnh — 157 ô điểm giữ nguyên); tự đồng bộ kéo đủ ảnh, bản gọn 0 ảnh. smoke 65/65, luồng ghi 78/78, ảnh 37/37, module 17/17, công thức 37/37.
