import { t } from "./i18n";
import type { Locale } from "./types";

export function watchlistLabel(locale: Locale) {
  return t(locale, "Watchlist", "เฝ้าระวัง", "观察名单", "관찰 목록", "ウォッチリスト");
}

export function exploratoryScoreLabel(locale: Locale) {
  return t(locale, "Exploratory score", "คะแนนสำรวจ", "探索性评分", "탐색 점수", "参考スコア");
}

export function publicCoverageGrade(value: string | null | undefined) {
  return value === "A" || value === "B" || value === "C" ? value : null;
}
