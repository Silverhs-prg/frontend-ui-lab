<template>
    <v-dialog 
    v-model="isModalOpen" 
    max-width="500" 
    >
  <!-- 
  activator：Vuetify 提供的 Dialog 觸發器插槽
  { props }：取得 Vuetify 提供的按鈕屬性與事件
  v-bind="props"：綁定這些屬性與事件，點擊按鈕即可開啟 Modal
  搭配 v-dialog 的 v-model，自動同步開關狀態，不需手動呼叫 openModal()
  -->
    <template v-slot:activator="{props}">
      <v-btn 
        color="primary"
        size="small"
        v-bind="props"
      >
        查看
      </v-btn>
    </template>
        <v-card >
          <v-card-title>
          <v-row>
            <v-col class="mt-4 ms-2">
              賽事詳情
            </v-col>
            <v-spacer/>
            <v-col>
              <v-switch 
                class="favorite-switch"
                v-model="isFavorite"
                label="收藏比賽"
                color="primary"
                inset
              >             
              </v-switch> 
            </v-col> 
          </v-row>
          </v-card-title>

          <v-card-text >
            <v-row>
              <v-col cols="4">
                賽事編號 : {{game.id}}
              </v-col>
              <v-col cols="4">
                主隊 : {{game.home}}
              </v-col>
              <v-col cols="4">
                客隊 : {{game.away}}
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="6">
                開賽日期 : {{game.date}}
              </v-col>
              <v-col cols="6">
                開賽時間 : {{game.time}}
              </v-col>
            </v-row>
          </v-card-text>
          <v-card-actions>
            <v-btn @click="cancel">
              取消
            </v-btn>
            <v-btn @click="comfirmFavorite">
              儲存
            </v-btn>
          </v-card-actions>          
        </v-card>
    </v-dialog>
</template>

<script setup lang="ts">
import type { Game } from "~/types/playground";

const isModalOpen = ref(false);
const isFavorite = ref(false);

const props = defineProps<{
  game: Game;
  favoriteIds: number[] ;
}>();

const emit = defineEmits<{
  addFavorite:[game:Game]
  removeFavorite:[game:Game]
}>();

const cancel = () => {
  isModalOpen.value = false ;
};

const isGameInFavorite = () => {
  isFavorite.value = props.favoriteIds.includes(props.game.id);
  //include就會回傳boolen，可精簡成這樣寫
}

const comfirmFavorite = () => {
  if(!props.favoriteIds.includes(props.game.id)
    &&isFavorite.value){
    emit('addFavorite',props.game);
  }
  else if (props.favoriteIds.includes(props.game.id)
    &&!isFavorite.value){
    emit('removeFavorite',props.game);
  }

  isModalOpen.value = false;
};

// watch(監聽目標, (newValue, oldValue) => {}
watch(isModalOpen, (isOpen) => {
  if (isOpen) isGameInFavorite();
});

</script>

<style scoped>
.favorite-switch :deep(.v-selection-control) {
  flex-direction: row-reverse;
}

.favorite-switch :deep(.v-label) {
  padding-inline-start: 0;
  padding-inline-end: 10px;
}
</style>
