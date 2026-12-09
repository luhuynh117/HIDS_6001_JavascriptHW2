import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import express from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const dbPath = join(import.meta.dirname, 'vitals.db');
const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON;');

const getPatientsStmt = db.prepare(`
  SELECT
    p.id,
    p.name,
    p.birth_year,
    p.condition,
    COUNT(r.id) AS reading_count,
    MAX(r.taken_at) AS latest_reading_at
  FROM patients p
  LEFT JOIN readings r ON r.patient_id = p.id
  GROUP BY p.id
  ORDER BY p.id ASC
`);

const getPatientByIdStmt = db.prepare(`
  SELECT id FROM patients WHERE id = ?
`);

const getReadingsByPatientStmt = db.prepare(`
  SELECT
    id,
    patient_id,
    taken_at,
    systolic,
    diastolic,
    heart_rate,
    glucose,
    note
  FROM readings
  WHERE patient_id = ?
  ORDER BY taken_at DESC
`);

const insertReadingStmt = db.prepare(`
  INSERT INTO readings (patient_id, taken_at, systolic, diastolic, heart_rate, glucose, note)
  VALUES (?, ?, ?, ?, ?, ?, ?)
  RETURNING id, patient_id, taken_at, systolic, diastolic, heart_rate, glucose, note
`);

app.get('/api/patients', (req, res) => {
  try {
    const patients = getPatientsStmt.all();
    res.json(patients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/patients/:id/readings', (req, res) => {
  const patientId = Number(req.params.id);

  if (!Number.isInteger(patientId) || patientId <= 0) {
    return res.status(400).json({ error: 'Invalid patient ID' });
  }

  try {
    const patient = getPatientByIdStmt.get(patientId);
    if (!patient) {
      return res.status(404).json({ error: `Patient ${patientId} not found` });
    }

    const readings = getReadingsByPatientStmt.all(patientId);
    res.json(readings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/patients/:id/readings', (req, res) => {
  const patientId = Number(req.params.id);

  if (!Number.isInteger(patientId) || patientId <= 0) {
    return res.status(400).json({ error: 'Invalid patient ID' });
  }

  const patient = getPatientByIdStmt.get(patientId);
  if (!patient) {
    return res.status(404).json({ error: `Patient ${patientId} not found` });
  }

  const systolic = Number(req.body.systolic);
  const diastolic = Number(req.body.diastolic);
  const heartRate = Number(req.body.heart_rate);
  const hasGlucose = req.body.glucose !== '' && req.body.glucose !== null && req.body.glucose !== undefined;
  const glucose = hasGlucose ? Number(req.body.glucose) : null;
  const note = typeof req.body.note === 'string' && req.body.note.trim() !== ''
    ? req.body.note.trim()
    : null;
  const takenAt = new Date().toISOString();

  if (!Number.isInteger(systolic) || !Number.isInteger(diastolic) || !Number.isInteger(heartRate)) {
    return res.status(400).json({ error: 'Systolic, diastolic, and heart rate must be whole numbers.' });
  }

  if (hasGlucose && !Number.isInteger(glucose)) {
    return res.status(400).json({ error: 'Glucose must be a whole number.' });
  }

  if (systolic <= diastolic) {
    return res.status(400).json({ error: 'Systolic must be greater than diastolic.' });
  }

  try {
    const newReading = insertReadingStmt.get(
      patientId,
      takenAt,
      systolic,
      diastolic,
      heartRate,
      glucose,
      note
    );
    res.status(201).json(newReading);
  } catch (error) {
    if (error.message.includes('CHECK constraint failed')) {
      return res.status(400).json({ error: 'One or more values are outside the plausible physiological range.' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Drug lookup: asks openFDA for labels matching a generic name and returns
// the brand names. Nothing is stored in the database.
app.get('/api/drugs', async (req, res) => {
  const name = typeof req.query.name === 'string'
    ? req.query.name.replace(/"/g, '').trim()
    : '';

  if (!name) {
    return res.status(400).json({ error: 'Please enter a drug name.' });
  }

  // Quotes let multi-word names like "lisinopril and hydrochlorothiazide" match as a phrase.
  const url = `https://api.fda.gov/drug/label.json?search=openfda.generic_name:${encodeURIComponent(`"${name}"`)}&limit=5`;

  try {
    const fdaRes = await fetch(url);

    // openFDA answers 404 when nothing matches: that is "no results", not a failure.
    if (fdaRes.status === 404) {
      return res.json({ name, brandNames: [] });
    }

    if (!fdaRes.ok) {
      return res.status(502).json({ error: `openFDA request failed with status ${fdaRes.status}.` });
    }

    const data = await fdaRes.json();
    const brandNames = [];
    for (const result of data.results ?? []) {
      for (const brand of result.openfda?.brand_name ?? []) {
        if (!brandNames.some((b) => b.toLowerCase() === brand.toLowerCase())) {
          brandNames.push(brand);
        }
      }
    }

    res.json({ name, brandNames });
  } catch (error) {
    res.status(502).json({ error: 'Could not reach openFDA. Check your internet connection and try again.' });
  }
});

app.listen(PORT, () => {
  console.log(`Vitals Tracker API running at http://localhost:${PORT}`);
});