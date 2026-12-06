/**
 * CẤU HÌNH DEMO LIVE TRÊN LỚP (CHỈ CẦN SỬA FILE NÀY KHI DEMO ZERO-TOUCH DEPLOY!)
 * ------------------------------------------------------------------------------
 * Khi thuyết trình, bạn chỉ cần đổi `releaseVersion` thành 'v2.0.0' và
 * `themeAccent` thành 'violet' (hoặc 'amber'), sau đó gõ `git commit` & `git push`.
 * GitHub Actions sẽ tự động Test -> Build Docker -> Deploy lên Cloud không cần chạm tay!
 */
module.exports = {
  releaseVersion: process.env.APP_VERSION || 'v1.0.0',
  releaseBanner:
    process.env.RELEASE_BANNER ||
    'Triển khai tự động Zero-Touch thành công thông qua GitHub Actions CI/CD!',
  // Các lựa chọn màu giao diện: 'emerald' | 'violet' | 'amber' | 'sky'
  themeAccent: process.env.THEME_ACCENT || 'emerald',

  // Thông tin Đồ án Học phần Điện toán Đám mây
  projectMetadata: {
    title: 'Luồng CI/CD Tự động qua GitHub Actions với AWS & Azure',
    university: 'Trường Đại học Sư phạm TP.HCM (HCMUE)',
    faculty: 'Khoa Công nghệ Thông tin',
    course: 'Điện toán Đám mây (Cloud Computing)',
    student: 'Trần Hào Kiệt',
    instructor: 'Thầy Long An Bửu'
  }
};
