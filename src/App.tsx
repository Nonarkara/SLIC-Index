import { Component, type ErrorInfo, type ReactNode, Suspense, lazy, useEffect, useState } from "react";
import SiteMasthead from "./SiteMasthead";
import { localeLabels } from "./siteCopy";
import type { Locale, SitePath } from "./types";
import { trackVisitor } from "./firstPartyTraffic";
import { detectLocale, localeMap, saveLocale } from "./locale";
import { applyWebFonts } from "./webFonts";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const HomePage = lazy(() => import("./HomePage"));
const IdeasPage = lazy(() => import("./IdeasPage"));
const ExercisePage = lazy(() => import("./ExercisePage"));
const MethodologyPage = lazy(() => import("./MethodologyPage"));
const DataSourcesPage = lazy(() => import("./DataSourcesPage"));
const RankingsPage = lazy(() => import("./RankingsPage"));
const SlicProfilePage = lazy(() => import("./SlicProfilePage"));
const ThailandPage = lazy(() => import("./ThailandPage"));
const HistoryPage = lazy(() => import("./HistoryPage"));
const CompareRankingsPage = lazy(() => import("./CompareRankingsPage"));
const SideBySidePage = lazy(() => import("./SideBySidePage"));
const CityScorecardPage = lazy(() => import("./CityScorecardPage"));
const MapPage = lazy(() => import("./MapPage"));
const EssayPage = lazy(() => import("./EssayPage"));
const AwardsPage = lazy(() => import("./AwardsPage"));
const TrafficPage = lazy(() => import("./TrafficPage"));
/*
 * The search modal is the only thing in the shell that reaches the 163-city
 * dataset, and the dataset is 1.9 MB of JSON. Loaded eagerly it sat in the
 * entry graph, so every route — the map, the traffic counter, the essay —
 * preloaded 107 kB of compressed city data it never read. It is loaded when
 * the reader asks for it instead, and the backdrop appears at once so the
 * keystroke is never swallowed.
 */
const QuickSearchModal = lazy(() => import("./QuickSearchModal"));

type DocumentWithViewTransition = Document & {
  startViewTransition?: Document["startViewTransition"];
};

