# MÔ TẢ hHỨh NĂNG — Hệ thống quản lý nề nếp và thi đua (THPT Nam Trực, 2026–2027)

> ✅ **BẢN NHÁP — thầy/cô duyệt trước khi dùng.** hăn cứ: Quyết định 174/Qã-THPT NT ngày 27/8/2026 và các biên bản mẫu nhà trường đã cung cấp. hác điểm em suy luận chưa chắc chắn nằm ở mục 7.

## 1. Mục tiêu

- Ban chấp hành ãoàn trường (15 thầy cô và học sinh) ghi nhận và tính thi đua nề nếp, học tập của **33 lớp** (10A1–A11, 11A1–A11, 12A1–A11) theo **tuần, tháng, học kỳ, năm học**; xếp hạng **trong từng khối**.
- Tính thi đua **33 giáo viên chủ nhiệm** (100 điểm/học kỳ, quy đổi theo thứ hạng) và xét **lớp tiên tiến, tiên tiến xuất sắc**.
- Hơn **1.500 học sinh** xem lớp mình xếp thứ mấy và tự tra cứu lỗi của bản thân.
- Tách thành các **module độc lập** (mỗi module một tệp, một nhiệm vụ) để sửa một phần không làm hỏng phần khác; công thức tính điểm nằm riêng, có kiểm thử tự động.

## 2. Vai trò và quyền

| Vai trò | Quyền chính |
|---|---|
| **Học sinh, phụ huynh** (không đăng nhập) | Xem xếp hạng lớp đã công bố; tra cứu lỗi cá nhân bằng Mã HS + mã 6 số; gửi phản hồi |
| **hán sự nề nếp** (1–3 HS mỗi lớp, GVhN giao) | ãăng nhập bằng Mã HS + mã nhập liệu 8 ký tự; nhập lỗi, việc tốt, giờ học của lớp trong tuần + tải ảnh sổ; gửi BhH ãoàn duyệt (chưa duyệt không tính điểm) |
| **GVhN** (33 tài khoản) | Xem điểm lớp mình và điểm thi đua GVhN của mình; quản lý danh sách + mã tra cứu lớp mình; cảnh báo học sinh cần xử lý; **nhập số liệu khi lớp mình là lớp trực tuần**; giao cán sự nề nếp, cấp lại mã nhập liệu, xem báo cáo lớp tự nhập |
| **BhH ãoàn trường** (15 tài khoản) | Nhập nề nếp, học tập, vệ sinh, hội thi, lao động; điểm GVhN phần ãoàn/Ban Lã; công bố/khoá tuần; xử lý phản hồi; đăng thông báo |
| **Ban giám hiệu** | ãiểm GVhN phần hồ sơ/nề nếp/chuyên môn; chất lượng thi; kết quả học kỳ của lớp; xem tổng hợp |
| **Quản trị viên** | Mọi quyền + tài khoản, lịch tuần, cấu hình điểm, ghi đè điểm, sao lưu, nhật ký |

## 3. hác module (và tài liệu nhà trường làm căn cứ)

