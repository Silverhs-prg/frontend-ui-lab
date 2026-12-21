<script setup lang="ts">
import type { VinylAdminRecord } from '../../../shared/types/vinyl';
import { vinylGenres } from '../../data/vinyl/genres';
import VinylRecordFormModal from '../../components/vinyl-admin/VinylRecordFormModal.vue';

definePageMeta({ layout: "vinyl-admin", middleware: "vinyl-admin" });
useHead({ title: "唱片管理 | VR Admin" });

const route = useRoute();
const unauthorized = useVinylUnauthorized();
const { data: records, status, error, refresh } = await useVinylRecords();
const formModal = ref<InstanceType<typeof VinylRecordFormModal> | null>(null);
const search = ref("");
const genreFilter = ref(typeof route.query.genre === "string" ? route.query.genre : "");
const busy = ref(false);
const notice = ref("");
const failure = ref("");

watch(() => route.query.genre, value => { genreFilter.value = typeof value === "string" ? value : ""; });

const genreOptions = computed(() => {
  const names = new Set<string>(vinylGenres.map(genre => genre.name));
  for (const record of records.value ?? []) for (const genre of record.genres) names.add(genre);
  return [...names];
});
const filtered = computed(() => (records.value ?? []).filter(record => {
  const query = search.value.trim().toLocaleLowerCase();
  return (!query || record.title.toLocaleLowerCase().includes(query) || record.artists.some(artist => artist.toLocaleLowerCase().includes(query)))
    && (!genreFilter.value || record.genres.includes(genreFilter.value));
}));
const money = (amount: number | null) => amount === null ? "—" : `NT$ ${new Intl.NumberFormat("zh-TW").format(amount)}`;

async function saved(message: string) { notice.value = message; failure.value = ""; await refresh(); }
async function remove(record: VinylAdminRecord) {
  if (busy.value || !confirm(`確定刪除「${record.title}」？`)) return;
  busy.value = true;
  notice.value = "";
  failure.value = "";
  try { await $fetch(`/api/vinyl/records/${record.id}`, { method: "DELETE" }); notice.value = "唱片已刪除。"; await refresh(); }
  catch (error) {
    if (await unauthorized(error)) return;
    failure.value = "刪除失敗，請稍後重試。";
  }
  finally { busy.value = false; }
}
</script>

<template>
  <div class="vinyl-admin__page">
    <div class="vinyl-admin__page-heading"><h1>唱片管理</h1></div>
    <div class="vinyl-admin__toolbar">
      <label>搜尋專輯或演出者<input v-model="search" type="search" placeholder="輸入名稱" /></label>
      <label>音樂類型<select v-model="genreFilter"><option value="">全部類型</option><option v-for="genre in genreOptions" :key="genre" :value="genre">{{ genre }}</option></select></label>
      <button class="vinyl-admin__primary" type="button" @click="formModal?.open()">新增唱片</button>
    </div>
    <p v-if="notice" class="vinyl-admin__notice" role="status">{{ notice }}</p>
    <p v-if="failure" class="vinyl-admin__error" role="alert">{{ failure }}</p>
    <p v-if="status === 'pending'" class="vinyl-admin__state" role="status">正在載入唱片…</p>
    <div v-else-if="error" class="vinyl-admin__state" role="alert">無法讀取唱片資料。<button type="button" @click="refresh()">重試</button></div>
    <template v-else>
      <div class="vinyl-admin__list-meta">顯示 {{ filtered.length }} 筆，共 {{ records?.length ?? 0 }} 筆</div>
      <p v-if="!filtered.length" class="vinyl-admin__state">{{ records?.length ? '沒有符合條件的唱片。' : '尚無唱片，請新增第一張唱片。' }}</p>
      <div v-else class="vinyl-admin__table-wrap"><table><thead><tr><th>ID</th><th>封面</th><th>專輯名稱</th><th>演出者</th><th>發行年份</th><th>音樂類型</th><th>購入日期</th><th>購入價格</th><th>操作</th></tr></thead><tbody>
        <tr v-for="record in filtered" :key="record.id">
          <td>{{ record.id }}</td><td><img v-if="record.coverSrc" class="vinyl-admin__thumb" :src="record.coverSrc" :alt="`${record.title} 封面`" /></td>
          <td class="vinyl-admin__title-cell">{{ record.title }}</td><td>{{ record.artists.join(' / ') }}</td><td>{{ record.year }}</td>
          <td><div class="vinyl-admin__tags"><span v-for="genre in record.genres" :key="genre">{{ genre }}</span></div></td>
          <td>{{ record.purchaseDate ?? '—' }}</td><td>{{ money(record.purchasePrice) }}</td>
          <td class="vinyl-admin__actions"><button type="button" :disabled="busy" @click="formModal?.open(record)">編輯</button><button type="button" :disabled="busy" @click="remove(record)">刪除</button></td>
        </tr>
      </tbody></table></div>
    </template>
    <VinylRecordFormModal ref="formModal" @saved="saved" />
  </div>
</template>
