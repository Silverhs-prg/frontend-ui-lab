<template>
  <v-container class="playground-container">
    <v-row class="game-bet-row">
      <!-- 所有賽事 ------------------->
      <v-col cols="12" md="9">
        <v-row align="center">
          <v-col cols="4">
            <h2>所有賽事</h2>
          </v-col>

          <v-spacer> </v-spacer>
          <v-col cols="2">
            <v-select
              class="page-select mt-2"
              density="compact"
              hide-details
              v-model="selectedSport"
              :items="sportOptions"
            >
            </v-select>
          </v-col>
          <v-col cols="2">
            <v-select
              class="page-select mt-2"
              density="compact"
              hide-details
              v-model="selectedLeague"
              placeholder="下拉選擇聯盟"
              persistent-placeholder
              :items="leagueOptions"
              :disabled="selectedSport === 'ALL'"
            >
            </v-select>
          </v-col>
          <v-col cols="3">
            <v-btn-toggle
              v-model="viewMode"
              mandatory
              color="primary"
              variant="outlined"
            >
              <v-btn value="table"> 表格模式 </v-btn>

              <v-btn value="card"> 卡片模式 </v-btn>
            </v-btn-toggle>
          </v-col>
        </v-row>

        <v-data-table
          v-if="viewMode === 'table'"
          :headers="headers"
          :items="filteredGames"
        >
          <template v-slot:item.sport="{ item }">
            {{ sportLabels[item.sport] }}
          </template>
          <template v-slot:item.status="{ item }">
            <v-chip size="small" :color="statusColors[item.status]">
              {{ statusLabels[item.status] }}
            </v-chip>
          </template>
          <template v-slot:item.action="{ item }">
            <GameDetailModal
              :game="item"
              :favoriteIds="favoriteIds"
              @add-favorite="addFavorite"
              @remove-favorite="removeFavorite"
            />
          </template>
        </v-data-table>

        <v-row v-else>
          <v-col v-for="game in filteredGames" :key="game.id" cols="12" lg="4">
            <GameCard :key="game.id" :game="game" @select-bet="addBet" />
          </v-col>
        </v-row>
      </v-col>
      <!-- 投注購物車 ------------------->
      <v-col cols="12" md="3">
        <v-card class="bet-cart">
          <v-card-title class="d-flex justify-center align-center">
            <h3>投注區</h3>
          </v-card-title>
          <v-divider />
          <v-card-text class="bet-cart__list">
            <!-- 投注卡片 ------------------->
            <v-card v-for="game in betItems" :key="game.id" class="mb-3">
              <v-card-title class="d-flex align-start justify-space-between">
                <div class="bet-cart__item-heading">
                  <div style="font-size: 22px" class="mt-1">
                    {{ game.home }} vs {{ game.away }}
                  </div>
                  <div style="font-size: 14px" class="mt-1">
                    {{ game.date }} {{ game.time }}
                  </div>
                </div>
                <v-btn
                  icon="mdi-close"
                  variant="text"
                  size="small"
                  class="flex-shrink-0"
                  aria-label="取消投注"
                  @click="removeBet(game, game.selection)"
                />
              </v-card-title>
              <v-card-text>
                <v-row>
                  <v-col cols="8">
                    <v-btn
                      variant="outlined"
                      :color="selectionDisplay[game.selection].color"
                    >
                      {{ selectionDisplay[game.selection].label }}：
                      <h1>{{ game.odds }}</h1>
                    </v-btn>
                  </v-col>
                  <v-col col="4">

                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-card-text>
          <v-card-actions class="pa-4">
            <v-btn color="primary" variant="tonal" block> 確認投注 </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <!-- 收藏賽事 ------------------->
    <v-row>
      <v-col cols="4">
        <h2>我的收藏賽事</h2>
      </v-col>
      <v-spacer> </v-spacer>
      <v-col cols="2">
        <v-select
          class="page-select mt-5"
          density="compact"
          hide-details
          v-model="selectedStatus"
          :items="statusOptions"
        >
        </v-select>
      </v-col>
    </v-row>

    <v-data-table
      v-if="viewMode === 'table'"
      :headers="headers"
      :items="filteredFavoriteGames"
    >
      <template v-slot:item.sport="{ item }">
        {{ sportLabels[item.sport] }}
      </template>
      <template v-slot:item.status="{ item }">
        <v-chip size="small" :color="statusColors[item.status]">
          {{ statusLabels[item.status] }}
        </v-chip>
      </template>
      <template v-slot:item.action="{ item }">
        <v-btn
          icon
          variant="text"
          size="small"
          aria-label="移除收藏"
          @click="removeFavorite(item)"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </v-btn>
      </template>
    </v-data-table>
    <v-row v-else>
      <v-col
        v-for="game in filteredFavoriteGames"
        :key="game.id"
        cols="12"
        lg="4"
        xl="3"
      >
        <GameCard :key="game.id" :game="game" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import GameDetailModal from "~/components/playground/GameDetailModal.vue";
