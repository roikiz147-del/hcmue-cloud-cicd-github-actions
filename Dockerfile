# ==============================================================================
# MULTI-STAGE DOCKERFILE CHUẨN PRODUCTION CHO AWS APP RUNNER / ECS & AZURE ACA
# Đồ án Điện toán Đám mây - SV: Trần Hào Kiệt - Trường ĐHSP TP.HCM
# ==============================================================================

# --- Stage 1: Cài đặt thư viện Production sạch gọn ---
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# --- Stage 2: Đóng gói Runtime tối giản & bảo mật (Non-root User) ---
FROM node:22-alpine AS runner
WORKDIR /app

ARG APP_VERSION=v1.0.0
ARG GIT_COMMIT_SHA=unknown

ENV NODE_ENV=production \
    PORT=8080 \
    APP_VERSION=${APP_VERSION} \
    GIT_COMMIT_SHA=${GIT_COMMIT_SHA}

# Sao chép node_modules từ Stage 1 và mã nguồn ứng dụng
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src

# Bảo mật container: chạy bằng tài khoản 'node' không đặc quyền thay vì root
USER node

EXPOSE 8080

# Tự động kiểm tra sức khỏe container định kỳ mỗi 30 giây
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/api/health || exit 1

CMD ["node", "src/server.js"]
