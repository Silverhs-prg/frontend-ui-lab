<script setup lang="ts">
import type { VinylCatalogRecord } from "../../../../shared/types/vinyl";
import VinylCatalog from "../../../components/vinyl/VinylCatalog.vue";
import { vinylGenres } from "../../../data/vinyl/genres";

definePageMeta({
  layout: "vinyl-shelf",
});

useHead({
  title: "黑膠收藏 | 收藏架 | Silver UI Lab",
});

const route = useRoute();
const selectedGenre = computed(() => vinylGenres.find((genre) => genre.name === route.query.genre)?.name);
const { data: records, status, error, refresh } = await useFetch<VinylCatalogRecord[]>("/api/vinyl/catalog", {
  default: () => [],
});

const filteredRecords = computed(() => {
  const genre = selectedGenre.value;
  return genre ? records.value.filter((record) => record.genres.includes(genre)) : records.value;
});
</script>

<template>
  <div class="vinyl-browse">
    <header class="vinyl-browse__heading">
      <div>
        <p class="vinyl-browse__eyebrow">BROWSE</p>
        <h1>黑膠收藏</h1>
      </div>
      <p class="vinyl-browse__intro">
        關於音樂、收藏，以及每一次聆聽。
        <span>TAIWAN / JAPAN / BEYOND</span>
      </p>
    </header>

    <nav class="vinyl-browse__filters" aria-label="依音樂類型瀏覽">
      <NuxtLink to="/vinyl-record/shelf" :aria-current-value="!selectedGenre ? 'true' : 'false'">全部</NuxtLink>
      <NuxtLink
        v-for="genre in vinylGenres"
        :key="genre.name"
        :to="{ path: '/vinyl-record/shelf', query: { genre: genre.name } }"
        :aria-current-value="selectedGenre === genre.name ? 'true' : 'false'"
      >
        {{ genre.name }}
      </NuxtLink>
    </nav>

    <div v-if="status === 'pending'" class="vinyl-catalog__state" role="status">正在載入黑膠收藏…</div>
    <div v-else-if="error" class="vinyl-catalog__state" role="alert">
      <p>黑膠收藏暫時無法載入。</p>
      <button type="button" @click="refresh()">重試</button>
    </div>
    <VinylCatalog v-else :records="filteredRecords" :total-count="records.length" />
  </div>
</template>
