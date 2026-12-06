# ☁️ Luồng CI/CD Tự động qua GitHub Actions với AWS & Azure

**Đồ án Học phần: Điện toán Đám mây (Cloud Computing)**
- **Trường:** Trường Đại học Sư phạm Thành phố Hồ Chí Minh (HCMUE) — Khoa Công nghệ Thông tin
- **Sinh viên thực hiện:** Trần Hào Kiệt
- **Giảng viên hướng dẫn:** Thầy Long An Bửu

---

## 🎯 Mục tiêu Đồ án
1. Nghiên cứu sâu cơ chế **Tích hợp Liên tục (CI)** và **Triển khai Liên tục Không chạm (Zero-Touch CD)** qua **GitHub Actions** kết hợp Public Cloud (**AWS** & **Microsoft Azure**).
2. Phân tích chi tiết cấu trúc file cấu hình **YAML** của GitHub Actions (`on`, `permissions`, `concurrency`, `jobs`, `runs-on`, `steps`, `needs`, `secrets/vars`).
3. Thiết kế kiến trúc bảo mật hiện đại **OpenID Connect (OIDC)** giúp xác thực từ GitHub sang AWS IAM / Azure Entra ID **không cần lưu khóa bí mật tĩnh**.
4. Thực nghiệm quy trình khép kín: `git push` ➔ `Lint & Jest Unit Test` ➔ `Multi-stage Docker Build & Smoke Test` ➔ `Push ECR/ACR` ➔ `Zero-Downtime Rolling Deploy`.

---

## 📂 Cấu trúc Kho mã nguồn
- `src/` — Ứng dụng Web Telemetry Dashboard & REST API ước tính chi phí Cloud (Node.js + Express).
- `tests/` — Bộ kiểm thử tự động Jest & Supertest (6 kịch bản kiểm thử).
- `Dockerfile` — Đóng gói Multi-stage Docker dựa trên `node:22-alpine` với non-root user & `HEALTHCHECK`.
- `.github/workflows/deploy-aws.yml` — Đường ống CI/CD chính thức chạy tự động trên GitHub Actions & AWS.
- `.github/workflows/deploy-azure-reference.yml` — Đường ống đối chiếu triển khai lên Microsoft Azure (ACR + Container Apps).
- `infra/aws-cicd-cloudformation.yaml` — Hạ tầng dưới dạng mã (IaC) giúp tạo trọn bộ OIDC + IAM Role + ECR trên AWS bằng 1 cú nhấp chuột.
- `diagrams/` — Bộ 4 sơ đồ kiến trúc độ phân giải cao.
- `deliverables/` — Báo cáo Word (`.docx`), Slide thuyết trình (`.pptx`), Web Slide tương tác (`.html`) & Cẩm nang vấn đáp.

---

## 🚀 Chạy thử nghiệm tại máy cá nhân (Local)
```bash
npm install
npm test
npm start
# Truy cập Dashboard tại: http://localhost:8080
```
