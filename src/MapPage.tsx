import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { FeatureCollection } from "geojson";
import land110m from "world-atlas/land-110m.json";
import publishedData from "./data/publishedRankingData.json";
import { CITY_COORDINATES } from "./data/cityCoordinates";
import { displayCountry } from "./cityUtils";
import { t } from "./i18n";
import { appHref } from "./routing";
import { publicCoverageGrade, watchlistLabel } from "./publicationDisplay";
import SiteFooter from "./SiteFooter";
import type { Locale, SitePath } from "./types";

interface PublishedCity {
  cityId: string;
  displayName: string;
  country: string;
  region: string;
  slicScore: number | null;
  rank: number;
  rankingStatus: string;
  coverageGrade: string;
}

interface CityPoint extends PublishedCity {
  x: number;
  y: number;
}

const VIEW_W = 1200;
const VIEW_H = 600;
const TOUCH_RADIUS = 22;
const SCORE_BANDS = [["<35", 0], ["35–<45", 35], ["45–<55", 45], ["55–<65", 55], ["≥65", 65]] as const;

function navigateLink(
  event: React.MouseEvent<HTMLAnchorElement | SVGAElement>,
  onNavigate: (path: SitePath) => void,
  path: SitePath | `/city/${string}`,
) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  onNavigate(path as SitePath);
}

/** Sanzo Wada palette ramp driven by SLIC score 0..100. */
function scoreColor(score: number | null): string {
  if (score == null) return "#9a9088";
  // Wada Palette: low = Wada Red (#a72144), mid-low = Raw Sienna (#8c4a2a),
  // mid = English Red (#d96629), mid-high = Pine (#2e7868), high = Viridian (#1a6b5a).
  const clamped = Math.max(0, Math.min(100, score));
  if (clamped >= 65) return "#1a6b5a";     // Wada Viridian (strong)
  if (clamped >= 55) return "#2e7868";     // Wada Pine
  if (clamped >= 45) return "#d96629";     // Wada English Red (mid)
  if (clamped >= 35) return "#8c4a2a";     // Wada Raw Sienna
  return "#a72144";                         // Wada Red (Dr Non signature)
}

/** Dot size by SLIC score — slightly larger for higher ranks so top cities are legible. */
function dotRadius(score: number | null): number {
  if (score == null) return 3;
  if (score >= 60) return 6;
  if (score >= 50) return 5;
  if (score >= 40) return 4.2;
  return 3.5;
}

const mapCopy = {
  grade:     { en: "Grade",     th: "เกรด",          zh: "覆盖",   ko: "등급",      ja: "グレード"       },
};

function mapStatus(city: PublishedCity, locale: Locale) {
  const grade = publicCoverageGrade(city.coverageGrade);
  const status = city.rankingStatus === "Ranked"
    ? `#${city.rank} · SLIC ${city.slicScore?.toFixed(1)}`
    : watchlistLabel(locale);
  return grade ? `${status} · ${mapCopy.grade[locale]} ${grade}` : status;
}

function mapCityLabel(city: PublishedCity, locale: Locale) {
  return [city.displayName, displayCountry(city.country), mapStatus(city, locale)].filter(Boolean).join(" · ");
}

