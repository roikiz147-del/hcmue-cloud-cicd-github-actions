const { app } = require('./app');
const config = require('./config');

const PORT = Number(process.env.PORT || 8080);

app.listen(PORT, '0.0.0.0', () => {
  console.log('============================================================');
  console.log(`🚀 Cloud CI/CD Demo App (${config.releaseVersion}) đang chạy tại cổng ${PORT}`);
  console.log(`👨‍🎓 Sinh viên: ${config.projectMetadata.student} | ${config.projectMetadata.university}`);
  console.log(`🩺 Health Check: http://localhost:${PORT}/api/health`);
  console.log('============================================================');
});
