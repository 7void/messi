// Local masters are pre-trimmed. These are framing defaults, adjustable per cut.
// Portrait screens use a full-width landscape picture unless a portrait cut exists.
export type Video = {
  file: string
  position: string
  contrast: number
  portraitPosition?: string
  legacy?: string
  returnDelay?: number
}
export const videos: Partial<Record<string, Video>> = {
  ronaldinho: { file: '2005-first-goal', position: '57% 48%', contrast: 0.82, legacy: '2005-albacete' },
  getafe: { file: '2007-getafe', position: '56% 48%', contrast: 0.77 },
  rome: { file: '2009-rome', position: '53% 42%', contrast: 0.81 },
  wembley: { file: '2011-wembley', position: '56% 47%', contrast: 0.8 },
  maracana: { file: '2014-heartbreak', position: '50% 42%', contrast: 0.86 },
  boateng: { file: '2015-boateng', position: '53% 48%', contrast: 0.78, legacy: '2015-bayern' },
  berlin: { file: '2015-bilbao', position: '55% 48%', contrast: 0.78 },
  enough: { file: '2016-heartbreak', position: '50% 40%', contrast: 0.94, legacy: '2016-chile' },
  'five-hundred': { file: '2017-bernabeu', position: '63% 45%', contrast: 0.9 },
  'six-hundred': { file: '2019-liverpool', position: '49% 46%', contrast: 0.78 },
  finally: { file: '2021-copa-america', position: '52% 44%', contrast: 0.8, legacy: '2021-brazil' },
  'goodbye-barcelona': {
    file: '2021-barcelona-farewell',
    position: '50% 37%',
    contrast: 0.86,
    legacy: '2021-farewell',
  },
  mexico: { file: '2022-mexico', position: '52% 46%', contrast: 0.78 },
  croatia: { file: '2022-croatia', position: '52% 48%', contrast: 0.9 },
  montiel: { file: '2022-world-cup-final', position: '50% 48%', contrast: 0.8, legacy: '2022-montiel' },
  'world-champions': {
    file: '2022-trophy-lift',
    position: '50% 36%',
    contrast: 0.83,
    legacy: '2022-lusail',
    portraitPosition: '50% 34%',
    returnDelay: 1000,
  },
  tears: { file: '2024-copa-america', position: '50% 42%', contrast: 0.84, legacy: '2024-colombia' },
  spain: { file: '2026-farewell', position: '48% 40%', contrast: 0.85 },
}
