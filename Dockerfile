# Web thi đua nề nếp — chạy trên host đám mây (ZoCloud…). Không cần cài thư viện ngoài cho phần web.
FROM node:24-slim
# 1.78.0: bộ CẮT ẢNH sổ đầu bài theo ngày, bản nhẹ (Python + OpenCV + tesseract đọc chữ in "Thứ …", tự xoay ảnh chụp ngang/ngược).
# Không cài mô hình đọc chữ viết tay (nặng) — trên host chỉ cắt ảnh cho người nhập xem.
# Giữ OpenCV dòng 4.x: bản 5 tốn thêm khoảng 140 MB bộ nhớ, sát mức 512 MB của máy chủ (đo 23/12/2026).
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 python3-venv tesseract-ocr tesseract-ocr-vie \
 && python3 -m venv /opt/ocr \
 && /opt/ocr/bin/pip install --no-cache-dir 'opencv-python-headless>=4.10,<5' numpy \
 && apt-get clean && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY . .
ENV NODE_ENV=production \
    KHONG_HTTPS=1 \
    KHONG_SAO_LUU=1 \
    SAO_LUU_GON=1 \
    SAU_PROXY=1 \
    DATA_DIR=/data \
    PORT=3000 \
    OCR_PYTHON=/opt/ocr/bin/python \
    OCR_NHE=1
# Dữ liệu (CSDL SQLite) nằm trên ổ gắn ngoài /data, cập nhật chương trình không mất dữ liệu.
VOLUME ["/data"]
EXPOSE 3000
CMD ["node", "server.js"]