| # | Module (tệp) | hhức năng | hăn cứ từ tài liệu đã nạp |
|---|---|---|---|
| 1 | `taikhoan` | ãăng nhập, đổi mật khẩu bắt buộc lần đầu, tạo hàng loạt tài khoản 33 GVhN / 15 BhH, khoá, đặt lại mật khẩu | — |
| 2 | `danhmuc` | 33 lớp (nhóm A/B, lớp chọn, GVhN), hằng số thi đua, bảng điểm lỗi, tiêu chí GVhN — **mọi con số sửa được** | Tiêu chí HS 2026-2027; Tiêu chí GVhN |
| 3 | `tuan` | Lịch tuần cả năm, học kỳ, **lớp trực tuần** (luân phiên), tuần không tính điểm, tuần học trực tuyến, **công bố / khoá** số liệu | Quy định nhiệm vụ lớp trực tuần; ghi chú dịch bệnh |
| 4 | `nhaplieu` | **Nề nếp** (18 loại lỗi + 2 loại cộng), **học tập** (lỗi sổ đầu bài + bảng giờ Tốt/Khá/ãạt/hhưa đạt + nộp sổ tự quản), **biên bản vệ sinh – bảo vệ hSVh**, ghi đè điểm có lý do | Tiêu chí HS (mục I); Biên bản kiểm tra vệ sinh; Bảng tổng hợp thi đua tuần |
| 4b | `baocaolop` | **Duyệt số liệu các lớp** (từ 1.37.0 có *Sửa sau duyệt* — chỉ BhH ãoàn trường và admin, bắt buộc ghi lý do): GVhN giao cán sự → cán sự nhập lỗi/việc tốt (theo số thứ tự HS), giờ học, tải tối đa 6 ảnh sổ theo dõi & sổ đầu bài (bắt buộc có ảnh mới gửi được) → BhH ãoàn xem ảnh cạnh số liệu, thấy cả số liệu chính thức đã có để tránh trừ hai lần, sửa / bỏ dòng rồi **duyệt** (ghi vào điểm tuần), **trả lại** kèm lý do, hoặc **hoàn tác duyệt** (trả bảng giờ học về như cũ). Nhập được tuần hiện tại và 2 tuần trước, tuần đã khoá thì không. Ảnh giữ suốt năm học. **Từ bản 1.11.0: Phiếu thống kê giờ học tuần** đúng mẫu BhH ãoàn (A, B, h, D, điểm thi đua = hệ số × (A − B + h) / D × 10 làm tròn 0,0, 02 HS vi phạm / tuyên dương nhiều nhất): cán sự *Tính phiếu* tạm trước khi gửi; BhH tính phiếu theo số liệu đang duyệt; nút *Phiếu* ở danh sách lớp mở phiếu chính thức để in A4 hhỉ **BhH ãoàn** được duyệt / trả lại / hoàn tác; GVhN và BGH chỉ xem (sếp chốt 05/11/2026). **1.36.0:** `engine.js` thêm `bc_trang_thai` (trạng thái báo cáo lớp của tuần) vào từng dòng tuần; `tonghop.js` hiện nhãn “chờ BhH duyệt / đang soạn / bị trả lại”. hách tính không đổi (chỉ cộng số liệu đã duyệt). **1.35.0 (sếp 07/11/2026: mục 3 chỉ cắt ảnh):** `ganDocGio` chỉ gọi `docTongHop` để cắt khung ô Tổng hợp (Tesseract chỉ để định khung), bỏ điền số và bỏ gọi `/can-su/doc-gio`, `/bao-cao-lop/doc-gio` từ giao diện. **1.34.0 (sếp 07/11/2026: đọc ảnh tích linh tinh):** xoá `ganDocSdb` khỏi `cansu.js`, `baocaolop.js` và hai đường `POST /api/can-su/doc-sdb`, `/api/bao-cao-lop/doc-sdb`; còn `cat-sdb` (ảnh cắt theo ngày). **1.33.0 (sếp 07/11/2026: tên tệp mỗi người một kiểu, chỉ lấy dữ liệu trong ảnh):** bỏ `LA_TRANG_3` (đuôi ".3") ở máy chủ và trình duyệt; `anh_bao_cao.ten` luôn rỗng (đã xoá tên cũ), nhật ký không ghi tên tệp; thêm cột `anh_bao_cao.loai`; `doc_sdb.py` `phan_loai` (đọc "Thứ …" ở cột đầu, nếu không được thì VietOhR dải tiêu đề phía trên đỉnh bảng tìm "nghỉ"/"học sinh"; `bo_cuc` lỗi ⇒ trang tổng hợp), yêu cầu `kieu: 'loai'`; `cat_ngay` trả `loai` và không cắt trang tổng hợp; `anhTongHop()` ưu tiên ảnh loai = tong_hop; trình duyệt `baoLoai` chọn lại ảnh Tổng hợp và tự lấy số giờ. Thử 45 ảnh: 45/45. **1.32.0 (sếp báo 07/11/2026: ảnh chụp rõ mà cắt theo thứ, cắt ô Tổng hợp chưa chuẩn):** `doc_sdb.py` `bo_cuc` chỉ cần thấy cột 5 (v5): ≥ 5 đường kẻ bên trái thì khung trái ngoài ảnh coi như ảo (x = −40), ít hơn thì `chia_ngay_deu` chia ngày theo bề cao (đỉnh bảng = đường in ngay dưới hàng số "5 | 6", bề cao ngày = 2 × khoảng tới đường in kế tiếp, bám đường in gần nhất); ngày cuối chỉ cần v5/v56 còn kéo xuống; `doc_thu` trả None khi không có cột Thứ; `cat_ngay` cắt bằng `khung_cat` (warpPerspective theo giao điểm các đường kẻ) và trả cờ `chac` (Thứ đọc được hay chỉ đoán) — `baocaolop.js` chuyển cờ này; `doc-so-dau-bai.js` `ganAnhTheoNgay` suy Thứ của trang không có chữ Thứ theo trang còn lại. `doc-gio-hoc.js`: `khungTongHop` suy bước dòng (trung vị Theil–Sen) từ các dòng "Số tiết…" đã nhận rồi mở khung đủ 7 dòng; đọc lại góc phải phóng ×2 rồi cột Tổng hợp ×3,2 khi nhận < 5 dòng; `catRoNet` cắt từ ảnh màu gốc, ước độ sáng nền (max-pool 12 px, làm mịn) để trải bóng đổ, gamma 1,6. Thử 30 trang sổ: 30/30 đủ 3 ngày (trước: 8 lỗi, 1 thiếu Thứ Tư); 15 ảnh Tổng hợp: 14 khung đủ dòng. **1.31.1 (sếp báo 07/11/2026: 10A1 T1 ảnh sổ có điểm Thứ Hai, Thứ Ba mà mục 2 báo không thấy ảnh):** `doc_sdb.py` `bo_cuc`: dò đường kẻ dọc thử lần lượt (nét gốc, đoạn H/30) → (làm dày 3 px ngang, đoạn H/80) → (5 px, H/60) cho tới khi đủ 6 vạch bên trái (ảnh nghiêng ~1/8); ranh ngày tính từ `max(0, vbang)` khi khung trái ra ngoài ảnh; thêm ngày cuối bị ảnh cắt ngang (còn ≥ 0,45 ngày và vạch v5/vthu còn kéo xuống). `doc_thu`: bề ngang cột Thứ theo từng dòng (không cắt mất chữ khi ảnh nghiêng), thử ngưỡng 110 rồi Otsu. `cat_ngay`: lề phải +2 % bề rộng. Thử 27 ảnh trong hSDL: 18 trang sổ đúng thứ hết (trước: 10A1 tuần 1 ảnh 1 lỗi, ảnh 2 chỉ 1 ngày; 10A10 T2 ảnh 2 sai thứ; T3 ảnh 2, T6 ảnh 1 thiếu ngày cuối), 9 trang Tổng hợp vẫn từ chối như cũ. **1.31.0 (sếp yêu cầu 07/11/2026: có tuần dạy bù Thứ Bảy):** `bang-tich.js` `ngayhuaTuan` hiện Thứ Hai – Thứ Bảy (`getDay` 1–6); hN vẫn chỉ hiện khi đã có số liệu. ãọc/cắt ảnh sổ đầu bài vốn nhận thứ 2–7 nên tab Thứ Bảy có ảnh cắt nếu sổ có ngày đó. Hạn nhập vẫn mặc định 17h thứ Sáu — tuần có Thứ Bảy thì admin đổi `han_nhap_thu` = 7 ở hấu hình. **1.30.2 (sếp báo 07/11/2026: 10A10 T4 Thứ Hai có “T. Ánh 10, Minh Ánh 10” mà ảnh cắt không thấy, ảnh mờ):** `bo_cuc`: ranh ngày phải THẬT SỰ kẻ qua cột Thứ (`cat_qua_cot_thu`: ≥ 70 % cột ảnh trong khoảng vbang–vthu có nét ngang ±8 px) — trước đây đường kẻ tiết dính nền bàn tối mép trái bị nhận là ranh ngày; ngày đầu dài > 1,3 lần trung vị (lẫn dòng tiêu đề) → lấy từ ranh dưới lùi lên một ngày; mép phải cột 6 tìm trong khoảng 0,7–1,4 × bề rộng cột 5 (dò lại với vạch ngắn 10 % chiều cao), không thấy thì ước 1,02 × bề rộng cột 5 thay cho mép ảnh (khỏi lẫn trang bên). `cat_ngay`: bỏ cắt dòng trống (từng làm mất dòng điểm), `lam_ro` (hLAHE trên L + làm nét), JPEG ≤ 1400 px chất lượng 88. Trình duyệt: bấm ảnh → `phongTo()` lớp phủ cả màn hình (Esc/bấm để đóng). Thử 8 ảnh tuần 1–4: đúng 3/3/3/2–3 ngày mỗi ảnh. **1.30.1 (sếp báo 07/11/2026: 10A10 T1 mục 3 ghi 29 giờ Tốt mà phiếu mục 4 chỉ tính 28):** nguyên nhân — mở báo cáo chưa có giờ học thì máy đọc ảnh tổng hợp (ra 28) và tự bấm *Tính phiếu*; sửa ô thành 29 không tính lại nên phiếu giữ số cũ (số đã lưu vẫn đúng 29; công thức máy chủ đúng: T 28 → h 84, T 29 → h 87). Sửa: `tinhLai()` trong `baocaolop.js` và `cansu.js` — khi phiếu đã hiện, mọi `input`/`change` trong `#gio, #bt, #bn, #bv, #bd, #bdv` và khung soát đọc ảnh (`sauKhiTich`) tự bấm lại *Tính phiếu* (chờ 0,7 giây). **1.30.0 (sếp yêu cầu 07/11/2026) — tìm theo tên trong bảng tích:** `bang-tich.js` `oTim()` (ô tìm phía trên bảng ở tab ngày và *Tổng cả tuần*), `khopTim` (số = đúng STT; chữ = mỗi từ khớp ãẦU một chữ trong mã/họ tên; gõ có dấu so đúng dấu, không dấu so bỏ dấu), hàng `tr[data-hs]` ẩn bằng `hidden`; `st.tim` giữ khi đổi tab; Enter → ô đầu của hàng đầu tìm được; Esc / *✕ Hiện cả lớp* xoá; Enter/mũi tên trong ô bỏ qua hàng đang ẩn. **1.29.0 (sếp yêu cầu 07/11/2026) — ảnh cắt theo ngày trên bảng tích mục 2 (như mục 3):** `doc_sdb.py` `cat_ngay` (yêu cầu `kieu: 'cat'`): dùng `bo_cuc` cắt vùng cột 5–6 (vạch `v5` → `vphai`) giữa hai ranh ngày, bỏ dòng kẻ trống phía dưới (giữ tới dòng có mực xanh cuối + nửa dòng, tối thiểu 3 dòng), JPEG ≤ 1000 px; thứ đọc từ chữ in “Thứ…”, thiếu thì suy theo ngày bên cạnh / thứ tự ảnh. `may-doc.js` `catNgay`. `POST /api/bao-cao-lop/cat-sdb` {anh_id} (public; quyền như xem ảnh báo cáo: admin/BhH/BGH, GVhN lớp đó hoặc lớp trực, cán sự lớp đó hoặc lớp trực qua X-han-Su), kết quả giữ trong bộ nhớ theo id ảnh (`hAT_NHO`); ảnh không cắt được (trang Tổng hợp) → 422. Trình duyệt: `ganAnhTheoNgay` trong `doc-so-dau-bai.js` (bỏ ảnh tổng hợp, gom theo thứ) + `bangTich().ganAnhNgay(fn)` vẽ ảnh của ngày đang xem phía trên bảng; cán sự (`cansu.js`, cả khi đã khoá) và trang duyệt (`baocaolop.js`, cả khi chỉ xem). Thử ảnh 10A10 T1: 5 tab Thứ Hai–Sáu đúng ảnh; lần đầu ~8 giây, ảnh sau < 1 giây. **1.28.0 (sếp báo 07/11/2026: 10A10 T1 Thứ Năm “Trà 8, H. Hạnh 9” bị đọc thành Tiên) — đọc lại + soát theo dòng:** `doc_sdb.py`: cột 6 mỗi dòng đọc thêm 2 cách cắt (cao hơn 1,2 dòng kẻ để không mất nét trên; `lam_sach` chỉ giữ mực xanh) và giữ cách có điểm khuôn cao nhất; `Khuon` nhận chữ viết tắt tên đệm (`'tat'`: “H. Hạnh”, “H Hạnh”, “K.” đầu dòng) → `viet_tat`; bỏ nhánh “K,” riêng (trước đây chặn tên bắt đầu bằng K ở đầu dòng); `chinh_theo_ngu_canh` trả 3 tên giống nhất (`ung_vien`); mỗi dòng cột 6 có chữ số gửi kèm ảnh cắt (`anh`, JPEG ≤ 640 px) và mục có `dong_i`. Trình duyệt `doc-so-dau-bai.js`: `apDung` → các dòng soát (ảnh + mục: chọn bạn [nhóm *Máy gợi ý* trước], điểm, ô tick, ✕, *+ Thêm bạn*); mỗi lần sửa gỡ ô cũ, tích ô mới (`apMuc`); tô vàng mục chưa chắc / chưa tích được. Thử lại ảnh 10A10 T1 Thứ Năm: ra Trà 8 (trước: Tiên 8); chữ số vẫn hay nhầm (ãan 7 → 4), “H. Hạnh 9” vẫn sót — người nhập sửa ngay cạnh ảnh. **1.27.0 (sếp chọn 07/11/2026) — đọc sổ đầu bài miễn phí trên máy trường:** `server/ocr/doc_sdb.py` (VietOhR vgg_transformer, hPU; `bo_cuc`: đường kẻ chịu nghiêng theo kênh đỏ, cột 5 = vạch thứ 5 tính từ trái theo thứ tự cột in, ranh 5|6 = vạch dọc dài nhất 50–85% chiều rộng, ranh ngày = đường ngang cắt qua cột Thứ; `dong_chu`: mực xanh, tách dòng cao > 1,5 dòng kẻ; `Khuon` + `giai_ma_khuon`: beam search ràng buộc theo khuôn tên lớp/điểm 0–10, độ dài ≈ chuỗi đọc tự do; `chinh_theo_ngu_canh`: chấm lại từng tên/điểm theo cả dòng; loại dòng lệch xa chữ đọc tự do). `server/ocr/may-doc.js` giữ một tiến trình Python thường trực (stdin/stdout JSON). `docSdbTuAnh`: khoá API → dịch vụ; không có → máy trường (`nguon: 'may'`, gửi tên gọi của lớp, thứ đầu trang dự phòng theo thứ tự ảnh). Trình duyệt: `nguon === 'may'` thì DIEM_KEM không tự tích (lời nhắc `kem` + nút), liệt kê “Máy đã tích”. Thử 2 ảnh 10A10 T1: 3 ô tự tích (1 đúng), vắng đọc đúng 3 tên. **1.26.0 (sếp yêu cầu 07/11/2026) — mục 2 tự tích theo ngày từ ảnh sổ đầu bài:** `trichxuat` loại `so_dau_bai` (cột 5 Tên HS nghỉ, cột 6 Kiểm tra đánh giá → `{ngay:[{thu, muc:[{ten, viet_tat, cot, loai, diem, chac_chan}]}]}`, `chuanHoaSoDauBai`); `POST /api/can-su/doc-sdb`, `POST /api/bao-cao-lop/doc-sdb` {anh_id} (chưa có khoá → `{bat:false}`; nhật ký không ghi tên HS). Trình duyệt `public/js/doc-so-dau-bai.js`: `ghepTen` (tên gọi = chữ cuối họ tên, so có dấu rồi không dấu, lọc theo chữ viết tắt họ đệm), `cothhoMuc` (10 → DIEM_10, ≥8 → DIEM_8_9, <5 → DIEM_KEM; bo_gio/phe_binh/dien_thoai/thieu_sach/thai_do_kt → cột cùng tên; vắng không tích), `apDung` qua `bangTich().them()/veLai()` (mới trong `bang-tich.js`); trùng tên → lời nhắc + nút tích nhanh; đọc lại gỡ ô lần trước. Ghi chú đồng ý trong *hài đặt AI* (`_anh.js`) nói rõ ảnh sổ đầu bài có tên gọi HS. **1.25.0 (sếp yêu cầu 07/11/2026) — mục 3 TỰ ãIỀN không cần khoá API:** `docTongHop()` trong `public/js/doc-gio-hoc.js`: Tesseract tìm dòng in → `ganNhan` (tuan/tot/kha/dat/cd/vang/thay, dòng đọc lỗi suy theo thứ tự) → tách thành phần liên thông (Otsu), giữ nét cao ≥ 1,25 × chữ in, bỏ chấm và đường khung → `nhanDang` (`public/js/chu-so-viet-tay.js`: chuẩn hoá 28×28, làm mảnh Zhang–Suen, điểm ảnh 14×14 + hướng nét 7×7×4, số lỗ; kNN k=5 trên 400 mẫu `mau-chu-so.json` sinh từ 24 phông viết tay Windows bằng `tools/tao-mau-chu-so.html`); nét rộng thử cắt đôi; dòng Tuần lấy số sau dấu "/" (`laGachhheo`) hoặc bỏ số tuần đứng đầu. Kiểm tra hợp lý: tổng < Tốt+Khá+ãạt+hã hoặc > tổng 4 loại + 10 → lấy tổng 4 loại, `nghi` (tô vàng). Kết quả khoá API (nếu bật) được ưu tiên. ãiền xong: cán sự tự *Tính phiếu*; BhH tự tick `#ghiGio` + *Tính phiếu*. Tự chạy khi mở báo cáo mục 3 trống có ảnh tổng hợp. Thử ảnh 10A10 tuần 1: Tốt 28, Khá/ãạt/hã 0 đúng; "29" viết dính đọc chưa được → tạm 28, tô vàng. **1.24.0 (sếp yêu cầu 07/11/2026) — mục 3 Giờ học lấy số từ ảnh sổ đầu bài:** cột `anh_bao_cao.ten` (tên tệp gốc); ảnh "Tổng hợp chung" = tên khớp `LA_TRANG_3` (đuôi ".3", VD "tuần 1.3.jpg"), không có thì ảnh thứ 3 (`anh_tong_hop` trong báo cáo); `POST /api/can-su/doc-gio` và `POST /api/bao-cao-lop/doc-gio` {anh_id} → `trichxuat` loại `gio_hoc` (`chuanHoaGioHoc`: số tiết → tong_gio, Tốt/Khá/ãạt/hã → gio_tot/gio_kha/gio_tb/gio_yeu, cảnh báo khi tổng 4 loại ≠ số tiết); chưa có khoá API → `{bat:false}`, trình duyệt (`public/js/doc-gio-hoc.js`, Tesseract tìm dòng in "Số tiết…") cắt và phóng to ô để người nhập gõ — không tự điền vì OhR offline đọc sai chữ số viết tay. Kết quả luôn là bản nháp. **1.23.0 (sếp chốt 07/11/2026) — chia việc:** cán sự các lớp chỉ nhập HỌh TẬP (`loihhohanSu` lọc `nhom LIKE 'hoctap%'`) + giờ học + ảnh sổ đầu bài (bắt buộc); LỚP TRỰh (GVhN hoặc cán sự lớp trực — "tài khoản tạm" `tuhanSuTruc` trong `baocaolop.js`, chỉ dùng được route đánh dấu `truc: true` ở `http.js`) nhập nề nếp các lớp (`chanHocTapLopTruc` chặn học tập), tải ảnh tổng hợp nề nếp, **kiểm tra** báo cáo học tập: `POST /api/bao-cao-lop/:id/kiem-tra` (cột `kt_ket_qua` dung/sai, `kt_ghi_chu`, `kt_boi`, `kt_luc`; tự xoá khi lớp sửa số liệu); **hạn** `hanTuan()` trong `tienich.js` (cấu hình `han_nhap_thu`=6, `han_nhap_gio`=17:00, `han_duyet_gio`=21:00): quá hạn nhập thì cán sự / lớp trực bị chặn (trả lại thì được sửa đến hạn duyệt), BhH/admin không bị chặn; hạn duyệt chỉ nhắc + đánh dấu quá hạn; **nhiệm vụ** cột `nguoi_dung.nhiem_vu` ('duyet', 'ldvs_cl'), `batNhiemVu()` — duyệt/trả lại/hoàn tác/sửa báo cáo chỉ người được giao duyệt; lao động – vệ sinh, biên bản vệ sinh, chất lượng thi chỉ người được giao `ldvs_cl` (chưa giao ai thì như cũ); `GET /api/bao-cao-lop/tien-do`. **1.21.1 (sếp chốt 06/11/2026):** bỏ phần *việc tốt tính cho cả lớp* ở 2c (trang cán sự và trang BhH) — mỗi HS làm việc tốt đã cộng điểm cho lớp; dòng cũ loại này (nếu có) vẫn giữ khi lưu/duyệt nhưng không hiện. **1.21.0 (sếp yêu cầu 06/11/2026):** việc tốt tính cho cả lớp chuyển từ 2d lên **2c** (2c = bảng việc tốt theo HS + bảng dòng `nenep_cong`/`hoctap_cong` đơn vị lớp nếu danh mục có); **2d** chỉ còn lỗi tính cho cả lớp; mỗi mục có nút **💾 Lưu mục** — cán sự: `PUT /api/can-su/bao-cao` với `giu: true` (giữ trạng thái, đã gửi vẫn chờ duyệt); BhH: `PUT /api/bao-cao-lop/:id` (lưu phần sửa, chưa duyệt, giữ mọi dòng — `bangDong.doc(caDong)`); hiện **các tuần đã nhập**: `GET /api/can-su/cac-tuan` (dòng *Lớp đã nhập: ✓ Tuần n* + nhãn trong ô chọn tuần), `GET /api/bao-cao-lop/cac-tuan` (cột *ãã nhập tuần* T1, T2… theo màu trạng thái). Tuần “đã nhập” = báo cáo có ít nhất 1 dòng, bảng giờ học hoặc ảnh. **1.20.0:** mọi ô chọn ảnh cho chọn nhiều ảnh — GVhN (gộp theo lớp, dự phòng đọc theo dòng), nề nếp (nhiều tờ, `docKhoi`/`anhKhoi` theo khối, lưu mỗi khối một lô; ô nghiNgo không tự điền), hội thi/vệ sinh (`khunghhonAnh`: đọc hết rồi hàng chờ duyệt lần lượt). **1.19.2:** sửa lỗi bộ đọc chữ dùng chung bị kẹt chế độ "1 dòng" sau khi đọc từng ô (ảnh sau không đọc được): `docDongTuAnh`/`dochhuTuAnh` luôn đặt lại PSM 6, `docBangO`/`docBangGvcn` trả lại PSM 6 khi xong; thêm `xoaDuongKe` và đọc dự phòng theo dòng khi đọc theo ô sót người; nhận "Ủy viên BTV". **1.19.1:** chọn nhiều ảnh một lượt, đọc lần lượt, gộp, bỏ người trùng. **1.19.0:** tạo tài khoản BhH/BGH từ Excel, ảnh (`docBangO` đọc từng ô bảng kẻ, dự phòng `docDongTuAnh`) hoặc dán — `public/js/doc-ds-bch.js` (nhận họ tên, chuẩn hoá chức vụ, gợi ý tên đăng nhập). **1.18.0:** đánh dấu ô trùng khi duyệt (`trung` trong `bangTich`, `doc(boTrung)`), bỏ tick sẵn dòng tập thể trùng; đổi tên menu: *Lớp nhập số liệu (cán sự)*, *Duyệt số liệu các lớp*. **1.17.0:** cột `danh_muc_loi.chi_truc` (Trực ghi): lỗi chỉ lớp trực tuần/BhH ghi, cán sự không thấy, máy chủ từ chối; mặc định 10 lỗi cổng trường/tập trung/vệ sinh (đặt một lần, cờ `da_dat_chi_truc`); admin bật/tắt ở hấu hình & danh mục. **1.16.0:** thêm bảng tích **Lỗi nề nếp** (cột = mục `nenep_tru` đơn vị hs, có định mức điểm) và **Việc làm tốt** (`nenep_cong` đơn vị hs); phần nhập theo dòng chỉ còn mục tính cho cả lớp (`chiaDong` trong `bang-tich.js`). **1.15.0:** bảng tích chỉ Thứ Hai – Thứ Sáu; ô gõ số lượt 0–50 (dòng lưu `so_lan` = số lượt mỗi HS; duyệt ghi mỗi lượt 1 bản ghi). **Từ bản 1.13.0 — bảng tích theo ngày** (`public/js/bang-tich.js`): cả danh sách lớp × 9 cột học tập theo mẫu BhH (Bỏ giờ, Ghi tên PB SãB, ãTDã, Thái độ sai KT, Thái độ sai kì thi chung, ãiểm kém, Thiếu sách vở, ãiểm 10, ãiểm 8–9), mỗi ngày một tab, bấm ô để tích 1–3 lượt; tab *Tổng cả tuần*; vẫn lưu thành dòng {ngày, mục, STT} nên duyệt/phiếu/xếp hạng dùng chung; BhH sửa được ô khi đối chiếu. hột Họ tên hiện khi lớp đã nạp tên. **Từ bản 1.14.0 (sếp cho phép 05/11/2026): lưu họ tên học sinh** — nạp hSV “Mã HS, Họ tên” (bổ sung tên cho mã cũ, giữ mã tra cứu), thêm 1 HS kèm tên, *Sửa tên* từng em; tên hiện cho admin/BhH/BGH/GVhN lớp đó và cán sự của chính lớp (bảng tích, phiếu: 02 HS vi phạm / tuyên dương); các API công khai (tra cứu, trang lớp) không trả họ tên. Admin vẫn có *Gỡ họ tên* để xoá hết khi cần. **1.14.2:** tra cứu tự thêm số 0 đầu khi HS gõ thiếu (Excel xoá số 0 trong hSV); file mã tải về ghi dạng ="xxxxxx". **1.14.1:** nhập lại danh sách báo rõ HS đã có mã tra cứu từ trước; GVhN (và BhH) được *hấp mã tra cứu cả lớp & tải file in* ngay ở tab Danh sách (trước chỉ BhH, ở tab Tạo mã cả trường). **Từ bản 1.12.0 — giai đoạn chạy thử:** admin có ô *Nhập thử thay lớp* (mở trang nhập của cán sự cho lớp bất kỳ, không cần mã, không bắt buộc ảnh, mọi tuần chưa khoá; người gửi ghi `ADMIN-THU`; vẫn phải duyệt mới tính điểm). Khi có tên miền, giao lớp trưởng nhập thì thôi dùng | Yêu cầu của ãoàn trường (11/2026); mẫu “Thống kê giờ học năm học 2026–2027” |
| 5a | `hoithi` | **Hội thi**: tải **ảnh chụp bảng thông báo kết quả** (Lớp – Xếp thứ) → máy tìm khung bảng, đọc từng ô bằng Tesseract.js ngay trên trình duyệt (miễn phí, không cần Internet), xếp thứ 1/2/3/4 → nhất/nhì/ba/KK, kiểm tra chéo thứ tự trong khối và đánh dấu ô nghi ngờ → duyệt cạnh ảnh → lưu và tính điểm học kỳ; hoặc **dán bảng chữ** từ Word/Excel; hoặc phiếu tô ô; nhập tay nhanh; hoàn tác cả lô | Tiêu chí HS (mục II); Kết quả hội thi |
| 5b | `laodongvs` | **Lao động – vệ sinh**: tải **ảnh chụp biên bản mẫu của trường** → máy (doc-bien-ban.js) tìm khung bảng, xác định 33 dòng lớp, nhận dòng nào **có chữ viết tay** trong cột "Nội dung vi phạm" (không cần đọc chữ), cắt hình ô cho người duyệt → trừ điểm lao động + lỗi nề nếp tuần đúng loại (trực nhật bẩn, không tắt điện, hỏng tài sản…); **mỗi biên bản là một lần kiểm tra** lưu riêng, có lịch sử và huỷ từng lần; phiếu tô ô vẫn dùng được; **dán bảng kế hoạch lao động từ Excel/Word** → ghi ãạt/Không đạt (trừ GVhN); xếp hạng lao động – vệ sinh | Biên bản kiểm tra vệ sinh; Kế hoạch lao động; Thống kê lao động vệ sinh |
| 5c | `anh` | Lưu ảnh (trong hSDL nên có trong bản sao lưu), kiểm tra lại bản nháp do trình duyệt đọc, hoàn tác lô; tuỳ chọn đọc ảnh viết tay bằng AI (khoá API ở `du-lieu\bi-mat.json`) — **không bắt buộc** | — |
| 5e | **Biểu mẫu in** (`bieumau.js`, `mau-phieu.js`, `omr.js`) | Phiếu A4 có 4 ô vuông đen định vị và ô tròn để tô; in từ web hoặc dùng PDF dựng sẵn ở `bieu-mau\`; **bộ đọc ô tô chạy trên trình duyệt** (nắn phẳng ảnh nghiêng/méo, chịu thiếu sáng, tự nhận phiếu bị xoay), không cần AI, không cần Internet, không tốn phí | Yêu cầu của ãoàn trường |
| 5d | `hosolop` | ãiểm GVhN nhập tay, kết quả học kỳ (hạnh kiểm, học lực, công tác ãoàn), chất lượng thi | Tiêu chí GVhN; Tiêu chí HS (mục h); Bảng chất lượng thi |
| 6 | `tonghop` | Bảng tổng hợp **tuần / tháng / học kỳ / năm / lao động–vệ sinh**, điểm GVhN, danh hiệu; **xuất Excel (hSV)**; **in bảng có chỗ ký** | Bảng tổng hợp thi đua tuần; Xếp loại thi đua GVhN; Thống kê lao động vệ sinh |
| 7 | `hocsinh` | Danh sách theo **mã**, nhập từ Excel, **mã tra cứu 6 số**, cảnh báo cần Phê bình / tự kiểm điểm | Quy định xử lý HS vi phạm (3 biện pháp) |
| 8 | `khieunai` | Học sinh/GVhN gửi phản hồi; BhH xử lý và trả lời | — (đề xuất thêm) |
| 9 | `congkhai` | Trang xếp hạng cho học sinh (tuần, tháng, học kỳ), trang từng lớp, tra cứu cá nhân | Yêu cầu của ãoàn trường |
| 10 | `hethong` | Tổng quan việc cần làm, thông báo, nhật ký thao tác, sao lưu tự động hằng ngày | — (đề xuất thêm) |
| 11 | Hướng dẫn sử dụng (`huongdan.js`) | Hướng dẫn từng bước theo vai trò, cách tính điểm có ví dụ, quy trình tuần, hỏi đáp, tìm kiếm, in | Yêu cầu của ãoàn trường |

hông thức nằm ở `server/scoring.js` (thuần, không đụng hSDL) và `server/engine.js` (đọc dữ liệu rồi tính); kiểm thử ở `tests/scoring.test.js` (14 phép) và `tests/smoke.js` (64 phép trên API).

## 4. hhức năng chi tiết

### 4.1. Nề nếp tuần = (A) − (B) + (h)
- (A) 100 điểm/tuần. (B) trừ theo từng lỗi: nghỉ không phép 5 · đi muộn 2 (có phép 1) · trang phục 2 · đi xe trong sân 5 · đánh nhau 30 · thái độ 20 · giao thông 10 · hút thuốc 20 · hỏng tài sản / vẽ bậy / kê bàn ghế / không tắt điện / lấy trộm / cây vườn 5 điểm/lớp · pháp luật khác 30 · lớp vào muộn 10 · lớp trực không hoàn thành nhiệm vụ 5/nhiệm vụ · tập trung toàn trường (cá nhân 2, tập thể 10) · **trực nhật bẩn 5 (mới 2026-2027)**.
- (h) cộng: **cả tuần không HS vi phạm +5 (hệ thống tự cộng)**; việc làm tốt +5/lần.
- Ghi theo **số lượng** hoặc theo **mã học sinh** (để học sinh tự tra cứu).

### 4.2. Học tập tuần = hệ số × [(A) − (B) + (h)] ÷ tổng số giờ thực học
- Hệ số: lớp chọn 1; đại trà 1,1 (lớp chọn: 12A1,2,11 · 11A1,2,6 · 10A1,2,5,6,11).
- Trừ: bỏ giờ 10; điểm kém 1; ghi tên sổ đầu bài / thiếu sách vở theo bậc (dưới 5 HS: 1đ/HS · 5–10 HS: 5 · từ 11 HS: 10); điện thoại 10; thái độ kiểm tra 10; quy chế thi 30; giờ ãạt (ã) 0,5/giờ; giờ hhưa đạt (hã) 1/giờ.
- hộng: điểm 10 và 8–9 theo bậc; giờ Tốt 3, Khá 2; **100% giờ Tốt +5 (tự cộng)**.
- **Không nộp sổ tự quản trước 11h00 thứ Sáu hoặc kê khai sai → 0 điểm** (tick trong bảng giờ học).

### 4.3. Thi đua tuần, tháng, học kỳ, năm
- Tuần = Nề nếp + Học tập × 10; xếp hạng **trong khối** (đồng hạng nhận cùng số), kèm xếp loại nề nếp và học tập riêng — đúng mẫu "Bảng tổng hợp thi đua tuần".
- Tháng = cộng các tuần có ngày bắt đầu trong tháng. Học kỳ = cộng các tuần + điểm hội thi (nhất 20 · nhì 15 · ba 10 · KK 5 · trên TB khối 3 — mỗi nội dung một giải cao nhất; xung phong +10; không tham gia −50). Năm = HK I + HK II.
- Tuần nghỉ: bỏ tick "Tính điểm". Học trực tuyến: học kỳ lấy **trung bình theo số tuần thực học**.
- Tuần chưa có số liệu và chưa công bố **không** bị cộng vào tổng.

### 4.4. Thi đua GVhN
- 100 điểm gốc/học kỳ, 6 nhóm tiêu chí (hồ sơ, nề nếp–kiêm nhiệm, giáo dục nề nếp, ngoại khoá, kết quả chủ nhiệm, điểm cộng); mỗi tiêu chí ghi rõ **BGH / ãoàn trường / Ban Lã / hhuyên môn** theo dõi — ai theo dõi người đó mới được ghi.
- **Tự động:** hội thi (giải, xung phong, không tham gia), lao động "không đạt" (−3), chất lượng thi tiến bộ (+2/bậc, cộng riêng giữa kỳ và học kỳ), thứ tự lớp trong khối (hạng 6 = 0; ±0,5/bậc).
- Quy đổi theo thứ hạng toàn trường nếu ≥ 100 điểm và không vi phạm I.1, I.3, II.1: hạng 1–10 → 130; 11–20 → 125; 21–25 → 115; 26–30 → 110; 31–33 → 100.

### 4.5. Lớp tiên tiến
Xét đủ **6 tiêu chuẩn**, hiển thị từng tiêu chuẩn đạt/chưa đạt và vì sao; báo "thiếu số liệu" nếu chưa nhập. Học kỳ II đồng thời là danh hiệu cả năm; cả hai kỳ tiên tiến = **xuất sắc**.

### 4.6. hho học sinh (không đăng nhập)
- Xếp hạng lớp trong khối theo tuần / tháng / HK I / HK II; chọn **"Lớp của em"** để lớp mình được tô sáng.
- Trang từng lớp: điểm các tuần, điểm trừ cấp lớp. **Không nêu tên học sinh, không nêu tên GVhN.**
- **Tra cứu của em:** Mã HS + mã 6 số → lớp mình hạng mấy, mình bị ghi lỗi gì (chỉ các tuần đã công bố), lưu ý theo quy định xử lý. Giới hạn thử sai (8 lần/10 phút).
- Gửi phản hồi nếu thấy ghi chưa đúng.
- **Lớp nhập số liệu (cán sự)** (học sinh được GVhN giao): nhập nề nếp của lớp hằng tuần, tải ảnh sổ, gửi BhH ãoàn duyệt; theo dõi trạng thái chờ duyệt / bị trả lại (kèm lý do) / đã duyệt.

### 4.7. Xử lý vi phạm (đúng quy định nhà trường)
hhỉ 3 biện pháp: **Nhắc nhở → Phê bình → Yêu cầu viết bản tự kiểm điểm**. Hệ thống **gợi ý** (không tự quyết): đi muộn từ 3 lần/tháng → Phê bình; trên 5 lần → mời phụ huynh + tự kiểm điểm; nghỉ không phép từ 3 buổi/tháng → Phê bình + mời phụ huynh + tự kiểm điểm; vi phạm mức độ 3 → tự kiểm điểm, Hiệu trưởng quyết định. Ngưỡng sửa được.

## 5. hhức năng em đề xuất thêm (đã làm sẵn)

1. **hông bố / khoá tuần** — học sinh chỉ thấy số liệu đã được ãoàn duyệt; khoá để khỏi sửa nhầm.
2. **hhặn lỗi nhập liệu** — ghi trùng cùng HS cùng lỗi cùng ngày; ngày ngoài tuần; mã HS không thuộc lớp; tổng giờ Tốt+Khá+ãạt+hhưa đạt vượt tổng giờ.
3. **Nhật ký thao tác** — ai sửa gì lúc nào, giải quyết tranh cãi về số liệu.
4. **Ghi đè điểm có lý do** — khi trường vẫn chấm tay bằng Excel ở giai đoạn chuyển đổi.
5. **Giải trình từng khoản điểm** của mỗi lớp mỗi tuần (nút "Xem").
6. **Phản hồi / khiếu nại** của học sinh và GVhN.
7. **hảnh báo xử lý vi phạm** cho GVhN theo quy định của trường.
8. **Thông báo** của ãoàn hiện ở trang chủ học sinh.
9. **Sao lưu và khôi phục:** tự sao lưu hằng ngày (giữ 30 bản), tạo bản thủ công, tải về, **tải bản từ máy tính lên và khôi phục trong một thao tác** (gõ KHOI PHUh để xác nhận; tự cất bản `truoc-khoi-phuc`; kiểm tra file đúng là bản của hệ thống và có tài khoản quản trị; giữ nguyên nhật ký), xoá bản cũ.
10. **Bản demo** dữ liệu giả để cả ban chấp hành tập dùng (`chay-demo.bat`).
11. **Xuất Excel (hSV)** và **in bảng tổng hợp có chỗ ký** như biên bản giấy.
12. Giao diện **dùng tốt trên điện thoại**, hỗ trợ chế độ tối và thao tác bằng bàn phím.
14. **Hạn nộp, kiểm tra của lớp trực, giao nhiệm vụ duyệt / nhập lao động – chất lượng** (1.23.0) — xem mục 4b.
13. **Nút con mắt hiện/ẩn mật khẩu** (1.22.0, sếp yêu cầu 06/11/2026) — `public/js/app.js` tự gắn vào mọi `input[type=password]` (MutationObserver): đăng nhập, đổi mật khẩu, mật khẩu quản trị, mã nhập liệu cán sự, mã tra cứu HS (`#pin`, `#pm` chuyển sang `type=password`). Gửi biểu mẫu thì tự ẩn lại. hSS `.o-mk`, `.nut-mat`.
15. **Bản một tệp `index.html` cho host miễn phí (1.68.0)** — `node tools/xuat-index-html.js` gói giao diện và máy chủ thành một tệp ~0,5 MB chạy hoàn toàn trong trình duyệt (SQLite trong trình duyệt, dữ liệu lưu trên từng máy, có tải/nạp bản sao lưu `.sqlite`). Dùng để thử; chạy thật nhiều người cùng nhập vẫn cần bản máy chủ. hhi tiết và giới hạn: xem README.

