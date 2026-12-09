<script setup>
import { ref } from 'vue';

const query = ref('');
const searchedName = ref('');
const brandNames = ref([]);
const loading = ref(false);
const error = ref(null);
const hasSearched = ref(false);

async function handleSearch() {
  const name = query.value.trim();
  if (!name) {
    error.value = 'Please enter a drug name.';
    return;
  }

  loading.value = true;
  error.value = null;
  brandNames.value = [];

  try {
    const res = await fetch(`/api/drugs?name=${encodeURIComponent(name)}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed with status ${res.status}`);
    }
    brandNames.value = data.brandNames;
    searchedName.value = name;
    hasSearched.value = true;
  } catch (err) {
    error.value = err.message || 'Drug lookup failed.';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <section class="drug-lookup">
    <h2>Drug Lookup</h2>

    <form class="search-row" @submit.prevent="handleSearch">
      <input
        v-model="query"
        type="text"
        placeholder="Generic drug name, e.g. lisinopril"
        aria-label="Drug name"
      />
      <button type="submit" :disabled="loading">
        {{ loading ? 'Searching...' : 'Search' }}
      </button>
    </form>

    <p v-if="error" class="error">{{ error }}</p>

    <template v-else-if="hasSearched && !loading">
      <div v-if="brandNames.length">
        <p class="status">Brand names for "{{ searchedName }}":</p>
        <ul class="brand-list">
          <li v-for="brand in brandNames" :key="brand">{{ brand }}</li>
        </ul>
      </div>
      <p v-else class="empty">
        No brand names found for "{{ searchedName }}". Check the spelling or try the
        generic name (for example, lisinopril instead of Zestril).
      </p>
    </template>
  </section>
</template>

<style scoped>
.drug-lookup {
  margin-bottom: 1.5rem;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background-color: #ffffff;
}

.drug-lookup h2 {
  margin: 0 0 0.75rem;
  font-size: 1.15rem;
}

.search-row {
  display: flex;
  gap: 0.5rem;
  max-width: 480px;
}

.search-row input {
  flex: 1;
  padding: 0.45rem 0.6rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font: inherit;
}

.search-row button {
  padding: 0.45rem 1rem;
  border: none;
  border-radius: 6px;
  background-color: #2563eb;
  color: #ffffff;
  font: inherit;
  cursor: pointer;
}

.search-row button:disabled {
  background-color: #93c5fd;
  cursor: default;
}

.status {
  margin: 0.75rem 0 0.35rem;
  color: #4b5563;
}

.brand-list {
  margin: 0;
  padding-left: 1.25rem;
}

.brand-list li {
  padding: 0.15rem 0;
}

.empty {
  margin: 0.75rem 0 0;
  padding: 0.75rem;
  border-radius: 6px;
  background-color: #f8fafc;
  color: #4b5563;
}

.error {
  margin: 0.75rem 0 0;
  padding: 0.75rem;
  border: 1px solid #fca5a5;
  border-radius: 6px;
  background-color: #fef2f2;
  color: #991b1b;
}
</style>
