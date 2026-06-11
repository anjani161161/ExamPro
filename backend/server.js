const { createServer } = require('./src/server');

const app = createServer();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`ExamPro backend listening on port ${PORT}`);
});

