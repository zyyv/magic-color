<script lang='ts' setup>
import type { ColorType, ThemeMetas } from 'magic-color'
import {
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js'
import { Magicolor } from 'magic-color'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { isDark } from '../../composables/dark'

const props = defineProps<{
  colors: ThemeMetas
  type: ColorType
}>()

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  LineController,
)

const chartRef = ref<HTMLCanvasElement | null>(null)

let chart: Chart | null = null

const CHANNEL_MAP: Record<string, string[]> = {
  rgb: ['Red', 'Green', 'Blue'],
  hsl: ['Hue', 'Saturation', 'Lightness'],
  hsb: ['Hue', 'Saturation', 'Brightness'],
  lab: ['Lightness', 'A', 'B'],
  lch: ['Lightness', 'Chroma', 'Hue'],
  oklab: ['Lightness', 'A', 'B'],
  oklch: ['Lightness', 'Chroma', 'Hue'],
}

function getLabels(type: ColorType) {
  if (type === 'hex' || type === 'keyword')
    return CHANNEL_MAP.rgb
  return CHANNEL_MAP[type] || ['C1', 'C2', 'C3']
}

function getData(colors: ThemeMetas, type: ColorType, index: number) {
  const targetType = (type === 'hex' || type === 'keyword')
    ? 'rgb'
    : type
  return Object.values(colors).map((c) => {
    const val = new Magicolor(c).value(targetType, false)
    return Array.isArray(val)
      ? val[index]
      : 0
  })
}

const defaultConfig = {
  tension: 0.3,
  pointBorderWidth: 2,
}

function updateChart() {
  if (!chart)
    return

  const labels = getLabels(props.type)

  chart.data.datasets.forEach((dataset, i) => {
    dataset.label = labels[i]
    dataset.data = getData(props.colors, props.type, i)
    dataset.borderColor = props.colors[i === 0
      ? 300
      : i === 1
        ? 500
        : 700]
    dataset.backgroundColor = props.colors[i === 0
      ? 300
      : i === 1
        ? 500
        : 700]
  })
  const labelColor = isDark.value ? '#aaa' : '#68776c'
  const gridColor = isDark.value ? '#ffffff12' : '#18302412'
  if (chart.options.plugins?.legend?.labels)
    chart.options.plugins.legend.labels.color = labelColor
  for (const axis of Object.values(chart.options.scales || {})) {
    if (!axis)
      continue
    if (axis.ticks)
      axis.ticks.color = labelColor
    if (axis.grid)
      axis.grid.color = gridColor
  }
  chart.update()
}

watch(() => [props.colors, props.type], () => {
  updateChart()
}, { deep: true })
watch(isDark, updateChart)

onMounted(() => {
  if (chartRef.value) {
    const labels = getLabels(props.type)

    chart = new Chart(chartRef.value, {
      type: 'line',
      data: {
        labels: [
          50,
          100,
          200,
          300,
          400,
          500,
          600,
          700,
          800,
          900,
          950,
        ],
        datasets: [
          {
            label: labels[0],
            data: getData(props.colors, props.type, 0),
            fill: false,
            borderColor: props.colors[300],
            backgroundColor: props.colors[300],
            cubicInterpolationMode: 'default',
            tension: defaultConfig.tension,
            pointBorderWidth: defaultConfig.pointBorderWidth,
          },
          {
            label: labels[1],
            data: getData(props.colors, props.type, 1),
            fill: false,
            borderColor: props.colors[500],
            backgroundColor: props.colors[500],
            pointBorderWidth: defaultConfig.pointBorderWidth,
            tension: defaultConfig.tension,
          },
          {
            label: labels[2],
            data: getData(props.colors, props.type, 2),
            fill: false,
            borderColor: props.colors[700],
            backgroundColor: props.colors[700],
            tension: defaultConfig.tension,
            pointBorderWidth: defaultConfig.pointBorderWidth,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: true,
            labels: {
              color: isDark.value ? '#aaa' : '#68776c',
            },
          },
        },
        scales: {
          x: {
            ticks: {
              color: isDark.value ? '#aaa' : '#68776c',
            },
            grid: {
              color: isDark.value ? '#ffffff12' : '#18302412',
            },
          },
          y: {
            ticks: {
              color: isDark.value ? '#aaa' : '#68776c',
            },
            grid: {
              color: isDark.value ? '#ffffff12' : '#18302412',
            },
          },
        },
        interaction: {
          intersect: false,
        },
      },
    })
  }
})

onUnmounted(() => {
  chart?.destroy()
  chart = null
})
</script>

<template>
  <div class="chart-wrap">
    <canvas ref="chartRef" />
  </div>
</template>

<style scoped>
.chart-wrap { width: min(100%, 760px); margin: auto; }
</style>
