export interface VinylCatalogRecord {
  id: number;
  title: string;
  artists: string[];
  year: number;
  genres: string[];
  coverSrc: string;
  note: string | null;
}

export interface VinylNewestRecord {
  id: number;
  title: string;
  artists: string[];
  year: number;
  genres: string[];
  coverSrc: string;
  purchaseDate: string;
  note: string | null;
}

export interface VinylAdminRecord {
  id: number;
  title: string;
  artists: string[];
  year: number;
  genres: string[];
  coverPath: string | null;
  coverSrc: string;
  purchaseDate: string | null;
  purchasePrice: number | null;
  note: string | null;
}

export type VinylRecordInput = Omit<VinylAdminRecord, "id" | "coverSrc">;

export interface VinylCoverUploadResult { path: string; url: string }