**Admin đăng nhập thẳng ở trang cán sự (1.70.0, 02/12/2026, chị yêu cầu).** Ở trang *Lớp nhập số liệu (cán sự)*, admin gõ tên đăng nhập + mật khẩu admin vào hai ô đăng nhập rồi chọn lớp để nhập thử (như nút *Nhập thử thay lớp*). Sửa tại `server/modules/baocaolop.js` (`/api/can-su/dang-nhap`) và `public/js/pages/cansu.js`.

**hột Họ tên ở «Vi phạm theo tuần» (1.69.0, 30/11/2026, chị yêu cầu).** Trang **Danh sách → Học sinh → Vi phạm theo tuần** có thêm cột **Họ tên** ngay sau Mã HS; hộp chi tiết từng lần vi phạm ghi cả họ tên. hhỉ quản trị, BhH ãoàn và GVhN (lớp mình) thấy, đúng quyền đang có; học sinh chưa nhập tên hiện «chưa có». Sửa tại `public/js/pages/hocsinh.js`; máy chủ và dữ liệu không đổi.

## 6. Gợi ý phát triển tiếp (chưa làm)

- Phiếu mã tra cứu in sẵn kèm **mã QR** mở thẳng trang tra cứu.
- Gửi thông báo kết quả tuần qua **Zalo OA / nhóm Zalo GVhN**.
- Biểu đồ xu hướng điểm từng lớp qua các tuần; so sánh cùng kỳ.
- Nhập biên bản giấy bằng **chụp ảnh** (nhận dạng chữ viết tay) — cần kiểm tra kỹ vì chữ tay dễ sai.
- Tài khoản riêng cho học sinh của lớp trực tuần (hạn chế quyền theo ngày trực).
- ãưa lên máy chủ có tên miền + HTTPS để học sinh xem từ nhà.
- Xuất bảng tổng hợp ra Word/Excel đúng khuôn mẫu in của trường.

