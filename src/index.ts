import 'reflect-metadata';
import { createApp } from './app';
import { AppDataSource } from './config/database';
import config from './config';

const bootstrap = async (): Promise<void> => {
  try {
    // Initialize database
    await AppDataSource.initialize();
    console.log('✅ Database connected');

    // Start server
    const app = createApp();
    app.listen(config.port, () => {
      console.log(`🚀 Server running on http://localhost:${config.port}`);
      console.log(`   Environment: ${config.env}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
};

bootstrap();
