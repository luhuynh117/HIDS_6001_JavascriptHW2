PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS readings;
DROP TABLE IF EXISTS patients;

CREATE TABLE patients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  birth_year INTEGER NOT NULL CHECK (birth_year BETWEEN 1900 AND 2026),
  condition TEXT NOT NULL
);

CREATE TABLE readings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  taken_at TEXT NOT NULL CHECK (taken_at LIKE '____-__-__T__:__:__%'),
  systolic INTEGER NOT NULL CHECK (systolic BETWEEN 50 AND 300),
  diastolic INTEGER NOT NULL CHECK (diastolic BETWEEN 30 AND 200),
  heart_rate INTEGER NOT NULL CHECK (heart_rate BETWEEN 25 AND 250),
  glucose INTEGER CHECK (glucose IS NULL OR glucose BETWEEN 20 AND 600),
  note TEXT,
  CHECK (systolic > diastolic)
);

-- Seed 6 fictional patients
INSERT INTO patients (name, birth_year, condition) VALUES
  ('Elena Rostova', 1968, 'Hypertension'),
  ('Marcus Vance', 1985, 'Asthma'),
  ('Priya Nair', 1954, 'Type 2 Diabetes'),
  ('David Kim', 1992, 'None'),
  ('Sofia Morales', 1973, 'Atrial Fibrillation'),
  ('Arthur Pendelton', 1961, 'Type 1 Diabetes');

-- Seed 48 readings (8 per patient, including abnormal values)
INSERT INTO readings (patient_id, taken_at, systolic, diastolic, heart_rate, glucose, note) VALUES
  -- Patient 1: Elena Rostova (Hypertension)
  (1, '2026-11-01T08:15:00Z', 138, 86, 74, NULL, 'Morning check'),
  (1, '2026-11-05T08:20:00Z', 144, 90, 76, NULL, 'Missed evening dose'),
  (1, '2026-11-09T08:10:00Z', 136, 84, 72, NULL, 'Back on medication'),
  (1, '2026-11-12T19:45:00Z', 164, 102, 88, NULL, 'Headache after salty dinner'), -- Abnormal: Stage 2 / high BP
  (1, '2026-11-15T08:05:00Z', 142, 88, 75, NULL, 'Follow-up reading'),
  (1, '2026-11-19T08:30:00Z', 134, 82, 71, NULL, 'Resting quietly'),
  (1, '2026-11-23T08:15:00Z', 139, 85, 73, NULL, 'Routine check'),
  (1, '2026-11-28T08:00:00Z', 132, 80, 70, NULL, 'Improved'),

  -- Patient 2: Marcus Vance (Asthma)
  (2, '2026-11-02T07:30:00Z', 118, 76, 66, NULL, 'Baseline'),
  (2, '2026-11-06T07:45:00Z', 120, 78, 68, NULL, 'Normal morning'),
  (2, '2026-11-10T17:20:00Z', 128, 82, 114, NULL, 'Post-albuterol rescue inhaler'), -- Abnormal: Tachycardia
  (2, '2026-11-14T07:35:00Z', 116, 74, 65, NULL, 'Breathing clear'),
  (2, '2026-11-18T07:50:00Z', 122, 79, 70, NULL, 'Routine check'),
  (2, '2026-11-21T18:10:00Z', 124, 80, 74, NULL, 'After light jog'),
  (2, '2026-11-25T07:40:00Z', 119, 75, 67, NULL, 'Normal'),
  (2, '2026-11-29T07:30:00Z', 117, 74, 64, NULL, 'Feeling well'),

  -- Patient 3: Priya Nair (Type 2 Diabetes)
  (3, '2026-11-01T07:00:00Z', 130, 82, 78, 128, 'Fasting morning'),
  (3, '2026-11-04T13:15:00Z', 134, 84, 82, 192, '2h post-lunch'),
  (3, '2026-11-08T07:10:00Z', 128, 80, 76, 118, 'Fasting'),
  (3, '2026-11-11T20:30:00Z', 142, 88, 85, 268, 'High-carb holiday meal'), -- Abnormal: Hyperglycemia
  (3, '2026-11-15T07:05:00Z', 132, 81, 77, 134, 'Fasting'),
  (3, '2026-11-19T12:45:00Z', 126, 79, 75, 148, 'Pre-lunch'),
  (3, '2026-11-24T07:15:00Z', 129, 80, 76, 122, 'Fasting'),
  (3, '2026-11-28T07:00:00Z', 127, 78, 74, 115, 'Good control'),

  -- Patient 4: David Kim (None)
  (4, '2026-11-03T06:45:00Z', 114, 72, 54, 88, 'Resting athletic baseline'),
  (4, '2026-11-07T06:50:00Z', 116, 74, 56, NULL, 'Morning check'),
  (4, '2026-11-11T07:00:00Z', 112, 70, 52, 91, 'Fasting'),
  (4, '2026-11-15T18:00:00Z', 122, 76, 68, NULL, 'Evening'),
  (4, '2026-11-19T06:40:00Z', 115, 72, 55, NULL, 'Normal'),
  (4, '2026-11-22T07:10:00Z', 118, 74, 58, 94, 'Post-coffee'),
  (4, '2026-11-26T06:55:00Z', 113, 71, 53, NULL, 'Normal'),
  (4, '2026-11-30T06:45:00Z', 115, 73, 55, NULL, 'Routine check'),

  -- Patient 5: Sofia Morales (Atrial Fibrillation)
  (5, '2026-11-02T09:00:00Z', 134, 84, 86, NULL, 'Rate controlled'),
  (5, '2026-11-06T09:15:00Z', 138, 86, 92, NULL, 'Mild palpitations'),
  (5, '2026-11-10T14:30:00Z', 148, 92, 132, NULL, 'AFib episode, dizzy'), -- Abnormal: Rapid HR + High BP
  (5, '2026-11-13T09:00:00Z', 136, 84, 84, NULL, 'Post-clinic adjustment'),
  (5, '2026-11-17T09:10:00Z', 132, 82, 80, NULL, 'Stable'),
  (5, '2026-11-21T09:05:00Z', 135, 83, 88, NULL, 'Routine check'),
  (5, '2026-11-25T16:40:00Z', 144, 89, 118, NULL, 'Brief flutter'), -- Abnormal: Tachycardia
  (5, '2026-11-29T09:00:00Z', 130, 80, 78, NULL, 'Resting well'),

  -- Patient 6: Arthur Pendelton (Type 1 Diabetes)
  (6, '2026-11-01T07:30:00Z', 126, 78, 72, 112, 'Fasting'),
  (6, '2026-11-05T15:10:00Z', 118, 72, 98, 54, 'Shaky, took glucose tabs'), -- Abnormal: Hypoglycemia
  (6, '2026-11-09T07:25:00Z', 124, 76, 70, 108, 'Fasting'),
  (6, '2026-11-13T21:00:00Z', 130, 80, 76, 165, 'Bedtime check'),
  (6, '2026-11-17T07:35:00Z', 128, 79, 73, 124, 'Fasting'),
  (6, '2026-11-20T13:45:00Z', 132, 82, 78, 290, 'Infusion set kinked'), -- Abnormal: Severe hyperglycemia
  (6, '2026-11-24T07:30:00Z', 125, 77, 71, 116, 'Site replaced, back in range'),
  (6, '2026-11-28T07:20:00Z', 122, 76, 69, 104, 'Stable');