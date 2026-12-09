require('dns').setServers(['8.8.8.8', '1.1.1.1']); // لحل مشاكل الاتصال

const { port } = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

(async () => {
  try {
    console.log('Starting server...');
    console.log('Connecting to DB...');
    
    await connectDB();
    console.log('DB Connected successfully!');

    app.listen(port, () => {
      console.log(`Watin API running on port ${port}`);
    });
    
  } catch (e) {
    console.error('Failed to start:', e.message);
    process.exit(1);
  }
})();