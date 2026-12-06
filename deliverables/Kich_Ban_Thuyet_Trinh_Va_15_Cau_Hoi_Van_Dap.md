# 🎤 KỊCH BẢN THUYẾT TRÌNH 10 PHÚT, HƯỚNG DẪN DEMO LIVE & 15 CÂU HỎI VẤN ĐÁP
**Đồ án Học phần: Điện toán Đám mây — Trường Đại học Sư phạm TP.HCM (HCMUE)**
- **Sinh viên thực hiện:** Trần Hào Kiệt
- **Giảng viên hướng dẫn:** Thầy Long An Bửu

---

## PHẦN 1: CHUẨN BỊ 2 PHÚT TRƯỚC KHI LÊN BỤC GIẢNG (CHECKLIST CỨU CÁNH)

### Bước A: Đẩy 2 file YAML lên GitHub Actions (Chỉ làm 1 lần duy nhất ở nhà!)
Khi khởi tạo kho `https://github.com/roikiz147-del/hcmue-cloud-cicd-github-actions`, mã thông báo mặc định của GitHub CLI trên máy bạn mới có quyền `repo`, cần thêm quyền `workflow` chính hãng của GitHub để đẩy thư mục `.github/workflows/`:
1. Nhấp đúp chạy file: `infra\kich-hoat-github-actions.bat` (hoặc mở PowerShell tại thư mục dự án gõ `gh auth refresh -h github.com -s workflow` -> bấm Enter xác nhận trên trình duyệt -> gõ `git push origin main`).
2. Mở ngay trang: `https://github.com/roikiz147-del/hcmue-cloud-cicd-github-actions/actions` — bạn sẽ thấy luồng **CI/CD Pipeline - Zero-Touch Deploy to AWS Cloud** tự động chạy xanh mượt cả **Job 1 (Jest Test)** và **Job 2 (Multi-stage Docker Build & Container Smoke Test)**!

### Bước B: (Tùy chọn nếu bạn có tài khoản AWS để chiếu URL Cloud thật)
1. Đăng nhập AWS Console (chọn vùng `ap-southeast-1` Singapore) ➔ vào dịch vụ **CloudFormation** ➔ **Create stack** ➔ **Upload a template file** ➔ chọn file `infra/aws-cicd-cloudformation.yaml` ➔ Next ➔ tích ô *I acknowledge that AWS CloudFormation might create IAM resources* ➔ **Submit**.
2. Chờ 45 giây Stack báo `CREATE_COMPLETE`, sang tab **Outputs** copy giá trị `AWSRoleArnForGitHubVariables`.
3. Vào GitHub Repo của bạn ➔ **Settings** ➔ **Secrets and variables** ➔ **Actions** ➔ tab **Variables** ➔ **New repository variable**:
   - Tên: `AWS_ROLE_ARN` | Giá trị: *(dán ARN vừa copy)*.
4. Sau lần `git push` đầu tiên đẩy Image lên ECR xong, vào dịch vụ **AWS App Runner** ➔ **Create service** ➔ Chọn nguồn **Container registry -> Amazon ECR** ➔ Chọn image `hcmue-cloud-cicd-demo:latest` ➔ Bật **Deployment trigger: Automatic** ➔ Port `8080`, Health check path `/api/health` ➔ **Create & deploy**! Từ giây phút đó trở đi, mỗi lần bạn `git push`, AWS tự động cập nhật giao diện mới 100% không cần đụng tay!

---

## PHẦN 2: KỊCH BẢN DEMO LIVE 5 PHÚT TRÊN LỚP (ĂN ĐIỂM TUYỆT ĐỐI)

Mở sẵn 3 cửa sổ trên màn hình máy chiếu:
1. Trình duyệt Tab 1: Giao diện Web Dashboard (`http://localhost:8080` hoặc URL HTTPS của AWS App Runner).
2. Trình duyệt Tab 2: Tab **Actions** của kho GitHub (`https://github.com/roikiz147-del/hcmue-cloud-cicd-github-actions/actions`).
3. VS Code mở sẵn file `src/config.js`.

### 🟢 Diễn tập 1: Triển khai tính năng mới Không Chạm Tay (Happy Path — 2.5 phút)
1. **Nói với thầy & cả lớp:** *"Hiện tại hệ thống đang ở phiên bản `v1.0.0` với giao diện màu xanh ngọc. Bây giờ em đóng vai lập trình viên phát hành bản `v2.0.0` đổi sang tông màu tím và chỉ gõ duy nhất lệnh `git push`."*
2. Trong `src/config.js`, sửa 2 dòng:
   ```js
   releaseVersion: process.env.APP_VERSION || 'v2.0.0 - Demo ĐHSP TP.HCM',
   themeAccent: process.env.THEME_ACCENT || 'violet',
   ```
