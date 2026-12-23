<script setup lang="ts">
import type { VinylCatalogRecord } from "../../../shared/types/vinyl";

defineProps<{
  records: VinylCatalogRecord[];
  totalCount: number;
}>();

const failedCovers = ref(new Set<string>());
</script>

<template>
  <section class="vinyl-catalog" aria-labelledby="vinyl-catalog-title">
    <header class="vinyl-catalog__heading">
      <h2 id="vinyl-catalog-title">CATALOG 目錄</h2>
      <span class="vinyl-catalog__count" aria-live="polite">{{ records.length }} / {{ totalCount }} <span>RECORDS</span></span>
    </header>

    <p v-if="!records.length" class="vinyl-catalog__state" role="status">
      {{ totalCount ? "此類型目前還沒有收藏。" : "目前還沒有收藏資料。" }}
    </p>
    <ol v-else class="vinyl-catalog__list">
      <li v-for="(record, index) in records" :key="record.id" class="vinyl-catalog__item">
        <span class="vinyl-catalog__number">{{ String(index + 1).padStart(2, "0") }}</span>
        <div class="vinyl-catalog__cover">
          <img
            v-if="record.coverSrc && !failedCovers.has(record.coverSrc)"
            :src="record.coverSrc"
            :alt="`${record.title} 專輯封面`"
            loading="lazy"
            @error="failedCovers.add(record.coverSrc)"
          />
          <span v-else>暫無封面</span>
        </div>
        <div class="vinyl-catalog__info">
          <h3>{{ record.title }}</h3>
          <p class="vinyl-catalog__meta">{{ record.artists.join(" / ") }} · {{ record.genres.join(" / ") }} · {{ record.year }}</p>
          <p v-if="record.note" class="vinyl-catalog__note">{{ record.note }}</p>
        </div>
      </li>
    </ol>
  </section>
</template>
