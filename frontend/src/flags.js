export function getReadingFlags(reading) {
  const flags = [];

  if (reading.systolic >= 140 || reading.diastolic >= 90) {
    flags.push('High BP');
  } else if (reading.systolic < 90 || reading.diastolic < 60) {
    flags.push('Low BP');
  }

  if (reading.heart_rate > 100) {
    flags.push('Fast Pulse');
  } else if (reading.heart_rate < 50) {
    flags.push('Slow Pulse');
  }

  if (reading.glucose !== null && reading.glucose !== undefined) {
    if (reading.glucose > 180) {
      flags.push('High Glucose');
    } else if (reading.glucose < 70) {
      flags.push('Low Glucose');
    }
  }

  return flags;
}