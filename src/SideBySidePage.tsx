import { ExternalLinkMark } from "./IconMarks";
import { useEffect, useRef, useState } from "react";
import { displayCountry } from "./cityUtils";
import { t, localeNumberFormat } from "./i18n";
import { rankingPublication, type PublishedRankingCity } from "./rankingPublication";
import { exploratoryScoreLabel, publicCoverageGrade, watchlistLabel } from "./publicationDisplay";
import { BASKET_LIMIT, readBasketSelection, writeBasketSelection } from "./comparisonBasketUrl";
import { appHref } from "./routing";
import SiteFooter from "./SiteFooter";
import type { Locale, SitePath } from "./types";
import { PILLAR_COLORS, PILLAR_ORDER } from "./pillars";
import type { PillarId } from "./pillars";



const PILLAR_LABELS: Record<Locale, Record<PillarId, string>> = {
  en: { pressure: "Growth", viability: "Viability", capability: "Capability", community: "Community", creative: "Creative" },
  th: { pressure: "การเติบโต", viability: "ความน่าอยู่", capability: "ศักยภาพ", community: "ชุมชน", creative: "ความสร้างสรรค์" },
  zh: { pressure: "增长", viability: "宜居", capability: "能力", community: "社区", creative: "创新" },
  ko: { pressure: "성장", viability: "생활가능성", capability: "역량", community: "커뮤니티", creative: "창의성" },
  ja: { pressure: "成長", viability: "生活持続性", capability: "能力", community: "コミュニティ", creative: "創造性" },
};


type BasketCity = PublishedRankingCity & {
  metrics?: { pressure_disposable_income_ppp?: { raw: number | null } };
};

const allCities: BasketCity[] = rankingPublication.cities;
const citiesById = new Map(allCities.map((city) => [city.cityId, city]));
const TIER_GLYPHS = { Alpha: "α", Beta: "β", Gamma: "γ" };

function resolveBasketCity(id: string) {
  const key = id.trim().toLowerCase();
  return citiesById.get(key) ?? allCities.find((city) => city.cityId.replace(/^[a-z]{2}-/, "") === key);
}

const preferredIds = ["bangkok", "raleigh", "singapore", "tokyo", "copenhagen"]
  .flatMap((id) => resolveBasketCity(id)?.cityId ?? []);
const DEFAULT_IDS = [...preferredIds, ...allCities
  .filter((city) => city.rankingStatus === "Ranked" && city.manifestStatus === "locked" && !preferredIds.includes(city.cityId))
  .map((city) => city.cityId),
].slice(0, BASKET_LIMIT);

function readLocationSelection() {
  return readBasketSelection(
    typeof window === "undefined" ? "" : window.location.search,
    (value) => resolveBasketCity(value)?.cityId,
    DEFAULT_IDS,
  );
}

function getTier(city: BasketCity) {
  return city.rankingStatus === "Ranked" ? city.tierLabel?.toLowerCase() ?? "none" : "none";
}

function getStanding(city: BasketCity, locale: Locale) {
  if (city.rankingStatus !== "Ranked") return watchlistLabel(locale);
  const rank = `#${city.rank}`;
  if (!city.tierLabel || city.tierSlot == null) return rank;
  const slot = t(locale, "slot", "ที่นั่ง", "席位", "자리", "席");
  return `${rank} · ${city.tierLabel} ${slot} ${city.tierSlot}`;
}

const announcementCopy: Record<Locale, { added: string; removed: string }> = {
  en: { added: "added to comparison basket.", removed: "removed from comparison basket." },
  th: { added: "เพิ่มในตะกร้าเปรียบเทียบแล้ว", removed: "นำออกจากตะกร้าเปรียบเทียบแล้ว" },
  zh: { added: "已加入对比栏。", removed: "已从对比栏移除。" },
  ko: { added: "비교 바구니에 추가되었습니다.", removed: "비교 바구니에서 제거되었습니다." },
  ja: { added: "比較バスケットに追加されました。", removed: "比較バスケットから削除されました。" },
};

