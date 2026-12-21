<script setup lang="ts">
import { vinylGenres } from '../../data/vinyl/genres';

definePageMeta({ layout: "vinyl-admin", middleware: "vinyl-admin" });
useHead({ title: "音樂類型總覽 | VR Admin" });

const { data: records, status, error, refresh } = await useVinylRecords();
const rows = computed(() => vinylGenres.map(genre => ({
  ...genre,
  count: (records.value ?? []).filter(record => record.genres.includes(genre.name)).length,
})));
</script>

<template>
  <div class="vinyl-admin__page">
    <div class="vinyl-admin__page-heading"><h1>音樂類型總覽</h1></div>
    <p v-if="status === 'pending'" class="vinyl-admin__state" role="status">正在載入唱片分類…</p>
    <div v-else-if="error" class="vinyl-admin__state" role="alert">無法讀取唱片資料。<button type="button" @click="refresh()">重試</button></div>
    <div v-else class="vinyl-admin__table-wrap">
      <table><thead><tr><th>中文名稱</th><th>英文名稱</th><th>唱片數量</th><th>操作</th></tr></thead><tbody>
        <tr v-for="genre in rows" :key="genre.name">
          <td class="vinyl-admin__title-cell">{{ genre.name }}</td><td>{{ genre.englishName }}</td><td>{{ genre.count }} 張</td>
          <td><NuxtLink class="vinyl-admin__text-link" :to="{ path: '/vinyl-admin/records', query: { genre: genre.name } }">查看唱片</NuxtLink></td>
        </tr>
      </tbody></table>
    </div>
  </div>
</template>
