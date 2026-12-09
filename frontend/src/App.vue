<script setup>
import { ref, onMounted } from 'vue';
import PatientList from './components/PatientList.vue';
import PatientDetail from './components/PatientDetail.vue';
import DrugLookup from './components/DrugLookup.vue';

const patients = ref([]);
const loadingPatients = ref(true);
const patientsError = ref(null);

const selectedPatient = ref(null);
const readings = ref([]);
const loadingReadings = ref(false);
const readingsError = ref(null);

async function fetchPatients() {
  loadingPatients.value = true;
  patientsError.value = null;

  try {
    const res = await fetch('/api/patients');
    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}`);
    }
    patients.value = await res.json();
  } catch (err) {
    patientsError.value = err.message || 'Failed to load patients.';
  } finally {
    loadingPatients.value = false;
  }
}

async function handleSelectPatient(patient) {
  selectedPatient.value = patient;
  loadingReadings.value = true;
  readingsError.value = null;
  readings.value = [];

  try {
    const res = await fetch(`/api/patients/${patient.id}/readings`);
    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}`);
    }
    readings.value = await res.json();
  } catch (err) {
    readingsError.value = err.message || 'Failed to load readings.';
  } finally {
    loadingReadings.value = false;
  }
}

function handleReadingAdded(newReading) {
  readings.value = [newReading, ...readings.value];

  const target = patients.value.find((p) => p.id === newReading.patient_id);
  if (target) {
    target.reading_count += 1;
    target.latest_reading_at = newReading.taken_at;
  }
}

onMounted(fetchPatients);
</script>

<template>
  <div class="app">
    <header class="header">
      <h1>Vitals Tracker</h1>
    </header>

    <DrugLookup />

    <div class="layout">
      <PatientList
        :patients="patients"
        :selected-id="selectedPatient?.id ?? null"
        :loading="loadingPatients"
        :error="patientsError"
        @select="handleSelectPatient"
        @retry="fetchPatients"
      />

      <PatientDetail
        :patient="selectedPatient"
        :readings="readings"
        :loading="loadingReadings"
        :error="readingsError"
        @reading-added="handleReadingAdded"
      />
    </div>
  </div>
</template>

<style scoped>
.app {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.5rem;
  font-family: system-ui, -apple-system, sans-serif;
  color: #1f2937;
}

.header {
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #e5e7eb;
}

.header h1 {
  margin: 0;
  font-size: 1.5rem;
}

.layout {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 1.5rem;
  align-items: start;
}

@media (max-width: 768px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>