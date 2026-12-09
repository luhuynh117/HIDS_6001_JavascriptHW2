<script setup>
defineProps({
  patients: {
    type: Array,
    required: true,
  },
  selectedId: {
    type: Number,
    default: null,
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

const emit = defineEmits(['select', 'retry']);
</script>

<template>
  <aside class="panel">
    <h2>Patients</h2>

    <p v-if="loading" class="status">Loading patients...</p>

    <div v-else-if="error" class="error">
      <p>Could not load patients: {{ error }}</p>
      <button type="button" @click="emit('retry')">Retry</button>
    </div>

    <ul v-else class="patient-list">
      <li
        v-for="patient in patients"
        :key="patient.id"
        class="patient-card"
        :class="{ active: patient.id === selectedId }"
        @click="emit('select', patient)"
      >
        <div class="patient-header">
          <strong>{{ patient.name }}</strong>
          <span class="badge">{{ patient.condition }}</span>
        </div>
        <div class="patient-meta">
          <span>Born {{ patient.birth_year }}</span>
          <span>{{ patient.reading_count }} readings</span>
        </div>
      </li>
    </ul>
  </aside>
</template>

<style scoped>
.panel h2 {
  margin-top: 0;
  font-size: 1.15rem;
}

.status {
  color: #4b5563;
}

.error {
  padding: 1rem;
  border: 1px solid #fca5a5;
  background-color: #fef2f2;
  color: #991b1b;
  border-radius: 6px;
}

.error button {
  margin-top: 0.5rem;
  padding: 0.4rem 0.8rem;
  cursor: pointer;
}

.patient-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.6rem;
}

.patient-card {
  padding: 0.85rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background-color: #ffffff;
  cursor: pointer;
  transition: border-color 0.15s, background-color 0.15s;
}

.patient-card:hover {
  border-color: #93c5fd;
  background-color: #f8fafc;
}

.patient-card.active {
  border-color: #2563eb;
  background-color: #eff6ff;
}

.patient-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.35rem;
}

.badge {
  font-size: 0.78rem;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  background-color: #e0e7ff;
  color: #1e40af;
  white-space: nowrap;
}

.patient-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  color: #4b5563;
}
</style>