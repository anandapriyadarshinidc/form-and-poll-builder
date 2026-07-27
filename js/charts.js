// Chart Utilities using Chart.js

import { CHART_COLORS, CHART_GRADIENTS } from './constants.js';

// Get or create canvas context
function getCanvasContext(canvasId) {
  let canvas = document.getElementById(canvasId);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = canvasId;
  }
  return canvas.getContext('2d');
}

// Create Gradient
function createGradient(ctx, colors, vertical = false) {
  const gradient = vertical
    ? ctx.createLinearGradient(0, 0, 0, 400)
    : ctx.createLinearGradient(0, 0, 400, 0);

  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(1, colors[1]);

  return gradient;
}

// Chart.js default configuration
const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    }
  }
};

let charts = {};

// Destroy existing chart
function destroyChart(chartId) {
  if (charts[chartId]) {
    charts[chartId].destroy();
    delete charts[chartId];
  }
}

// Bar Chart
export function createBarChart({
  canvasId,
  labels = [],
  datasets = [],
  horizontal = false,
  stacked = false,
  showLegend = true
}) {
  destroyChart(canvasId);

  const ctx = getCanvasContext(canvasId);
  const canvas = document.getElementById(canvasId);

  const chartDatasets = datasets.map((dataset, index) => {
    const colors = Object.values(CHART_GRADIENTS);
    const colorSet = colors[index % colors.length];

    return {
      label: dataset.label || '',
      data: dataset.data,
      backgroundColor: colorSet[0],
      borderColor: colorSet[1],
      borderWidth: 2,
      borderRadius: 8,
      borderSkipped: false
    };
  });

  charts[canvasId] = new Chart(ctx, {
    type: horizontal ? 'bar' : 'bar',
    data: { labels, datasets: chartDatasets },
    options: {
      ...chartDefaults,
      indexAxis: horizontal ? 'y' : 'x',
      plugins: {
        legend: {
          display: showLegend,
          position: 'top'
        }
      },
      scales: {
        x: {
          stacked,
          grid: { display: false }
        },
        y: {
          stacked,
          beginAtZero: true,
          grid: {
            color: 'rgba(0,0,0,0.05)'
          }
        }
      }
    }
  });

  return charts[canvasId];
}

// Line Chart
export function createLineChart({
  canvasId,
  labels = [],
  datasets = [],
  fill = true,
  showLegend = true,
  tension = 0.4
}) {
  destroyChart(canvasId);

  const ctx = getCanvasContext(canvasId);
  const canvas = document.getElementById(canvasId);

  const chartDatasets = datasets.map((dataset, index) => {
    const colors = Object.values(CHART_GRADIENTS);
    const colorSet = colors[index % colors.length];

    // Create gradient fill
    let gradient = null;
    if (fill && canvas) {
      gradient = ctx.createLinearGradient(0, 0, 0, 300);
      gradient.addColorStop(0, colorSet[0] + '40');
      gradient.addColorStop(1, colorSet[1] + '00');
    }

    return {
      label: dataset.label || '',
      data: dataset.data,
      borderColor: colorSet[1],
      backgroundColor: gradient || 'transparent',
      borderWidth: 3,
      tension,
      fill,
      pointRadius: 4,
      pointBackgroundColor: colorSet[1],
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointHoverRadius: 6
    };
  });

  charts[canvasId] = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets: chartDatasets },
    options: {
      ...chartDefaults,
      plugins: {
        legend: {
          display: showLegend,
          position: 'top'
        }
      },
      scales: {
        x: {
          grid: { display: false }
        },
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0,0,0,0.05)'
          }
        }
      },
      interaction: {
        intersect: false,
        mode: 'index'
      }
    }
  });

  return charts[canvasId];
}

// Pie Chart
export function createPieChart({
  canvasId,
  labels = [],
  data = [],
  showLegend = true,
  doughnut = false
}) {
  destroyChart(canvasId);

  const ctx = getCanvasContext(canvasId);

  const colors = Object.values(CHART_GRADIENTS).flat();
  const backgroundColors = labels.map((_, index) =>
    colors[index % colors.length]
  );

  charts[canvasId] = new Chart(ctx, {
    type: doughnut ? 'doughnut' : 'pie',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: backgroundColors,
        borderColor: '#fff',
        borderWidth: 2
      }]
    },
    options: {
      ...chartDefaults,
      plugins: {
        legend: {
          display: showLegend,
          position: 'bottom'
        }
      },
      cutout: doughnut ? '60%' : 0
    }
  });

  return charts[canvasId];
}