3. Mở Terminal gõ:
   ```bash
   git add src/config.js
   git commit -m "feat: nang cap giao dien phien ban v2.0.0"
   git push origin main
   ```
4. Chuyển ngay sang **Tab GitHub Actions**: Chỉ cho thầy thấy luồng tự động bắt sự kiện `push` trong 2 giây mà không cần bấm nút nào! Giải thích ngắn khi Job 1 chạy Jest Test ➔ Job 2 đóng gói Docker Alpine & bật thử Container kiểm tra `/api/health` ➔ Job 3 đẩy qua OIDC!

### 🔴 Diễn tập 2: Chứng minh Chốt chặn An toàn khi Code bị lỗi (Safety Gate — 2 phút)
1. **Nói với thầy:** *"Câu hỏi đặt ra là nếu lập trình viên lỡ tay code sai thuật toán rồi push lên nhánh main thì trang web trên Cloud có bị sập theo không? Em xin thử cố tình làm sai công thức tính chi phí trong `src/app.js`."*
2. Mở `src/app.js` (dòng 48), sửa `* 0.008` thành `* 999` (cố tình làm sai công thức), rồi chạy:
   ```bash
   git commit -am "bug: thu nghiem day code loi"
   git push origin main
   ```
3. Mở **Tab GitHub Actions**: Sau ~15 giây, **Job 1 (Jest Automated Tests)** báo **ĐỎ (Failed)** ngay tại bài test số 6, và hai Job phía sau (Build Docker & Deploy AWS) lập tức bị **KHÓA CỨNG (Skipped)** nhờ từ khóa `needs`! Trang web đang chạy vẫn an toàn 100%!
4. *(Khôi phục lại ngay bằng `git revert HEAD --no-edit && git push origin main` để repo xanh đẹp trở lại).*

---

## PHẦN 3: BỘ 15 CÂU HỎI XOÁY VẤN ĐÁP & ĐÁP ÁN MẪU (THẦY LONG AN BỬU DỄ HỎI)

### Câu 1: Sự khác nhau cốt lõi giữa *Continuous Delivery* và *Continuous Deployment* là gì? Đồ án của em thuộc loại nào?
- **Trả lời:** Cả hai đều tự động hóa việc build, kiểm thử và đóng gói sẵn sàng triển khai. Tuy nhiên, **Continuous Delivery** vẫn giữ lại **1 bước phê duyệt thủ công (Manual Approval)** của con người trước khi đẩy lên môi trường Production thật; còn **Continuous Deployment** tự động hóa 100% từ lúc `git push` thẳng lên Production không cần bất kỳ thao tác bấm nút nào (nhờ hệ thống kiểm thử tự động và Health Check đủ tin cậy). Đồ án của em triển khai theo mô hình **Continuous Deployment (Zero-Touch)**.

### Câu 2: Tại sao em lại dùng *OpenID Connect (OIDC)* mà không tạo IAM User lấy `AWS_ACCESS_KEY_ID` và `AWS_SECRET_ACCESS_KEY` lưu vào GitHub Secrets cho nhanh?
- **Trả lời:** Lưu khóa tĩnh trong GitHub Secrets có 3 nhược điểm lớn về an ninh đám mây: (1) Khóa tĩnh không tự hết hạn, nếu lộ sẽ bị kẻ gian chiếm quyền tài khoản AWS; (2) Phải tốn công xoay vòng khóa (Key Rotation) định kỳ; (3) Khó giới hạn chỉ cho phép một nhánh cụ thể sử dụng. Với **OIDC**, không tồn tại bất kỳ mật khẩu tĩnh nào — mỗi lần chạy, GitHub cấp một mã JWT có chữ ký số xác nhận đúng tên Repo `roikiz147-del/hcmue-cloud-cicd-github-actions` để đổi lấy Token tạm thời từ AWS STS và **tự hủy sau 60 phút**.

### Câu 3: Nếu thiếu dòng `permissions: id-token: write` trong file YAML thì chuyện gì xảy ra?
- **Trả lời:** Máy ảo GitHub Runner sẽ không được phép gọi tới máy chủ định danh OIDC của GitHub để xin cấp mã thông báo JWT, dẫn tới bước `aws-actions/configure-aws-credentials@v4` (hoặc `azure/login@v2`) báo lỗi từ chối xác thực (`Credentials could not be loaded / Unable to get ACTIONS_ID_TOKEN_REQUEST_URL`).

