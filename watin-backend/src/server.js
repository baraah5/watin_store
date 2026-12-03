require('dns').setServers(['8.8.8.8', '1.1.1.1']);

const { port } = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

(async () => {
  try {
    await connectDB();
    app.listen(port, () => console.log(`Watin API running on port ${port}`));
  } catch (e) {
    console.error('Failed to start:', e.message);
    process.exit(1);
  }
})();