import GameCard from "~/components/playground/GameCard.vue";
import type {
  BetItem,
  BetSelection,
  Game,
  GameStatus,
  SportType,
} from "~/types/playground";

definePageMeta({
  layout: "playground",
});

const selectedSport = ref<SportType>("ALL");
const selectedLeague = ref<string | null>();
const selectedStatus = ref<GameStatus | -1>(-1);
const betItems = ref<BetItem[]>([]);
const viewMode = ref<"table" | "card">("table");

const sportLabels: Record<SportType, string> = {
  SC: "足球",
  BK: "籃球",
  TN: "網球",
  ALL: "全部球種",
};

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

const selectionDisplay: Record<BetSelection, { label: string; color: string }> =
  {
    home: { label: "主勝", color: "pink" },
    away: { label: "客勝", color: "teal" },
  };

const games: Game[] = [
  {
    id: 1,
    sport: "SC",
    league: "英格蘭超級聯賽",
    home: "阿森納",
    away: "切爾西",
    date: "2026-11-04",
    time: "20:00",
    status: 0,
    odds: { home: 1.82, away: 2.05 },
  },
  {
    id: 2,
    sport: "BK",
    league: "NBA",
    home: "湖人",
    away: "勇士",
    date: "2026-11-04",
    time: "09:00",
    status: 1,
    odds: { home: 1.95, away: 1.88 },
  },
  {
    id: 3,
    sport: "TN",
    league: "ATP",
    home: "辛納",
    away: "艾卡拉茲",
    date: "2026-11-04",
    time: "18:00",
    status: 0,
    odds: { home: 1.76, away: 2.12 },
  },
  {
    id: 4,
    sport: "SC",
    league: "西班牙甲級聯賽",
    home: "皇家馬德里",
    away: "巴塞隆納",
    date: "2026-11-05",
    time: "03:00",
    status: 0,
    odds: { home: 1.91, away: 1.97 },
  },
  {
    id: 5,
    sport: "BK",
    league: "NBA",
    home: "塞爾提克",
    away: "尼克",
    date: "2026-11-04",
    time: "08:00",
    status: 2,
    odds: { home: 1.68, away: 2.25 },
  },
  {
    id: 6,
    sport: "SC",
    league: "英格蘭超級聯賽",
    home: "利物浦",
    away: "曼城",
    date: "2026-11-04",
    time: "21:00",
    status: 1,
    odds: { home: 2.08, away: 1.79 },
  },
  {
    id: 7,
    sport: "TN",
    league: "WTA",
    home: "斯威雅蒂",
    away: "高芙",
    date: "2026-11-05",
    time: "15:00",
    status: 0,
    odds: { home: 1.72, away: 2.18 },
  },
  {
    id: 8,
    sport: "BK",
    league: "PLG",
    home: "富邦勇士",
    away: "領航猿",
    date: "2026-11-05",
    time: "19:00",
    status: 0,
    odds: { home: 1.86, away: 2.02 },
  },
  {
    id: 9,
    sport: "SC",
    league: "西班牙甲級聯賽",
    home: "馬德里競技",
    away: "塞維利亞",
    date: "2026-11-04",
    time: "22:00",
    status: 2,
    odds: { home: 1.74, away: 2.16 },
  },
  {
    id: 10,
    sport: "TN",
    league: "ATP",
    home: "喬科維奇",
    away: "梅德韋傑夫",
    date: "2026-11-05",
    time: "20:00",
    status: 1,
    odds: { home: 1.81, away: 2.09 },
  },
  {
    id: 11,
    sport: "BK",
    league: "NBA",
    home: "公鹿",
    away: "熱火",
    date: "2026-11-05",
    time: "10:00",
    status: 0,
    odds: { home: 1.77, away: 2.14 },
  },
  {
    id: 12,
    sport: "SC",
    league: "英格蘭超級聯賽",
    home: "熱刺",
    away: "紐卡索",
    date: "2026-11-05",
    time: "23:00",
    status: 0,
    odds: { home: 1.98, away: 1.89 },
  },
];