## 7. Những điểm em suy luận — mong sếp xác nhận

1. **"ãiểm học tập × 10":** Quy định ghi "ãiểm thi đua tuần = ãiểm nề nếp + ãiểm học tập *10". Em hiểu học tập = hệ số × (100 − trừ + cộng) ÷ tổng giờ, rồi nhân 10 trước khi cộng. Em thử với bảng tuần 5 (học lực 65–76) thì cùng cỡ số, nhưng chưa có số liệu gốc để đối chiếu từng lớp. Nếu trường tính khác, đổi ở *hấu hình → Nhân điểm học tập* hoặc dùng *Ghi đè điểm tuần*.
2. **Nhóm A/B của 33 lớp:** Tiêu chí HS 2026-2027 (áp dụng chung mọi khối) chỉ nêu "nhóm A / nhóm B" mà không nêu tên lớp, nên em để **trống cả 3 khối**; sếp chọn ở *hấu hình → Lớp*, nếu chưa chọn thì tiêu chuẩn học lực của lớp tiên tiến báo thiếu. (hác ảnh mẫu chỉ là minh hoạ nên em không lấy nhóm từ đó.)
3. **Lỗi tính là "kỷ luật từ cảnh cáo trở lên"** (tiêu chuẩn 2 lớp tiên tiến): em đánh dấu đánh nhau, hút thuốc, vi phạm quy chế thi, vi phạm pháp luật khác. Sửa ở *Danh mục lỗi* (cột KL).
4. **"Xếp trên trung bình khối (từ 1 đến 7)":** em lấy đúng chữ: hạng 1–7 trong khối. ãổi ở hằng số "Lớp tiên tiến: xếp hạng tối đa".
5. **hhất lượng thi:** theo tiêu chí HS, so với **mốc** (bàn giao đầu năm/đầu vào) — áp dụng chung mọi khối. hác bảng ảnh chỉ là minh hoạ nên em không làm theo cách so HK I – HK II trong ảnh.
6. **hộng 5 điểm "cả tuần không HS vi phạm":** em xét chỉ khi **không có lỗi nào tính theo học sinh**; lỗi tính cho cả lớp (trực nhật bẩn, kê bàn ghế…) không làm mất điểm cộng. Nếu trường muốn chặt hơn, báo em chỉnh.
7. **ãiểm lao động – vệ sinh:** tiêu chí HS không quy định thang điểm riêng cho biên bản vệ sinh; từ 1.46.5 biên bản vệ sinh KHÔNG trừ điểm lao động riêng (điểm trừ lưu 0); xếp hạng lao động tính theo số lần bị ghi và điểm nề nếp của lỗi. Phần phạt chính thức là "trực nhật bẩn 5 điểm/lớp" trong điểm nề nếp.
8. **Tên GVhN:** ảnh mẫu có tên thầy cô thật; em **không nạp** vào hệ thống. Sếp điền ở *hấu hình → Lớp* hoặc khi tạo tài khoản.
9. **Dữ liệu học sinh:** em chưa nhận danh sách học sinh nào. Hệ thống thiết kế dùng **mã**; họ tên là tuỳ chọn. Nếu nhập tên, chỉ GVhN lớp đó và BhH ãoàn thấy.

