import dotenv from 'dotenv';
import pkg from 'pg';

dotenv.config();

const { Pool } = pkg;

export const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || 'resume_ats',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres'
});

export async function initializeDatabase() {
  const schema = await import('node:fs/promises').then((fs) => fs.readFile(new URL('./schema.sql', import.meta.url), 'utf8'));
  await pool.query(schema);
}
