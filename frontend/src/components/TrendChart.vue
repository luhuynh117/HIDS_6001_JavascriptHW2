<script setup>
import { computed } from 'vue';

const props = defineProps({
  readings: {
    type: Array,
    required: true,
  },
});

const WIDTH = 600;
const HEIGHT = 210;
const PAD = { top: 20, right: 24, bottom: 30, left: 44 };
const PLOT_W = WIDTH - PAD.left - PAD.right;
const PLOT_H = HEIGHT - PAD.top - PAD.bottom;

const chart = computed(() => {
  if (!props.readings.length) return null;

  // Sort oldest to newest so time flows left to right
  const sorted = [...props.readings].sort(
    (a, b) => new Date(a.taken_at) - new Date(b.taken_at)
  );

  const allValues = sorted.flatMap((r) => [r.systolic, r.diastolic]);
  const minVal = Math.min(...allValues);
  const maxVal = Math.max(...allValues);
  const valueRange = maxVal - minVal || 1;

  const times = sorted.map((r) => new Date(r.taken_at).getTime());
  const minTime = times[0];
  const maxTime = times[times.length - 1];
  const timeRange = maxTime - minTime;

  const getX = (time, index) => {
    if (sorted.length === 1) return PAD.left + PLOT_W / 2;
    if (timeRange === 0) return PAD.left + (index / (sorted.length - 1)) * PLOT_W;
    return PAD.left + ((time - minTime) / timeRange) * PLOT_W;
  };

  const getY = (val) => {
    if (maxVal === minVal) return PAD.top + PLOT_H / 2;
    return PAD.top + PLOT_H - ((val - minVal) / valueRange) * PLOT_H;
  };

  const systolicCoords = sorted.map((r, i) => ({
    x: getX(times[i], i),
    y: getY(r.systolic),
    value: r.systolic,
  }));

  const diastolicCoords = sorted.map((r, i) => ({
    x: getX(times[i], i),
    y: getY(r.diastolic),
    value: r.diastolic,
  }));

  const toPointsAttr = (coords) =>
    coords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const formatShortDate = (iso) =>
    new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  return {
    minVal,
    maxVal,
    systolicPoints: toPointsAttr(systolicCoords),
    diastolicPoints: toPointsAttr(diastolicCoords),
    latestSystolic: systolicCoords[systolicCoords.length - 1],
    latestDiastolic: diastolicCoords[diastolicCoords.length - 1],
    startDate: formatShortDate(sorted[0].taken_at),
    endDate: formatShortDate(sorted[sorted.length - 1].taken_at),
  };
});
</script>

<template>
  <div v-if="chart" class="trend-chart">
    <div class="chart-header">
      <h3>Blood Pressure Trend</h3>
      <div class="legend">
        <span class="legend-item">
          <span class="swatch systolic"></span>
          Systolic
        </span>
        <span class="legend-item">
          <span class="swatch diastolic"></span>
          Diastolic
        </span>
      </div>
    </div>

    <svg
      :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
      class="chart-svg"
      role="img"
      aria-label="Systolic and diastolic blood pressure trend over time"
    >
      <!-- Max and Min horizontal guide lines -->
      <line
        :x1="PAD.left"
        :y1="PAD.top"
        :x2="WIDTH - PAD.right"
        :y2="PAD.top"
        class="grid-line"
      />
      <line
        :x1="PAD.left"
        :y1="HEIGHT - PAD.bottom"
        :x2="WIDTH - PAD.right"
        :y2="HEIGHT - PAD.bottom"
        class="grid-line"
      />

      <!-- Max and Min value labels -->
      <text :x="PAD.left - 8" :y="PAD.top + 4" text-anchor="end" class="axis-label">
        {{ chart.maxVal }}
      </text>
      <text
        :x="PAD.left - 8"
        :y="HEIGHT - PAD.bottom + 4"
        text-anchor="end"
        class="axis-label"
      >
        {{ chart.minVal }}
      </text>

      <!-- Start and end date labels -->
      <text :x="PAD.left" :y="HEIGHT - 8" text-anchor="start" class="axis-label">
        {{ chart.startDate }}
      </text>
      <text
        :x="WIDTH - PAD.right"
        :y="HEIGHT - 8"
        text-anchor="end"
        class="axis-label"
      >
        {{ chart.endDate }}
      </text>

      <!-- Systolic & Diastolic polylines -->
      <polyline
        :points="chart.systolicPoints"
        fill="none"
        stroke="#dc2626"
        stroke-width="2.5"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
      <polyline
        :points="chart.diastolicPoints"
        fill="none"
        stroke="#2563eb"
        stroke-width="2.5"
        stroke-linejoin="round"
        stroke-linecap="round"
      />

      <!-- Latest reading dots -->
      <circle
        :cx="chart.latestSystolic.x"
        :cy="chart.latestSystolic.y"
        r="5"
        fill="#dc2626"
        stroke="#ffffff"
        stroke-width="2"
      >
        <title>Latest Systolic: {{ chart.latestSystolic.value }} mmHg</title>
      </circle>
      <circle
        :cx="chart.latestDiastolic.x"
        :cy="chart.latestDiastolic.y"
        r="5"
        fill="#2563eb"
        stroke="#ffffff"
        stroke-width="2"
      >
        <title>Latest Diastolic: {{ chart.latestDiastolic.value }} mmHg</title>
      </circle>
    </svg>
  </div>
</template>

<style scoped>
.trend-chart {
  margin-bottom: 1.5rem;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background-color: #f9fafb;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.chart-header h3 {
  margin: 0;
  font-size: 0.95rem;
  color: #374151;
}

.legend {
  display: flex;
  gap: 1rem;
  font-size: 0.82rem;
  color: #4b5563;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.swatch {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  display: inline-block;
}

.swatch.systolic {
  background-color: #dc2626;
}

.swatch.diastolic {
  background-color: #2563eb;
}

.chart-svg {
  width: 100%;
  height: auto;
  display: block;
}

.grid-line {
  stroke: #e5e7eb;
  stroke-width: 1;
  stroke-dasharray: 4 4;
}

.axis-label {
  font-size: 11px;
  fill: #6b7280;
}
</style>