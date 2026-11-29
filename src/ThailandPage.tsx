import { useMemo, useState } from "react";
import { getCopy } from "./siteCopy";
import { t } from "./i18n";
import { rankingPublication } from "./rankingPublication";
import SiteFooter from "./SiteFooter";
import { thailandProvinces, thailandRegions } from "./thailandData";
import type { Locale, SitePath } from "./types";

type ScorePillar = "overall" | "safety" | "economy" | "health" | "education" | "environment" | "infrastructure" | "culture";

function PublishedComparisonCells({ cityId }: { cityId: string }) {
  const city = rankingPublication.cities.find(row => row.cityId === cityId && row.rankingStatus === "Ranked");
  return city ? <><td>#{city.rank}</td><td>{city.slicScore.toFixed(1)}</td></> : <><td>–</td><td>–</td></>;
}

const pillarLabels: Record<Locale, Record<ScorePillar, string>> = {
  en: {
    overall: "Overall",
    safety: "Safety",
    economy: "Economy",
    health: "Health",
    education: "Education",
    environment: "Environment",
    infrastructure: "Infrastructure",
    culture: "Culture",
  },
  th: {
    overall: "ภาพรวม",
    safety: "ความปลอดภัย",
    economy: "เศรษฐกิจ",
    health: "สุขภาพ",
    education: "การศึกษา",
    environment: "สิ่งแวดล้อม",
    infrastructure: "โครงสร้างพื้นฐาน",
    culture: "วัฒนธรรม",
  },
  zh: {
    overall: "总分",
    safety: "安全",
    economy: "经济",
    health: "健康",
    education: "教育",
    environment: "环境",
    infrastructure: "基础设施",
    culture: "文化",
  },
  ko: {
    overall: "종합",
    safety: "안전",
    economy: "경제",
    health: "보건",
    education: "교육",
    environment: "환경",
    infrastructure: "인프라",
    culture: "문화",
  },
  ja: {
    overall: "総合",
    safety: "安全",
    economy: "経済",
    health: "健康",
    education: "教育",
    environment: "環境",
    infrastructure: "インフラ",
    culture: "文化",
  },
};

const thailandUiCopy: Record<
  Locale,
  {
    scope: string;
    ranked: string;
    all: string;
    region: string;
    allRegions: string;
    sortBy: string;
    topProvinces: string;
    leadingOn: string;
    topSummary: string;
    fullTable: string;
    remaining: string;
    rank: string;
    rankLabel: string;
    province: string;
    regionColumn: string;
    gppPerCapita: string;
    avgIncome: string;
    perMonth: string;
    pm25: string;
    beds: string;
    crime: string;
    green: string;
    provisional: string;
    infraShort: string;
    patternsEyebrow: string;
    patternsTitle: string;
    patternsSummary: string;
    centralLabel: string;
    centralTitle: string;
    centralBody: string;
    northLabel: string;
    northTitle: string;
    northBody: string;
    isanLabel: string;
    isanTitle: string;
    isanBody: string;
    southEastLabel: string;
    southEastTitle: string;
    southEastBody: string;
  }
