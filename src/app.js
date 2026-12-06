const express = require('express');
const os = require('os');
const path = require('path');
const config = require('./config');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const startedAt = new Date().toISOString();

function detectCloudEnvironment() {
  if (process.env.AWS_EXECUTION_ENV || process.env.AWS_REGION || process.env.APPRUNNER_SERVICE_NAME) {
    return {
      provider: 'Amazon Web Services (AWS)',
      service: process.env.AWS_EXECUTION_ENV || 'AWS App Runner / ECS Container',
      region: process.env.AWS_REGION || 'ap-southeast-1 (Singapore)'
    };
  }
  if (process.env.CONTAINER_APP_NAME || process.env.WEBSITE_SITE_NAME) {
    return {
      provider: 'Microsoft Azure',
      service: process.env.CONTAINER_APP_NAME ? 'Azure Container Apps' : 'Azure App Service',
      region: process.env.REGION_NAME || 'Southeast Asia'
    };
  }
  return {
    provider: process.env.CLOUD_PROVIDER || 'Local / GitHub Runner Container',
    service: 'Docker / Node.js Runtime',
    region: process.env.CLOUD_REGION || 'ap-southeast-1 (Ready for Cloud)'
  };
}

/**
 * Hàm tính toán ước lượng chi phí Cloud hàng tháng (USD) cho hệ thống CI/CD Container.
 * Đây cũng là hàm nghiệp vụ được kiểm thử nghiêm ngặt bởi Jest Unit Test!
 */
function estimateMonthlyCloudCost({ vcpu = 0.25, memoryGb = 0.5, activeHours = 120, buildMinutes = 60 }) {
  if (vcpu <= 0 || memoryGb <= 0 || activeHours < 0 || buildMinutes < 0) {
    throw new Error('Thông số tài nguyên không hợp lệ (phải >= 0 và CPU/RAM > 0)');
  }

  // Đơn giá tham khảo AWS App Runner / Fargate & Azure Container Apps
  const awsComputeUsd = Number(((vcpu * 0.064 + memoryGb * 0.007) * activeHours).toFixed(2));
  const azureComputeUsd = Number(((vcpu * 0.086 + memoryGb * 0.009) * activeHours).toFixed(2));
  // GitHub Actions miễn phí 2,000 phút/tháng cho tài khoản Free/Student
  const githubActionsExtraMinutes = Math.max(0, buildMinutes - 2000);
  const githubActionsUsd = Number((githubActionsExtraMinutes * 0.008).toFixed(2));

  return {
    inputs: { vcpu, memoryGb, activeHours, buildMinutes },
    awsTotalUsd: Number((awsComputeUsd + githubActionsUsd + 0.10).toFixed(2)),
    azureTotalUsd: Number((azureComputeUsd + githubActionsUsd + 0.15).toFixed(2)),
    githubActionsUsd,
    freeTierNote: buildMinutes <= 2000
      ? 'Miễn phí 100% chi phí CI/CD Runner (trong hạn mức 2,000 phút GitHub Free)'
      : 'Vượt hạn mức miễn phí GitHub Actions'
  };
}

// 1. Health Check Endpoint (AWS App Runner / ECS / Azure Probes & Smoke Test gọi liên tục)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    version: config.releaseVersion,
    commitSha: (process.env.GIT_COMMIT_SHA || 'local-dev').slice(0, 7),
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// 2. Telemetry & Deployment Metadata Endpoint
app.get('/api/info', (req, res) => {
  const cloud = detectCloudEnvironment();
  res.status(200).json({
    release: {
      version: config.releaseVersion,
      banner: config.releaseBanner,
      themeAccent: config.themeAccent,
      commitSha: process.env.GIT_COMMIT_SHA || 'local-dev',
      startedAt,
      uptimeSeconds: Math.floor(process.uptime())
    },
    runtime: {
      hostname: os.hostname(),
      platform: `${os.type()} ${os.arch()}`,
      nodeVersion: process.version,
      cloudProvider: cloud.provider,
      cloudService: cloud.service,
      region: cloud.region
    },
    project: config.projectMetadata
  });
});

// 3. Cloud Cost Estimator API (Phục vụ Demo tương tác & Unit Test)
app.post('/api/calculate-cost', (req, res) => {
  try {
    const { vcpu, memoryGb, activeHours, buildMinutes } = req.body || {};
    const result = estimateMonthlyCloudCost({
      vcpu: vcpu !== undefined ? Number(vcpu) : 0.25,
      memoryGb: memoryGb !== undefined ? Number(memoryGb) : 0.5,
      activeHours: activeHours !== undefined ? Number(activeHours) : 120,
      buildMinutes: buildMinutes !== undefined ? Number(buildMinutes) : 60
    });
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Fallback 404 JSON cho các đường dẫn API không tồn tại
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'Không tìm thấy API endpoint yêu cầu' });
});

module.exports = { app, estimateMonthlyCloudCost };
