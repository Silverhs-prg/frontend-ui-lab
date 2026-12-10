<script setup lang="ts">
import dayjs from "dayjs";
import { pointCostCategories, pointCostDetailDefinitions } from "../../data/point-cost/config";
import type { PointCostRawDay } from "../../types/point-cost";

const open = defineModel<boolean>({ required: true });
const emit = defineEmits<{ saved: [] }>();
type AmountKey = "serviceAmount" | "contentAmount" | "postAmount" | "commentAmount" | "reactionAmount" | "checkInAmount" | "taskAmount" | "referralAmount";
const amountKeys: AmountKey[] = ["serviceAmount", "contentAmount", "postAmount", "commentAmount", "reactionAmount", "checkInAmount", "taskAmount", "referralAmount"];
const fields = [
  { title: "基本支出", items: pointCostCategories.slice(0, 2).map(({ key, name }) => ({ key: key as AmountKey, name })) },
  { title: pointCostCategories[2]!.name, items: pointCostDetailDefinitions.filter(({ parent }) => parent === "communityAmount").map(({ key, name }) => ({ key: key as AmountKey, name })) },
  { title: pointCostCategories[3]!.name, items: pointCostDetailDefinitions.filter(({ parent }) => parent === "platformAmount").map(({ key, name }) => ({ key: key as AmountKey, name })) },
];

const date = ref("");
const amounts = reactive<Record<AmountKey, string>>(Object.fromEntries(amountKeys.map(key => [key, "0"])) as Record<AmountKey, string>);
const existing = ref(false);
const loading = ref(false);
const saving = ref(false);
const formError = ref("");
let lookupId = 0;

function fillAmounts(day?: PointCostRawDay) {
  const values: Record<AmountKey, number> = {
    serviceAmount: day?.serviceAmount ?? 0,
    contentAmount: day?.contentAmount ?? 0,
    postAmount: day?.communityAmount.postAmount ?? 0,
    commentAmount: day?.communityAmount.commentAmount ?? 0,
    reactionAmount: day?.communityAmount.reactionAmount ?? 0,
    checkInAmount: day?.platformAmount.checkInAmount ?? 0,
    taskAmount: day?.platformAmount.taskAmount ?? 0,
    referralAmount: day?.platformAmount.referralAmount ?? 0,
  };
  for (const key of amountKeys) amounts[key] = String(values[key]);
}

watch(open, (isOpen) => {
  if (isOpen) {
    formError.value = "";
    date.value = dayjs().format("YYYY-MM-DD");
  } else {
    lookupId++;
    date.value = "";
  }
});

watch(date, async (selectedDate) => {
  const id = ++lookupId;
  existing.value = false;
  fillAmounts();
  formError.value = "";
  if (!open.value || !/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) return;
  loading.value = true;
  try {
    const days = await $fetch<PointCostRawDay[]>("/api/point-cost", {
      query: { startDate: selectedDate, endDate: selectedDate },
    });
    if (id !== lookupId) return;
    existing.value = days.length > 0;
    fillAmounts(days[0]);
  } catch {
    if (id === lookupId) formError.value = "無法讀取這天的資料，請稍後重試或重新選擇日期。";
  } finally {
    if (id === lookupId) loading.value = false;
  }
});

function makeDay(): PointCostRawDay {
  const value = Object.fromEntries(amountKeys.map(key => [key, Number(amounts[key])])) as Record<AmountKey, number>;
  return {
    date: date.value,
    serviceAmount: value.serviceAmount,
    contentAmount: value.contentAmount,
    communityAmount: { postAmount: value.postAmount, commentAmount: value.commentAmount, reactionAmount: value.reactionAmount },
    platformAmount: { checkInAmount: value.checkInAmount, taskAmount: value.taskAmount, referralAmount: value.referralAmount },
  };
}