### Câu 4: Giải thích sự khác biệt giữa từ khóa `uses` và `run` trong mục `steps` của file YAML?
- **Trả lời:** `uses` dùng để gọi một mô-đun **Action đóng gói sẵn** từ GitHub Marketplace hoặc kho nội bộ (ví dụ `actions/checkout@v4` tải mã nguồn, `aws-actions/amazon-ecr-login@v2` đăng nhập ECR), giúp tái sử dụng logic phức tạp một cách chuẩn hóa. Ngược lại, `run` mở trình thông dịch dòng lệnh Shell (`bash` trên Ubuntu) để chạy trực tiếp các câu lệnh hệ thống như `npm ci`, `npm test` hay `docker build`.

### Câu 5: Tại sao trong file YAML và Dockerfile em dùng lệnh `npm ci` thay vì `npm install` quen thuộc?
- **Trả lời:** `npm install` có thể tự động cập nhật phiên bản thư viện nhỏ hơn/mới hơn theo dấu mũ `^` trong `package.json` và ghi đè lại `package-lock.json`, gây nguy cơ lệch phiên bản giữa máy lập trình viên và máy chủ CI. Trong khi đó, `npm ci` (*Clean Install*) xóa sạch `node_modules` cũ và cài đặt **chính xác tuyệt đối 100%** từng phiên bản đã khóa trong `package-lock.json`, tốc độ nhanh hơn và đảm bảo tính nhất quán trên môi trường CI/CD.

### Câu 6: Mặc định các `jobs` trong GitHub Actions chạy tuần tự hay song song? Làm sao bắt buộc Test xong mới được Deploy?
- **Trả lời:** Mặc định các `jobs` trong cùng một workflow sẽ chạy **song song (parallel)** trên các máy ảo Runner độc lập. Để bắt buộc chạy tuần tự và chặn đứng bước Deploy khi bước Test bị lỗi, em sử dụng từ khóa **`needs: [ci-quality-and-test, container-build-and-smoke-test]`** trong Job Deploy.

### Câu 7: Tại sao em phải tách riêng thêm Job 2 (Docker Smoke Test) mà không chỉ dùng mỗi Jest Unit Test ở Job 1?
- **Trả lời:** Jest Unit Test kiểm tra logic hàm JavaScript trực tiếp trong bộ nhớ nhưng không kiểm tra được các lỗi đóng gói hạ tầng — chẳng hạn viết sai `Dockerfile`, quên copy thư mục `public/`, thiếu quyền đọc file của `USER node` hay lệch cổng mạng `8080`. Do đó, Job 2 đóng gói thật ra ảnh Docker, chạy thử container lên và dùng `curl` bắn vào `/api/health` xác nhận phản hồi `200 OK` rồi mới cho phép đẩy ảnh lên đám mây.

### Câu 8: Nếu hai lập trình viên cùng `git push` cách nhau 10 giây lên nhánh `main` thì có bị xung đột triển khai không?
- **Trả lời:** Không bị xung đột nhờ em đã cấu hình khối **`concurrency`** với `group: ${{ github.workflow }}-${{ github.ref }}` và `cancel-in-progress: true`. Ngay khi lần đẩy thứ hai xuất hiện, GitHub Actions tự động hủy tiến trình chạy dở của lần đẩy đầu tiên để chỉ triển khai phiên bản mới nhất lên đám mây.

### Câu 9: Tại sao khi gắn nhãn (tag) Docker Image đẩy lên ECR/ACR, em vừa gắn tag `latest` vừa phải gắn tag `${{ github.sha }}`?
- **Trả lời:** Nếu chỉ dùng mỗi nhãn `latest`, nhãn mới sẽ ghi đè mất dấu vết phiên bản cũ và rất khó biết chính xác container đang chạy ứng với bản commit nào. Gắn nhãn bằng mã băm bất biến `${{ github.sha }}` giúp truy vết 1-1 từ Cloud ngược về đúng dòng code trên GitHub và cho phép **Rollback** về bất kỳ bản cũ nào chỉ trong vài giây.

### Câu 10: So sánh sự tương đồng và khác biệt khi triển khai luồng này lên AWS so với Microsoft Azure?
- **Trả lời:** Nhờ đóng gói chuẩn Docker và chuẩn mở OIDC, toàn bộ 80% quy trình ở tầng CI & Build giữ nguyên. Phần khác biệt 20% nằm ở dịch vụ đích tương ứng:
  - Định danh OIDC: **AWS IAM OIDC Role** ↔ **Microsoft Entra ID Workload Identity**.
  - Kho chứa ảnh: **Amazon ECR** ↔ **Azure Container Registry (ACR)**.
  - Dịch vụ chạy Container Serverless: **AWS App Runner / ECS Fargate** ↔ **Azure Container Apps (ACA)**.