const PRESET_BASKETS: Array<{
  id: string;
  label: Record<Locale, string>;
  cityIds: string[];
}> = [
  {
    id: "top-alpha",
    label: {
      en: "Alpha Leaders",
      th: "ผู้นำกลุ่มอัลฟา",
      zh: "Alpha 领军城市",
      ko: "알파 선도 도시",
      ja: "アルファ主要都市",
    },
    cityIds: ["montreal", "raleigh", "eindhoven", "copenhagen", "kaohsiung"],
  },
  {
    id: "asean-thailand",
    label: {
      en: "Thailand & Singapore",
      th: "ไทยและสิงคโปร์",
      zh: "泰国与新加坡",
      ko: "태국 및 싱가포르",
      ja: "タイとシンガポール",
    },
    cityIds: ["bangkok", "singapore", "chiang-mai", "phuket", "hat-yai"],
  },
  {
    id: "east-asia",
    label: {
      en: "East Asia Tech",
      th: "เทคโนโลยีเอเชียตะวันออก",
      zh: "东亚科技城市",
      ko: "동아시아 테크 도시",
      ja: "東アジアテック都市",
    },
    cityIds: ["taipei", "kaohsiung", "tokyo", "fukuoka", "incheon"],
  },
  {
    id: "nordic-euro",
    label: {
      en: "Nordic & Europe",
      th: "นอร์ดิกและยุโรป",
      zh: "北欧与欧洲",
      ko: "북유럽 및 유럽",
      ja: "北欧とヨーロッパ",
    },
    cityIds: ["copenhagen", "gothenburg", "bergen", "eindhoven", "aarhus"],
  },
];

