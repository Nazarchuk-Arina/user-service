import { DataSource } from 'typeorm';
import { User } from '../models/user.model';
import config from './index';
import path from 'path';
import fs from 'fs';

// Ensure data directory exists for SQLite
const dbPath = path.resolve(config.db.database);
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const AppDataSource = new DataSource({
  type: config.db.type,
  database: dbPath,
  synchronize: config.env !== 'production', // Only in dev/test
  logging: config.env === 'development',
  entities: [User],
  migrations: [],
});