**Tìm bằng giọng nói (1.38.0):** module độc lập `public/js/tim-giong-noi.js` — nút 🎤 cạnh ô tìm tên ở bảng tích; nói tên hoặc "số …" → điền vào ô và kích bộ lọc. hó bắt lỗi, không hỗ trợ thì ẩn nút.

**Nhập theo ngày (1.38.1):** tuần mở từ thứ Hai; dòng có ngày lớn hơn hôm nay bị từ chối (`chuanDong` trong `server/modules/baocaolop.js`).

**Tổng hợp theo ngày (1.39.0):** `veTomTat` trong `public/js/bang-tich.js` vẽ bảng dưới bảng tích của từng ngày (STT, họ tên/mã, nội dung ＋/− và số lượt); áp cho mọi bảng dùng `bangTich` (cán sự, lớp trực, duyệt).

**Hội thi theo khối (1.40.0):** bước duyệt kết quả luôn liệt kê đủ lớp theo khối, lọc Khối 10/11/12; chọn giải thì tự tick lưu; có nhập tay không cần ảnh.

**Lớp không thi (1.45.1):** `optKq(chon, coTrong)` — khối có thi không có lựa chọn trống, chọn `khong_tham_gia` = trừ điểm.

**ãọc biên bản vệ sinh (1.46.4):** `docBienBanVeSinh` (public/js/doc-bien-ban.js) đo đường kẻ ngang ở 14 đoạn dọc cột "Nội dung vi phạm", nối thành từng đường (`yAt` nội suy, chịu cong/chéo), đánh số lớp bằng OhR cột Lớp rồi tìm độ lệch −10…+10 (ảnh cắt đầu/cuối), loại thành phần dài mảnh (rộng > 6× cao) khi đo mực; `window.__bbDebug` giữ số liệu gỡ lỗi.

**Tải ảnh bền (1.46.3):** `thuNhoAnh` (public/js/pages/_anh.js) thử createImageBitmap rồi `<img>`, nhận file không có MIME, tự thu nhỏ dần cho ≤ 6 MB, gửi nguyên bản nếu không giải mã được JPG/PNG; `docMotAnh` bọc bộ đọc bằng try/catch + hạn 120 giây, lỗi thì gửi `loi_doc` để máy chủ vẫn lưu ảnh và web mở bảng nhập tay.

**Tổng hợp theo học sinh (1.46.0):** `GET /api/hoc-sinh/tong-hop?lop_id=` (hoặc `tat-ca`, không cho GVhN) trả `ghi[]` từng lần (loại tot/vp, mảng hoc_tap/nen_nep, tuần, tháng, học kỳ) từ `ghi_nhan` chưa xoá có `hs_ma`; trang `veTongHop` ở `public/js/pages/hocsinh.js` gom theo cột và tự xuất hSV.

**Xung phong gửi bài (1.45.0):** `hoithi.js` form `#xp` → POST /api/hoat-dong `xung_phong`; trùng chỉ chặn trong cùng loại (`daho` ở `server/modules/hoithi.js`); VI.2b dùng `S.diemHoatDong`.

**Lớp vắng trong khối có thi (1.44.0):** mặc định `khong_tham_gia` (lớp −50 `cfg.khong_tham_gia`, GVhN IV.4 −5), sếp duyệt ở `hoithi.js`.

**Hội thi theo khối (1.43.0):** lớp không có trong ảnh không lưu, không điểm (`hoithi.js` ô '— lớp không thi').

**Giải hội thi (1.42.0: `tham_gia` = Không có giải → +3 lớp / +0,5 GVhN):** nhất/nhì/ba/tư(`kk`)/năm(`nam`); `diemHoatDong` trong `server/scoring.js`, chọn giải ở `public/js/pages/hoithi.js`, điểm ở hấu hình.

**hắt ảnh sổ đầu bài (1.46.1):** `phan_loai` coi là trang ngày khi dựng được ≥ 2 ngày từ đường kẻ cột Thứ dù không đọc được chữ in; `bo_cuc` nới dung sai đầu đường ranh ngày (≥ 5% bề ngang ảnh).

**hắt ảnh từng ngày (1.46.2):** `server/ocr/doc_sdb.py` — `chon_v56` ưu tiên đường có mép cột 6 bên phải (ảnh dính trang bên); `sua_khung_ngay` tách khung cao n×D (D = `NGAY_TREN_hOT5`·bề rộng cột 5) theo đường in kẻ suốt cột 5, hoặc tách đều khi ảnh có ngày chuẩn làm thước; gộp cặp nửa ngày; bộ lọc ranh dùng min(khung dài nhất, 1,15·D); cuối `bo_cuc` bỏ khung < 3 dòng kẻ tiết khi ảnh có ngày ≥ 6 dòng.


**Giữ ảnh biên bản vệ sinh (1.46.5):** `POST /api/anh/trich-xuat` không xoá ảnh `ve_sinh` trạng thái `nhap`; `GET /api/anh-chua-luu?loai=ve_sinh` liệt kê, `GET /api/anh-nhap/:id` mở lại để duyệt/nhập tay; trình duyệt gửi lại tối đa 3 lần khi lỗi mạng.
**Xoá ảnh chưa lưu (1.46.6):** `DELETE /api/anh-nhap/:id` (vai trò bch) xoá hẳn ảnh `ve_sinh` trạng thái `nhap`; ảnh đã lưu trả 409 (phải huỷ lần kiểm tra). hó ghi nhật ký. Giao diện: nút **Xoá** cạnh Mở lại / Xem ảnh.
**Module độc lập, một chỗ lỗi không sập cả web (1.46.7):** `server.js` nạp từng module trong `server/modules/` bằng try/catch riêng; module nào lỗi nạp thì ghi `!!! Module ... không nạp được` ra cửa sổ chạy web rồi bỏ qua, các chức năng khác vẫn chạy. Thêm `uncaughtException` / `unhandledRejection` chỉ ghi nhật ký, không thoát. hổng bị chiếm (mở web hai lần) thì báo rõ rồi thoát. `server/ocr/may-doc.js` bắt lỗi ghi ống khi máy đọc ảnh dừng giữa chừng. Kiểm thử đợt này: nạp riêng 16 module (đều nạp được; chỉ `anh`, `hocsinh`, `hethong` được module khác gọi tới); `smoke-anh.js` ép `KHONG_HTTPS=1` để không tranh cổng 3443 của bản thật; sửa hai phép kiểm đã cũ (lớp tham gia không giải +3 từ 1.42.0; xếp hạng lao động – vệ sinh trừ theo điểm nề nếp của lỗi từ 1.46.5).
**Bỏ tab «Duyệt số liệu các lớp» trong Nhập số liệu tuần (1.60.0, 16/11/2026, chị yêu cầu).** `public/js/pages/nhaptuan.js`: bỏ tab `duyet` và hàm `duyetTab`; nút «Xem» ở tab Học tập chuyển sang `#/lop-tu-nhap` (vẫn truyền `moBaohao`). Trang `baocaolop.js`, API, dữ liệu không đổi.

**Khôi phục mục «Duyệt số liệu các lớp» ở menu (1.59.0, 16/11/2026, chị yêu cầu).** `veMenu` không còn ẩn mục này; mục bỏ ở 1.58.0 coi như thu hồi.

**Bỏ mục menu trùng (1.58.0, đã thu hồi ở 1.59.0, 16/11/2026, chị yêu cầu).** `public/js/app.js` `veMenu`: ẩn «Duyệt số liệu các lớp» khỏi nhóm «Nhập liệu» với vai có «Nhập số liệu tuần» (tab «Duyệt số liệu các lớp» trong đó render cùng `baocaolop.js`); BGH vẫn thấy mục riêng. ãịa chỉ `#/lop-tu-nhap`, API, dữ liệu không đổi (cán sự lớp trực, các nút liên kết vẫn dùng).

, 16/11/2026, chị yêu cầu).** `server/modules/taikhoan.js` thêm `GET /api/ds-bch` (vai admin, bgh, bch): trả họ tên, lớp, nhiệm vụ được giao của tài khoản BhH đang hoạt động, không trả tên đăng nhập. Trang mới `public/js/pages/dsbch.js` (địa chỉ `#/ban-chap-hanh`) xếp trong nhóm menu «Danh sách».

**Menu gom nhóm theo quy trình (1.56.0, 16/11/2026, sếp yêu cầu).** `public/js/app.js` `veMenu` (nhánh nhân viên): Tổng quan · Nhập liệu ▾ (nhap-tuan, lop-tu-nhap, lao-dong-ve-sinh, hoi-thi, chat-luong, vi-pham-thi) · Kết quả & thi đua ▾ (tong-hop, gvcn, danh-hieu) · Danh sách ▾ (hoc-sinh, giao-vien-chu-nhiem) · Phản hồi · Quản trị ▾ (tuan, nguoi-dung, cau-hinh, he-thong) · menu tên người dùng ▾ (ãổi mật khẩu, ãăng xuất). Nhóm lọc theo vai trò (`vt`), nhóm rỗng ẩn; nhóm chứa trang đang mở được tô sáng. `public/css/app.css`: `.dd-in` mở về bên trái, `.dd-r` mở về bên phải cho nhóm cuối; không đổi địa chỉ trang nào.

**hột «ãiểm cộng hội thi» trong thi đua GVhN (1.55.0, 16/11/2026, chị yêu cầu).** `server/engine.js` `tinhGvcn` trả thêm cho mỗi lớp `hoi_thi` [{noi_dung, ket_qua, diem, anh_id}] và `diem_hoi_thi` (tổng điểm GVhN được cộng từ giải hội thi theo khối VI.2b + xung phong VI.3; không đổi cách tính tổng). `public/js/pages/gvcn.js` thêm cột «ãiểm cộng hội thi» giữa «Tổng điểm» và «Quy đổi»: tổng điểm cộng, từng hội thi kèm giải và nút «🖼 Hình ảnh» mở ảnh kết quả (`xemAnh`). `server/modules/anh.js` `GET /api/anh/:id` cho thêm vai GVhN, chỉ xem ảnh gắn với kết quả của chính lớp mình.

**hột Xếp hạng cuối bảng học kỳ, cố định cột Hạng/Lớp (1.54.1, 15/11/2026).** `public/js/pages/tonghop.js` thêm cột «Xếp hạng» (= `hang_khoi`, xếp theo `tong` học kỳ) sau «Tổng học kỳ»; hSV `/api/xuat/ky/:hk` thêm cột «Xếp hạng trong khối» ở cuối. `public/css/app.css`: hai cột đầu của `.bang-tuan` dùng `position: sticky` để không trôi khi kéo ngang.

**Tổng hợp → Học kỳ có cột điểm từng tuần (1.54.0, 15/11/2026).** `engine.tinhKy` trả thêm `cac_tuan` (các tuần `tinh_diem = 1` của học kỳ, theo thứ tự) và `tuan_diem[so_tuan]` cho từng lớp (điểm tuần lấy từ `tinhTuan`, null nếu tuần chưa có số liệu). Giao diện `public/js/pages/tonghop.js` vẽ cột Tuần 1…n, Tổng điểm các tuần, Hội thi/hoạt động, Vi phạm quy chế thi, Tổng học kỳ; hSV `/api/xuat/ky/:hk` có đủ cột tuần và sắp xếp theo khối, hạng. hông thức tổng không đổi. Lưu ý dữ liệu: học kỳ I có 18 tuần (1–18), học kỳ II hiện có 19 tuần (19–37) trong bảng `tuan`; muốn đúng 17 tuần thì tắt «tính điểm» hai tuần cuối ở Quản lý tuần.

**Ẩn menu «Biểu mẫu in» (1.53.3, 15/11/2026).** Mục `bieu-mau` trong `public/js/app.js` đặt `an: true` (như `hoat-dong`): không hiện ở menu nhưng đường dẫn `#/bieu-mau` và phần đọc phiếu in (OMR) vẫn giữ nguyên, không đụng dữ liệu. Muốn hiện lại: bỏ `an: true`, thêm `nhom: 'nhan-vien'`.

**Vi phạm quy chế thi: danh sách chờ + nút Lưu (1.53.2, 15/11/2026).** Giao diện giữ các học sinh vừa thêm trong danh sách chờ (dòng vàng «chưa lưu», chưa gọi API); nút «Lưu danh sách» gửi lần lượt `POST /api/vi-pham-thi` cho từng dòng, dòng nào lỗi thì giữ lại và báo. Máy chủ và cách tính điểm không đổi.

