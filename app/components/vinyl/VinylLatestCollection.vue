<script setup lang="ts">
import type { VinylNewestRecord } from "../../../shared/types/vinyl";

const { data: newestRecords, status, error, refresh } = await useFetch<VinylNewestRecord[]>("/api/vinyl/newest", {
  default: () => [],
});

const featuredRecord = computed(() => newestRecords.value?.[0] ?? null);
const recentRecords = computed(() => newestRecords.value?.slice(1) ?? []);
</script>

<template>
  <section class="vinyl-latest" aria-labelledby="vinyl-latest-title">
    <div class="vinyl-latest__inner">
      <header class="vinyl-latest__heading">
        <div>
          <p class="vinyl-latest__eyebrow">LATEST COLLECTION</p>
          <h2 id="vinyl-latest-title">最新收藏</h2>
        </div>
        <p class="vinyl-latest__intro">最近購入的唱片與聲音。</p>
      </header>

      <div v-if="status === 'pending'" class="vinyl-latest__state" role="status">正在載入最新收藏…</div>
      <div v-else-if="error" class="vinyl-latest__state" role="alert">
        <p>最新收藏暫時無法載入。</p>
        <button type="button" @click="refresh()">重試</button>
      </div>
      <div v-else-if="!featuredRecord" class="vinyl-latest__state">目前還沒有收藏資料。</div>

      <div v-else class="vinyl-latest__columns">
        <article class="vinyl-latest__featured">
          <div class="vinyl-latest__cover vinyl-latest__cover--featured">
            <img :src="featuredRecord.coverSrc" :alt="`${featuredRecord.title} 專輯封面`" width="800" height="800" />
          </div>
          <p class="vinyl-latest__section-label">FEATURED RECORD</p>
          <h3>{{ featuredRecord.title }}</h3>
          <p class="vinyl-latest__artist">{{ featuredRecord.artists.join(" / ") }}</p>
          <p class="vinyl-latest__meta">{{ featuredRecord.year }} <span aria-hidden="true">／</span> {{ featuredRecord.genres.join(" / ") }}</p>
          <p v-if="featuredRecord.note" class="vinyl-latest__note">{{ featuredRecord.note }}</p>
        </article>

        <div v-if="recentRecords.length" class="vinyl-latest__recent">
          <div class="vinyl-latest__recent-heading">
            <h3>RECENT ADDITIONS</h3>
            <span>01 — {{ String(recentRecords.length).padStart(2, "0") }}</span>
          </div>

          <ol class="vinyl-latest__list">
            <li v-for="record in recentRecords" :key="record.id" class="vinyl-latest__item">
              <div class="vinyl-latest__cover vinyl-latest__cover--small">
                <img :src="record.coverSrc" :alt="`${record.title} 專輯封面`" width="400" height="400" loading="lazy" />
              </div>
              <div class="vinyl-latest__item-copy">
                <time :datetime="record.purchaseDate">{{ record.purchaseDate }}</time>
                <h4>{{ record.title }}</h4>
                <p class="vinyl-latest__artist">{{ record.artists.join(" / ") }}</p>
                <p class="vinyl-latest__meta">{{ record.year }} <span aria-hidden="true">／</span> {{ record.genres.join(" / ") }}</p>
              </div>
            </li>
          </ol>

          <NuxtLink to="/vinyl-record/shelf" class="vinyl-latest__view-all">
            <span>瀏覽所有收藏</span>
            <span>VIEW ALL RECORDS</span>
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>
