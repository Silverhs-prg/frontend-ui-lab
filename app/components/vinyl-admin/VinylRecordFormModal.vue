<script setup lang="ts">
import type { VinylAdminRecord, VinylCoverUploadResult, VinylRecordInput } from '../../../shared/types/vinyl';
import { vinylGenres } from '../../data/vinyl/genres';

const emit = defineEmits<{ saved: [message: string] }>();
const unauthorized = useVinylUnauthorized();
const dialog = ref<HTMLDialogElement | null>(null);
const editing = ref<VinylAdminRecord | null>(null);
const busy = ref(false);
const failure = ref("");
const artistsText = ref("");
const coverFile = ref<File | null>(null);
const coverPreview = ref("");
const form = reactive<VinylRecordInput>({
  title: "", artists: [], year: new Date().getFullYear(), genres: [], coverPath: "",
  purchaseDate: null, purchasePrice: null, note: null,
});
const genreOptions = computed(() => {
  const names = new Set<string>(vinylGenres.map(genre => genre.name));
  for (const genre of editing.value?.genres ?? []) names.add(genre);
  return [...names];
});

function clearPreview() {
  if (coverPreview.value.startsWith("blob:")) URL.revokeObjectURL(coverPreview.value);
  coverPreview.value = "";
}
onBeforeUnmount(clearPreview);

function open(record?: VinylAdminRecord) {
  editing.value = record ?? null;
  Object.assign(form, record ? {
    title: record.title, artists: [...record.artists], year: record.year, genres: [...record.genres],
    coverPath: record.coverPath, purchaseDate: record.purchaseDate, purchasePrice: record.purchasePrice, note: record.note,
  } : {
    title: "", artists: [], year: new Date().getFullYear(), genres: [], coverPath: "",
    purchaseDate: null, purchasePrice: null, note: null,
  });
  artistsText.value = record?.artists.join("、") ?? "";
  coverFile.value = null;
  clearPreview();
  coverPreview.value = record?.coverSrc ?? "";
  failure.value = "";
  dialog.value?.showModal();
}
defineExpose({ open });

function chooseCover(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0] ?? null;
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
    failure.value = "請選擇 5 MB 以內的 JPEG、PNG 或 WebP 圖片。";
    input.value = "";
    return;
  }
  clearPreview();
  coverFile.value = file;
  coverPreview.value = URL.createObjectURL(file);
  failure.value = "";
}

async function save() {
  if (busy.value) return;
  const artists = artistsText.value.split(/[、,，]/).map(value => value.trim()).filter(Boolean);
  if (!artists.length || !form.genres.length || (!form.coverPath && !coverFile.value)) {
    failure.value = "請填寫演出者、選擇音樂類型並上傳封面。";
    return;
  }
  busy.value = true;
  failure.value = "";
  let createdId: number | null = null;
  let uploaded: VinylCoverUploadResult | null = null;
  try {
    const input = {
      ...form, artists,
      purchaseDate: form.purchaseDate || null,
      purchasePrice: Number.isSafeInteger(form.purchasePrice) ? form.purchasePrice : null,
    };
    let recordId = editing.value?.id;
    if (!recordId) {
      const created = await $fetch<VinylAdminRecord>("/api/vinyl/records", {
        method: "POST", body: { ...input, coverPath: null },
      });
      createdId = created.id;
      recordId = created.id;
    }
    if (coverFile.value) {
      const body = new FormData();
      body.append("file", coverFile.value);
      body.append("title", form.title.trim());
      body.append("recordId", String(recordId));
      uploaded = await $fetch<VinylCoverUploadResult>("/api/vinyl/covers", { method: "POST", body });
      input.coverPath = uploaded.path;
    }
    await $fetch(`/api/vinyl/records/${recordId}`, { method: "PUT", body: input });
    coverFile.value = null;
    dialog.value?.close();
    emit("saved", editing.value ? "唱片已更新。" : "唱片已新增。");
  } catch (error) {
    if (await unauthorized(error)) return;
    let cleanupFailed = false;
    if (createdId !== null) {
      try { await $fetch(`/api/vinyl/records/${createdId}`, { method: "DELETE" }); }
      catch (cleanupError) {
        if (await unauthorized(cleanupError)) return;
        cleanupFailed = true;
      }
    } else if (uploaded) {
      form.coverPath = uploaded.path;
      coverFile.value = null;
      clearPreview();
      coverPreview.value = uploaded.url;
    }
    const message = (error as { data?: { statusMessage?: string } }).data?.statusMessage ?? "儲存失敗，請稍後重試。";
    failure.value = cleanupFailed ? `${message}；暫存唱片 #${createdId} 未能清除，請檢查列表。` : message;
  } finally { busy.value = false; }
}
</script>

<template>
  <dialog ref="dialog" class="vinyl-admin__dialog vinyl-admin__dialog--wide" @cancel="busy && $event.preventDefault()" @close="clearPreview">
    <form @submit.prevent="save">
      <div class="vinyl-admin__dialog-heading"><h2>{{ editing ? '編輯唱片' : '新增唱片' }}</h2><button type="button" :disabled="busy" aria-label="關閉" @click="dialog?.close()">×</button></div>
      <div class="vinyl-admin__fields vinyl-admin__fields--two">
        <label>專輯名稱<input v-model.trim="form.title" required maxlength="200" /></label>
        <label>演出者（以逗號或頓號分隔）<input v-model="artistsText" required /></label>
        <label>發行年份<input v-model.number="form.year" type="number" min="1900" :max="new Date().getFullYear() + 1" required /></label>
        <label>購入日期<input v-model="form.purchaseDate" type="date" /></label>
        <label>購入價格（NT$）<input v-model.number="form.purchasePrice" type="number" min="0" max="10000000" step="1" placeholder="未填價格" /></label>
        <label>封面圖片<input type="file" accept="image/jpeg,image/png,image/webp" @change="chooseCover" /><small>JPEG、PNG、WebP；最多 5 MB</small></label>
      </div>
      <img v-if="coverPreview" class="vinyl-admin__preview" :src="coverPreview" alt="封面預覽" />
      <fieldset class="vinyl-admin__genre-field"><legend>音樂類型（可複選）</legend>
        <label v-for="genre in genreOptions" :key="genre"><input v-model="form.genres" type="checkbox" :value="genre" />{{ genre }}</label>
      </fieldset>
      <label class="vinyl-admin__note">備註<textarea v-model="form.note" rows="3" maxlength="2000" /></label>
      <p v-if="failure" class="vinyl-admin__error" role="alert">{{ failure }}</p>
      <div class="vinyl-admin__dialog-actions"><button type="button" :disabled="busy" @click="dialog?.close()">取消</button><button class="vinyl-admin__primary" type="submit" :disabled="busy">{{ busy ? '儲存中…' : '儲存唱片' }}</button></div>
    </form>
  </dialog>
</template>
