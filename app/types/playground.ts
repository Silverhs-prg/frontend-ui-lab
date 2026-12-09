export type SportType = "SC" | "BK" | "TN" | "ALL";

export type GameStatus = 0 | 1 | 2;

export type BetSelection = "home" | "away";

export interface Game {
  id: number;
  sport: SportType;
  league: string;
  home: string;
  away: string;
  odds: {
    home: number;
    away: number;
  };
  date: string;
  time: string;
  status: GameStatus;
}

export type BetItem = Omit<Game, "odds"> & {
  selection: BetSelection;
  odds: number;
  amount: number;
};