export default function MapPage({
  onNavigate,
  locale,
}: {
  onNavigate: (path: SitePath) => void;
  locale: Locale;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [nearby, setNearby] = useState<CityPoint[] | null>(null);
  const tapPoint = useRef<{ x: number; y: number } | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const resultStatusRef = useRef<HTMLParagraphElement>(null);
  const resultListRef = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    if (!nearby) return;
    const target = resultListRef.current?.firstElementChild ?? resultStatusRef.current;
    target?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [nearby]);

  // Project geometry once
  const { landPath, cityPoints } = useMemo(() => {
    const projection = geoNaturalEarth1()
      .fitExtent([[10, 10], [VIEW_W - 10, VIEW_H - 10]], {
        type: "Sphere",
      });
    const path = geoPath(projection);

    const topology = land110m as unknown as Topology;
    const land = feature(topology, topology.objects.land as GeometryCollection) as FeatureCollection;
    const landPath = path(land) ?? "";

    // Every published city — ranked ones get scored colour, Watchlist gets a
    // neutral grey dot so the map shows the full dataset honestly.
    const cities = (publishedData.cities as PublishedCity[])
      .map((c) => {
        const coord = CITY_COORDINATES[c.cityId];
        if (!coord) return null;
        const [lat, lng] = coord;
        const pt = projection([lng, lat]);
        if (!pt) return null;
        return { ...c, x: pt[0], y: pt[1] };
      })
      .filter((c): c is PublishedCity & { x: number; y: number } => c !== null);

    return { landPath, cityPoints: cities };
  }, []);

  // `?city=<id>` focuses the map on a specific city. From the city
  // scorecard "View on World Map" CTA the param carries the full cityId
  // (e.g. "th-bangkok"); accept the bare slug too for pasted links.
  const focusedCity = useMemo<CityPoint | null>(() => {
    if (typeof window === "undefined") return null;
    const raw = new URLSearchParams(window.location.search).get("city")?.toLowerCase().trim();
    if (!raw) return null;
    const match = cityPoints.find(
      (c) => c.cityId.toLowerCase() === raw || c.cityId.toLowerCase() === `th-${raw}` || c.cityId.toLowerCase().endsWith(`-${raw}`),
    );
    return match ?? null;
  }, [cityPoints]);

  const cityCount = cityPoints.length;
  const rankedCount = cityPoints.filter((city) => city.rankingStatus === "Ranked").length;
  const hovered = cityPoints.find((city) => city.cityId === hoveredId);
  const needle = query.trim().toLocaleLowerCase(locale);
  const results = nearby ?? (needle ? cityPoints.filter((city) =>
    city.displayName.toLocaleLowerCase(locale).includes(needle)
  ).sort((a, b) => a.displayName.localeCompare(b.displayName, locale)) : null);
  const resultStatus = nearby
    ? nearby.length
      ? t(locale, `Cities near your tap (${nearby.length})`, `เมืองใกล้จุดที่แตะ (${nearby.length})`, `点击位置附近的城市（${nearby.length}）`, `터치한 곳 주변 도시 (${nearby.length})`, `タップした地点の近くの都市（${nearby.length}）`)
      : t(locale, "No cities near that point.", "ไม่มีเมืองใกล้จุดที่แตะ", "该位置附近没有城市。", "이 지점 주변에 도시가 없습니다.", "この地点の近くに都市はありません。")
    : results?.length
      ? t(locale, `Matching cities (${results.length})`, `เมืองที่ตรงกับคำค้น (${results.length})`, `匹配的城市（${results.length}）`, `검색 결과 (${results.length})`, `検索結果（${results.length}）`)
      : results
        ? t(locale, "No match. Try the published name, e.g. Bangkok.", "ไม่พบเมือง ลองใช้ชื่อที่ดัชนีเผยแพร่ เช่น Bangkok", "没有匹配的城市。请尝试索引中使用的名称，例如 Bangkok。", "일치하는 도시가 없습니다. 지수에 표기된 이름(예: Bangkok)을 입력해 보세요.", "該当する都市がありません。掲載名（例：Bangkok）で検索してください。")
        : "";

  function selectNearTap(event: React.MouseEvent<SVGSVGElement>) {
    const tap = tapPoint.current;
    tapPoint.current = null;
    if (!tap || event.detail === 0) return;
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;

    // WebKit can retarget the click to a tiny nearby link. Use the original
    // touch coordinates and measure the radius in CSS pixels.
    const cities = cityPoints.map((city) => {
      const point = new DOMPoint(city.x, city.y).matrixTransform(matrix);
      return { city, distance: Math.hypot(point.x - tap.x, point.y - tap.y) };
    }).filter(({ distance }) => distance <= TOUCH_RADIUS)
      .sort((a, b) => a.distance - b.distance)
      .map(({ city }) => city);

    event.preventDefault();
    event.stopPropagation();
    setNearby(cities);
    setQuery("");
    setHoveredId(cities.length === 1 ? cities[0].cityId : null);
  }

  return (
    <>
      <main>
      <section className="map-page section">
        <h1 className="map-title">
          {t(locale, "City map", "แผนที่เมือง", "城市地图", "도시 지도", "都市地図")}
        </h1>

        <div className="map-instrument">
        <a
          className="skip-link map-skip"
          href="#map-city-search"
          onClick={(event) => {
            event.preventDefault();
            searchRef.current?.focus();
          }}
        >
          {t(locale, "Skip map pins and find a city", "ข้ามหมุดแผนที่ไปค้นหาเมือง", "跳过地图标记，查找城市", "지도 표시를 건너뛰고 도시 찾기", "地図上のピンを飛ばして都市を探す")}
        </a>
        <div className="map-wrapper">
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            role="group"
            aria-label={t(locale, "World map of SLIC cities", "แผนที่โลกของเมือง SLIC", "SLIC 城市世界地图", "SLIC 도시 세계 지도", "SLIC都市の世界地図")}
            className="map-svg"
            onPointerDownCapture={(event) => {
              tapPoint.current = event.isPrimary && (event.pointerType === "touch" || event.pointerType === "pen")
                ? { x: event.clientX, y: event.clientY }
                : null;
            }}
            onPointerCancelCapture={() => { tapPoint.current = null; }}
            onClickCapture={selectNearTap}
          >
            {/* Land mass */}
            <path
              d={landPath}
              fill="#efe9df"
              stroke="#d8d0c8"
              strokeWidth={0.4}
            />

            {/* Ranked cities are circles. Watchlist squares use the same projected centres. */}
            <g className="map-dots">
              {cityPoints.map((c) => {
                const isHovered = c.cityId === hoveredId;
                const isFocused = c.cityId === focusedCity?.cityId;
                const isRanked = c.rankingStatus === "Ranked";
                const r = isRanked ? dotRadius(c.slicScore) : 3.5;
                const fill = isRanked ? scoreColor(c.slicScore) : "var(--text-note)";
                const tooltip = mapCityLabel(c, locale);
                const markerProps = {
                  className: "map-city-marker",
                  fill,
                  fillOpacity: isRanked && !isHovered && !isFocused ? 0.88 : 1,
                  stroke: isFocused ? "var(--text)" : "var(--white)",
                  strokeWidth: isFocused ? 1.6 : 0.8,
                };
                return (
                  <a
                    key={c.cityId}
                    href={appHref(`/city/${c.cityId}`)}
                    aria-label={tooltip}
                    onClick={(e) => navigateLink(e, onNavigate, `/city/${c.cityId}`)}
                    onMouseEnter={() => setHoveredId(c.cityId)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(c.cityId)}
                    onBlur={() => setHoveredId(null)}
                  >
                    {isFocused && (
                      <circle
                        cx={c.x}
                        cy={c.y}
                        r={r + 9}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.6}
                        strokeOpacity={0.7}
                      />
                    )}
                    {isHovered && !isFocused && (
                      <circle
                        cx={c.x}
                        cy={c.y}
                        r={r + 5}
                        fill={fill}
                        fillOpacity={0.18}
                      />
                    )}
                    {isRanked ? (
                      <circle {...markerProps} cx={c.x} cy={c.y} r={r}><title>{tooltip}</title></circle>
                    ) : (
                      <rect {...markerProps} x={c.x - r} y={c.y - r} width={2 * r} height={2 * r}>
                        <title>{tooltip}</title>
                      </rect>
                    )}
                  </a>
                );
              })}
            </g>

            {/* Hovered city label */}
            {hovered && (
              <g className="map-hover-label" pointerEvents="none">
                <text
                  x={hovered.x + 10}
                  y={hovered.y - 10}
                  fontFamily="'Jost', 'Source Sans 3', sans-serif"
                  fontSize={13}
                  fontWeight={700}
                  fill="#1c1914"
                >
                  {hovered.displayName}
                </text>
                <text
                  x={hovered.x + 10}
                  y={hovered.y + 6}
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={10}
                  fill="#6b6459"
                >
                  {mapStatus(hovered, locale)}
                </text>
              </g>
            )}
          </svg>
        </div>

        <div className="map-controls">
          <div className="map-legend">
            <span className="map-legend-label">
              {t(locale, "SLIC score", "คะแนน SLIC", "SLIC 分数", "SLIC 점수", "SLICスコア")}
            </span>
            <div className="map-legend-scale">
              {SCORE_BANDS.map(([label, threshold]) => (
                <span key={label}><i style={{ "--map-swatch": scoreColor(threshold) } as React.CSSProperties} /> {label}</span>
              ))}
            </div>
            <span className="map-legend-watchlist"><i /> {watchlistLabel(locale)}</span>
          </div>

          <div className="map-lookup">
          <label htmlFor="map-city-search">
            {t(locale, "Find a city", "ค้นหาเมือง", "查找城市", "도시 찾기", "都市を探す")}
          </label>
          <input
            ref={searchRef}
            id="map-city-search"
            type="search"
            value={query}
            placeholder={t(locale, "e.g. Bangkok", "เช่น Bangkok", "例如 Bangkok", "예: Bangkok", "例：Bangkok")}
            autoComplete="off"
            onChange={(event) => {
              setQuery(event.target.value);
              setNearby(null);
              setHoveredId(null);
            }}
          />
          </div>
        </div>
        <div className="map-readout">
          <p className="map-result-status" ref={resultStatusRef} role="status">{resultStatus}</p>
          {results && results.length > 0 && (
            <ul className="map-city-results" ref={resultListRef}>
              {results.map((city) => (
                <li key={city.cityId}>
                  <a
                    href={appHref(`/city/${city.cityId}`)}
                    onClick={(event) => navigateLink(event, onNavigate, `/city/${city.cityId}`)}
                    onFocus={() => setHoveredId(city.cityId)}
                    onBlur={() => setHoveredId(null)}
                  >
                    <strong>{[city.displayName, displayCountry(city.country)].filter(Boolean).join(" · ")}</strong>
                    <span>{mapStatus(city, locale)}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          {focusedCity && !results && (
            <p className="map-focus-banner">
              {mapCityLabel(focusedCity, locale)}{" "}
              <a
                href={appHref(`/city/${focusedCity.cityId}`)}
                onClick={(event) => navigateLink(event, onNavigate, `/city/${focusedCity.cityId}`)}
              >
                {t(locale, "Open scorecard →", "เปิดสรุปคะแนน →", "打开评分卡 →", "스코어카드 열기 →", "スコアカードを開く →")}
              </a>
            </p>
          )}
        </div>
        </div>

        <div className="map-footer-note">
          <p>
            {t(
              locale,
              `${cityCount} cities, ${rankedCount} ranked. Coverage is concentrated in Asia-Pacific and Europe.`,
              `ทั้งหมด ${cityCount} เมือง จัดอันดับ ${rankedCount} เมือง ส่วนใหญ่อยู่ในเอเชียแปซิฟิกและยุโรป`,
              `共覆盖 ${cityCount} 座城市，其中 ${rankedCount} 座参与排名。覆盖范围以亚太和欧洲为主。`,
              `전체 ${cityCount}개 도시 중 ${rankedCount}개에 순위를 매겼습니다. 조사 범위는 아시아태평양과 유럽에 집중되어 있습니다.`,
              `対象の ${cityCount} 都市のうち、${rankedCount} 都市を順位付けしています。対象は主にアジア太平洋と欧州です。`,
            )}{" "}
            <a
              href={appHref("/methodology")}
              onClick={(e) => navigateLink(e, onNavigate, "/methodology")}
            >
              {t(locale, "Methodology →", "ระเบียบวิธี →", "方法论 →", "방법론 →", "方法論 →")}
            </a>
          </p>
        </div>
      </section>

      </main>

      <SiteFooter onNavigate={onNavigate} locale={locale} />
    </>
  );
}