const headers = [
  { title: "賽事編號", key: "id" },
  { title: "球種", key: "sport" },
  { title: "聯盟", key: "league" },
  { title: "主隊", key: "home" },
  { title: "客隊", key: "away" },
  { title: "狀態", key: "status" },
  { title: "操作", key: "action" },
];

const favoriteIds = ref<number[]>([2, 4, 5, 6]);
const favoriteGames = computed(() =>
  games.filter((game) => favoriteIds.value.includes(game.id)),
);

const addFavorite = (game: Game) => {
  if (!favoriteIds.value.includes(game.id)) {
    favoriteIds.value = [...favoriteIds.value, game.id];
  }
};

const removeFavorite = (game: Game) => {
  favoriteIds.value = favoriteIds.value.filter((id) => id !== game.id);
};

const sportOptions = computed(() => {
  const sports: SportType[] = [
    "ALL",
    ...new Set(games.map((game) => game.sport)),
  ];
  //先map取出.sport值 >> ["SC","BK","TN" ...]
  //new set取不重複陣列
  //利用...展開，前面再加上ALL

  const sportsItems = sports.map((sport) => ({
    title: sportLabels[sport],
    value: sport,
  }));
  return sportsItems;
});

const leagueOptions = computed(() => {
  if (selectedSport.value === "ALL") return [];

  const sportleagues = games.filter((item) => {
    return item.sport === selectedSport.value;
  });
  const sportAllLeagues = [...new Set(sportleagues.map((game) => game.league))];
  const leagueItems = sportAllLeagues.map((league) => ({
    title: league,
    value: league,
  }));
  return leagueItems;
  // 0. 從games 取出與選取球種相符的聯盟
  // 1. 從 games 取出所有 league
  // 2. 使用 Set 去除重複資料
  // 3. 使用 map 轉換成 { title, value }
  // 4. return 結果
});

const filteredGames = computed(() => {
  // 1. 暫時不作命名正規化
  if (selectedSport.value === "ALL") return games;
  // 2. 判斷 selectedSport 是否有值
  if (selectedSport.value && !selectedLeague.value) {
    const sportGame = games.filter((item) => {
      return item.sport === selectedSport.value;
    });
    return sportGame;
  }
  // 3. 判斷 selectedLeague 是否有值
  else if (selectedSport.value && selectedLeague.value) {
    const sportleagueGame = games.filter((item) => {
      return (
        item.sport === selectedSport.value &&
        item.league === selectedLeague.value
      );
    });
    return sportleagueGame;
  }
  // 4. 都沒選擇 回傳全部賽事
  return games;
});

const filteredFavoriteGames = computed(() => {
  if (selectedStatus.value === -1) return favoriteGames.value;

  return favoriteGames.value.filter(
    (item) => item.status === selectedStatus.value,
  );
});

const addBet = (game: Game, selection: BetSelection) => {
  if (
    !betItems.value.some(
      (item) => item.id === game.id && item.selection === selection,
    )
  ) {
    const betItem: BetItem = {
      ...game,
      odds: game.odds[selection],
      selection,
      amount: 1,
    };
    betItems.value.push(betItem);
  }
};

const removeBet = (game: BetItem, selection: BetSelection) => {
  betItems.value = betItems.value.filter(
    (item) => !(item.id === game.id && item.selection === selection),
  );
};

watch(selectedSport, () => {
  selectedLeague.value = null;
});
</script>

<style scoped>
.page-select :deep(.v-field) {
  font-size: 0.875rem;
}

.playground-container {
  width: 90%;
  max-width: 1800px;
}

.bet-cart {
  height: 900px;
  display: flex;
  flex-direction: column;
}

.bet-cart__list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.bet-cart__item-heading {
  min-width: 0;
  white-space: normal;
}
/* @media (min-width: 960px) {
  .game-bet-row {
    height: 80dvh;
  }

  .game-panel,
  .bet-panel {
    height: 100%;
    overflow-y: auto;
  }
} */
</style>
