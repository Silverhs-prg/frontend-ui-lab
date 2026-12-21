<script setup lang="ts">

definePageMeta({ layout: "vinyl-admin", middleware: "vinyl-admin" });
useHead({ title: "年度收藏支出 | VR Admin" });

const { data: records, status, error, refresh } = await useVinylRecords();
const years = computed(() => Array.from({ length: 4 }, (_, index) => new Date().getFullYear() - index));
const summaries = computed(() => years.value.map(year => {
  const purchased = (records.value ?? []).filter(record => record.purchaseDate?.slice(0, 4) === String(year));
  return { year, count: purchased.length, total: purchased.reduce((sum, record) => sum + (record.purchasePrice ?? 0), 0) };
}));
const money = (amount: number) => `NT$ ${new Intl.NumberFormat("zh-TW").format(amount)}`;
</script>

<template>
  <div class="vinyl-admin__page">
    <div class="vinyl-admin__page-heading"><div><h1>年度收藏支出</h1><p>依購入日期統計最近四年的唱片收藏。</p></div></div>
    <p v-if="status === 'pending'" class="vinyl-admin__state" role="status">正在載入收藏資料…</p>
    <div v-else-if="error" class="vinyl-admin__state" role="alert">無法讀取收藏資料。<button type="button" @click="refresh()">重試</button></div>
    <div v-else class="vinyl-admin__stats">
      <article v-for="summary in summaries" :key="summary.year" class="vinyl-admin__stat" :class="{ 'vinyl-admin__stat--current': summary.year === years[0] }">
        <h2>{{ summary.year }} 年</h2>
        <p class="vinyl-admin__stat-amount">{{ money(summary.total) }}</p>
        <p>購入 {{ summary.count }} 張唱片</p>
      </article>
    </div>
    <p class="vinyl-admin__footnote">未填購入日期的唱片不列入統計；未填價格仍計入張數。</p>
  </div>
</template>
