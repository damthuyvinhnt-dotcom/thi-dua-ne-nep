# Web thi đua nề nếp — chạy trên host đám mây (ZoCloud…). Không cần cài thư viện ngoài.
FROM node:24-slim
WORKDIR /app
COPY . .
ENV NODE_ENV=production \
    KHONG_HTTPS=1 \
    KHONG_SAO_LUU=1 \
    SAO_LUU_GON=1 \
    SAU_PROXY=1 \
    DATA_DIR=/data \
    PORT=3000
# Dữ liệu (CSDL SQLite) nằm trên ổ gắn ngoài /data, cập nhật chương trình không mất dữ liệu.
VOLUME ["/data"]
EXPOSE 3000
CMD ["node", "server.js"]
