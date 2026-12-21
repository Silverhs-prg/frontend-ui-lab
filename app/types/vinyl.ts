export type VinylGenre = string;

export interface VinylRecord {
  id: number;
  title: string;
  artists: string[];
  year: number;
  genres: VinylGenre[];
  coverSrc: string;
  /** 購入日期，格式 YYYY-MM-DD。 */
  purchaseDate: string | null;
  /** 購入價格，單位為 TWD，不可為負數。 */
  purchasePrice: number | null;
  note: string;
}
