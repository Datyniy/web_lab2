import { isAdmin } from './authState.js';

let chartInstance = null;
let currentProducts = [];

export function initChart() {
  let canvas = document.getElementById('myChart');
  let chartTypeSelect = document.getElementById('chart-type-select');
  let chartDataSelect = document.getElementById('chart-data-select');
  const chartsSection = document.getElementById('charts');

  if (!canvas || !chartTypeSelect || !chartDataSelect) {
    return;
  }

  if (chartsSection) {
    const applyVisibility = () => {
      chartsSection.hidden = !isAdmin();
    };
    applyVisibility();
    document.addEventListener('authChanged', applyVisibility);
  }

  chartTypeSelect.addEventListener('change', function () {
    updateChart();
  });

  chartDataSelect.addEventListener('change', function () {
    updateChart();
  });

  document.addEventListener('productsFiltered', function (event) {
    if (event && event.detail && event.detail.products) {
      currentProducts = event.detail.products;
    } else {
      currentProducts = [];
    }

    updateChart();
  });

  updateChart();
}

function updateChart() {
  let canvas = document.getElementById('myChart');
  let chartTypeSelect = document.getElementById('chart-type-select');
  let chartDataSelect = document.getElementById('chart-data-select');

  if (!canvas || !chartTypeSelect || !chartDataSelect) {
    return;
  }

  let type = chartTypeSelect.value;
  let dataType = chartDataSelect.value;

  if (!type) {
    type = 'bar';
  }

  if (!dataType) {
    dataType = 'category';
  }

  let chartData = getChartData(currentProducts, dataType);

  let config = {
    type: type,
    data: {
      labels: chartData.labels,
      datasets: [
        {
          label: chartData.label,
          data: chartData.values,
          backgroundColor: chartData.backgroundColor,
          borderColor: chartData.borderColor,
          borderWidth: 1,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        },
        title: {
          display: true,
          text: chartData.title
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0
          }
        }
      }
    }
  };

  if (type === 'line') {
    config.data.datasets[0].fill = true;
  }

  if (type === 'pie') {
    delete config.options.scales;
  }

  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(canvas, config);
}

function getChartData(products, dataType) {
  let groups = {};

  if (!products || products.length === 0) {
    return {
      labels: [],
      values: [],
      label: 'Кількість',
      title: 'Немає даних для побудови графіка',
      backgroundColor: [],
      borderColor: []
    };
  }

  for (let i = 0; i < products.length; i++) {
    let item = products[i];
    let name = '';

    if (dataType === 'category') {
      if (item.category) {
        name = item.category;
      } else {
        name = 'Невідомо';
      }
    } else if (dataType === 'type') {
      if (item.type) {
        name = item.type;
      } else {
        name = 'Невідомо';
      }
    } else if (dataType === 'stock') {
      if (item.inStock) {
        name = 'В наявності';
      } else {
        name = 'Немає в наявності';
      }
    } else if (dataType === 'popularity') {
      name = item.name || 'Товар';
    } else {
      name = 'Невідомо';
    }

    const value = dataType === 'popularity' ? Number(item.popularity || 0) : 1;

    if (groups[name]) {
      groups[name] = groups[name] + value;
    } else {
      groups[name] = value;
    }
  }

  let labels = Object.keys(groups);
  let values = Object.values(groups);
  let colors = generateColors(labels.length);

  let title = 'Графік';

  if (dataType === 'category') {
    title = 'Популярність пропозицій за категоріями';
  } else if (dataType === 'type') {
    title = 'Популярність пропозицій за типами товарів';
  } else if (dataType === 'stock') {
    title = 'Популярність пропозицій за наявністю';
  } else if (dataType === 'popularity') {
    title = 'Популярність товарів (за кількістю виборів)';
  }

  return {
    labels: labels,
    values: values,
    label: 'Кількість пропозицій',
    title: title,
    backgroundColor: colors.background,
    borderColor: colors.border
  };
}

function generateColors(count) {
  let baseColors = [
    'rgba(54, 162, 235, 0.6)',
    'rgba(255, 99, 132, 0.6)',
    'rgba(255, 206, 86, 0.6)',
    'rgba(75, 192, 192, 0.6)',
    'rgba(153, 102, 255, 0.6)',
    'rgba(255, 159, 64, 0.6)',
    'rgba(201, 203, 207, 0.6)'
  ];

  let background = [];
  let border = [];

  for (let i = 0; i < count; i++) {
    let color = baseColors[i % baseColors.length];
    background.push(color);
    border.push(color.replace('0.6', '1'));
  }

  return {
    background: background,
    border: border
  };
}