async function save() {
  if (loading.value || saving.value) return;
  formError.value = "";
  if (dayjs(date.value).format("YYYY-MM-DD") !== date.value || !/^\d{4}-\d{2}-\d{2}$/.test(date.value)) {
    formError.value = "請選擇有效日期。";
    return;
  }
  if (amountKeys.some(key => !/^\d+$/.test(amounts[key]) || !Number.isSafeInteger(Number(amounts[key])))) {
    formError.value = "請完整填寫八項非負整數點數。";
    return;
  }
  const body = makeDay();
  const create = () => $fetch("/api/point-cost", { method: "POST", body });
  const update = () => $fetch(`/api/point-cost/${encodeURIComponent(body.date)}`, { method: "PUT", body });
  saving.value = true;
  try {
    try {
      if (existing.value) await update();
      else await create();
    } catch (error) {
      const status = typeof error === "object" && error !== null && "statusCode" in error ? error.statusCode : undefined;
      if (!existing.value && status === 409) await update();
      else if (existing.value && status === 404) await create();
      else throw error;
    }
    open.value = false;
    emit("saved");
  } catch (error) {
    const status = typeof error === "object" && error !== null && "statusCode" in error ? error.statusCode : undefined;
    formError.value = status === 401 ? "目前沒有寫入權限，請稍後再試。" : "儲存失敗，請稍後重試。";
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <v-dialog v-model="open" max-width="620" :persistent="saving" aria-labelledby="point-cost-entry-title" scrollable>
    <v-card class="point-cost-entry">
      <form @submit.prevent="save">
        <div class="point-cost-entry__header">
          <h2 id="point-cost-entry-title">新增支出</h2>
          <p>輸入一天的完整點數支出；已有資料的日期會更新原紀錄。</p>
        </div>
        <div class="point-cost-entry__body">
          <label class="point-cost-entry__field point-cost-entry__date">
            <span>日期</span>
            <input v-model="date" type="date" required :disabled="saving" />
          </label>
          <p v-if="loading" class="point-cost-entry__hint" role="status">讀取當日資料中…</p>
          <p v-else-if="existing" class="point-cost-entry__hint" role="status">此日期已有資料，已帶入目前數值；儲存後會更新該筆紀錄。</p>
          <div v-for="group in fields" :key="group.title" class="point-cost-entry__group">
            <h3>{{ group.title }}</h3>
            <div class="point-cost-entry__grid">
              <label v-for="field in group.items" :key="field.key" class="point-cost-entry__field">
                <span>{{ field.name }}</span>
                <input v-model="amounts[field.key]" type="number" min="0" step="1" inputmode="numeric" required :disabled="loading || saving || !!formError && formError.startsWith('無法讀取')" />
              </label>
            </div>
          </div>
          <p v-if="formError" class="point-cost-entry__error" role="alert">{{ formError }}</p>
        </div>
        <div class="point-cost-entry__actions">
          <v-btn variant="text" :disabled="saving" @click="open = false">取消</v-btn>
          <v-btn type="submit" color="#6ec93b" :loading="saving" :disabled="loading || formError.startsWith('無法讀取')">儲存支出</v-btn>
        </div>
      </form>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.point-cost-entry { color: #26312a; font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif; }
.point-cost-entry__header { padding: 24px 24px 12px; }
.point-cost-entry__header h2 { margin: 0; font-size: 23px; line-height: 1.3; }
.point-cost-entry__header p { margin: 6px 0 0; color: #58645b; font-size: 13px; line-height: 1.5; }
.point-cost-entry__body { max-height: min(62dvh, 650px); overflow-y: auto; padding: 8px 24px 20px; }
.point-cost-entry__group { margin-top: 22px; }
.point-cost-entry__group h3 { margin: 0 0 10px; font-size: 15px; }
.point-cost-entry__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 16px; }
.point-cost-entry__field { display: flex; min-width: 0; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 500; }
.point-cost-entry__field input { width: 100%; min-height: 42px; padding: 7px 10px; border: 1px solid #b7c5b9; border-radius: 6px; background: #fff; color: #26312a; font: inherit; font-variant-numeric: tabular-nums; }
.point-cost-entry__field input:focus-visible { outline: 2px solid #549f3c; outline-offset: 2px; }
.point-cost-entry__field input:disabled { background: #f0f3f0; }
.point-cost-entry__date { max-width: 300px; }
.point-cost-entry__hint { margin: 10px 0 0; color: #3d7040; font-size: 12px; line-height: 1.5; }
.point-cost-entry__error { margin: 14px 0 0; color: #aa2530; font-size: 13px; line-height: 1.5; }
.point-cost-entry__actions { display: flex; justify-content: flex-end; gap: 8px; padding: 12px 24px 20px; }
@media (max-width: 480px) { .point-cost-entry__header { padding: 20px 16px 10px; } .point-cost-entry__body { padding-inline: 16px; } .point-cost-entry__actions { padding-inline: 16px; } .point-cost-entry__grid { grid-template-columns: minmax(0, 1fr); } }
</style>