### Câu 11: Tại sao em chọn *AWS App Runner* (hoặc *Azure Container Apps*) thay vì thuê một máy ảo *Amazon EC2* cài Docker?
- **Trả lời:** Nếu thuê máy ảo IaaS như EC2, ta vẫn phải tự vá lỗi hệ điều hành Linux, tự cài đặt Nginx làm Reverse Proxy, tự cấu hình chứng chỉ SSL/HTTPS Let's Encrypt, tự mở cổng Security Group và khó tự động co giãn khi tăng đột biến truy cập. **AWS App Runner** và **Azure Container Apps** là dịch vụ Serverless Container (PaaS/CaaS): chỉ cần đưa Docker Image vào, đám mây tự lo 100% cân bằng tải, HTTPS, Health Check và Auto-scaling.

### Câu 12: Làm thế nào hệ thống đạt được *Zero-Downtime* (không gián đoạn dịch vụ) trong lúc đang cập nhật phiên bản mới?
- **Trả lời:** Nền tảng đám mây áp dụng chiến lược **Rolling Deployment kết hợp Health Check**: Khi có Image `v2.0`, AWS App Runner vẫn giữ nguyên Container `v1.0` đang phục vụ người dùng, đồng thời khởi tạo song song Container `v2.0` ở hậu trường và gọi kiểm tra `/api/health`. Chỉ khi `v2.0` trả về `200 OK` liên tiếp, bộ định tuyến mới chuyển 100% lưu lượng sang `v2.0` rồi mới tắt `v1.0`. Nếu `v2.0` bị lỗi khởi động, đám mây hủy `v2.0` và người dùng vẫn dùng `v1.0` bình thường không hề hay biết.

### Câu 13: Kỹ thuật *Multi-stage Build* và `USER node` trong Dockerfile mang lại lợi ích gì cho Điện toán đám mây?
- **Trả lời:** (1) **Multi-stage Build** trên nền `node:22-alpine` giúp loại bỏ toàn bộ công cụ biên dịch và thư viện kiểm thử (`jest`, `supertest`), thu nhỏ kích thước ảnh từ ~1 GB xuống còn ~55 MB — giúp tiết kiệm chi phí lưu trữ ECR và tăng tốc độ kéo ảnh khi Auto-scaling gấp nhiều lần. (2) Chạy bằng tài khoản **`USER node`** (non-root) ngăn chặn tấn công leo thang đặc quyền nếu ứng dụng web có lỗ hổng.

### Câu 14: Chi phí thực tế để vận hành luồng CI/CD này cho đồ án hoặc dự án khởi nghiệp tốn khoảng bao nhiêu tiền mỗi tháng?
- **Trả lời:** Ở tầng CI/CD, GitHub Actions **miễn phí 100%** không giới hạn số phút cho Public Repo (hoặc miễn phí 2,000–3,000 phút/tháng cho Private Repo sinh viên). Ở tầng lưu trữ, Amazon ECR miễn phí 500 MB đầu tiên kèm Lifecycle Policy tự xóa ảnh cũ quá 10 bản nên tốn xấp xỉ **\$0**. Ở tầng tính toán container, Azure Container Apps hỗ trợ Scale-to-zero (miễn phí 180,000 vCPU-giây/tháng), còn AWS App Runner hạ về mức CPU nghỉ tối thiểu nên chỉ tốn vài đô-la hoặc nằm trọn trong gói Credit sinh viên.

### Câu 15: Nếu dự án mở rộng lên quy mô doanh nghiệp lớn với hàng chục Microservices, em sẽ nâng cấp luồng CI/CD này như thế nào?
- **Trả lời:** Em sẽ nâng cấp theo 3 trụ cột: (1) Đưa thêm **DevSecOps** vào giữa pipeline (quét mã tĩnh SonarQube/CodeQL và quét lỗ hổng ảnh container bằng Trivy); (2) Phân tách môi trường `Staging` và `Production` qua GitHub Environments kèm triển khai **Canary / Blue-Green**; và (3) Chuyển tầng vận hành sang cụm điều phối Kubernetes (**Amazon EKS** hoặc **Azure AKS**) kết hợp mô hình **GitOps với ArgoCD**.
