<script setup>
import { ref, computed, watch } from 'vue';
import { getReadingFlags } from '../flags.js';
import TrendChart from './TrendChart.vue';

const props = defineProps({
  patient: {
    type: Object,
    default: null,
  },
  readings: {
    type: Array,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  error: {
    type: String,
    default: null,
  },
});

const emit = defineEmits(['reading-added']);

const systolic = ref('');
const diastolic = ref('');
const heartRate = ref('');
const glucose = ref('');
const note = ref('');
const saving = ref(false);
const saveError = ref(null);

const flaggedReadings = computed(() =>
  props.readings.map((reading) => ({
    ...reading,
    flags: getReadingFlags(reading),
  }))
);

const flagSummary = computed(() => {
  const total = flaggedReadings.value.length;
  const flaggedCount = flaggedReadings.value.filter((r) => r.flags.length > 0).length;
  return `${flaggedCount} of ${total} readings flagged`;
});

function resetForm() {
  systolic.value = '';
  diastolic.value = '';
  heartRate.value = '';
  glucose.value = '';
  note.value = '';
  saveError.value = null;
}

watch(() => props.patient?.id, resetForm);

function formatDate(isoString) {
  return new Date(isoString).toLocaleString();
}

async function handleSubmit() {
  if (!props.patient) return;

  saving.value = true;
  saveError.value = null;

  try {
    const res = await fetch(`/api/patients/${props.patient.id}/readings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systolic: Number(systolic.value),
        diastolic: Number(diastolic.value),
        heart_rate: Number(heartRate.value),
        glucose: glucose.value === '' ? null : Number(glucose.value),
        note: note.value.trim() || null,
      }),
    });

    const isJson = res.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await res.json() : null;

    if (!res.ok) {
      throw new Error(data?.error || `Request failed with status ${res.status}`);
    }

    emit('reading-added', data);
    resetForm();
  } catch (err) {
    saveError.value = err.message || 'Failed to save reading.';
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <section class="detail-panel">
    <div v-if="!patient" class="empty">
      <p>Select a patient from the list to view their vital sign readings.</p>
    </div>

    <div v-else>
      <div class="detail-header">
        <div>
          <h2>{{ patient.name }}</h2>
          <p class="subtitle">
            Born {{ patient.birth_year }} &middot; {{ patient.condition }}
          </p>
        </div>
        <span v-if="!loading && !error && readings.length > 0" class="flag-summary">
          {{ flagSummary }}
        </span>
      </div>

      <p v-if="loading" class="status">Loading readings...</p>

      <div v-else-if="error" class="error">
        Could not load readings: {{ error }}
      </div>

      <p v-else-if="readings.length === 0" class="status">
        No readings recorded for this patient.
      </p>

      <template v-else>
        <TrendChart :readings="readings" />

        <table class="readings-table">
          <thead>
            <tr>
              <th>Taken At</th>
              <th>BP (mmHg)</th>
              <th>Heart Rate</th>
              <th>Glucose (mg/dL)</th>
              <th>Flags</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="reading in flaggedReadings" :key="reading.id">
              <td>{{ formatDate(reading.taken_at) }}</td>
              <td>{{ reading.systolic }} / {{ reading.diastolic }}</td>
              <td>{{ reading.heart_rate }} bpm</td>
              <td>{{ reading.glucose ?? '—' }}</td>
              <td>
                <div v-if="reading.flags.length > 0" class="flag-list">
                  <span v-for="flag in reading.flags" :key="flag" class="flag-badge">
                    {{ flag }}
                  </span>
                </div>
                <span v-else>—</span>
              </td>
              <td>{{ reading.note || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </template>

      <form class="reading-form" @submit.prevent="handleSubmit">
        <h3>Add Reading</h3>

        <div class="form-grid">
          <label>
            Systolic (mmHg)
            <input v-model="systolic" type="number" min="50" max="300" required />
          </label>

          <label>
            Diastolic (mmHg)
            <input v-model="diastolic" type="number" min="30" max="200" required />
          </label>

          <label>
            Heart Rate (bpm)
            <input v-model="heartRate" type="number" min="25" max="250" required />
          </label>

          <label>
            Glucose (mg/dL, optional)
            <input v-model="glucose" type="number" min="20" max="600" />
          </label>
        </div>

        <label class="note-field">
          Note (optional)
          <input v-model="note" type="text" placeholder="e.g., Morning check, fasting" />
        </label>

        <div v-if="saveError" class="error form-error">
          {{ saveError }}
        </div>

        <button type="submit" class="save-btn" :disabled="saving">
          {{ saving ? 'Saving...' : 'Save' }}
        </button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.detail-panel {
  padding: 1.25rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background-color: #ffffff;
  min-height: 300px;
}

.empty {
  color: #6b7280;
  padding: 2rem 0;
  text-align: center;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
}

.detail-header h2 {
  margin: 0 0 0.25rem;
  font-size: 1.3rem;
}

.subtitle {
  margin: 0;
  color: #4b5563;
  font-size: 0.95rem;
}

.flag-summary {
  font-size: 0.85rem;
  font-weight: 600;
  padding: 0.3rem 0.65rem;
  border-radius: 999px;
  background-color: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
  white-space: nowrap;
}

.status {
  color: #4b5563;
}

.error {
  padding: 0.75rem 1rem;
  border: 1px solid #fca5a5;
  background-color: #fef2f2;
  color: #991b1b;
  border-radius: 6px;
}

.readings-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;
}

.readings-table th,
.readings-table td {
  text-align: left;
  padding: 0.65rem 0.75rem;
  border-bottom: 1px solid #e5e7eb;
}

.readings-table th {
  background-color: #f9fafb;
  font-weight: 600;
  color: #374151;
}

.readings-table tbody tr:hover {
  background-color: #f9fafb;
}

.flag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.flag-badge {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.15rem 0.45rem;
  border-radius: 999px;
  background-color: #dc2626;
  color: #ffffff;
  white-space: nowrap;
}

.reading-form {
  margin-top: 1.75rem;
  padding-top: 1.25rem;
  border-top: 1px solid #e5e7eb;
}

.reading-form h3 {
  margin: 0 0 1rem;
  font-size: 1.05rem;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 0.85rem;
  margin-bottom: 0.85rem;
}

.reading-form label {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.85rem;
  font-weight: 500;
  color: #374151;
}

.reading-form input {
  padding: 0.45rem 0.6rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.95rem;
}

.note-field {
  margin-bottom: 1rem;
}

.form-error {
  margin-bottom: 0.85rem;
  font-size: 0.9rem;
}

.save-btn {
  padding: 0.55rem 1.25rem;
  border: none;
  border-radius: 6px;
  background-color: #2563eb;
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
}

.save-btn:hover:not(:disabled) {
  background-color: #1d4ed8;
}

.save-btn:disabled {
  background-color: #93c5fd;
  cursor: not-allowed;
}
</style>