> = {
  en: {
    scope: "Scope",
    ranked: "Ranked",
    all: "All provinces",
    region: "Region",
    allRegions: "All",
    sortBy: "Sort by pillar",
    topProvinces: "Top provinces",
    leadingOn: "Leading on",
    topSummary: "Cards show score breakdowns across all pillars with key provincial metrics.",
    fullTable: "Full table",
    remaining: "Remaining provinces",
    rank: "Rank",
    rankLabel: "Rank",
    province: "Province",
    regionColumn: "Region",
    gppPerCapita: "GPP / capita",
    avgIncome: "Avg income",
    perMonth: "/mo",
    pm25: "PM2.5",
    beds: "Beds/10k",
    crime: "Crime",
    green: "Green %",
    provisional: "provisional",
    infraShort: "Infra",
    patternsEyebrow: "Regional patterns",
    patternsTitle: "What the provincial data reveals",
    patternsSummary:
      "Thailand's internal SLIC landscape shows sharp tradeoffs between economic output and environmental quality, and between infrastructure scale and cultural depth.",
    centralLabel: "Central",
    centralTitle: "Economic gravity, environmental cost",
    centralBody:
      "Bangkok and its satellites dominate on economy and infrastructure, but PM2.5 levels, congestion, and housing pressure make daily life harder than the numbers suggest. Nonthaburi and Pathum Thani benefit from proximity but inherit the same air-quality burden.",
    northLabel: "North",
    northTitle: "Cultural richness, seasonal strain",
    northBody:
      "Chiang Mai and Chiang Rai score highest on culture but carry the worst PM2.5 readings nationally due to seasonal agricultural burning. Air quality is the region's most visible weakness and most urgent policy target.",
    isanLabel: "Northeast (Isan)",
    isanTitle: "Human warmth, economic gaps",
    isanBody:
      "Isan provinces score well on safety and cultural vitality but face the lowest economic indicators. University hospital hubs like Khon Kaen show what targeted investment can do for health and education scores.",
    southEastLabel: "South & East",
    southEastTitle: "Best air, uneven depth",
    southEastBody:
      "Coastal provinces like Krabi and Phuket have Thailand's cleanest air and strongest tourism economies, but health infrastructure and education access remain thinner. The Eastern Seaboard (Chonburi, Rayong) shows industrial economic strength.",
  },
  th: {
    scope: "ขอบเขต",
    ranked: "จังหวัดที่จัดอันดับ",
    all: "ทุกจังหวัด",
    region: "ภูมิภาค",
    allRegions: "ทั้งหมด",
    sortBy: "เรียงตามเสาหลัก",
    topProvinces: "จังหวัดเด่น",
    leadingOn: "นำในด้าน",
    topSummary: "การ์ดแสดงคะแนนรายเสาหลักพร้อมตัวชี้วัดสำคัญของแต่ละจังหวัด",
    fullTable: "ตารางเต็ม",
    remaining: "จังหวัดที่เหลือ",
    rank: "อันดับ",
    rankLabel: "อันดับ",
    province: "จังหวัด",
    regionColumn: "ภูมิภาค",
    gppPerCapita: "GPP / คน",
    avgIncome: "รายได้เฉลี่ย",
    perMonth: "/เดือน",
    pm25: "PM2.5",
    beds: "เตียง/หมื่นคน",
    crime: "อาชญากรรม",
    green: "พื้นที่สีเขียว %",
    provisional: "ชั่วคราว",
    infraShort: "โครงสร้าง",
    patternsEyebrow: "รูปแบบเชิงภูมิภาค",
    patternsTitle: "สิ่งที่ข้อมูลระดับจังหวัดกำลังบอกเรา",
    patternsSummary:
      "ภูมิทัศน์ SLIC ภายในประเทศไทยเผยให้เห็นการแลกเปลี่ยนที่คมชัดระหว่างผลผลิตทางเศรษฐกิจกับคุณภาพสิ่งแวดล้อม และระหว่างขนาดโครงสร้างพื้นฐานกับความลึกทางวัฒนธรรม",
    centralLabel: "ภาคกลาง",
    centralTitle: "แรงโน้มเศรษฐกิจ กับต้นทุนสิ่งแวดล้อม",
    centralBody:
      "กรุงเทพฯ และจังหวัดปริมณฑลโดดเด่นด้านเศรษฐกิจและโครงสร้างพื้นฐาน แต่ PM2.5 การจราจร และแรงกดดันด้านที่อยู่อาศัยทำให้ชีวิตจริงยากกว่าที่ตัวเลขบอก นนทบุรีและปทุมธานีได้ประโยชน์จากความใกล้เมืองหลวง แต่ก็รับภาระอากาศแบบเดียวกัน",
    northLabel: "ภาคเหนือ",
    northTitle: "วัฒนธรรมเข้มข้น แต่เผชิญแรงกดดันตามฤดูกาล",
    northBody:
      "เชียงใหม่และเชียงรายได้คะแนนวัฒนธรรมสูง แต่มีค่า PM2.5 หนักที่สุดจากการเผาทางการเกษตรตามฤดูกาล คุณภาพอากาศจึงเป็นจุดอ่อนที่ชัดที่สุดและเป็นเป้าหมายนโยบายเร่งด่วนของภูมิภาค",
    isanLabel: "ภาคตะวันออกเฉียงเหนือ",
    isanTitle: "ความอบอุ่นของผู้คน กับช่องว่างทางเศรษฐกิจ",
    isanBody:
      "จังหวัดอีสานทำได้ดีด้านความปลอดภัยและพลังวัฒนธรรม แต่ยังเผชิญตัวชี้วัดเศรษฐกิจที่ต่ำกว่า พื้นที่อย่างขอนแก่นแสดงให้เห็นว่าการลงทุนแบบเจาะจงสามารถดันคะแนนสุขภาพและการศึกษาได้มากเพียงใด",
    southEastLabel: "ภาคใต้และภาคตะวันออก",
    southEastTitle: "อากาศดีที่สุด แต่ความลึกยังไม่เท่ากัน",
    southEastBody:
      "จังหวัดชายฝั่งอย่างกระบี่และภูเก็ตมีอากาศดีที่สุดและเศรษฐกิจท่องเที่ยวแข็งแรง แต่โครงสร้างสุขภาพและการเข้าถึงการศึกษายังบางกว่า ขณะที่ชลบุรีและระยองแสดงพลังเศรษฐกิจอุตสาหกรรมอย่างชัดเจน",
  },
  zh: {
    scope: "范围",
    ranked: "正式排序",
    all: "全部府省",
    region: "地区",
    allRegions: "全部",
    sortBy: "按支柱排序",
    topProvinces: "领先府省",
    leadingOn: "该支柱领先",
    topSummary: "卡片展示各支柱分数结构以及关键省级指标。",
    fullTable: "完整表格",
    remaining: "其余府省",
    rank: "排名",
    rankLabel: "排名",
    province: "府省",
    regionColumn: "地区",
    gppPerCapita: "人均 GPP",
    avgIncome: "平均收入",
    perMonth: "/月",
    pm25: "PM2.5",
    beds: "每万人床位",
    crime: "犯罪",
    green: "绿化 %",
    provisional: "暂列",
    infraShort: "基础设施",
    patternsEyebrow: "区域格局",
    patternsTitle: "省级数据真正揭示了什么",
    patternsSummary:
      "泰国内部的 SLIC 地图清楚显示了经济产出与环境质量之间、基础设施规模与文化厚度之间的现实权衡。",
    centralLabel: "中部",
    centralTitle: "经济引力与环境代价",
    centralBody:
      "曼谷及其卫星府在经济和基础设施上占优，但 PM2.5、拥堵与住房压力让日常生活比数字显示得更艰难。暖武里与巴吞他尼受益于邻近首都，同时也承受同样的空气质量负担。",
    northLabel: "北部",
    northTitle: "文化丰度与季节性压力",
    northBody:
      "清迈与清莱在文化上得分很高，但因季节性农业焚烧而承受全国最差的 PM2.5。空气质量是该区域最可见也最紧迫的政策短板。",
    isanLabel: "东北（Isan）",
    isanTitle: "人情温度与经济缺口",
    isanBody:
      "伊桑诸府在安全与文化活力上表现不错，但经济指标仍偏弱。像孔敬这样的大学医疗中心说明，定向投资能够明显抬升健康与教育得分。",
    southEastLabel: "南部与东部",
    southEastTitle: "空气最佳，但深度不均",
    southEastBody:
      "甲米和普吉等沿海府拥有泰国最干净的空气和强劲的旅游经济，但医疗基础和教育可及性仍较薄。东部海岸带的春武里和罗勇则显示出工业经济实力。",
  },
  ko: {
    scope: "범위",
    ranked: "순위 지정",
    all: "전체 주",
    region: "지역",
    allRegions: "전체",
    sortBy: "기둥별 정렬",
    topProvinces: "상위 주",
    leadingOn: "선두 분야",
    topSummary: "카드는 모든 기둥의 점수 구성과 주요 주별 지표를 보여줍니다.",
    fullTable: "전체 표",
    remaining: "나머지 주",
    rank: "순위",
    rankLabel: "순위",
    province: "주",
    regionColumn: "지역",
    gppPerCapita: "1인당 GPP",
    avgIncome: "평균 소득",
    perMonth: "/월",
    pm25: "PM2.5",
    beds: "병상/만명",
    crime: "범죄율",
    green: "녹지 %",
    provisional: "잠정치",
    infraShort: "인프라",
    patternsEyebrow: "지역 패턴",
    patternsTitle: "주별 데이터가 드러내는 것",
    patternsSummary:
      "태국 내부의 SLIC 지형은 경제 산출과 환경 품질, 그리고 인프라 규모와 문화적 깊이 사이의 극명한 상충관계를 보여줍니다.",
    centralLabel: "중부",
    centralTitle: "경제 중심지, 환경 비용",
    centralBody:
      "방콕과 위성 도시들은 경제와 인프라에서 탁월하지만 PM2.5, 교통 혼잡, 주거 압박으로 실제 생활은 수치보다 더 힘듭니다. 논타부리와 파툼타니는 수도 인접의 이점을 누리지만 같은 대기질 부담을 안고 있습니다.",
    northLabel: "북부",
    northTitle: "문화적 풍요, 계절적 부담",
    northBody:
      "치앙마이와 치앙라이는 문화 점수가 가장 높지만 계절적 농업 소각으로 전국 최악의 PM2.5를 기록합니다. 대기질은 이 지역의 가장 뚜렷한 약점이자 가장 시급한 정책 과제입니다.",
    isanLabel: "북동부 (이산)",
    isanTitle: "사람의 온기, 경제적 격차",
    isanBody:
      "이산 주들은 안전과 문화 활력에서 좋은 점수를 보이지만 경제 지표는 최하위를 유지합니다. 콘깬 같은 대학병원 거점은 집중 투자가 보건 및 교육 점수에 어떤 영향을 미칠 수 있는지 보여줍니다.",
    southEastLabel: "남부 및 동부",
    southEastTitle: "최고의 공기질, 고르지 않은 깊이",
    southEastBody:
      "끄라비와 푸껫 같은 해안 주들은 태국에서 가장 깨끗한 공기와 강한 관광 경제를 자랑하지만 의료 인프라와 교육 접근성은 여전히 부족합니다. 동부 해안 지대인 촌부리와 라용은 산업 경제의 강점을 보여줍니다.",
  },
  ja: {
    scope: "対象範囲",
    ranked: "順位付き",
    all: "全府",
    region: "地域",
    allRegions: "すべて",
    sortBy: "柱で並べ替え",
    topProvinces: "上位府",
    leadingOn: "リード分野",
    topSummary: "カードは全柱のスコア構成と主要な府別指標を表示します。",
    fullTable: "全表",
    remaining: "残りの府",
    rank: "順位",
    rankLabel: "順位",
    province: "府",
    regionColumn: "地域",
    gppPerCapita: "一人当たりGPP",
    avgIncome: "平均所得",
    perMonth: "/月",
    pm25: "PM2.5",
    beds: "病床/万人",
    crime: "犯罪率",
    green: "緑地 %",
    provisional: "暫定値",
    infraShort: "インフラ",
    patternsEyebrow: "地域パターン",
    patternsTitle: "府別データが明らかにすること",
    patternsSummary:
      "タイ国内のSLIC地図は、経済産出と環境品質の間、そしてインフラ規模と文化的深みの間にある明確なトレードオフを示しています。",
    centralLabel: "中部",
    centralTitle: "経済の重力と環境コスト",
    centralBody:
      "バンコクと衛星都市は経済とインフラで優位に立つが、PM2.5・渋滞・住宅圧力により実際の生活は数字が示すより困難です。ノンタブリーとパトゥムタニーは首都近隣の恩恵を受けつつ、同じ大気質の負担を抱えています。",
    northLabel: "北部",
    northTitle: "文化的豊かさと季節的負担",
    northBody:
      "チェンマイとチェンライは文化スコアが最も高いが、季節的な農業焼却により全国最悪のPM2.5を記録します。大気質はこの地域で最も顕著な弱点であり、最も緊急な政策課題です。",
    isanLabel: "東北部（イサーン）",
    isanTitle: "人の温かさと経済格差",
    isanBody:
      "イサーンの府は安全と文化活力では好成績を収めるが、経済指標では依然として最下位です。コンケンのような大学病院拠点は、集中投資が保健・教育スコアにどれほど貢献できるかを示しています。",
    southEastLabel: "南部・東部",
    southEastTitle: "最高の空気質、不均一な深み",
    southEastBody:
      "クラビやプーケットなどの沿岸府はタイで最もきれいな空気と強い観光経済を持つが、医療インフラと教育アクセスは薄いままです。東部臨海地帯のチョンブリーとラヨーンは工業経済の強みを示しています。",
  },
};