/** Strip the Vite base prefix so route matching uses bare paths. */
function stripBase(pathname: string): string {
  pathname = pathname.split(/[?#]/, 1)[0];
  if (BASE && pathname.startsWith(BASE)) {
    return pathname.slice(BASE.length) || "/";
  }
  return pathname;
}

function resolvePath(pathname: string): SitePath {
  const bare = stripBase(pathname);
  if (bare === "/traffic") return "/traffic";

  if (bare === "/about-slic") {
    return "/about-slic";
  }

  if (bare === "/awards") {
    return "/awards";
  }

  if (bare === "/methodology") {
    return "/methodology";
  }

  if (bare === "/data") {
    return "/data";
  }

  if (bare === "/rankings") {
    return "/rankings";
  }

  if (bare === "/exercise") {
    return "/exercise";
  }

  if (bare === "/thailand") {
    return "/thailand";
  }

  if (bare === "/essay") {
    return "/essay";
  }

  if (bare === "/ideas") {
    return "/ideas";
  }

  if (bare === "/compare") {
    return "/compare";
  }

  if (bare === "/side-by-side") {
    return "/side-by-side";
  }

  if (bare === "/history") {
    return "/history";
  }

  if (bare === "/map") {
    return "/map";
  }

  if (bare.startsWith("/city/")) {
    return "/city";
  }

  return "/";
}

/** A path that matches no route. Home is "/" (and "/index.html"); everything
 *  else that falls through to "/" is a page that does not exist. */
function isUnknownPath(pathname: string, route: SitePath): boolean {
  const bare = stripBase(pathname).replace(/\/+$/, "");
  return route === "/" && bare !== "" && bare !== "/index.html";
}

const notFoundCopy: Record<Locale, { title: string; body: string; home: string }> = {
  en: { title: "Page not found", body: "No page lives at this address.", home: "Go to the SLIC Index home page" },
  th: { title: "ไม่พบหน้านี้", body: "ไม่มีหน้าใดอยู่ที่ที่อยู่นี้", home: "ไปที่หน้าแรกของ SLIC Index" },
  zh: { title: "未找到页面", body: "此地址没有页面。", home: "前往 SLIC 指数首页" },
  ko: { title: "페이지를 찾을 수 없습니다", body: "이 주소에는 페이지가 없습니다.", home: "SLIC 지수 홈으로 가기" },
  ja: { title: "ページが見つかりません", body: "このアドレスにはページがありません。", home: "SLIC Index のホームへ" },
};

/** Prepend the base to a bare app path for pushState. */
function withBase(path: string): string {
  if (path.startsWith(BASE)) return path;
  return `${BASE}${path}`;
}

const SITE_ORIGIN = "https://slic.nonarkara.org";

/**
 * Bare route path for canonical / og:url. Known routes keep their own path
 * (city scorecards keep the slug); unknown and hash-only routes fold to "/".
 * No base prefix, no query, no trailing slash except the root.
 */
function canonicalPath(pathname: string, route: SitePath): string {
  if (route === "/") return "/";
  const bare = stripBase(pathname).replace(/\/+$/, "");
  return bare || "/";
}

/** Upsert one <head> tag: set the attribute if the element exists, create it if not. */
function upsertHeadTag(selector: string, create: () => HTMLElement, attr: string, value: string): void {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  if (el.getAttribute(attr) !== value) el.setAttribute(attr, value);
}

function syncRouteMeta(title: string, url: string): void {
  upsertHeadTag(
    'link[rel="canonical"]',
    () => Object.assign(document.createElement("link"), { rel: "canonical" }),
    "href",
    url,
  );
  const ogMeta = (property: string) => () => {
    const meta = document.createElement("meta");
    meta.setAttribute("property", property);
    return meta;
  };
  upsertHeadTag('meta[property="og:url"]', ogMeta("og:url"), "content", url);
  upsertHeadTag('meta[property="og:title"]', ogMeta("og:title"), "content", title);
  const description = document.head.querySelector('meta[name="description"]')?.getAttribute("content");
  if (description) {
    upsertHeadTag('meta[property="og:description"]', ogMeta("og:description"), "content", description);
  }
}

function commitRoute(path: SitePath | string): SitePath {
  const hashIndex = path.indexOf("#");
  const pathnameOnly = hashIndex >= 0 ? path.slice(0, hashIndex) : path;
  const hashId = hashIndex >= 0 ? path.slice(hashIndex + 1) : "";
  const full = withBase(pathnameOnly);
  const nextUrl = hashId ? `${full}#${hashId}` : full;

  if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextUrl) {
    window.history.pushState({}, "", nextUrl);
  }

  if (hashId) {
    // Lazy route chunks need a beat before #horizon (etc.) exists in the DOM.
    window.setTimeout(() => {
      const target = document.getElementById(hashId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    }, 120);
  } else {
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  return resolvePath(full);
}

const routeLoadingCopy: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    body: string;
  }
> = {
  en: {
    eyebrow: "Loading view",
    title: "Preparing the next section.",
    body: "Pulling in the page module and interface assets.",
  },
  th: {
    eyebrow: "กำลังโหลดหน้า",
    title: "กำลังเตรียมส่วนถัดไป",
    body: "กำลังดึงโมดูลของหน้าและองค์ประกอบของอินเทอร์เฟซ",
  },
  zh: {
    eyebrow: "正在加载页面",
    title: "正在准备下一个版块。",
    body: "正在载入页面模块与界面资源。",
  },
  ko: {
    eyebrow: "페이지 로딩 중",
    title: "다음 섹션을 준비하고 있습니다.",
    body: "페이지 모듈과 인터페이스 리소스를 불러오고 있습니다.",
  },
  ja: {
    eyebrow: "ページを読み込み中",
    title: "次のセクションを準備しています。",
    body: "ページモジュールとインターフェースアセットを読み込んでいます。",
  },
};

function RouteLoading({ locale }: { locale: Locale }) {
  const copy = routeLoadingCopy[locale];

  return (
    <section className="route-loading section" aria-live="polite" aria-busy="true">
      <div className="route-loading-stack" role="presentation">
        <div className="route-loading-card">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p>{copy.body}</p>
        </div>
        <div className="route-loading-skeleton" aria-hidden="true">
          <div className="route-loading-row route-loading-row--head" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => (
            <div key={index} className="route-loading-row" style={{ animationDelay: `${index * 60}ms` }} />
          ))}
        </div>
      </div>
    </section>
  );
}