export default function SideBySidePage({
  onNavigate,
  locale,
}: {
  onNavigate: (path: SitePath | string) => void;
  locale: Locale;
}) {
  const [selectedIds, setSelectedIds] = useState(readLocationSelection);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [search, setSearch] = useState("");
  const [announcement, setAnnouncement] = useState<string>("");
  const columns = useRef<HTMLDivElement>(null);
  const presets = useRef<HTMLDetailsElement>(null);
  const presetToggle = useRef<HTMLElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const basketTitle = useRef<HTMLHeadingElement>(null);
  const selectedList = useRef<HTMLDivElement>(null);

  function closePicker() {
    setIsAdding(false);
    setSearch("");
    addButton.current?.focus();
  }

  useEffect(() => {
    function restoreSelection() {
      setSelectedIds(readLocationSelection());
      setIsAdding(false);
      setSearch("");
    }
    window.addEventListener("popstate", restoreSelection);
    return () => window.removeEventListener("popstate", restoreSelection);
  }, []);

  useEffect(() => {
    const state = history.state;
    if (typeof state?.slicBasketReturnCity !== "string") return;
    const link = Array.from(columns.current?.querySelectorAll<HTMLAnchorElement>(".sbs-city-name-btn") ?? [])
      .find((node) => node.dataset.cityId === state.slicBasketReturnCity);
    if (link) {
      link.focus({ preventScroll: true });
      link.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    }
  }, []);

  function updateSelection(ids: string[]) {
    setSelectedIds(ids);
    try {
      const { slicBasketReturnCity: _, ...rest } = history.state ?? {};
      history.replaceState(rest, "", writeBasketSelection(window.location.href, ids));
    } catch {
      setAnnouncement(t(locale, "Changed the basket, but could not update its link.", "แก้ไขตะกร้าแล้ว แต่อัปเดตลิงก์ไม่ได้", "已更改对比栏，但无法更新链接。", "비교 목록은 바뀌었지만 링크를 업데이트하지 못했습니다.", "比較リストは変更しましたが、リンクを更新できませんでした。"));
    }
  }

  const labels = PILLAR_LABELS[locale];
  const selectedCities = selectedIds.flatMap((id) => citiesById.get(id) ?? []);
  const maxSelected = selectedIds.length >= BASKET_LIMIT;

  const handleRemove = (indexToRemove: number) => {
    const cityToRemove = citiesById.get(selectedIds[indexToRemove]);
    if (cityToRemove) setAnnouncement(`${cityToRemove.displayName} ${announcementCopy[locale].removed}`);
    const buttons = selectedList.current?.querySelectorAll<HTMLButtonElement>("button");
    (buttons?.[indexToRemove + 1] ?? buttons?.[indexToRemove - 1] ?? basketTitle.current)?.focus();
    updateSelection(selectedIds.filter((_, i) => i !== indexToRemove));
  };

  const handleAdd = (newCityId: string) => {
    if (maxSelected || selectedIds.includes(newCityId)) return;
    const cityToAdd = citiesById.get(newCityId);
    if (cityToAdd) setAnnouncement(`${cityToAdd.displayName} ${announcementCopy[locale].added}`);
    updateSelection([...selectedIds, newCityId]);
    (selectedIds.length + 1 === BASKET_LIMIT ? basketTitle.current : addButton.current)?.focus();
    setIsAdding(false);
    setSearch("");
  };

  const handleApplyPreset = (presetIds: string[]) => {
    const valid = presetIds
      .map(id => resolveBasketCity(id)?.cityId)
      .filter((id): id is string => Boolean(id))
      .slice(0, BASKET_LIMIT);
    if (valid.length > 0) {
      setAnnouncement(t(locale, "Loaded preset comparison basket.", "โหลดตะกร้าเปรียบเทียบสำเร็จ", "已载入预设对比组合。", "사전 설정 비교 바구니를 불러왔습니다.", "プリセット比較バスケットを読み込みました。"));
      setIsAdding(false);
      setSearch("");
      columns.current?.scrollTo({ left: 0, behavior: "instant" });
      updateSelection(valid);
      if (presets.current) presets.current.open = false;
      presetToggle.current?.focus();
    }
  };

  const filteredCities = search.length >= 1
    ? allCities.filter(
        (c) =>
          (c.displayName.toLowerCase().includes(search.toLowerCase()) ||
          c.country.toLowerCase().includes(search.toLowerCase())) &&
          !selectedIds.includes(c.cityId)
      ).slice(0, 12)
    : [];

  return (
    <>
      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
      <main>
        <section className="section sbs-page">
          <p className="eyebrow">
            {t(locale, "SIDE BY SIDE", "เปรียบเทียบ", "城市对比", "나란히 비교", "並列比較")}
          </p>
          <h1 className="sbs-title">
            {t(locale, "Compare cities, your way.", "เปรียบเทียบเมืองในแบบของคุณ", "按你的方式比较城市", "내 방식으로 도시를 비교하세요.", "あなたの方法で都市を比較。")}
          </h1>
          <p className="sbs-subtitle">
            {t(
              locale,
              "Compare cities pillar by pillar. Public tier slots are separate from rank; watchlist scores are exploratory.",
              "เปรียบเทียบเมืองทีละเสาหลัก ที่นั่งในชั้นสาธารณะไม่ใช่อันดับ คะแนนของเมืองในรายชื่อเฝ้าระวังเป็นคะแนนสำรวจ",
              "逐项比较城市的各个支柱。公开层级席位不同于排名；观察名单分数仅供探索使用。",
              "도시를 지표별로 비교합니다. 공개 등급의 자리는 순위와 별개이며, 관찰 목록 점수는 탐색용입니다.",
              "都市を柱ごとに比較できます。公開ティアの席は順位とは別で、ウォッチリストのスコアは参考値です。",
            )}
          </p>

          <div className="sbs-basket">
            <div className="sbs-basket-heading">
              <h2 className="sbs-basket-title" ref={basketTitle} tabIndex={-1}>{t(locale, "Selected cities", "เมืองที่เลือก", "已选城市", "선택한 도시", "選択した都市")}</h2>
              <span className="sbs-basket-count">{selectedCities.length}/{BASKET_LIMIT}</span>
            </div>

            <div className={maxSelected ? "sbs-basket-setup is-full" : "sbs-basket-setup"}>
            <div className="sbs-basket-chips" ref={selectedList}>
              {selectedCities.map((city, idx) => (
                <div key={city.cityId} className={`sbs-chip tier-${getTier(city)}`}>
                  <span className="sbs-chip-tier-glyph" title={getStanding(city, locale)} aria-hidden="true">
                    {city.rankingStatus === "Ranked" && city.tierLabel ? TIER_GLYPHS[city.tierLabel] : "·"}
                  </span>
                  <span className="sbs-chip-name">{city.displayName}</span>
                  <button type="button" className="sbs-chip-remove" onClick={() => handleRemove(idx)} aria-label={t(locale, `Remove ${city.displayName}`, `ลบ ${city.displayName}`, `移除${city.displayName}`, `${city.displayName} 제거`, `${city.displayName}を削除`)}>&times;</button>
                </div>
              ))}
            </div>

            <div className="sbs-basket-actions">
              {!maxSelected && (
                <button
                  type="button"
                  ref={addButton}
                  className="sbs-chip-add"
                  aria-expanded={isAdding}
                  onClick={() => isAdding ? closePicker() : setIsAdding(true)}
                  aria-label={t(locale, "Add city to comparison", "เพิ่มเมืองเพื่อเปรียบเทียบ", "添加城市进行比较", "비교에 도시 추가", "比較に都市を追加")}
                >
                  + {t(locale, "Add City", "เพิ่มเมือง", "添加城市", "도시 추가", "都市を追加")}
                </button>
              )}
              <details ref={presets} className="sbs-presets">
                <summary ref={presetToggle} className="sbs-action">
                  {t(locale, "Presets", "ชุดเปรียบเทียบ", "预设组合", "사전 설정", "プリセット")}
                </summary>
                <div className="sbs-preset-list">
                  {PRESET_BASKETS.map((preset) => (
                    <button key={preset.id} type="button" className="sbs-action" onClick={() => handleApplyPreset(preset.cityIds)}>
                      {preset.label[locale]}
                    </button>
                  ))}
                </div>
              </details>
              {selectedCities.length > 0 && (
                <button type="button" className="sbs-action sbs-preset-clear"
                  aria-label={t(locale, "Clear basket", "ล้างตะกร้า", "清空篮子", "바구니 비우기", "バスケットをクリア")} onClick={() => {
                  setIsAdding(false);
                  setSearch("");
                  updateSelection([]);
                  basketTitle.current?.focus();
                }}>
                  {t(locale, "Clear", "ล้าง", "清空", "비우기", "クリア")}
                </button>
              )}
            </div>
            </div>

            {isAdding && (
              <div className="sbs-picker" onKeyDown={(event) => {
                if (event.key === "Escape") closePicker();
              }}>
                <input
                  className="sbs-search"
                  type="text"
                  placeholder={t(locale, "Search city...", "ค้นหาเมือง...", "搜索城市...", "도시 검색...", "都市を検索...")}
                  aria-label={t(locale, "Search cities", "ค้นหาเมือง", "搜索城市", "도시 검색", "都市を検索")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  autoFocus
                />
                <button type="button" className="sbs-picker-close" onClick={closePicker} aria-label={t(locale, "Close city search", "ปิดการค้นหาเมือง", "关闭城市搜索", "도시 검색 닫기", "都市検索を閉じる")}>&times;</button>
                {filteredCities.length > 0 && (
                  <div className="sbs-picker-list">
                    {filteredCities.map((c) => (
                      <button
                        type="button"
                        key={c.cityId}
                        className="sbs-picker-item"
                        onClick={() => handleAdd(c.cityId)}
                      >
                        <strong>{c.displayName}</strong>
                        {displayCountry(c.country) && <span>{displayCountry(c.country)}</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {selectedCities.length === 0 && (
            <div className="sbs-empty">
              <p className="sbs-empty-eyebrow">
                {t(locale, "EMPTY BASKET", "ตะกร้าว่าง", "篮子为空", "빈 바구니", "空のバスケット")}
              </p>
              <p className="sbs-empty-title">
                {t(
                  locale,
                  "Pick a city to start the comparison.",
                  "เลือกเมืองเพื่อเริ่มเปรียบเทียบ",
                  "选择一座城市开始比较。",
                  "비교를 시작하려면 도시를 선택하세요.",
                  "比較を開始するには都市を選択してください。",
                )}
              </p>
              <p className="sbs-empty-body">
                {t(
                  locale,
                  "Add up to five cities. Each column carries the five SLIC pillars, tier band, and resident-facing context side by side.",
                  "เพิ่มได้สูงสุดห้าเมือง แต่ละคอลัมน์จะแสดงทั้งห้าเสา คะแนนชั้น และบริบทสำหรับผู้อยู่อาศัยเคียงข้างกัน",
                  "最多可添加五座城市。每列并排呈现五大支柱、层级与本地生活背景。",
                  "최대 5개 도시를 추가하세요. 각 열에는 5개의 SLIC 기둥, 등급 구간 및 주민 관점 맥락이 나란히 표시됩니다.",
                  "最大5都市を追加できます。各列には5つのSLICの柱、ティアバンド、住民向けコンテキストが並んで表示されます。",
                )}
              </p>
            </div>
          )}
          {selectedCities.length > 0 && <div ref={columns} className="sbs-grid" style={{ gridTemplateColumns: `repeat(${selectedCities.length}, minmax(280px, 1fr))` }}>
            {selectedCities.map((city) => {
              const scorecard = `/city/${city.cityId}`;
              const isRanked = city.rankingStatus === "Ranked";
              const tier = getTier(city);
              const country = displayCountry(city.country);
              const grade = publicCoverageGrade(city.coverageGrade);
              const residualIncome = city.metrics?.pressure_disposable_income_ppp?.raw;
              return (
              <div className={`sbs-column tier-border-${tier}`} key={city.cityId}>
                <div className="sbs-city-header">
                  <a
                    href={appHref(scorecard)}
                    data-city-id={city.cityId}
                    onClick={(e) => {
                      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      try {
                        history.replaceState({ ...history.state, slicBasketReturnCity: city.cityId }, "");
                      } catch { /* Continue to the scorecard if history state is unavailable. */ }
                      onNavigate(scorecard);
                    }}
                    className="sbs-city-name-btn"
                    style={{ cursor: "pointer", textDecoration: "none" }}
                    title={t(locale, `View full ${city.displayName} scorecard`, `ดูสรุปคะแนน ${city.displayName} ทั้งหมด`, `查看 ${city.displayName} 完整评分卡`, `${city.displayName} 전체 스코어카드 보기`, `${city.displayName}の完全なスコアカードを表示`)}
                  >
                    {city.displayName}
                    <ExternalLinkMark />
                  </a>
                  {country
                    ? <span className="sbs-city-country">{country}</span>
                    : selectedCities.length > 1 && <span className="sbs-city-country" aria-hidden="true">&nbsp;</span>}
                  <span className={`sbs-city-tier tier-text-${tier}`}>{getStanding(city, locale)}</span>
                </div>

                <div className="sbs-slic-score">
                  <span className="sbs-slic-number">{city.slicScore.toFixed(1)}</span>
                  <span className="sbs-slic-label">{isRanked ? "SLIC" : exploratoryScoreLabel(locale)}</span>
                  <div className="sbs-slic-bar">
                    <div
                      style={{ width: `${city.slicScore}%`, background: "var(--text)" }}
                    />
                  </div>
                </div>

                <div className="sbs-slic-context">
                   <div className="sbs-context-item">
                     <span>{t(locale, "Type", "ประเภท", "类型", "유형", "タイプ")}</span>
                     <strong>
                       {city.cityType === "primary"
                         ? t(locale, "Primary", "เมืองหลัก", "主城市", "주요 도시", "主要都市")
                         : t(locale, "Secondary", "เมืองรอง", "次级城市", "보조 도시", "副都市")}
                     </strong>
                   </div>
                   <div className="sbs-context-item">
                     <span>{t(locale, "Region", "ภูมิภาค", "区域", "지역", "地域")}</span>
                     <strong>{city.region}</strong>
                   </div>
                   <div className="sbs-context-item">
                     <span>{t(locale, "Coverage grade", "เกรดข้อมูล", "覆盖等级", "커버리지 등급", "カバレッジ等級")}</span>
                     <strong>{grade ?? "—"}</strong>
                   </div>
                   {residualIncome != null && (
                     <div className="sbs-context-item">
                       <span>{t(locale, "After essentials", "หลังหักค่าใช้จ่ายจำเป็น", "扣除基本开支后", "필수 지출 후", "必需費控除後")}</span>
                       <strong className="sbs-context-amount">Int$ {Math.round(residualIncome).toLocaleString(localeNumberFormat[locale])}{t(locale, "/mo", "/เดือน", "/月", "/월", "/月")}</strong>
                     </div>
                   )}
                </div>

                <div className="sbs-pillars">
                  {PILLAR_ORDER.map((pillar) => {
                    const score = city[`${pillar}Score`];
                    return (
                    <div className="sbs-pillar-row" key={pillar} data-pillar={pillar}>
                      <span className="sbs-pillar-label">{labels[pillar]}</span>
                      <span className="sbs-pillar-score">
                        {score != null ? score.toFixed(1) : (
                          <>
                            <span aria-hidden="true">—</span>
                            <span className="visually-hidden">{t(locale, "No pillar score", "ไม่มีคะแนนเสาหลัก", "无支柱评分", "기둥 점수 없음", "柱のスコアなし")}</span>
                          </>
                        )}
                      </span>
                      <div className="sbs-pillar-bar">
                        {score != null && <div
                          style={{
                            width: `${score}%`,
                            background: PILLAR_COLORS[pillar],
                          }}
                        />}
                      </div>
                    </div>
                    );
                  })}
                </div>

              </div>
              );
            })}
          </div>}
        </section>
      </main>
      <SiteFooter onNavigate={onNavigate} locale={locale} />
    </>
  );
}
