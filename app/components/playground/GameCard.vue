<template>
  <v-card>
    <v-card-title>
      <div class="mb-3">
        <v-chip size="small" color="primary" class="me-2">
          {{ game.league }}
        </v-chip>
        <v-chip size="small" :color="statusColors[game.status]">
          {{ statusLabels[game.status] }}
        </v-chip>
      </div>
      <div class="d-flex align-center ga-2">
        <span>{{ game.home }}</span>
        <span style="font-size: 16px">VS</span>
        <span>{{ game.away }}</span>

      </div>
      <div style="font-size: 14px" class="mt-1">
        {{ game.date }} {{ game.time }}
      </div>
    </v-card-title>

    <v-card-text>
      <v-row>
        <v-col cols="6">
          <v-btn 
          variant="outlined" color="pink" block height="60"
          @click="sendSelectBet('home')">
            主勝：
            <h1>{{ game.odds.home }}</h1>
          </v-btn>
        </v-col>
        <v-col cols="6">
          <v-btn 
          variant="outlined" color="teal" block height="60"
          @click="sendSelectBet('away')">
          客勝：
            <h1>{{ game.odds.away }}</h1>
          </v-btn>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type { BetSelection, Game, GameStatus } from "~/types/playground";

const statusOptions = [
  { title: "全部狀態", value: -1 },
  { title: "未開始", value: 0 },
  { title: "進行中", value: 1 },
  { title: "已結束", value: 2 },
];

const statusLabels: Record<GameStatus, string> = {
  0: "未開始",
  1: "進行中",
  2: "已結束",
};

const statusColors: Record<GameStatus, string> = {
  0: "grey",
  1: "green",
  2: "red",
};

const props = defineProps<{
  game: Game;
}>();

const emit = defineEmits<{
    selectBet:[game:Game,selection:BetSelection]
}>();

const sendSelectBet = (selection:BetSelection) => {
  emit("selectBet",props.game, selection)
};
</script>