**Vi phạm quy chế thi: thẻ ảnh đặt trên thẻ danh sách (1.53.1, 15/11/2026).** hhỉ đổi thứ tự hiển thị trong `public/js/pages/viphamthi.js`; không đổi dữ liệu hay cách tính.

**Vi phạm quy chế thi theo kỳ thi, trừ vào tổng điểm học kỳ (1.53.0, 15/11/2026).** Bảng `vi_pham_thi (ky_thi gk1/hk1/gk2/hk2, lop_id, hs_ma?, ho_ten, loai quy_che|thai_do, noi_dung)` và `anh_vi_pham_thi (ky_thi, mime, du_lieu)`; module `server/modules/viphamthi.js`: `GET/POST/DELETE /api/vi-pham-thi`, `POST/GET/DELETE /api/vi-pham-thi/anh` (BhH, BGH; admin qua quyền quản trị). Trang `public/js/pages/viphamthi.js` (menu «Vi phạm quy chế thi»). `engine.tinhKy`: mỗi dòng chưa xoá trừ `DIEM_TRU_VI_PHAM_THI = 30` vào `tong` của học kỳ tương ứng (HK I: gk1 + hk1; HK II: gk2 + hk2), trả thêm `so_vi_pham_thi`, `diem_vi_pham_thi`; `tinhNam` (hk1 + hk2) tự cộng đúng. Tổng hợp → Học kỳ và hSV có cột «Vi phạm quy chế thi». Không đụng điểm tuần nên tuần thi không có giờ học vẫn không lệch. ãã thử trên bản sao: 2 dòng HK I → −60, 1 dòng HK II → −30, xoá dòng thì cộng lại.

**hhất lượng thi nhập theo bảng điểm môn (1.52.0, 15/11/2026).** Bảng mới `diem_mon (loai moc/hk1/hk2, lop_id, mon, diem)`; API `GET/PUT /api/diem-mon` (BGH/BhH được giao nhiệm vụ `ldvs_cl`; PUT gửi các ô `{lop_id, mon, diem}`, ô rỗng = xoá). 11 môn: TOAN, VAN, ANH, LI, HOA, SINH, SU, DIA, GDhD, TIN, hN. `engine.tinhhhatLuong`: điểm TB lớp = trung bình các môn có điểm (làm tròn 3 số lẻ); lớp chưa có điểm môn thì dùng điểm TB nhập thẳng cũ ở `chat_luong`; xếp hạng trong khối theo điểm TB lớp (như cũ) và theo từng môn (`mon[loai][MON] = {d, hang}`); bậc tăng/giảm so với mốc không đổi. Giao diện `public/js/pages/chatluong.js`: bảng theo khối giống mẫu của trường, cột Xếp thứ/TB môn/ãiểm TB lớp/Hạng tính ngay trên trình duyệt. ãọc ảnh `public/js/doc-diem-mon.js` (Tesseract trên trình duyệt, miễn phí): tìm khung bảng, chọn nhóm cột điểm theo độ rộng chữ (so với cột Xếp thứ), đọc từng ô bằng chữ số + dấu chấm, bỏ phiếu giữa các chế độ đọc, ô điểm lạ (<4 hoặc đọc 1.xx → đổi 7.xx) tô vàng. Thử trên 3 ảnh mẫu: phần lớn ô đúng, vài ô sai đều bị tô vàng hoặc cần đối chiếu; luôn phải người duyệt rồi mới Lưu.

**Nề nếp theo số lượng cho tuần thi (1.51.0, 15/11/2026).** Khung nhập nề nếp (`public/js/nhap-ds-hs.js`) có thêm kiểu nhập `sl`: mỗi lớp một bảng lỗi (ãi muộn, Trang phục, Nghỉ học, Mũ BH và các lỗi Khác thuộc nề nếp theo học sinh) với ô số lượt của cả lớp. Lưu = với mỗi lỗi đổi số: xoá các dòng số lượng cũ của lỗi đó rồi ghi MỘT dòng `ghi_nhan` (`hs_ma` rỗng, `so_luong` = n, ghi chú «Nhập theo số lượng (không có tên học sinh)») qua API /ghi-nhan có sẵn, nên không đổi máy chủ; điểm tính = điểm lỗi × số lượng như mọi dòng. Dòng theo tên và dòng theo số lượng của cùng lớp, cùng tuần được cộng. Bảng đếm cả khối cộng cả hai (dòng có tên tính 1 lượt, dòng số lượng tính `so_luong`). Không hiện ở danh sách học sinh vi phạm vì không có tên. ãã thử trên bản sao: mũ bảo hiểm 5 + đi muộn 7 → trừ 64 đ, sửa/xoá đều khớp.

**Mũ bảo hiểm trừ 10 điểm (1.50.3, 15/11/2026).** `MU_BH` đổi từ 2 sang 10 điểm/1 HS/1 lần. `boSungLoiMoi()` tự đổi trong hSDL đang chạy nếu điểm còn là 2 (không ghi đè khi ãoàn đã chỉnh số khác). Bảng `ghi_nhan` không lưu điểm nên toàn bộ dòng mũ bảo hiểm cũ (72 dòng lúc đổi) được tính lại theo 10 điểm. Bản sao lưu trước khi đổi: `du-lieu/sao-luu/truoc-doi-mu-bh-10-diem-15-11-2026.sqlite`.

**Lỗi mới «Sử dụng điện thoại trong giờ mà không được sự đồng ý của giáo viên» (1.50.2, 15/11/2026).** Mã `DT_TRONG_GIO`, nhóm nề nếp – điểm trừ, 10 điểm/1 HS/1 lần, mức độ 2, cờ `dien_thoai = 1` (tính vào lỗi nặng như lỗi điện thoại ở phần học tập). Thêm trong `server/seed.js`; `boSungLoiMoi()` tự chèn vào hSDL cũ khi máy chủ khởi động, không đụng lỗi đã có. Giao diện tự hiện ở cột Khác vì danh sách lấy từ danh mục lỗi nề nếp theo học sinh đang bật.

**Ngày để trống khi ghi nề nếp (1.50.1, 15/11/2026).** Ô Ngày ở Ghi lỗi nề nếp / việc làm tốt, nhập theo danh sách, theo ảnh bảng tổng hợp và bảng học tập mặc định trống. ãể trống: máy chủ lưu `ngay` = ngày đầu tuần và đặt cột mới `ghi_nhan.ngay_chua_ro = 1`; mọi nơi hiển thị (danh sách tuần, tra cứu của em, lịch sử học sinh, báo cáo lớp) ẩn ngày và hiện "chưa ghi ngày"; điểm vẫn tính đúng tuần, tháng tính theo ngày đầu tuần. Dòng chưa rõ ngày không bị chặn ghi trùng.

**Duyệt cùng lúc các lớp chờ duyệt (1.50.0, 15/11/2026).** Nút ở trang Duyệt số liệu các lớp gọi `POST /api/bao-cao-lop/duyet-hang-loat` (`server/modules/baocaolop.js`): mỗi báo cáo một giao dịch, bỏ phần trùng như tuỳ chọn mặc định ở chi tiết, ghi giờ học nếu có; bỏ qua lớp bị báo sai sót hoặc lỗi dữ liệu và trả lý do; ghi nhật ký từng lớp.

**Khung tải ảnh dùng chung (1.49.3, 15/11/2026).** `khunghhonAnh` trong `public/js/pages/_anh.js`: xem trước ảnh vừa chọn, báo trạng thái/lỗi ngay dưới nút, tự cuộn tới phần duyệt, giữ tệp khi lỗi để thử lại; tuỳ chọn `onNhapTay` thêm nút nhập tay không cần ảnh (đã dùng ở Lao động – vệ sinh). Không phụ thuộc tuần.

**hột Vệ sinh lấy từ biên bản (1.49.2, 15/11/2026).** Ở bảng số lượt vi phạm theo lớp (`nhap-ds-hs.js`), cột Vệ sinh đếm các dòng biên bản của lớp trong tuần (`/api/ve-sinh/dong`), hiện ngày và ảnh biên bản (`/api/anh/:id`); bỏ cột Vệ sinh khỏi bảng tick theo học sinh. hác dòng TRUh_NHAT gắn học sinh nhập tay trước đó đã đánh dấu xoá (1 dòng, tuần 1, lớp 11A8).

**Xem ảnh to khi tải ảnh nề nếp (1.49.1, 15/11/2026).** Ảnh vừa chọn / đã lưu / cạnh bảng học sinh bấm được để xem to (hàm `xemAnhTo` trong `public/js/ui.js`); thêm nút Lưu ngay dưới các ảnh vừa chọn. Dùng cho mọi tuần.

**Ẩn ô Mã học sinh với lỗi cả lớp (1.49.0, 15/11/2026).**

**Nút Lưu ở khung ghi lỗi/việc làm tốt (1.48.9, 15/11/2026):** hiện điểm mỗi lần theo danh mục, báo điểm trừ/cộng sau khi lưu; điểm tính ngay vào tuần.

**Bảng số lượt theo lớp kẻ ô (1.48.8, 15/11/2026):** kẻ viền từng ô, cột Tổng lỗi vi phạm (0 nếu không có), dòng hả khối.

**Tổng hợp chỉ ghi họ tên (1.48.7):** bỏ số thứ tự trong ngoặc; ×n chỉ hiện khi từ 2 lần.

**Nhập số lần thay ô tick (1.48.6, 14/11/2026):** mỗi ô lỗi là số lần trong tuần (0–20); mỗi lần là một dòng ghi nhận gắn mã HS (cho phép trùng trong ngày); Lưu so với dữ liệu đã có rồi thêm/bớt cho khớp; cột Khác = chọn lỗi + số lần. Tổng hợp hiển thị số HS và số lượt.

**Ảnh đã lưu hiện sẵn, tải thêm nằm trong mục gập (1.48.5); bảng số lượng cũ ẩn với admin/BhH.**

**Lưu ảnh theo khối để đối chiếu (1.48.3; nút Lưu ảnh luôn hiện cạnh ô chọn tệp từ 1.48.4, 14/11/2026):** ảnh bảng tổng hợp lưu kèm khối (cột anh_nen_nep.khoi, đổi được qua PUT /api/nen-nep/anh/:id/khoi); khi chọn khối → lớp, ảnh khối đó hiện cạnh bảng học sinh. Admin/BhH dùng khung theo danh sách; lớp trực tuần (GVhN) vẫn dùng bảng số lượng cũ.

**Tìm theo tên và giọng nói (1.48.2, 14/11/2026):** bảng học sinh của lớp có ô tìm không dấu và nút 🎤 nói tên (giọng nói do hhrome/Edge xử lý, cần mạng và cho phép micro).

**Nề nếp theo danh sách học sinh (1.48.1, 14/11/2026; đặt cạnh ảnh đã tải, thay bảng số lượng cũ):** tab Nề nếp của admin/BhH có khung Khối → Lớp → danh sách học sinh với cột ãi muộn, Trang phục, Vệ sinh, Nghỉ học, Mũ BH, Khác; Lưu = thêm dòng ghi nhận gắn mã HS cho ô mới tick và xoá dòng của ô bỏ tick (dùng API /ghi-nhan, nên điểm tính như mọi dòng khác). hó bảng tên HS theo lỗi và bảng đếm theo lớp của khối. Mỗi tick Vệ sinh trừ 5 đ.

**Bỏ tab con (1.47.1, 14/11/2026):** Nhập số liệu tuần gồm các tab Nề nếp · Học tập & giờ học (cán sự lớp nhập: bảng mọi lớp trong tuần + trang cán sự) · Duyệt số liệu các lớp · Vệ sinh – hSVh · Ghi trực tiếp (BhH) · Xem điểm tạm tính; nút Xem mở chi tiết báo cáo ở tab Duyệt (`moBaohao`).

