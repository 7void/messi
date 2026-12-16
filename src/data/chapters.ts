export const chapters = [
  ['The boy from Rosario', '1987 — 2000', '#e8c698', 'home'],
  ['A dream across the ocean', '2001 — 2005', '#e6ab96', 'home'],
  ['The world takes notice', '2006 — 2008', '#f9949e', 'club'],
  ['The phenomenon', '2009 — 2012', '#dfbc7f', 'club'],
  ['The weight of a nation', '2014 — 2016', '#a1c7df', 'winter'],
  ['One more time', '2016 — 2020', '#b8c4cd', 'winter'],
  ['Redemption', '2021 — 2022', '#89c9f0', 'summer'],
  ['The last dance', '2022', '#e3c287', 'lusail'],
  ['Everything he ever dreamed of', '2023 — 2025', '#f0b1be', 'summer'],
  ['Gracias, Leo', '2026', '#dddcd6', 'end'],
] as const
export type Cue = (typeof chapters)[number][3]
