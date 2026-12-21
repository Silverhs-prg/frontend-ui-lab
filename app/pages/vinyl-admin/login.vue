<script setup lang="ts">
definePageMeta({ layout: false, middleware: "vinyl-admin" });
useHead({ title: "管理者登入 | VR Admin" });

const route = useRoute();
const router = useRouter();
const username = ref("");
const password = ref("");
const busy = ref(false);
const failure = ref("");

async function login() {
  if (busy.value) return;
  busy.value = true;
  failure.value = "";
  try {
    await $fetch("/api/vinyl/auth/login", {
      method: "POST",
      body: { username: username.value.trim(), password: password.value },
    });
    await router.replace("/vinyl-admin");
  } catch (error) {
    failure.value = (error as { statusCode?: number }).statusCode === 401
      ? "帳號或密碼錯誤。"
      : "目前無法登入，請稍後重試。";
  } finally {
    password.value = "";
    busy.value = false;
  }
}
</script>

<template>
  <main class="vinyl-admin vinyl-admin__login">
    <form class="vinyl-admin__login-form" @submit.prevent="login">
      <strong class="vinyl-admin__brand">VR ADMIN</strong>
      <h1>唱片收藏管理</h1>
      <p v-if="route.query.expired" role="status">登入已過期，請重新登入並確認剛才的操作是否完成。</p>
      <label>帳號<input v-model="username" name="username" autocomplete="username" required /></label>
      <label>密碼<input v-model="password" name="password" type="password" autocomplete="current-password" required /></label>
      <p v-if="failure" class="vinyl-admin__error" role="alert">{{ failure }}</p>
      <button class="vinyl-admin__primary" :disabled="busy">{{ busy ? '登入中…' : '登入' }}</button>
      <NuxtLink to="/vinyl-record" class="vinyl-admin__text-link">返回前台</NuxtLink>
    </form>
  </main>
</template>

<style lang="scss">
@use "../../assets/styles/vinyl-admin";
</style>
