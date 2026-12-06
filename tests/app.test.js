const request = require('supertest');
const { app, estimateMonthlyCloudCost } = require('../src/app');
const config = require('../src/config');

describe('Kiểm thử Tự động Hệ thống Cloud CI/CD Dashboard (Jest + Supertest)', () => {
  test('1. GET / trả về giao diện HTML Dashboard chính (HTTP 200)', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/html/);
    expect(res.text).toContain('Trần Hào Kiệt');
  });

  test('2. GET /api/health trả về trạng thái healthy cho Cloud Load Balancer / App Runner', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.version).toBe(config.releaseVersion);
    expect(typeof res.body.uptimeSeconds).toBe('number');
  });

  test('3. GET /api/info cung cấp đầy đủ thông tin Đồ án & Runtime Telemetry', async () => {
    const res = await request(app).get('/api/info');
    expect(res.statusCode).toBe(200);
    expect(res.body.project.student).toBe('Trần Hào Kiệt');
    expect(res.body.project.instructor).toContain('Long An Bửu');
    expect(res.body.runtime).toHaveProperty('cloudProvider');
  });

  test('4. POST /api/calculate-cost tính toán chính xác chi phí AWS & Azure ở gói Free GitHub Actions', async () => {
    const res = await request(app)
      .post('/api/calculate-cost')
      .send({ vcpu: 0.25, memoryGb: 0.5, activeHours: 100, buildMinutes: 120 });

    expect(res.statusCode).toBe(200);
    expect(res.body.githubActionsUsd).toBe(0);
    expect(res.body.awsTotalUsd).toBeGreaterThan(0);
    expect(res.body.azureTotalUsd).toBeGreaterThan(0);
  });

  test('5. POST /api/calculate-cost từ chối thông số âm không hợp lệ (HTTP 400)', async () => {
    const res = await request(app)
      .post('/api/calculate-cost')
      .send({ vcpu: -1, memoryGb: 0.5, activeHours: 50, buildMinutes: 20 });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('6. Hàm estimateMonthlyCloudCost tính đúng phụ phí khi vượt 2,000 phút GitHub Actions', () => {
    const calc = estimateMonthlyCloudCost({
      vcpu: 0.5,
      memoryGb: 1,
      activeHours: 100,
      buildMinutes: 2500
    });
    // 500 phút vượt * $0.008 = $4.00
    expect(calc.githubActionsUsd).toBe(4);
  });
});