const errorCopy: Record<Locale, { eyebrow: string; title: string; body: string; retry: string }> = {
  en: {
    eyebrow: "Route error",
    title: "This view couldn't load.",
    body: "The page module failed to render. Try reloading or returning to the homepage.",
    retry: "Reload",
  },
  th: {
    eyebrow: "โหลดหน้าไม่สำเร็จ",
    title: "ไม่สามารถโหลดหน้านี้ได้",
    body: "โมดูลของหน้านี้แสดงผลไม่สำเร็จ ลองโหลดใหม่หรือกลับไปหน้าหลัก",
    retry: "โหลดใหม่",
  },
  zh: {
    eyebrow: "页面加载失败",
    title: "此页面无法加载。",
    body: "页面模块未能渲染。请尝试重新加载或返回首页。",
    retry: "重新加载",
  },
  ko: {
    eyebrow: "페이지 오류",
    title: "이 화면을 불러올 수 없습니다.",
    body: "페이지 모듈 렌더링에 실패했습니다. 페이지를 새로고침하거나 홈으로 돌아가 주세요.",
    retry: "새로고침",
  },
  ja: {
    eyebrow: "ページエラー",
    title: "このページを読み込めませんでした。",
    body: "ページモジュールのレンダリングに失敗しました。再読み込みするか、ホームページに戻ってください。",
    retry: "再読み込み",
  },
};

