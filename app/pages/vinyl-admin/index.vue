<script setup lang="ts">
import VinylExpenseDoughnut from "../../components/vinyl-admin/VinylExpenseDoughnut.vue";
import { vinylGenres } from "../../data/vinyl/genres";

interface AnnualSummary {
  year: number;
  count: number;
  total: number;
  covers: { id: number; title: string; coverSrc: string; purchaseDate: string }[];
}

definePageMeta({ layout: "vinyl-admin", middleware: "vinyl-admin" });
useHead({ title: "年度收藏支出 | VR Admin" });

const { data: records, status, error, refresh } = await useVinylRecords();
const currentYear = new Date().getFullYear();
const datedRecords = computed(() => (records.value ?? []).filter(
  (record): record is typeof record & { purchaseDate: string } => !!record.purchaseDate,
));
const summaries = computed(() => {
  const byYear = new Map<number, AnnualSummary>();

  for (const record of datedRecords.value) {
    const year = Number(record.purchaseDate.slice(0, 4));
    const summary: AnnualSummary = byYear.get(year) ?? { year, count: 0, total: 0, covers: [] };
    summary.count += 1;
    summary.total += record.purchasePrice ?? 0;
    if (record.coverSrc) {
      const { id, title, coverSrc, purchaseDate } = record;
      summary.covers.push({ id, title, coverSrc, purchaseDate });
    }
    byYear.set(year, summary);
  }

  for (const summary of byYear.values()) {
    summary.covers.sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate));
  }

  return Array.from(byYear.values()).sort((a, b) => b.year - a.year);
});

const yearColors = ["#a43d38", "#c98262", "#c5a46d", "#777b68", "#526b75", "#895970", "#a09a8e"];
const genreColors: Record<typeof vinylGenres[number]["name"], string> = {
  華語流行音樂: "#eee4ce",
  台灣獨立音樂: "#a43d38",
  日本流行音樂: "#777b68",
  西洋流行音樂: "#e0a19d",
  動畫配樂: "#d6d1c7",
  當代演奏音樂: "#475c50",
  古典樂: "#c5a46d",
  爵士樂: "#6d3039",
};
const totalExpense = computed(() => summaries.value.reduce((sum, row) => sum + row.total, 0));
const annualExpense = computed(() => summaries.value.filter(row => row.total > 0).map((row, index) => ({
  label: `${row.year} 年`,
  shortLabel: String(row.year),
  amount: row.total,
  color: yearColors[index % yearColors.length]!,
})));
const genreExpense = computed(() => {
  const amounts = new Map<string, number>();
  for (const record of datedRecords.value) {
    if (!record.purchasePrice) continue;
    const genre = record.genres[0] || "未分類";
    amounts.set(genre, (amounts.get(genre) ?? 0) + record.purchasePrice);
  }
  return Array.from(amounts, ([label, amount]) => {
    const genre = vinylGenres.find(item => item.name === label);
    return {
      label,
      shortLabel: label.replace(/音樂$/, "").slice(0, 4),
      amount,
      color: genre ? genreColors[genre.name] : "#596675",
    };
  }).sort((a, b) => b.amount - a.amount);
});
const money = (amount: number) => `NT$ ${new Intl.NumberFormat("zh-TW").format(amount)}`;
</script>

<template>
  <div class="vinyl-admin__page">
    <div class="vinyl-admin__page-heading"><div><h1>年度收藏支出</h1><p>依購入日期統計各年度的收藏張數與支出。</p></div></div>
    <p v-if="status === 'pending'" class="vinyl-admin__state" role="status">正在載入收藏資料…</p>
    <div v-else-if="error" class="vinyl-admin__state" role="alert">無法讀取收藏資料。<button type="button" @click="refresh()">重試</button></div>
    <p v-else-if="!summaries.length" class="vinyl-admin__state">尚無已填寫購入日期的唱片。</p>
    <div v-else class="vinyl-admin__stats">
      <article v-for="summary in summaries" :key="summary.year" class="vinyl-admin__stat" :class="{ 'vinyl-admin__stat--current': summary.year === currentYear }">
        <div class="vinyl-admin__stat-heading">
          <h2>{{ summary.year }} 年</h2>
          <div class="vinyl-admin__tags"><span>{{ summary.count }} 張</span></div>
        </div>
        <p class="vinyl-admin__stat-amount">{{ money(summary.total) }}</p>
        <div class="vinyl-admin__stat-covers">
          <img
            v-for="cover in summary.covers"
            :key="cover.id"
            :src="cover.coverSrc"
            :alt="`${cover.title} 封面`"
            :title="cover.title"
          />
        </div>
      </article>
    </div>
    <p class="vinyl-admin__footnote">未填購入日期的唱片不列入統計；未填價格仍計入張數。</p>
    <section v-if="status === 'success'" class="vinyl-admin__expenses" aria-labelledby="expense-heading">
      <h2 id="expense-heading">收藏支出統計</h2>
      <p>檢視歷年收藏支出與各音樂類型的消費占比。</p>
      <div class="vinyl-admin__expense-grid">
        <VinylExpenseDoughnut title="各年度花費" :total="totalExpense" :items="annualExpense" />
        <VinylExpenseDoughnut title="各類型花費" :total="totalExpense" :items="genreExpense" />
      </div>
      <p class="vinyl-admin__footnote">每張唱片的支出全額計入第一個音樂類型。</p>
    </section>
  </div>
</template>
