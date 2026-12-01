import { DB_FILE, seedDatabase } from './db';

const res = seedDatabase(true);
console.log(`SQLite database seeded at ${DB_FILE}:`, res);