function formatBaht(value: number): string {
  return new Intl.NumberFormat("th-TH", { maximumFractionDigits: 0 }).format(value);
}

function scoreColor(score: number): string {
  if (score >= 80) return "var(--accent-cyan)";   // excellent
  if (score >= 65) return "var(--accent-blue)";   // good
  if (score >= 50) return "var(--accent-amber-text)";  // moderate — text variant clears AA on cream
  return "var(--accent-red)";                     // poor
}

function ScoreBar({ score, label }: { score: number; label: string }) {
  return (
    <div className="th-score-bar">
      <div className="th-score-bar-header">
        <span>{label}</span>
        <strong style={{ color: scoreColor(score) }}>{score}</strong>
      </div>
      <div className="metric-track">
        <div className="metric-fill" style={{ width: `${score}%`, background: scoreColor(score) }} />
      </div>
    </div>
  );
}

export default function ThailandPage({
  onNavigate,
  locale,
}: {
  onNavigate: (path: SitePath) => void;
  locale: Locale;
}) {
  const copy = getCopy(locale);
  const ui = thailandUiCopy[locale];
  const [pillar, setPillar] = useState<ScorePillar>("overall");
  const [region, setRegion] = useState<string>("All");
  const [scope, setScope] = useState<"ranked" | "all">("all");

  const filtered = useMemo(() => {
    let rows = scope === "ranked"
      ? thailandProvinces.filter((p) => p.status === "ranked")
      : [...thailandProvinces];
    if (region !== "All") {
      rows = rows.filter((p) => p.region === region);
    }
    return rows.sort((a, b) => b.scores[pillar] - a.scores[pillar]);
  }, [pillar, region, scope]);

  const topCards = filtered.slice(0, 5);
  const tableRows = filtered.slice(5);

  return (
    <>
      <header className="rankings-hero section">
        <div className="rankings-hero-grid">
          <div>
            <p className="eyebrow">{copy.thailand.eyebrow}</p>
            <h1 className="rankings-title">{copy.thailand.title}</h1>
            <p className="hero-intro">{copy.thailand.intro}</p>
            <p className="rankings-filter-note">{copy.thailand.note}</p>
          </div>

          <div className="rankings-controls thailand-filters">
            <div className="rankings-filter-group">
              <div>
                <p className="panel-label">{ui.scope}</p>
                <div className="region-switch" role="group" aria-label={t(locale, "Board scope", "ขอบเขตกระดาน", "面板范围", "보드 범위", "ボード範囲")}>
                  <button type="button" className={scope === "ranked" ? "region-button active" : "region-button"} onClick={() => setScope("ranked")}>{ui.ranked}</button>
                  <button type="button" className={scope === "all" ? "region-button active" : "region-button"} onClick={() => setScope("all")}>{ui.all}</button>
                </div>
              </div>

            </div>

            <div className="thailand-filter-fields">
              <label>
                <span className="panel-label">{ui.region}</span>
                <select value={region} onChange={(event) => setRegion(event.target.value)}>
                  <option value="All">{ui.allRegions}</option>
                  {thailandRegions.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </label>
              <label>
                <span className="panel-label">{ui.sortBy}</span>
                <select value={pillar} onChange={(event) => setPillar(event.target.value as ScorePillar)}>
                  {Object.entries(pillarLabels[locale]).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
              </label>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className="rankings-top section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{ui.topProvinces}</p>
              <h2>{ui.leadingOn} {pillarLabels[locale][pillar].toLowerCase()}</h2>
            </div>
            <p className="section-summary">{ui.topSummary}</p>
          </div>

          <div className="ranking-card-grid">
            {topCards.map((province, index) => (
              <article className="ranking-detail-card" key={province.id}>
                <div className="ranking-detail-head">
                  <div>
                    <p className="panel-label">{ui.rankLabel} {String(index + 1).padStart(2, "0")}</p>
                    <h3>{province.nameEn}</h3>
                    <p className="city-location">{province.nameTh} / {province.region}</p>
                  </div>
                  <div className="detail-score">
                    <strong style={{ color: scoreColor(province.scores[pillar]) }}>{province.scores[pillar]}</strong>
                    <span>{pillarLabels[locale][pillar]}</span>
                  </div>
                </div>

                <p className="city-tagline">{province.tagline[locale]}</p>

                {province.mayor && (
                  <p className="city-mayor" style={{ fontSize: "0.78rem", color: "#6b6459", margin: "0 0 0.6rem" }}>
                    {locale === "th" ? "ผู้ว่าฯ" : locale === "zh" ? "市长" : locale === "ko" ? "지사" : locale === "ja" ? "知事" : "Mayor"}{" "}
                    <strong>{locale === "th" && province.mayorTh ? province.mayorTh : province.mayor}</strong>
                  </p>
                )}

                <div style={{ display: "grid", gap: "0.5rem" }}>
                  <ScoreBar score={province.scores.safety} label={pillarLabels[locale].safety} />
                  <ScoreBar score={province.scores.economy} label={pillarLabels[locale].economy} />
                  <ScoreBar score={province.scores.health} label={pillarLabels[locale].health} />
                  <ScoreBar score={province.scores.education} label={pillarLabels[locale].education} />
                  <ScoreBar score={province.scores.environment} label={pillarLabels[locale].environment} />
                  <ScoreBar score={province.scores.infrastructure} label={ui.infraShort} />
                  <ScoreBar score={province.scores.culture} label={pillarLabels[locale].culture} />
                </div>

                <div className="detail-metric-grid">
                  <div>
                    <span>{ui.gppPerCapita}</span>
                    <strong>฿{formatBaht(province.metrics.gppPerCapita)}</strong>
                  </div>
                  <div>
                    <span>{ui.avgIncome}</span>
                    <strong>฿{formatBaht(province.metrics.avgMonthlyIncome)}{ui.perMonth}</strong>
                  </div>
                  <div>
                    <span>{ui.pm25}</span>
                    <strong style={{ color: province.metrics.pm25Annual > 35 ? "var(--accent-red)" : province.metrics.pm25Annual > 25 ? "var(--accent-amber-text)" : "var(--accent-cyan)" }}>
                      {province.metrics.pm25Annual} µg/m³
                    </strong>
                  </div>
                </div>

                <div className="metric-taglist">
                  {province.highlights.map((h, highlightIndex) => (
                    <span key={`${province.id}-${highlightIndex}-${h.en}`}>{h[locale]}</span>
                  ))}
                  {province.status === "provisional" && <span>{ui.provisional}</span>}
                </div>
              </article>
            ))}
          </div>
        </section>

        {tableRows.length > 0 && (
          <section className="rankings-table-section section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">{ui.fullTable}</p>
                <h2>{ui.remaining}</h2>
              </div>
            </div>

            <div className="sheet-table-shell">
              <table className="sheet-table ranking-table">
                <thead>
                  <tr>
                    <th>{ui.rank}</th>
                    <th>{ui.province}</th>
                    <th>{ui.regionColumn}</th>
                    <th>{pillarLabels[locale][pillar]}</th>
                    <th>{ui.gppPerCapita}</th>
                    <th>{ui.pm25}</th>
                    <th>{ui.beds}</th>
                    <th>{ui.crime}</th>
                    <th>{ui.green}</th>
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((province, index) => (
                    <tr key={province.id}>
                      <td data-label={ui.rank}>{index + 6}</td>
                      <td data-label={ui.province}><strong>{province.nameEn}</strong><br /><small style={{ color: "var(--text-soft)" }}>{province.nameTh}</small></td>
                      <td data-label={ui.regionColumn}>{province.region}</td>
                      <td data-label={pillarLabels[locale][pillar]} style={{ color: scoreColor(province.scores[pillar]) }}><strong>{province.scores[pillar]}</strong></td>
                      <td data-label={ui.gppPerCapita}>฿{formatBaht(province.metrics.gppPerCapita)}</td>
                      <td data-label={ui.pm25} style={{ color: province.metrics.pm25Annual > 35 ? "var(--accent-red)" : "inherit" }}>{province.metrics.pm25Annual}</td>
                      <td data-label={ui.beds}>{province.metrics.hospitalBeds}</td>
                      <td data-label={ui.crime}>{province.metrics.crimeRate}</td>
                      <td data-label={ui.green}>{province.metrics.greenCoverage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ASEAN capital gravity cluster */}
        <section className="th-asean-cluster section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t(locale, "Capital gravity", "แรงดึงดูดทุน", "资本引力", "자본 중력", "資本重力")}</p>
              <h2>{t(locale, "Bangkok in the ASEAN billionaire cluster", "กรุงเทพฯ ในกลุ่มมหาเศรษฐีอาเซียน", "曼谷在东盟亿万富翁集群中的位置", "ASEAN 억만장자 클러스터에서의 방콕", "ASEANの億万長者クラスターにおけるバンコク")}</h2>
            </div>
            <p className="section-summary">
              {t(locale,
                "Bangkok ranks 17th globally for billionaire concentration with 38 billionaires — ahead of Seoul, Tokyo, and most of Europe. Among the ASEAN-adjacent cities that compete for regional capital, it sits in a distinct position: more economic gravity than its SLIC rank alone would suggest.",
                "กรุงเทพฯ อยู่อันดับที่ 17 ของโลกในด้านการกระจุกตัวของมหาเศรษฐีด้วยจำนวน 38 คน — นำหน้าโซล โตเกียว และยุโรปส่วนใหญ่ ในกลุ่มเมืองใกล้เคียงอาเซียนที่แข่งขันเพื่อดึงดูดทุนในภูมิภาค กรุงเทพฯ อยู่ในตำแหน่งที่โดดเด่น",
                "曼谷以38位亿万富翁在全球亿万富翁集中度排名第17位——领先于首尔、东京和欧洲大部分地区。在争夺区域资本的东盟邻近城市中，它处于独特地位：经济引力远超其SLIC排名所呈现的。",
                "방콕은 38명의 억만장자를 보유하여 글로벌 억만장자 집중도 17위를 기록합니다 — 서울, 도쿄, 유럽 대부분을 앞섭니다.",
                "バンコクは38人の億万長者を擁し、世界的な億万長者集積度で17位にランクインしています — ソウル、東京、そしてヨーロッパの大部分を上回っています。"
              )}
            </p>
          </div>
          <div className="th-asean-table-wrap">
            <table className="th-asean-table">
              <thead>
                <tr>
                  <th>{t(locale, "City", "เมือง", "城市", "도시", "都市")}</th>
                  <th>{t(locale, "Billionaire rank", "อันดับมหาเศรษฐี", "富豪排名", "억만장자 순위", "富豪ランク")}</th>
                  <th>{t(locale, "Billionaires", "มหาเศรษฐี", "亿万富翁", "억만장자", "億万長者")}</th>
                  <th>{t(locale, "SLIC rank", "อันดับ SLIC", "SLIC排名", "SLIC 순위", "SLICランク")}</th>
                  <th>{t(locale, "SLIC score", "คะแนน SLIC", "SLIC得分", "SLIC 점수", "SLICスコア")}</th>
                  <th>{t(locale, "TFR 2023", "TFR 2023", "TFR 2023", "TFR 2023", "TFR 2023")}</th>
                </tr>
              </thead>
              <tbody>
                <tr className="th-asean-highlight">
                  <td><strong>Bangkok</strong></td>
                  <td>#17</td><td>38</td><PublishedComparisonCells cityId="th-bangkok" /><td>1.32</td>
                </tr>
                <tr>
                  <td>Singapore</td>
                  <td>#12</td><td>51</td><PublishedComparisonCells cityId="sg-singapore" />
                  <td style={{ color: "var(--accent-amber-text)" }}>1.04</td>
                </tr>
                <tr>
                  <td>Shanghai</td>
                  <td>#3</td><td>120</td><PublishedComparisonCells cityId="cn-shanghai" />
                  <td style={{ color: "var(--accent-amber-text)" }}>1.09</td>
                </tr>
                <tr>
                  <td>Hong Kong</td>
                  <td>#7</td><td>88</td><td style={{ color: "var(--text-soft)", fontStyle: "italic" }} colSpan={2}>
                    {t(locale, "not in SLIC dataset", "ไม่อยู่ในชุดข้อมูล SLIC", "不在SLIC数据集中", "SLIC 데이터셋 미포함", "SLICデータセット未収録")}
                  </td>
                  <td style={{ color: "var(--accent-amber-text)" }}>0.77</td>
                </tr>
                <tr>
                  <td>Mumbai</td>
                  <td>#6</td><td>90</td><td style={{ color: "var(--text-soft)", fontStyle: "italic" }} colSpan={2}>
                    {t(locale, "not in SLIC dataset", "ไม่อยู่ในชุดข้อมูล SLIC", "不在SLIC数据集中", "SLIC 데이터셋 미포함", "SLICデータセット未収録")}
                  </td>
                  <td>2.03</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="th-asean-note">
            {t(locale,
              "Source: Visual Capitalist / Voronoi 2026 Forbes Billionaires data. Hong Kong and Mumbai are not yet in the SLIC dataset — candidates for v4 expansion.",
              "ที่มา: Visual Capitalist / Voronoi ข้อมูลมหาเศรษฐีฟอร์บส 2026 ฮ่องกงและมุมไบยังไม่อยู่ในชุดข้อมูล SLIC — ผู้สมัครสำหรับการขยายตัวใน v4",
              "来源：Visual Capitalist / Voronoi 2026年福布斯亿万富翁数据。香港和孟买尚未纳入SLIC数据集——是v4扩展的候选城市。",
              "출처: Visual Capitalist / Voronoi 2026 포브스 억만장자 데이터. 홍콩과 뭄바이는 아직 SLIC 데이터셋에 없습니다 — v4 확장 후보.",
              "出典：Visual Capitalist / Voronoi 2026年フォーブス億万長者データ。香港とムンバイはまだSLICデータセットに含まれていません — v4拡張の候補。"
            )}
          </p>
        </section>

        {/* ═══════ HOURS FOR $1,000 — TIME COST OF LABOR ═══════ */}
        <section className="th-hours-section section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t(locale, "OECD 2023 · SLIC estimate", "OECD 2023 · การประมาณการ SLIC", "OECD 2023 · SLIC估算", "OECD 2023 · SLIC 추정", "OECD 2023 · SLIC推定")}</p>
              <h2>{t(locale, "Hours of work to earn $1,000 (PPP)", "ชั่วโมงทำงานเพื่อได้รับ 1,000 ดอลลาร์ (PPP)", "获得1000美元所需工作小时数（PPP）", "$1,000 벌기 위한 근무 시간(PPP)", "$1,000稼ぐための労働時間（PPP）")}</h2>
            </div>
            <p className="section-summary">
              {t(locale,
                "The most compressed livability signal available: annual average wages ÷ annual working hours, PPP-adjusted to the same purchasing power baseline. Thailand is not OECD-member — the figure here is SLIC's own estimate using ILO/NSO wage data and World Bank PPP conversion.",
                "สัญญาณการดำรงชีวิตที่กระชับที่สุดที่มีอยู่: ค่าจ้างเฉลี่ยต่อปี ÷ ชั่วโมงทำงานต่อปี ปรับ PPP เป็นฐานกำลังซื้อเดียวกัน ไทยไม่ใช่สมาชิก OECD — ตัวเลขที่นี่คือการประมาณการของ SLIC",
                "最压缩的宜居性信号：年均工资÷年工作小时数，按PPP调整至相同购买力基准。泰国不是OECD成员——这里的数字是SLIC使用国际劳工组织/国家统计局工资数据和世界银行PPP转换的估算。",
                "가장 압축된 주거성 신호: 연평균 임금 ÷ 연간 근무 시간, 동일한 구매력 기준으로 PPP 조정. 태국은 OECD 회원이 아닙니다.",
                "最もコンパクルな住みやすさシグナル：年平均賃金÷年間労働時間、同一購買力ベースラインにPPP調整。タイはOECD非加盟国です。"
              )}
            </p>
          </div>
          <div className="th-hours-table-wrap">
            <table className="th-asean-table">
              <thead>
                <tr>
                  <th>{t(locale, "Country / City", "ประเทศ / เมือง", "国家 / 城市", "국가 / 도시", "国 / 都市")}</th>
                  <th>{t(locale, "Hours for $1,000 PPP", "ชั่วโมงต่อ $1,000 PPP", "每$1000 PPP所需小时", "$1,000 PPP당 시간", "$1,000 PPP あたり時間")}</th>
                  <th>{t(locale, "Note", "หมายเหตุ", "备注", "비고", "備考")}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Luxembourg</td><td>16h</td>
                  <td style={{ color: "var(--text-soft)", fontSize: "12px" }}>{t(locale, "OECD best", "OECD ดีที่สุด", "OECD最佳", "OECD 최고", "OECD最良")}</td>
                </tr>
                <tr>
                  <td>Germany / Berlin</td><td>20h</td>
                  <td style={{ color: "var(--text-soft)", fontSize: "12px" }}>OECD</td>
                </tr>
                <tr>
                  <td>Australia / Sydney</td><td>23h</td>
                  <td style={{ color: "var(--text-soft)", fontSize: "12px" }}>OECD</td>
                </tr>
                <tr>
                  <td>Japan / Tokyo</td><td>34h</td>
                  <td style={{ color: "var(--text-soft)", fontSize: "12px" }}>OECD</td>
                </tr>
                <tr>
                  <td>South Korea / Seoul</td><td>38h</td>
                  <td style={{ color: "var(--text-soft)", fontSize: "12px" }}>OECD</td>
                </tr>
                <tr>
                  <td>Colombia / Bogotá</td><td>86h</td>
                  <td style={{ color: "var(--text-soft)", fontSize: "12px" }}>{t(locale, "OECD worst", "OECD แย่ที่สุด", "OECD最差", "OECD 최저", "OECD最悪")}</td>
                </tr>
                <tr className="th-asean-highlight">
                  <td><strong>Thailand / Bangkok</strong></td>
                  <td>~100–120h</td>
                  <td style={{ color: "var(--text-soft)", fontSize: "12px" }}>{t(locale, "SLIC est. · not OECD", "ประมาณการ SLIC · ไม่ใช่สมาชิก OECD", "SLIC估算·非OECD", "SLIC 추정 · 비OECD", "SLIC推定·非OECD")}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="compare-scatter-note">
            {t(locale,
              "Thailand estimate: ILO/NSO mean monthly wages (~15,500 THB / ~$1,550 PPP) × 12 months = ~$18,600 PPP/year. Annual working hours ~2,168 (ILO Thailand). Hours per $1,000 ≈ 2,168 / 18.6 = ~116h. Range reflects uncertainty in PPP conversion and which wage measure is used. OECD data: Our World in Data / OECD, 2023.",
              "การประมาณการไทย: ค่าจ้างเฉลี่ยรายเดือน ILO/NSO (~15,500 บาท / ~$1,550 PPP) × 12 เดือน = ~$18,600 PPP/ปี ชั่วโมงทำงานต่อปี ~2,168 (ILO ไทย) ชั่วโมงต่อ $1,000 ≈ ~116 ชั่วโมง",
              "泰国估算：ILO/NSO月均工资（约15,500泰铢/$1,550 PPP）× 12个月 = 约$18,600 PPP/年。年工作小时约2,168小时（ILO泰国数据）。每$1,000所需小时≈2,168/18.6≈116小时。",
              "태국 추정: ILO/NSO 월평균 임금(~15,500 THB/$1,550 PPP) × 12개월 = ~$18,600 PPP/년. 연간 근무시간 ~2,168시간. $1,000당 시간 ≈ 116시간.",
              "タイ推定：ILO/NSO月平均賃金（約15,500バーツ/$1,550 PPP）×12ヶ月=約$18,600 PPP/年。年間労働時間約2,168時間。$1,000あたり時間≈116時間。"
            )}
          </p>
        </section>

        {/* ═══════ FDI — CAPITAL ATTRACTION VELOCITY ═══════ */}
        <section className="th-fdi-section section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">DBD · {t(locale, "Jan–May 2026", "ม.ค.–พ.ค. 2569", "2026年1–5月", "2026년 1–5월", "2026年1–5月")}</p>
              <h2>{t(locale, "Capital attraction velocity", "ความเร็วในการดึงดูดทุน", "资本吸引速度", "자본 유치 속도", "資本誘致速度")}</h2>
            </div>
            <p className="section-summary">
              {t(locale,
                "Foreign Business Act approvals — direct establishment of foreign-owned businesses in Thailand, a separate and more verifiable stream than BOI-promoted incentivized investments. The most directly comparable livability signal SLIC has: DBD publishes investor counts and totals monthly, cleanly year-over-year.",
                "การอนุมัติตาม พ.ร.บ. ประกอบธุรกิจของคนต่างด้าว — การจัดตั้งธุรกิจที่เป็นเจ้าของโดยต่างชาติในประเทศไทยโดยตรง ซึ่งเป็นสายที่แยกต่างหากและตรวจสอบได้มากกว่าการลงทุนที่ส่งเสริมโดย BOI",
                "外国商业法批准——外资在泰国直接设立企业，这是比BOI促进的激励投资更独立、更可验证的渠道。这是SLIC拥有的最直接可比的宜居性信号：DBD每月公布投资者数量和总额，年度可比性强。",
                "외국사업법 승인 — 태국 내 외국 소유 사업체의 직접 설립으로, BOI 인센티브 투자보다 별도의 검증 가능한 경로입니다.",
                "外国人事業法承認 — タイにおける外国人所有企業の直接設立で、BOI奨励投資とは別の、より検証しやすいルートです。"
              )}
            </p>
          </div>
          <div className="th-fdi-stats">
            <div className="th-fdi-stat">
              <span className="th-fdi-stat-value">528</span>
              <span className="th-fdi-stat-label">{t(locale, "approved investors", "นักลงทุนที่ได้รับอนุมัติ", "获批投资者", "승인 투자자", "承認済み投資家")}</span>
              <span className="th-fdi-stat-sub">Jan–May 2026 · FBA approvals</span>
            </div>
            <div className="th-fdi-stat">
              <span className="th-fdi-stat-value">฿153.56B</span>
              <span className="th-fdi-stat-label">{t(locale, "total investment value", "มูลค่าการลงทุนรวม", "总投资额", "총 투자 가치", "総投資額")}</span>
              <span className="th-fdi-stat-sub">~US$4.4B · ~฿291M per investor</span>
            </div>
            <div className="th-fdi-stat th-fdi-stat--positive">
              <span className="th-fdi-stat-value">+73%</span>
              <span className="th-fdi-stat-label">{t(locale, "year-over-year", "เมื่อเทียบปีต่อปี", "同比增长", "전년 대비", "前年比")}</span>
              <span className="th-fdi-stat-sub">vs. Jan–May 2025</span>
            </div>
          </div>
          <p className="compare-scatter-note">
            {t(locale,
              "Source: Dept. of Business Development (DBD), Ministry of Commerce — Director-General Poonpong Naiyanapakorn, as secretary of the Foreign Business Committee, via The Nation Thailand, June 2026. ⚠ Caveat: single-year surges may reflect a low 2025 base (political uncertainty in H2 2024–Q1 2025) rather than structural shift. Verify against DBD 3-year trend before publishing in rankings. Currency conversion estimated at June 2026 spot rate.",
              "ที่มา: กรมพัฒนาธุรกิจการค้า กระทรวงพาณิชย์ — อธิบดีภูมิพักตร์ นาคจินดา ในฐานะเลขานุการคณะกรรมการประกอบธุรกิจของคนต่างด้าว ผ่าน The Nation Thailand มิถุนายน 2569 ⚠ ข้อควรระวัง: การเพิ่มขึ้นในปีเดียวอาจสะท้อนฐานต่ำของปี 2568 ไม่ใช่การเปลี่ยนแปลงเชิงโครงสร้าง",
              "来源：商务发展厅（DBD），商务部 — 总局长蓬帕·那亚纳帕孔，通过The Nation Thailand，2026年6月。⚠警告：单年激增可能反映2025年基数较低，而非结构性转变。在发布排名前需与DBD三年趋势核实。",
              "출처: 상업개발부(DBD), 상무부 — 국장 Poonpong Naiyanapakorn, The Nation Thailand 경유, 2026년 6월. ⚠ 주의: 단년 급등은 구조적 변화가 아닌 2025년 낮은 기저 효과를 반영할 수 있습니다.",
              "出典：商業開発局（DBD）、商務省 — 局長Poonpong Naiyanapakorn、The Nation Thailand経由、2026年6月。⚠注意：単年急増は構造的変化ではなく2025年の低基数を反映している可能性があります。"
            )}
          </p>
        </section>

        <section className="th-geology-section section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t(locale, "Axis 7 — substrate vulnerability", "แกนที่ 7 — ความเปราะบางของชั้นดิน", "第7轴 — 地质脆弱性", "7축 — 지반 취약성", "軸7 — 地盤脆弱性")}</p>
              <h2>{t(locale, "Built on 2,000-year sediment", "กรุงเทพฯ บนตะกอนอายุ 2,000 ปี", "建于两千年沉积层之上", "2,000년 퇴적층 위에 세워진 도시", "2,000年の堆積物の上に建つ都市")}</h2>
            </div>
            <p className="section-summary">{t(locale,
              "Bangkok did not exist 8,000 years ago — the land it stands on was open sea. The Chao Phraya and Mae Klong rivers spent 6,000 years depositing the sediment that made it habitable. The same rivers are still depositing. The same sea is still trying to return.",
              "กรุงเทพฯ ไม่ได้มีอยู่เมื่อ 8,000 ปีก่อน — พื้นที่ที่เมืองตั้งอยู่นั้นเคยเป็นทะเลเปิด แม่น้ำเจ้าพระยาและแม่กลองใช้เวลา 6,000 ปีในการทับถมตะกอนจนกลายเป็นพื้นที่อยู่อาศัยได้ แม่น้ำยังคงทับถมอยู่ ทะเลก็ยังคงพยายามกลับคืนมา",
              "8,000年前，曼谷并不存在——它所在的土地曾是开阔的大海。昭披耶河和湄公河花了6,000年沉积泥沙，才使这片土地适合居住。这些河流至今仍在沉积，大海也仍在试图归来。",
              "8,000년 전 방콕은 존재하지 않았습니다 — 그 땅은 열린 바다였습니다. 짜오프라야강과 매끌롱강이 6,000년에 걸쳐 퇴적물을 쌓아 거주 가능한 땅을 만들었습니다. 강은 여전히 퇴적 중이고, 바다는 여전히 돌아오려 하고 있습니다.",
              "8,000年前、バンコクは存在しませんでした—その土地は開けた海でした。チャオプラヤー川とメークロン川が6,000年かけて堆積物を積み上げ、居住可能な土地を作りました。川は今も堆積を続け、海は今も戻ろうとしています。"
            )}</p>
          </div>

          <div className="th-geology-timeline">
            <div className="th-geology-panel">
              <span className="th-geology-panel-year">8,000 ya</span>
              <span className="th-geology-panel-era">{t(locale, "Maximum marine intrusion", "ทะเลรุกล้ำที่สุด", "最大海侵", "최대 해침기", "最大海進期")}</span>
              <p className="th-geology-panel-desc">{t(locale,
                "Sea level several metres higher than today. Bangkok area was open sea — the Ancient Ayutthaya Bay. Most of central Thailand was submerged.",
                "ระดับน้ำทะเลสูงกว่าปัจจุบันหลายเมตร พื้นที่กรุงเทพฯ เป็นทะเลเปิด — อ่าวอยุธยาโบราณ",
                "海平面比今天高出数米。曼谷地区是开阔的大海——古代大城湾，泰国中部大部分地区被淹没。",
                "해수면이 현재보다 수 미터 높았습니다. 방콕 지역은 열린 바다였습니다 — 고대 아유타야만.",
                "海面は現在より数メートル高く、バンコク地域は開放的な海—古代アユタヤ湾—でした。"
              )}</p>
            </div>
            <div className="th-geology-panel">
              <span className="th-geology-panel-year">2,000 ya</span>
              <span className="th-geology-panel-era">{t(locale, "Bay narrows, delta extends", "ปากอ่าวและดินดอนขยายตัว", "海湾收窄，三角洲延伸", "만이 좁아지고 삼각주 확장", "湾が狭まり、デルタが拡大")}</span>
              <p className="th-geology-panel-desc">{t(locale,
                "Coastline retreated southward. New land formed from river sediment — brackish lakes, mangrove zones, beach ridges. First habitable ground where Bangkok now stands.",
                "แนวชายฝั่งถอยร่นลงทางใต้ ดินใหม่เกิดจากตะกอนแม่น้ำ — ทะเลสาบน้ำกร่อย ป่าชายเลน สันทรายชายฝั่ง",
                "海岸线向南退缩。河流沉积物形成新土地——半咸水湖、红树林带、沙堤。曼谷现址首次出现可居住土地。",
                "해안선이 남쪽으로 후퇴했습니다. 강의 퇴적물로 새 땅이 형성됐습니다 — 기수 호수, 맹그로브 지대, 해변 능선.",
                "海岸線が南に後退し、川の堆積物から新しい土地が形成されました——汽水湖、マングローブ帯、砂堤。"
              )}</p>
            </div>
            <div className="th-geology-panel th-geology-panel--present">
              <span className="th-geology-panel-year">{t(locale, "Present", "ปัจจุบัน", "当今", "현재", "現在")}</span>
              <span className="th-geology-panel-era">{t(locale, "Land built by the river", "แผ่นดินที่แม่น้ำสร้างขึ้น", "河流造就的土地", "강이 만든 땅", "川が作った土地")}</span>
              <p className="th-geology-panel-desc">{t(locale,
                "Bangkok stands on sediment deposited over ~2,000 years by the Chao Phraya and Mae Klong rivers. The substrate is soft, low-elevation, and still consolidating — a city geologically younger than most ancient civilizations.",
                "กรุงเทพฯ ตั้งอยู่บนตะกอนที่สะสมมากว่า 2,000 ปีจากแม่น้ำเจ้าพระยาและแม่กลอง พื้นดินอ่อน ระดับต่ำ และยังอัดตัวอยู่",
                "曼谷建立在昭披耶河和湄公河约2,000年沉积的泥沙之上。基底松软、海拔低，仍在固结中——从地质学角度看，比大多数古代文明更年轻的城市。",
                "방콕은 약 2,000년에 걸쳐 짜오프라야강과 매끌롱강이 퇴적한 토사 위에 세워져 있습니다. 지반이 연약하고 해발이 낮으며 아직 다짐이 진행 중입니다.",
                "バンコクはチャオプラヤー川とメークロン川が約2,000年かけて堆積した土砂の上に建っています。基盤は軟弱で標高が低く、まだ圧密が進んでいます。"
              )}</p>
            </div>
          </div>

          <div className="th-geology-stats">
            <div className="th-geology-stat th-geology-stat--risk">
              <span className="th-geology-stat-value">1–2 cm/yr</span>
              <span className="th-geology-stat-label">{t(locale, "Bangkok subsidence rate", "อัตราการทรุดตัวของกรุงเทพฯ", "曼谷地面沉降速率", "방콕 지반침하율", "バンコク地盤沈下率")}</span>
              <span className="th-geology-stat-sub">Groundwater extraction · InSAR satellite measurement</span>
            </div>
            <div className="th-geology-stat">
              <span className="th-geology-stat-value">~3 mm/yr</span>
              <span className="th-geology-stat-label">{t(locale, "Global sea-level rise", "การเพิ่มขึ้นของระดับน้ำทะเลโลก", "全球海平面上升", "지구 해수면 상승", "世界海面上昇率")}</span>
              <span className="th-geology-stat-sub">IPCC AR6 current rate · accelerating</span>
            </div>
            <div className="th-geology-stat th-geology-stat--risk">
              <span className="th-geology-stat-value">1.3–2.3 cm/yr</span>
              <span className="th-geology-stat-label">{t(locale, "Combined relative rise", "อัตราการเพิ่มขึ้นสัมพัทธ์รวม", "综合相对上升速率", "복합 상대 상승률", "複合相対上昇率")}</span>
              <span className="th-geology-stat-sub">Effective rate Bangkok faces today</span>
            </div>
          </div>

          <div className="th-geology-horizon">
            <div className="th-geology-horizon-col">
              <span className="th-geology-horizon-year">2050</span>
              <span className="th-geology-horizon-est">~30–50 cm</span>
              <span className="th-geology-horizon-note">{t(locale,
                "relative sea-level rise vs. today · IPCC intermediate scenario + current subsidence rate",
                "การเพิ่มขึ้นของระดับน้ำทะเลเทียบกับปัจจุบัน · สถานการณ์กลางของ IPCC + อัตราการทรุดตัวปัจจุบัน",
                "相对海平面较今天上升 · IPCC中间情景 + 当前沉降速率",
                "현재 대비 해수면 상대 상승 · IPCC 중간 시나리오 + 현재 침하율",
                "現在比の相対海面上昇 · IPCC中間シナリオ + 現在の沈下率"
              )}</span>
            </div>
            <div className="th-geology-horizon-divider" />
            <div className="th-geology-horizon-col">
              <span className="th-geology-horizon-year">2100</span>
              <span className="th-geology-horizon-est">~80–120 cm</span>
              <span className="th-geology-horizon-note">{t(locale,
                "IPCC intermediate–high scenario, assuming groundwater regulation slows subsidence · most of low-lying Bangkok within tidal reach",
                "สถานการณ์กลาง–สูงของ IPCC โดยสมมติว่าการควบคุมน้ำบาดาลชะลอการทรุดตัว · พื้นที่กรุงเทพฯ ระดับต่ำส่วนใหญ่อยู่ในระยะน้ำขึ้นถึง",
                "IPCC中高情景，假设地下水管制减缓沉降 · 曼谷大部分低洼地区将处于潮汐可及范围",
                "IPCC 중간–높음 시나리오, 지하수 규제로 침하가 둔화된다고 가정 · 저지대 방콕 대부분이 조석 범위 내",
                "IPCC中〜高シナリオ、地下水規制により沈下が減速すると仮定 · 低地バンコクの大部分が潮汐域内に"
              )}</span>
            </div>
          </div>

          <p className="th-geology-note">{t(locale,
            "Sources: IPCC AR6 Working Group I (2021) sea-level projections; Phien-wej et al. (2006) and subsequent InSAR studies on Bangkok land subsidence; Asian Development Bank regional climate projections. Bangkok average elevation 0.5–1.5 m above mean sea level. The 7th axis — Geological/Climate-Adaptation Vulnerability — is under active development for inclusion in SLIC v4 scoring.",
            "ที่มา: รายงาน IPCC AR6 Working Group I (2021) การคาดการณ์ระดับน้ำทะเล; Phien-wej et al. (2006) และการศึกษา InSAR เกี่ยวกับการทรุดตัวของดินในกรุงเทพฯ; การคาดการณ์สภาพภูมิอากาศระดับภูมิภาคของ ADB",
            "来源：IPCC AR6 第一工作组（2021年）海平面预测；Phien-wej等（2006年）及后续曼谷地面沉降InSAR研究；亚洲开发银行区域气候预测。曼谷平均海拔0.5-1.5米。第7轴——地质/气候适应脆弱性——正在积极开发中，计划纳入SLIC v4评分。",
            "출처: IPCC AR6 실무그룹 I (2021) 해수면 예측; Phien-wej 외 (2006) 및 방콕 지반침하 InSAR 연구; ADB 지역 기후 예측. 방콕 평균 해발 0.5-1.5m. 7번째 축—지질/기후 적응 취약성—은 SLIC v4 점수화에 포함하기 위해 적극 개발 중입니다.",
            "出典：IPCC AR6 第1作業部会（2021年）海面上昇予測；Phien-wej他（2006年）及びその後のバンコク地盤沈下InSAR研究；ADB地域気候予測。バンコク平均標高0.5-1.5m。第7軸—地質/気候適応脆弱性—はSLIC v4スコアリングへの組み込みに向けて積極的に開発中です。"
          )}</p>
        </section>

        <section className="paper-section section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{ui.patternsEyebrow}</p>
              <h2>{ui.patternsTitle}</h2>
            </div>
            <p className="section-summary">{ui.patternsSummary}</p>
          </div>

          <div className="critique-grid coda-grid-3">
            <article className="paper-card">
              <p className="panel-label">{ui.centralLabel}</p>
              <h3>{ui.centralTitle}</h3>
              <p>{ui.centralBody}</p>
            </article>
            <article className="paper-card">
              <p className="panel-label">{ui.northLabel}</p>
              <h3>{ui.northTitle}</h3>
              <p>{ui.northBody}</p>
            </article>
            <article className="paper-card">
              <p className="panel-label">{ui.isanLabel}</p>
              <h3>{ui.isanTitle}</h3>
              <p>{ui.isanBody}</p>
            </article>
            <article className="paper-card">
              <p className="panel-label">{ui.southEastLabel}</p>
              <h3>{ui.southEastTitle}</h3>
              <p>{ui.southEastBody}</p>
            </article>
          </div>
        </section>
      </main>

      <SiteFooter onNavigate={onNavigate} locale={locale} />
    </>
  );
}