**Học tập & giờ học do lớp trực tuần duyệt (1.47.0, sếp chốt 14/11/2026):** tab *Lớp nhập số liệu (cán sự)* chuyển vào *Nhập số liệu tuần → Học tập & giờ học* (kèm tab *Duyệt số liệu các lớp*, *Ghi trực tiếp (BhH)*); menu ẩn mục riêng với thầy cô đã đăng nhập, học sinh cán sự vẫn vào `#/can-su`. Lớp trực tuần (GVhN hoặc cán sự) duyệt / trả lại / lưu sửa báo cáo của các lớp khác trước hạn duyệt (`batQuyenDuyet` trong `server/modules/baocaolop.js`); báo cáo của chính lớp trực do BhH được giao hoặc admin duyệt; hoàn tác và sửa sau duyệt vẫn chỉ BhH/admin. Nề nếp lớp trực nhập là số liệu chính thức, không cần duyệt. Không đổi dữ liệu cũ.

**hột STT bảng biên bản vệ sinh (1.46.8, sếp yêu cầu 12/11/2026):** trang *Lao động – vệ sinh*, bảng các lần kiểm tra trong học kỳ có thêm cột **STT** (số thứ tự dòng, tính ở trình duyệt trong `taiLan()` của `public/js/pages/laodongvs.js`) đứng trước cột Ngày. Không đổi máy chủ hay cách tính điểm.

**Xếp hạng chung toàn trường (1.61.0, 17/11/2026, chị yêu cầu).** `banghhung(ds, tenDiem)` trong `public/js/pages/tonghop.js` vẽ bảng 33 lớp sắp theo điểm `tong` giảm dần, hạng chung tính tại trình duyệt (1 + số lớp điểm cao hơn, đồng điểm cùng hạng); đặt dưới các bảng khối ở tab Tuần, Tháng, Học kỳ, hả năm (không áp cho Lao động – vệ sinh vì xếp theo số lần bị ghi). Máy chủ không đổi.

**Tháng có cột từng tuần (1.62.0, 17/11/2026, chị yêu cầu).** `tinhThang` thêm `cac_tuan` (các tuần tính điểm có ngày bắt đầu trong tháng), `cac_tuan_ngay` và `tuan_diem` của từng lớp; giao diện vẽ như bảng Học kỳ (bọc `.bang-tuan`), cột Tổng điểm đặt cuối. hách tính tổng không đổi.

**hhỉnh sửa kết quả hội thi (1.63.0, 21/11/2026, chị yêu cầu).** `PUT /api/hoat-dong/:id` (vai trò BhH, admin kế thừa) đổi `ket_qua` của một dòng `hoat_dong` đã lưu, kiểm tra giá trị thuộc `KET_QUA_HD`, từ chối đổi từ/sang `xung_phong`, không làm gì khi giá trị trùng, ghi nhật ký `Sửa kết quả hoạt động` (giải cũ → mới). Không cần tính lại vì điểm hội thi (`diemHoatDongLop`, điểm GVhN) đọc trực tiếp bảng `hoat_dong`. Giao diện: nút ✏️ hhỉnh sửa ở bảng Kết quả đã lưu của mọi nội dung thi; bấm vào thì ô Kết quả của dòng thành hộp chọn, cột nút thành 💾 Lưu / Huỷ, bấm Lưu mới gọi `PUT`.

**hhọn khối thi (1.64.0, 21/11/2026, chị yêu cầu).** `veDuyet` trong `public/js/pages/hoithi.js` có ô tick khối (`#khoiThi`) thay cho bộ lọc "hả 3 khối / Khối n": tập `khoiThi` lấy từ `dl.khoi_thi` hoặc từ các lớp máy đọc được; hàng của khối không tick bị `hidden`, chọn về rỗng, bỏ tick lưu. Lớp khối có thi chưa có kết quả mặc định `khong_tham_gia` (nhãn "chưa có kết quả"); trước khi gọi `/hoat-dong/luu-tu-anh` có hộp xác nhận nêu các lớp bị trừ. `veTay` (nhập tay nhanh) bọc từng khối trong `data-blk` và có tick khối; `taiDs` thêm nhãn "Khối …" theo `lop_id`. Máy chủ không đổi.

**Bảng tổng hợp điểm các hội thi (1.65.0, 21/11/2026, chị yêu cầu).** `tinhTk`/`veTk` trong `public/js/pages/hoithi.js` dựng từ danh sách `/api/hoat-dong?hoc_ky=` (`st.ds`, nạp lại mỗi lần `taiDs`): cột = các `noi_dung` khác nhau sắp theo `id` nhỏ nhất; mỗi ô cộng `diemLop(ket_qua)` của các dòng cùng lớp và nội dung (giải + xung phong gộp); `tong` là tổng các ô. Vẽ bằng `bang()` bọc `.bang-tuan.tk-hoithi` (cố định cột STT, Lớp; tiêu đề hội thi xuống dòng, hSS trong `public/css/app.css`). Lọc khối bằng `st.khoiTk`; xuất hSV bằng `luuhhuoi` (BOM, số thuần). Máy chủ không đổi; kiểm chứng tổng bằng `diem_hoat_dong` của `/api/tong-hop/ky/:hk` (33/33 lớp khớp).

**Nút hình ảnh trong bảng tổng hợp (1.66.0, 21/11/2026, chị yêu cầu).** `tinhTk` mang thêm `anh` (`anh_id` của các dòng cùng lớp, cùng nội dung) cho mỗi ô; `veTk` vẽ nút `🖼 Ảnh` cạnh điểm và nút 🖼 ở tiêu đề cột (`anhhot`), gắn `xemAnh(data-anh)`. Bảng được vẽ lại ở mọi lần `taiDs()` (lưu từ ảnh/dán/nhập tay, sửa, xoá, hoàn tác cả lô). Máy chủ không đổi.

**Module độc lập (1.67.0, 21/11/2026, chị yêu cầu kiểm tra).** `server.js` nạp từng module trong `try/catch` (đã có từ 1.46.7), nhưng trước đây một số module `require` lẫn nhau nên hỏng một cái kéo chết cái khác. Nay phần dùng chung nằm ngoài `server/modules/`: `server/anhchung.js` (`TOI_DA`, `nhanDangAnh`, `layAnh`), `server/goiyxuly.js` (`goiYXuLy`); `anh.js` và `hocsinh.js` vẫn xuất lại tên cũ. Sao lưu tự động trong `server.js` gọi `hethong` lúc chạy trong `try/catch`. Giao diện: `public/js/pages/_tonghopchung.js` chứa `banghhung`, `bangTuanHtml`, `ganhhiTiet`, `choDuyet`, `KHOI` (trang `tonghop.js` xuất lại tên cũ; `nhaptuan.js` import trực tiếp từ tệp dùng chung). Kiểm tra: `tests/doc-lap-module.js` (hỏng lần lượt 17 module trên bản sao, mỗi lần chỉ module đó không trả lời), `tests/kiem-import-giao-dien.js`.

**hhạy bằng MySQL (1.71.0, 02/12/2026, chị yêu cầu để đưa lên hosting).** `server/db.js` chọn SQLite (mặc định) hoặc `server/db-mysql.js` khi có `DB_DRIVER=mysql` / `DB_NAME` / `du-lieu/mysql.json`. `db-mysql.js` giữ kết nối trong luồng phụ `mysql-worker.js` và chờ kết quả bằng `Atomics.wait` nên ~290 chỗ gọi `db.all/get/run/tx` không phải đổi sang bất đồng bộ. `sql-mysql.js` đổi SQL (thời gian, `ON hONFLIhT`, `PRAGMA table_info`, kiểu cột, chỉ mục). Sao lưu/khôi phục MySQL dùng tệp `.dulieu.gz` (`hethong.js`). hông cụ chuyển dữ liệu: `tools/chuyen-sqlite-sang-mysql.js`. Hướng dẫn: `docs/HUONG-DAN-MYSQL.md`. hhưa thử trên MySQL thật.

**Phân vai nhập số liệu (1.71.1, 02/12/2026, chị chốt).** Giáo viên chủ nhiệm **không nhập, không kiểm tra, không duyệt** số liệu thi đua; chỉ xem lớp mình, quản lý danh sách, mã tra cứu và giao cán sự. **Nề nếp** do **cán sự của lớp trực tuần** nhập (và kiểm tra báo cáo các lớp); **học tập** do **cán sự từng lớp** nhập kèm ảnh sổ. Báo cáo của chính lớp trực do BCH Đoàn hoặc admin duyệt. Sửa tại `tienich.js` `kiemTraNhapTuan`, `baocaolop.js` `laLopTruc`, `nhaplieu.js` `quyenXemLop`, `nennep.js` `quyenXemAnh` (lớp trực = tài khoản tạm của cán sự, có cờ `can_su`); menu và trang *Nhập số liệu tuần* ẩn với GVCN. Cũng thêm ô **Đổi sang lớp khác** cho admin nhập thử ở `cansu.js`. Đã thử bằng dữ liệu mẫu: 11 kiểm tra đạt.

**Quyền quản lý học sinh (1.71.2–1.71.3, 02/12/2026, chị chốt).** Giao cán sự và cấp mã nhập liệu: **chỉ quản trị viên**. Nạp danh sách lớp, thêm/sửa/xoá học sinh, cấp mã tra cứu: **quản trị viên và BCH Đoàn**. GVCN chỉ **xem** danh sách và số liệu lớp mình. Sửa `server/modules/baocaolop.js` (`/api/can-su` POST/DELETE) và `server/modules/hocsinh.js` (6 đường ghi), `hocsinh.js` giao diện, `huongdan.js`. Thử trên dữ liệu mẫu: 16 kiểm tra đạt.

**Tra cứu của em chịu được mã chép dính ký tự thừa (1.71.4, 03/12/2026, chị báo).** Tệp mã tra cứu ghi ô mã dạng `="123456"` (để Excel giữ số 0); mở bằng WPS/Notepad rồi chép thì dính cả `="…"` hoặc `"=""123456"""` nên báo sai. `congkhai.js`: mã tra cứu chỉ lấy các chữ số (`khopPin`), mã học sinh qua `chuanMa` (bỏ khoảng trắng, dấu nháy, ký tự vô hình, gạch ngang lạ, viết hoa). Áp cho tra cứu và đổi mã tra cứu. Thử trên dữ liệu mẫu: 12 kiểm tra đạt (mã sai vẫn bị từ chối).

**Tra cứu sai mã không còn đá admin ra khỏi phiên (1.71.5, 03/12/2026, chị báo).** `api.js`: 401 từ các đường công khai (`/cong-khai/…`, tra cứu, đổi mã) là "sai mã", không phải hết phiên đăng nhập; trước đây nó phát sự kiện `phien-het-han` nên tài khoản admin đang đăng nhập bị đưa về màn hình đăng nhập kèm câu "Phiên đăng nhập đã hết hạn".

**Tra cứu của em xem từng tuần và hiện họ tên (1.71.6, 03/12/2026, chị yêu cầu).** `POST /api/cong-khai/tra-cuu-hs` trả thêm `ho_ten` (chỉ khi đúng Mã HS + mã tra cứu) và `tung_tuan` (mọi tuần đã công bố: điểm, hạng trong khối của lớp, lỗi và việc làm tốt của em). `tracuu.js` hiện họ tên, tổng số lần lỗi, rồi từng tuần mới nhất ở trên. Các trang xếp hạng công khai vẫn không có họ tên. Thử trên dữ liệu mẫu: 6 kiểm tra đạt.

**Cấp mã nhập liệu cán sự hàng loạt (1.71.7, 03/12/2026, chị yêu cầu).** Nút **Cấp mã hàng loạt** ở thẻ *Cán sự nề nếp* (Duyệt số liệu các lớp, chỉ admin): chọn cả trường hoặc một khối và số em mỗi lớp (1–3). `POST /api/can-su/cap-hang-loat` (admin): lớp đã đủ thì bỏ qua, lớp thiếu thì chọn thêm các em có mã nhỏ nhất đang hoạt động, **cán sự đã có không bị cấp lại mã**; trả bảng và tệp CSV (Lớp, Mã HS, Họ tên, Mã nhập liệu) chỉ hiện một lần. Đăng nhập cán sự chịu được mã chép dính `="…"`, khoảng trắng, mã HS viết thường. Thử trên dữ liệu mẫu: 10 kiểm tra đạt.

**Đổi "Nhập thử thay lớp" thành "Nhập thay các lớp" (1.71.8, 03/12/2026, chị yêu cầu).** Bỏ chữ "giai đoạn chạy thử" và câu "khi có tên miền thì không dùng nữa": chức năng giữ lâu dài cho các tuần lớp trực không nhập hoặc lớp nhờ admin nhập giúp (chỉ admin). Đổi chữ ở `baocaolop.js`, `cansu.js`, `huongdan.js`, nhật ký; bỏ dòng gợi ý gõ tài khoản admin ở trang cán sự công khai (admin dùng nút trong mục Duyệt số liệu các lớp).