// Doughnut Chart
export function createDoughnutChart(options) {
  return createPieChart({ ...options, doughnut: true });
}

// Radar Chart
export function createRadarChart({
  canvasId,
  labels = [],
  datasets = [],
  showLegend = true
}) {
  destroyChart(canvasId);

  const ctx = getCanvasContext(canvasId);

  const chartDatasets = datasets.map((dataset, index) => {
    const colors = Object.values(CHART_GRADIENTS);
    const colorSet = colors[index % colors.length];

    return {
      label: dataset.label || '',
      data: dataset.data,
      borderColor: colorSet[1],
      backgroundColor: colorSet[0] + '40',
      borderWidth: 2,
      pointBackgroundColor: colorSet[1],
      pointBorderColor: '#fff',
      pointBorderWidth: 2
    };
  });

  charts[canvasId] = new Chart(ctx, {
    type: 'radar',
    data: { labels, datasets: chartDatasets },
    options: {
      ...chartDefaults,
      plugins: {
        legend: {
          display: showLegend,
          position: 'top'
        }
      },
      scales: {
        r: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0,0,0,0.05)'
          }
        }
      }
    }
  });

  return charts[canvasId];
}

// Polar Area Chart
export function createPolarAreaChart({
  canvasId,
  labels = [],
  data = [],
  showLegend = true
}) {
  destroyChart(canvasId);

  const ctx = getCanvasContext(canvasId);

  const colors = Object.values(CHART_GRADIENTS).flat();
  const backgroundColors = labels.map((_, index) =>
    colors[index % colors.length]
  );

  charts[canvasId] = new Chart(ctx, {
    type: 'polarArea',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: backgroundColors.map(c => c + 'CC'),
        borderColor: backgroundColors,
        borderWidth: 2
      }]
    },
    options: {
      ...chartDefaults,
      plugins: {
        legend: {
          display: showLegend,
          position: 'right'
        }
      },
      scales: {
        r: {
          beginAtZero: true
        }
      }
    }
  });

  return charts[canvasId];
}

// Dashboard Stats Summary Chart
export function createStatsOverviewChart(canvasId, stats) {
  return createBarChart({
    canvasId,
    labels: ['Forms', 'Polls', 'Responses', 'Votes'],
    datasets: [{
      label: 'Total Count',
      data: [stats.totalForms, stats.totalPolls, stats.totalResponses, stats.totalVotes]
    }],
    horizontal: false
  });
}

// Category Distribution Chart
export function createCategoryDistributionChart(canvasId, categories) {
  const labels = Object.keys(categories);
  const data = Object.values(categories);

  return createDoughnutChart({
    canvasId,
    labels,
    data,
    showLegend: true
  });
}

// Activity Over Time Chart
export function createActivityTimelineChart(canvasId, timelineData) {
  const labels = timelineData.map(d => d.label);
  const responses = timelineData.map(d => d.responses);
  const votes = timelineData.map(d => d.votes);

  return createLineChart({
    canvasId,
    labels,
    datasets: [
      { label: 'Responses', data: responses },
      { label: 'Votes', data: votes }
    ],
    showLegend: true
  });
}

// Poll Results Chart
export function createPollResultsChart(canvasId, results) {
  const labels = results.map(r => r.option.text);
  const data = results.map(r => r.votes);

  return createBarChart({
    canvasId,
    labels,
    datasets: [{ data }],
    horizontal: true,
    showLegend: false
  });
}

// Update Chart Data
export function updateChartData(chartId, newData) {
  const chart = charts[chartId];
  if (!chart) return;

  if (newData.labels) {
    chart.data.labels = newData.labels;
  }

  if (newData.datasets) {
    newData.datasets.forEach((dataset, index) => {
      if (chart.data.datasets[index]) {
        chart.data.datasets[index].data = dataset.data;
      }
    });
  }

  chart.update('active');
}

// Responsive Charts
export function makeChartsResponsive() {
  Object.values(charts).forEach(chart => {
    chart.resize();
  });
}

// Export charts collection
export { charts };

// Clean up all charts
export function destroyAllCharts() {
  Object.keys(charts).forEach(destroyChart);
}
