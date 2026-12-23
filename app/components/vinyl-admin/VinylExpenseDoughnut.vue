<script setup lang="ts">
import { ArcElement, Chart as ChartJS, Tooltip, type ChartOptions, type Plugin } from "chart.js";
import { Doughnut, type ChartComponentRef } from "vue-chartjs";

ChartJS.register(ArcElement, Tooltip);

interface ExpenseItem {
  label: string;
  shortLabel: string;
  amount: number;
  color: string;
}

const props = defineProps<{ title: string; total: number; items: ExpenseItem[] }>();
const chartRef = shallowRef<ChartComponentRef<"doughnut"> | null>(null);
const activeIndex = ref<number | null>(null);
const reducedMotion = ref(false);
let motionQuery: MediaQueryList | undefined;

function syncMotion() {
  reducedMotion.value = !!motionQuery?.matches;
}
onMounted(() => {
  motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  syncMotion();
  motionQuery.addEventListener("change", syncMotion);
});
onBeforeUnmount(() => motionQuery?.removeEventListener("change", syncMotion));

// 圖表和列表共用同一個狀態，只有直接操作圖表才顯示提示框。
function activate(index: number | null, pointer?: PointerEvent) {
  const chart = chartRef.value?.chart;
  activeIndex.value = index;
  if (!chart) return;
  const elements = index === null ? [] : [{ datasetIndex: 0, index }];
  chart.setActiveElements(elements);
  chart.tooltip?.setActiveElements(pointer ? elements : [], {
    x: pointer?.offsetX ?? 0,
    y: pointer?.offsetY ?? 0,
  });
  chart.render();
}

function handlePlot(event: PointerEvent) {
  const touch = event.pointerType === "touch";
  if (touch && event.type !== "pointerup") return;
  if (!touch && event.type !== "pointermove") return;
  const chart = chartRef.value?.chart;
  if (!chart) return;
  const index = chart.getElementsAtEventForMode(event, "nearest", { intersect: true }, false)[0]?.index ?? null;
  if (touch && index === activeIndex.value) activate(null);
  else if (index !== activeIndex.value) activate(index, event);
}

function leave(event: PointerEvent) {
  if (event.pointerType !== "touch") activate(null);
}

function toggleRow(index: number) {
  activate(activeIndex.value === index ? null : index);
}

watch(() => props.items, () => activate(null));

const money = (amount: number) => `NT$ ${amount.toLocaleString("zh-TW")}`;
const percent = (amount: number) => `${(amount / props.total * 100).toFixed(1)}%`;
const data = computed(() => ({
  labels: props.items.map(item => item.label),
  datasets: [{
    data: props.items.map(item => item.amount),
    backgroundColor: props.items.map(item => item.color),
    borderColor: "#fbfaf6",
    borderWidth: 2,
    hoverOffset: 10,
    hoverBackgroundColor: props.items.map(item => item.color),
    hoverBorderColor: "#fbfaf6",
  }],
}));
const options = computed<ChartOptions<"doughnut">>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  events: [],
  animation: reducedMotion.value ? false : { duration: 0 },
  transitions: {
    active: { animation: { duration: 400, easing: "easeOutQuart" } },
  },
  cutout: "52%",
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: ({ label, parsed }) => `${label}　${money(parsed)}（${percent(parsed)}）`,
      },
    },
  },
}));

function textColor(hex: string) {
  const channel = (i: number) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2;
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5) > 0.18 ? "#161616" : "#fff";
}

const labels: Plugin<"doughnut"> = {
  id: "vinylExpenseLabels",
  afterDatasetsDraw(chart) {
    const { ctx, width, height } = chart;
    if (!width || !height) return;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    chart.getDatasetMeta(0).data.forEach((arc, index) => {
      const item = props.items[index];
      if (!item || !(arc instanceof ArcElement)) return;
      const { startAngle, endAngle, innerRadius, outerRadius } = arc;
      const angle = (startAngle + endAngle) / 2;
      const center = arc.getCenterPoint(false);
      // 以未位移的切片判斷容納空間，避免浮出時標籤忽然縮小或消失。
      const dx = Math.cos(angle) * (innerRadius + outerRadius) / 2;
      const dy = Math.sin(angle) * (innerRadius + outerRadius) / 2;
      for (let size = 14; size >= 11; size--) {
        ctx.font = `600 ${size}px "Microsoft JhengHei", sans-serif`;
        const w = Math.max(ctx.measureText(item.shortLabel).width, ctx.measureText(percent(item.amount)).width) / 2 + 2;
        const h = size + 2;
        const nearest = Math.hypot(Math.max(0, Math.abs(dx) - w), Math.max(0, Math.abs(dy) - h));
        if (nearest < innerRadius) continue;
        const fits = [-w, w].every(a => [-h, h].every(b => {
          const delta = Math.atan2(dy + b, dx + a) - angle;
          return Math.hypot(dx + a, dy + b) <= outerRadius &&
            Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta))) <= (endAngle - startAngle) / 2;
        }));
        if (fits) {
          ctx.fillStyle = textColor(item.color);
          ctx.fillText(item.shortLabel, center.x, center.y - h / 2);
          ctx.fillText(percent(item.amount), center.x, center.y + h / 2);
          return;
        }
      }
    });
    ctx.restore();
  },
};
</script>

<template>
  <article class="vinyl-expense">
    <h3>{{ title }}</h3>
    <div v-if="total > 0" class="vinyl-expense__body">
      <div class="vinyl-expense__plot" @pointermove="handlePlot" @pointerup="handlePlot" @pointerleave="leave">
        <Doughnut ref="chartRef" :data="data" :options="options" :plugins="[labels]" role="img" :aria-label="title + '占比'" />
        <div class="vinyl-expense__total">
          總支出
          <strong :style="{ fontSize: Math.min(7, 82 / money(total).length) + 'cqw' }">{{ money(total) }}</strong>
        </div>
      </div>
      <ul>
        <li
          v-for="(item, index) in items" :key="item.label"
          @pointerenter="$event.pointerType !== 'touch' && activate(index)"
          @pointerleave="leave"
        >
          <button
            type="button"
            :aria-pressed="activeIndex === index"
            :style="{ '--slice-color': item.color }"
            @pointerup="$event.pointerType === 'touch' && toggleRow(index)"
            @click="$event.detail === 0 && toggleRow(index)"
            @blur="activeIndex === index && activate(null)"
            @keydown.esc="activate(null)"
          >
            <i aria-hidden="true"></i>
            <span>{{ item.label }}</span>
            <span>{{ money(item.amount) }}</span>
            <span>{{ percent(item.amount) }}</span>
          </button>
        </li>
      </ul>
    </div>
    <p v-else class="vinyl-admin__state">尚無可統計的支出。</p>
  </article>
</template>