class RouteErrorBoundary extends Component<
  { locale: Locale; children: ReactNode; resetKey?: string },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidUpdate(prevProps: { resetKey?: string }) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Swallow — designed fallback renders below.
  }

  render() {
    if (this.state.error) {
      const copy = errorCopy[this.props.locale];
      return (
        <section className="route-loading section" role="alert">
          <div className="route-loading-card">
            <p className="eyebrow">{copy.eyebrow}</p>
            <h1>{copy.title}</h1>
            <p>{copy.body}</p>
            <button
              type="button"
              className="route-error-retry"
              onClick={() => window.location.reload()}
            >
              {copy.retry}
            </button>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}

function routeAddress() {
  return window.location.pathname + window.location.search;
}

export default function App() {
  const [{ pathname, revision }, setLocation] = useState(() => ({ pathname: routeAddress(), revision: 0 }));
  const route = resolvePath(pathname);
  const [locale, setLocale] = useState<Locale>(detectLocale);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isInput =
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement ||
        (activeEl as HTMLElement)?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "/" && !searchOpen && !isInput) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, [searchOpen]);

  useEffect(() => {
    const syncRoute = () => {
      const address = routeAddress();
      setLocation((current) => current.pathname === address
        ? current
        : { pathname: address, revision: current.revision + 1 });
    };

    window.addEventListener("popstate", syncRoute);
    return () => window.removeEventListener("popstate", syncRoute);
  }, []);

  useEffect(() => {
    trackVisitor();
    const retryWhenOnline = () => { void trackVisitor(); };
    window.addEventListener('online', retryWhenOnline);
    return () => window.removeEventListener('online', retryWhenOnline);
  }, []);

  useEffect(() => {
    saveLocale(locale);
    document.documentElement.lang = localeMap[locale];
    // The reader's script follows their locale: a Thai reader gets the Thai
    // face now, not on a later visit. The boot script already chose it for
    // the first paint; this keeps it true when the reader switches.
    applyWebFonts(locale);
  }, [locale]);

  useEffect(() => {
    const localeTitlePrefix = localeLabels[locale];

    const routeTitles: Record<SitePath, Record<Locale, string>> = {
      "/traffic": { en: "Worldwide Reach", th: "การเข้าชมจากทั่วโลก", zh: "全球访问", ko: "전 세계 방문", ja: "世界からのアクセス" },
      "/about-slic": { en: "About the Index", th: "เกี่ยวกับดัชนี", zh: "关于本指数", ko: "지수 소개", ja: "本指数について" },
      "/awards": { en: "SLIC Submission Dossier", th: "เอกสารยื่นรางวัล SLIC", zh: "SLIC 投奖案卷", ko: "SLIC 수상 제출 서류", ja: "SLIC 応募資料" },
      "/methodology": { en: "SLIC Methodology", th: "ระเบียบวิธี SLIC", zh: "SLIC 方法论", ko: "SLIC 방법론", ja: "SLIC 方法論" },
      "/data": { en: "SLIC Data and Sources", th: "ข้อมูลและแหล่งอ้างอิง SLIC", zh: "SLIC 数据与来源", ko: "SLIC 데이터 및 출처", ja: "SLICデータと出典" },
      "/rankings": { en: "SLIC Rankings", th: "การจัดอันดับเมือง SLIC", zh: "SLIC 城市排名", ko: "SLIC 순위", ja: "SLICランキング" },
      "/exercise": { en: "City Match Exercise", th: "แบบฝึกหาเมืองที่เหมาะกับคุณ", zh: "城市匹配练习", ko: "도시 매칭 연습", ja: "都市マッチング練習" },
      "/thailand": { en: "SLIC Thailand", th: "SLIC ประเทศไทย", zh: "SLIC 泰国", ko: "SLIC 태국", ja: "SLICタイランド" },
      "/essay": { en: "SLIC Essay", th: "บทความ SLIC", zh: "SLIC 文章", ko: "SLIC 에세이", ja: "SLICエッセイ" },
      "/ideas": { en: "Steal This Idea", th: "ขโมยไอเดียนี้", zh: "偷师这个创意", ko: "이 아이디어를 가져가세요", ja: "このアイデアを盗め" },
      "/compare": { en: "Compare Rankings", th: "เปรียบเทียบดัชนี", zh: "对比排名", ko: "순위 비교", ja: "ランキング比較" },
      "/history": { en: "How SLIC Was Built", th: "เบื้องหลัง SLIC", zh: "SLIC 发展历程", ko: "SLIC 개발 여정", ja: "SLICの開発経緯" },
      "/side-by-side": { en: "Side by Side", th: "เปรียบเทียบเมืองแบบเคียงข้าง", zh: "城市并排对比", ko: "도시 나란히 비교", ja: "都市並列比較" },
      "/map": { en: "SLIC Global Map", th: "แผนที่โลก SLIC", zh: "SLIC 全球地图", ko: "SLIC 글로벌 지도", ja: "SLICグローバルマップ" },
      "/city": { en: "City Scorecard", th: "สรุปคะแนนเมือง", zh: "城市评分卡", ko: "도시 스코어카드", ja: "都市スコアカード" },
      "/": { en: "Build Your City Ranking", th: "สร้างอันดับเมืองของคุณ", zh: "构建你的城市排名", ko: "나만의 도시 순위 만들기", ja: "あなたの都市ランキングを作る" },
    };

    const unknown = isUnknownPath(pathname, route);
    upsertHeadTag(
      'meta[name="robots"]',
      () => Object.assign(document.createElement("meta"), { name: "robots" }),
      "content",
      unknown ? "noindex" : "index, follow",
    );
    const routeTitle = unknown ? notFoundCopy[locale].title : routeTitles[route]?.[locale] ?? routeTitles["/"][locale];
    const title = `${routeTitle} · ${localeTitlePrefix}`;
    document.title = title;
    syncRouteMeta(title, `${SITE_ORIGIN}${canonicalPath(pathname, route)}`);
  }, [locale, route, pathname]);

  const navigate = (path: SitePath | string) => {
    const doc = document as DocumentWithViewTransition;
    const update = () => {
      const before = routeAddress();
      commitRoute(path);
      const after = routeAddress();
      // In-place basket edits replace the browser URL without remounting.
      // Returning to the default URL is still a new navigation.
      if (before !== after) {
        setLocation((current) => ({ pathname: after, revision: current.revision + 1 }));
      }
    };

    if (doc.startViewTransition) {
      doc.startViewTransition(update);
      return;
    }

    update();
  };

  return (
    <div className="page-shell">
      <SiteMasthead
        locale={locale}
        currentPath={route}
        onLocaleChange={setLocale}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
      />
      <div className="page-frame" id="main-content" key={revision}>
        <RouteErrorBoundary locale={locale} resetKey={pathname}>
        <Suspense fallback={<RouteLoading locale={locale} />}>
          {route === "/traffic" ? (
            <TrafficPage onNavigate={navigate} locale={locale} />
          ) : route === "/methodology" ? (
            <MethodologyPage onNavigate={navigate} locale={locale} />
          ) : route === "/data" ? (
            <DataSourcesPage onNavigate={navigate} locale={locale} />
          ) : route === "/about-slic" ? (
            <SlicProfilePage onNavigate={navigate} locale={locale} />
          ) : route === "/awards" ? (
            <AwardsPage onNavigate={navigate} locale={locale} />
          ) : route === "/rankings" ? (
            <RankingsPage onNavigate={navigate} locale={locale} />
          ) : route === "/exercise" ? (
            <ExercisePage onNavigate={navigate} locale={locale} />
          ) : route === "/thailand" ? (
            <ThailandPage onNavigate={navigate} locale={locale} />
          ) : route === "/essay" ? (
            <EssayPage onNavigate={navigate} locale={locale} />
          ) : route === "/ideas" ? (
            <IdeasPage onNavigate={navigate} locale={locale} />
          ) : route === "/compare" ? (
            <CompareRankingsPage onNavigate={navigate} locale={locale} />
          ) : route === "/side-by-side" ? (
            <SideBySidePage onNavigate={navigate} locale={locale} />
          ) : route === "/history" ? (
            <HistoryPage onNavigate={navigate} locale={locale} />
          ) : route === "/map" ? (
            <MapPage onNavigate={navigate} locale={locale} />
          ) : route === "/city" ? (
            <CityScorecardPage onNavigate={navigate} locale={locale} />
          ) : isUnknownPath(pathname, route) ? (
            <section className="route-loading section">
              <div className="route-loading-card">
                <h1>{notFoundCopy[locale].title}</h1>
                <p>{notFoundCopy[locale].body}</p>
                <a href={withBase("/")} onClick={(event) => { event.preventDefault(); navigate("/"); }}>
                  {notFoundCopy[locale].home}
                </a>
              </div>
            </section>
          ) : (
            <HomePage onNavigate={navigate} locale={locale} />
          )}
        </Suspense>
        </RouteErrorBoundary>
      </div>
      {searchOpen && (
        <Suspense
          fallback={
            <div className="quick-search-loading" aria-hidden="true">
              <div className="quick-search-card quick-search-loading-card">Loading search</div>
            </div>
          }
        >
          <QuickSearchModal
            isOpen={searchOpen}
            onClose={() => setSearchOpen(false)}
            onNavigate={navigate}
            locale={locale}
          />
        </Suspense>
      )}
    </div>
  );
}
