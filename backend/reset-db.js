import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dbPath = join(import.meta.dirname, 'vitals.db');
const schemaPath = join(import.meta.dirname, 'schema.sql');

const db = new DatabaseSync(dbPath);
const schemaSql = readFileSync(schemaPath, 'utf-8');

db.exec(schemaSql);

const { count: patientCount } = db.prepare('SELECT COUNT(*) AS count FROM patients').get();
const { count: readingCount } = db.prepare('SELECT COUNT(*) AS count FROM readings').get();

db.close();

console.log(`Database reset at ${dbPath}`);
console.log(`Seeded ${patientCount} patients and ${readingCount} readings.`);