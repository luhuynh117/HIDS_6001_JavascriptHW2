// Import synchronous file-writing and file-reading functions from Node's built-in fs module
import { writeFileSync, readFileSync } from 'node:fs';

// Create an array of 5 fictional patient objects
const patients = [
  // Patient 1 object
  {
    id: 1, // Unique identifier for the patient
    name: 'Elena Rostova', // Patient's full name
    birthYear: 1968, // Patient's year of birth
    condition: 'Hypertension', // Primary medical condition
    readings: [ // Array of vital sign reading objects
      { systolic: 145, diastolic: 92, heartRate: 78 }, // Reading 1 (systolic >= 140)
      { systolic: 138, diastolic: 88, heartRate: 74 }, // Reading 2
    ], // End of readings array
  }, // End of Patient 1
  // Patient 2 object
  {
    id: 2, // Unique identifier
    name: 'Marcus Vance', // Patient's full name
    birthYear: 1985, // Year of birth
    condition: 'Asthma', // Primary medical condition
    readings: [ // Array of vital sign reading objects
      { systolic: 118, diastolic: 76, heartRate: 68 }, // Reading 1
      { systolic: 122, diastolic: 79, heartRate: 72 }, // Reading 2
    ], // End of readings array
  }, // End of Patient 2
  // Patient 3 object
  {
    id: 3, // Unique identifier
    name: 'Priya Nair', // Patient's full name
    birthYear: 1954, // Year of birth
    condition: 'Type 2 Diabetes', // Primary medical condition
    readings: [ // Array of vital sign reading objects
      { systolic: 134, diastolic: 84, heartRate: 80 }, // Reading 1
      { systolic: 142, diastolic: 89, heartRate: 84 }, // Reading 2 (systolic >= 140)
    ], // End of readings array
  }, // End of Patient 3
  // Patient 4 object
  {
    id: 4, // Unique identifier
    name: 'David Kim', // Patient's full name
    birthYear: 1992, // Year of birth
    condition: 'None', // Primary medical condition
    readings: [ // Array of vital sign reading objects
      { systolic: 115, diastolic: 72, heartRate: 62 }, // Reading 1
      { systolic: 117, diastolic: 74, heartRate: 64 }, // Reading 2
    ], // End of readings array
  }, // End of Patient 4
  // Patient 5 object
  {
    id: 5, // Unique identifier
    name: 'Sofia Morales', // Patient's full name
    birthYear: 1973, // Year of birth
    condition: 'Atrial Fibrillation', // Primary medical condition
    readings: [ // Array of vital sign reading objects
      { systolic: 150, diastolic: 95, heartRate: 96 }, // Reading 1 (systolic >= 140)
      { systolic: 148, diastolic: 91, heartRate: 92 }, // Reading 2 (systolic >= 140)
    ], // End of readings array
  }, // End of Patient 5
]; // End of patients array

// Filter the patients array to keep only those who have at least one reading with systolic >= 140
const highSystolicPatients = patients.filter((patient) =>
  // Return true if any reading in the patient's readings array has systolic of 140 or more
  patient.readings.some((reading) => reading.systolic >= 140)
); // End of filter

// Print a heading for the high systolic blood pressure results
console.log('Patients with systolic >= 140:');
// Loop through the filtered patients and print each patient's name
highSystolicPatients.forEach((patient) => console.log(`- ${patient.name}`));

// Map over patients, destructuring name and readings directly in the parameter list
const avgHeartRates = patients.map(({ name, readings }) => {
  // Sum all heartRate values in the readings array using reduce (starting from 0)
  const totalHeartRate = readings.reduce((sum, { heartRate }) => sum + heartRate, 0);
  // Divide the total by the number of readings to get the average
  const average = totalHeartRate / readings.length;
  // Return a formatted string with the patient's name and average rounded to 1 decimal place
  return `${name}: ${average.toFixed(1)} bpm`;
}); // End of map

// Print a heading for the average heart rate results
console.log('\nAverage heart rates:');
// Loop through the mapped strings and print each one
avgHeartRates.forEach((entry) => console.log(`- ${entry}`));

// Convert the patients array into a formatted JSON string with 2-space indentation
const jsonString = JSON.stringify(patients, null, 2);
// Write the JSON string to a file named patients.json using UTF-8 encoding
writeFileSync('patients.json', jsonString, 'utf-8');
// Confirm in the console that the file was saved
console.log('\nSaved patients.json');

// Read the raw JSON text back from patients.json as a UTF-8 string
const fileContents = readFileSync('patients.json', 'utf-8');
// Parse the JSON string back into a JavaScript array of objects
const parsedPatients = JSON.parse(fileContents);
// Print the count of parsed patients to verify the round-trip succeeded
console.log(`Read back ${parsedPatients.length} patients from patients.json`);