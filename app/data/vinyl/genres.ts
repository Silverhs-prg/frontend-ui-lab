/** 唱片收藏的六大分類。字串名稱同時是 vinyl_records.genres 中使用的值。 */
export const vinylGenres = [
  { name: "華語流行音樂", englishName: "MANDOPOP", spineClass: "vinyl-shelf__spine--mandopop" },
  { name: "台灣獨立音樂", englishName: "TAIWAN INDIE", spineClass: "vinyl-shelf__spine--indie" },
  { name: "日本流行音樂", englishName: "JAPANESE POP", spineClass: "vinyl-shelf__spine--japan" },
  { name: "動畫配樂", englishName: "SOUNDTRACK", spineClass: "vinyl-shelf__spine--instrumental" },
  { name: "古典樂", englishName: "CLASSICAL", spineClass: "vinyl-shelf__spine--classical" },
  { name: "爵士樂", englishName: "JAZZ", spineClass: "vinyl-shelf__spine--jazz" },
] as const;
