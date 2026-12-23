<script setup lang="ts">
import VinylDisc from "../../components/vinyl/VinylDisc.vue";
import VinylLatestCollection from "../../components/vinyl/VinylLatestCollection.vue";
import { vinylGenres } from "../../data/vinyl/genres";

definePageMeta({
  layout: "vinyl",
});

useHead({
  title: "Records for Everyday Listening. | Silver UI Lab",
  link: [
    {
      rel: "stylesheet",
      href: "https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@300;400;500&display=swap",
    },
  ],
});

const genres = vinylGenres.map((genre, index) => ({
  number: String(index + 1).padStart(2, "0"),
  name: genre.name,
  english: genre.englishName,
  className: genre.spineClass,
}));
</script>

<template>
  <div class="vinyl-home">
    <div class="vinyl-home__opening">
      <section class="vinyl-hero" aria-labelledby="vinyl-title">
        <VinylDisc class="vinyl-hero__disc" />

        <div class="vinyl-hero__content">
          <h1 id="vinyl-title">Records<br />for Everyday<br />Listening<span>.</span></h1>
          <p>關於音樂、收藏，以及每一次聆聽。</p>
          <a href="#vinyl-shelf" class="vinyl-hero__action">瀏覽收藏 →</a>
        </div>
      </section>

      <div class="vinyl-genres" aria-label="收藏類型">
        <span>華語流行 ・ 台灣獨立 ・ 日本音樂 ・ 西洋流行</span>
        <span>動畫配樂 ・ 當代演奏 ・ 古典 ・ 爵士</span>
      </div>

      <section id="vinyl-shelf" class="vinyl-shelf" aria-labelledby="vinyl-shelf-title">
        <div class="vinyl-shelf__intro">
          <span class="vinyl-shelf__label">THE SHELF</span>
          <h2 id="vinyl-shelf-title">我的黑膠收藏架</h2>
          <p>一個持續累積的私人聲音檔案。</p>
        </div>
        <div class="vinyl-shelf__scroll" role="region" aria-label="收藏類型書背，可橫向捲動" tabindex="0">
          <div class="vinyl-shelf__spines">
            <NuxtLink
              v-for="genre in genres"
              :key="genre.name"
              :to="{ path: '/vinyl-record/shelf', query: { genre: genre.name } }"
              class="vinyl-shelf__spine"
              :class="genre.className"
            >
              <span class="vinyl-shelf__number">{{ genre.number }}</span>
              <span class="vinyl-shelf__title">{{ genre.name }}</span>
              <span class="vinyl-shelf__english">{{ genre.english }}</span>
            </NuxtLink>
          </div>
        </div>
      </section>
    </div>

    <VinylLatestCollection />
  </div>
</template>