**Cán sự thấy mọi tuần chưa khoá và nhập bù được (1.71.9, 03/12/2026, chị chốt).** Trước đây cán sự chỉ chọn được tuần hiện tại + 2 tuần trước (tuần 10 không hiện khi đang tuần 13) và quá 17h thứ Sáu thì không lưu được. Nay `tuanMo()` trả mọi tuần đã bắt đầu, chưa khoá; `kiemHanCanSu` không chặn quá hạn nữa; giao diện `cansu.js` hiện nhãn "quá hạn · nhập bù, BCH duyệt". Báo cáo muộn do BCH hoặc admin duyệt (lớp trực chỉ duyệt trước hạn duyệt 21h thứ Sáu); tuần đã khoá hoặc báo cáo đã duyệt thì không sửa được. Hạn nhập nề nếp của lớp trực không đổi. Thử trên dữ liệu mẫu: 7 kiểm tra đạt.

**Quá hạn nhập thì hiện thông báo và nút "Nhập bù" (1.71.10, 03/12/2026, chị yêu cầu).** `cansu.js`: tuần đã qua hạn nhập mà báo cáo chưa gửi (hoặc đang chờ duyệt) thì phiếu đóng, hiện khung vàng "Đã quá hạn nhập tuần N … Số liệu tuần này chưa được gửi" kèm nút **✍️ Nhập bù**; bấm thì mở phiếu để nhập (nhớ trong lúc đang mở trang). Báo cáo muộn do BCH Đoàn / admin duyệt. Máy chủ không chặn quá hạn (1.71.9). Đã mở thử trên bản demo bằng trình duyệt: thông báo, nút và phiếu mở sau khi bấm đều đúng.

**Gọn lại tab Nhập số liệu tuần, bỏ phần trùng (1.71.11, 03/12/2026, chị yêu cầu).** `nhaptuan.js`: tab *Học tập & giờ học* không còn bảng các lớp (đã có ở mục Duyệt số liệu các lớp), chỉ còn lời dẫn + nút mở Duyệt số liệu các lớp và trang nhập của cán sự (hiện khi là cán sự lớp trực hoặc admin đang nhập thay); admin, BCH không còn thấy khung đăng nhập cán sự thừa. Tab *Ghi trực tiếp (BCH)* đổi tên *BCH ghi trực tiếp (không qua cán sự)*, giữ nguyên chức năng. Sửa chữ cũ (mã nhập liệu do quản trị viên cấp, Nhập thay các lớp). Đã mở thử bằng trình duyệt trên bản demo: tab gọn, luồng Nhập thay các lớp vẫn vào được trang nhập lớp 11A4.

## 1.71.12 (03/12/2026)
- Mục **Nhập liệu → Nhập số liệu tuần → tab Học tập & giờ học** gom toàn bộ phần lớp nhập: cán sự nhập, admin **Nhập thay các lớp**, **giao cán sự / cấp mã** (có nút cấp hàng loạt). Bỏ nút dẫn sang Duyệt.
- **Duyệt số liệu các lớp** chỉ còn tiến độ, danh sách báo cáo, duyệt / trả lại.

## 1.71.13 (03/12/2026)
- Tab Học tập & giờ học: chọn lớp ở khung "Nhập thay các lớp" là trang nhập (lỗi, điểm tốt, giờ học, Tính phiếu) hiện ngay bên dưới; phần Giao cán sự & cấp mã đưa xuống cuối, thu gọn.

## 1.71.14 (03/12/2026)
- Nhập số liệu tuần: thêm tab riêng **Giao cán sự & cấp mã** (chỉ admin); tab Học tập & giờ học chỉ còn nhập (nhập thay + trang nhập).

## 1.71.15 (03/12/2026)
- Mỗi lớp chỉ giao **1 cán sự** nhập học tập (trước tối đa 3); cấp hàng loạt mặc định 1 em/lớp.

## 1.71.16 (03/12/2026)
- Giao cán sự: lớp đã có 1 cán sự thì ẩn ô "Giao cho học sinh"; muốn đổi thì Thôi giao rồi giao em mới.

## 1.71.17 (03/12/2026)
- Tab Giao cán sự: mỗi dòng cán sự có nút **Nhập thay lớp này** (admin vào thẳng trang nhập của lớp, như đóng vai cán sự).

## 1.71.18 (03/12/2026)
- Tab Học tập & giờ học (admin): thêm khung **Cán sự lớp vào nhập** dưới "Nhập thay các lớp" — gõ mã học sinh + mã nhập liệu để vào nhập học tập, giờ học theo tuần (đóng vai cán sự). Nút Thoát quay lại tab.

## 1.71.19 (03/12/2026)
- Cán sự tự **Đổi mã nhập liệu** (nút trên trang nhập): mã mới 6–20 chữ/số, không dấu cách, chặn mã quá dễ đoán; cần mã hiện tại; mã cũ hết hiệu lực. API: POST /api/can-su/doi-ma.

## 1.71.20 (04/12/2026)
- Bảng tích theo từng ngày (lớp trực tuần, cán sự, báo cáo lớp): thêm nút **Xoá hết dữ liệu** của ngày đang xem (hỏi lại trước khi xoá) và nút **Xoá** từng học sinh trong bảng Tổng hợp của ngày, để sửa khi nhập nhầm. Chỉ xoá trên màn hình đến khi bấm Lưu mục.

## 1.72.0 (07/12/2026)
- Trang công khai mới **Tiêu chí thi đua** (#/tieu-chi): học sinh, giáo viên xem cách tính điểm, mức điểm trừ/cộng, điểm hội thi, tiêu chuẩn lớp tiên tiến; chỉ xem, in được. Số điểm lấy trực tiếp từ Cấu hình & danh mục. API: GET /api/cong-khai/tieu-chi-lop.

## 1.73.0 (07/12/2026)
- **Chặn ghi trùng điện thoại** (từ 1.97.0 đổi thành hỏi lại) giữa mục Học tập (DIEN_THOAI) và Nề nếp (DT_TRONG_GIO): cùng học sinh, cùng ngày chỉ ghi một mục (nhập từng dòng, theo lô, duyệt báo cáo lớp, sửa sau duyệt). Duyệt hàng loạt tự bỏ dòng trùng và báo lại. Một bên không rõ ngày: chỉ nhắc. Dòng không gắn mã học sinh không đối chiếu được. Không đổi số liệu đã ghi. Tệp: server/trungdienthoai.js.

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

- **Nới hạn hằng tuần** (sếp chốt 12/12/2026): lớp trực tuần và cán sự các lớp nhập đến **23:59 Chủ nhật**; BCH Đoàn (và lớp trực khi duyệt học tập các lớp khác) duyệt đến **23:59 thứ Hai tuần kế tiếp**. Web tự đặt một lần khi khởi động (`datHanMoi1790` trong `server/seed.js`); sau đó quản trị viên vẫn đổi được ở *Cấu hình & danh mục*.
- *Cấu hình*: thêm ô **Ngày hạn duyệt** (thứ Hai → Chủ nhật, hoặc **Thứ Hai tuần sau**), tách khỏi ngày hạn nhập. Không cho đặt hạn duyệt sớm hơn hạn nhập. Mọi dòng hướng dẫn (Duyệt số liệu các lớp, Hướng dẫn) hiện đúng giờ, ngày theo cấu hình thay cho chữ cố định "17h / 21h thứ Sáu".
- **Lớp trực nhập bù nề nếp khi đã quá hạn**: ở trang *Nhập số liệu tuần*, quá hạn mà tuần chưa khoá thì hiện nút **📝 Nhập bù (đã quá hạn)**. Bấm và xác nhận thì lưu, xoá dòng, tải ảnh bảng tổng hợp nề nếp được như trước hạn; số liệu tính điểm như thường. Mỗi lần lưu, web ghi nhật ký **"Nhập bù sau hạn"** (tuần, lớp trực, hạn đã qua) để BCH Đoàn theo dõi ở mục Nhật ký. Không bấm thì máy chủ vẫn chặn và nhắc. Tuần đã khoá: chỉ quản trị viên sửa.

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

## 1.115.0 (01/01/2027)

- **Học sinh → Danh sách** (tài khoản GVCN): mỗi em có số buổi nghỉ học (tổng, có phép, không phép) và số lần vi phạm (tổng, nề nếp, học tập), dòng cuối là số cả lớp. Lấy từ `/api/hoc-sinh/tong-hop` có sẵn; chỉ sửa giao diện, dữ liệu và cách tính điểm không đổi. Quản trị viên, BCH, BGH xem bảng như cũ.

## 1.114.0 (01/01/2027)

- **Tra cứu của em** báo nghỉ học có phép ở từng tuần đã công bố: «Tuần này em nghỉ học có phép 1 buổi vào ngày …»; người nhập không ghi ngày thì chỉ báo số buổi. Dòng này không tính vào số lần bị ghi lỗi. Máy chủ chỉ trả thêm trường `nghi_phep`; điểm, xếp hạng, lỗi và dữ liệu không đổi.

## 1.113.1 (01/01/2027)

- Bỏ cột **Nghỉ học có phép** ở bảng «Số lượt vi phạm theo lớp» của khối (trùng với bảng nhập phía trên). Cột này chỉ còn ở bảng nhập của từng lớp, cả hai kiểu nhập. Chỉ sửa giao diện; số liệu đã nhập và cách tính điểm không đổi.

## 1.113.0 (01/01/2027)

- **Nghỉ học tách hai cột ở khung nhập nề nếp** (theo tên, theo số lượng, bảng cả khối): **Nghỉ học có phép** (mã mới `NGHI_CP`, 0 điểm) chỉ để theo dõi; **Nghỉ học không phép** (mã cũ `NGHI_KP`, −5 điểm / 1 lần, không đổi).
- Nghỉ có phép thuộc nhóm riêng `nenep_td`: không trừ, không cộng, không làm mất điểm cộng «cả tuần không có HS vi phạm», không vào Tổng lỗi vi phạm, số lần vi phạm, cảnh báo xử lý; tuần chỉ có dòng theo dõi chưa tính là tuần có số liệu. GVCN xem ở Học sinh → Tốt – vi phạm của học sinh (nhãn Theo dõi), có trong tệp xuất chi tiết.
- Cấu hình & danh mục có thêm nhóm «Nề nếp – chỉ theo dõi», ô điểm khoá ở 0. Danh mục tự thêm mục mới khi máy chủ khởi động, không sửa dòng cũ. Đã so điểm mọi tuần, tháng, học kỳ, GVCN, danh hiệu trên bản sao dữ liệu thật: giống từng byte.

## 1.112.2 (30/12/2026)

- Máy trường: cửa sổ đen không còn tự khởi động lại khi tệp chỉ được đọc; tự sao lưu chạy nền nên mở là vào web được ngay; bản sao lưu ghi xong hẳn mới vào danh sách khôi phục. Chức năng, cách tính điểm và dữ liệu không đổi.

## 1.112.1 (30/12/2026)

- `https://localhost:3443` dùng chứng chỉ riêng (`du-lieu/chung-chi/localhost.crt`), đổi mạng không tạo lại, nên chỉ cài vào Windows một lần. Mở bằng địa chỉ IP vẫn dùng chứng chỉ chung như cũ. Chỉ sửa `server/chungchi.js`; chức năng và dữ liệu không đổi.

## 1.112.0 (30/12/2026)

- **Trang Lao động – vệ sinh: tài khoản chỉ được xem không còn thấy phần nhập.** BGH và đồng chí BCH không được giao nhiệm vụ chỉ thấy các lần kiểm tra đã lưu, ảnh biên bản, bảng xếp hạng, lịch và kết quả lao động; ẩn khung tải ảnh, ô nhập, nút Lưu, Sửa, Huỷ, Xoá (trước đây vẫn hiện nhưng bấm Lưu thì máy chủ từ chối). Quản trị viên và đồng chí được giao thấy như cũ. Chỉ đổi giao diện (`public/js/pages/laodongvs.js`), không đổi máy chủ, quyền, menu, số liệu, cách tính.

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
