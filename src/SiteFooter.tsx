import BrandLockup from "./BrandLockup";
import { collaborationLogos } from "./brandAssets";
import { pickLocale, type LocalizedRecord } from "./i18n";
import { navGroups, navGroupEntries } from "./navGroups";
import { appHref } from "./routing";
import { citationLine, dataVintageLine, authorProse, SCORE_MODEL_VERSION_SHORT } from "./publicationMeta";
import { getCopy } from "./siteCopy";
import type { Locale, SitePath } from "./types";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const footerEndnoteCopy: LocalizedRecord<{
    eyebrow: string;
    reuseLabel: string;
    reuseBody: string;
    creditLabel: string;
    creditBody: string;
    aiLabel: string;
    aiBody: string;
    liveLabel: string;
    liveBody: string;
    fundingLabel: string;
    fundingBody: string;
}> = {
  en: {
    eyebrow: "Publication protocol",
    reuseLabel: "Reuse and credit",
    reuseBody:
      "SLIC is intended for public citation, teaching, replication, and critique. Keep the source visible, preserve the declared methodology, and do not imply paid placement or endorsement.",
    creditLabel: "Suggested credit",
    creditBody:
      `${authorProse("en")}, Smart and Liveable Cities Index (SLIC), public ranking model, accessed [date], plus the deployment URL used.`,
    aiLabel: "Algorithmic and AI disclosure",
    aiBody:
      "The published board is issued from the verified SLIC workbook export. Each city is shown with one public score, five pillar values, and metric-level provenance where available.",
    liveLabel: "Continuous model",
    liveBody:
      "Published pages reflect the current verified workbook export. When new verified data is adopted, the workbook export and the public board are updated together. City photography on the Ideas page is sourced from Unsplash under the Unsplash License; individual photographer credits appear on each photo.",
    fundingLabel: "Funding and editorial independence",
    fundingBody:
      "Patrons of the project: PMU-A, RCAD, and depa (Digital Economy Promotion Agency) with its Smart City Thailand Office. depa and PMU-A supported computing infrastructure and platform costs in kind. No private-sector funding. No sponsor has any influence over city scores, tier placement, or methodology. All rankings are produced solely by the declared model. This is a two-person research effort: Dr Non Arkaraprasertkul (lead author, smart city practitioner) and Assoc. Prof. Poon Thiengburanathum (research advisor). The index has no commercial relationship with any city, government, or private entity beyond the infrastructure support noted above.",
  },
  th: {
    eyebrow: "ข้อกำหนดการเผยแพร่",
    reuseLabel: "การนำไปใช้และการให้เครดิต",
    reuseBody:
      "SLIC ตั้งใจให้ถูกอ้างถึง ใช้ในการเรียน ทำซ้ำ และวิจารณ์ได้ในที่สาธารณะ เพียงต้องคงแหล่งที่มาและระเบียบวิธีไว้ชัดเจน และห้ามสื่อว่ามีการซื้ออันดับหรือได้รับการรับรองเป็นพิเศษ",
    creditLabel: "รูปแบบเครดิตที่แนะนำ",
    creditBody:
      `${authorProse("th")}, Smart and Liveable Cities Index (SLIC), public ranking model, accessed [วันที่], พร้อม URL ของหน้าที่ใช้งานจริง`,
    aiLabel: "คำชี้แจงเรื่องอัลกอริทึมและ AI",
    aiBody:
      "บอร์ดที่เผยแพร่ถูกออกจากเวิร์กบุ๊ก SLIC ที่ผ่านการตรวจสอบแล้ว แต่ละเมืองจะแสดงด้วยคะแนนสาธารณะหนึ่งค่า ค่าเสาหลักทั้งห้า และข้อมูลแหล่งที่มาระดับเมตริกเมื่อมีพร้อม",
    liveLabel: "โมเดลต่อเนื่อง",
    liveBody:
      "หน้าที่เผยแพร่สะท้อนเวิร์กบุ๊กที่ผ่านการตรวจสอบล่าสุด เมื่อมีการรับข้อมูลใหม่ที่ผ่านการตรวจสอบ เวิร์กบุ๊กและบอร์ดสาธารณะจะอัปเดตร่วมกัน ภาพถ่ายเมืองในหน้า Steal This Idea ใช้จาก Unsplash ภายใต้สัญญาอนุญาต Unsplash โดยมีเครดิตช่างภาพแสดงบนแต่ละภาพ",
    fundingLabel: "การสนับสนุนทุนและความเป็นอิสระด้านบรรณาธิการ",
    fundingBody:
      "ผู้อุปถัมภ์โครงการ: บพท. (PMU-A), รวพ. (RCAD) และดีป้า (depa) พร้อมสำนักงานเมืองอัจฉริยะประเทศไทย โดยดีป้าและ บพท. สนับสนุนค่าโครงสร้างพื้นฐานคอมพิวเตอร์และแพลตฟอร์มในรูปแบบที่ไม่ใช่ตัวเงิน ไม่มีผู้สนับสนุนจากภาคเอกชน ไม่มีผู้สนับสนุนรายใดมีอิทธิพลต่อคะแนนเมือง การจัดลำดับชั้น หรือระเบียบวิธีใดๆ อันดับทั้งหมดผลิตขึ้นจากแบบจำลองที่ประกาศไว้เท่านั้น นี่คืองานวิจัยของสองคน: ดร.นน อัครประเสริฐกุล (ผู้เขียนหลัก ผู้เชี่ยวชาญด้านเมืองอัจฉริยะ) และ Associate Professor Poon Thiengburanathum (ที่ปรึกษาการวิจัย) ดัชนีนี้ไม่มีความสัมพันธ์เชิงพาณิชย์กับเมือง รัฐบาล หรือหน่วยงานเอกชนใด นอกเหนือจากการสนับสนุนโครงสร้างพื้นฐานที่ระบุไว้ข้างต้น",
  },
  zh: {
    eyebrow: "发布协议",
    reuseLabel: "复用与署名",
    reuseBody:
      "SLIC 本来就允许公开引用、教学使用、复现与批评。只要保留来源、说明方法，并且不要暗示任何付费上榜或额外背书。",
    creditLabel: "建议署名",
    creditBody:
      `${authorProse("zh")}, Smart and Liveable Cities Index (SLIC), public ranking model, accessed [访问日期]，并附上所使用页面的部署 URL。`,
    aiLabel: "算法与 AI 披露",
    aiBody:
      "已发布榜单来自经过核验的 SLIC 工作簿导出。每座城市都显示一个公开分数、五个支柱数值，以及可用时的指标级来源信息。",
    liveLabel: "持续模型",
    liveBody:
      "已发布页面反映当前经过核验的工作簿导出。一旦采用新的已核验数据，工作簿导出与公开榜单会同步更新。创意页面的城市摄影来自 Unsplash，遵循 Unsplash 许可协议，每张照片均标注摄影师署名。",
    fundingLabel: "资助与编辑独立性",
    fundingBody:
      "项目赞助机构：PMU-A、RCAD，以及 depa（数字经济促进局）及其泰国智慧城市办公室。其中 depa 与 PMU-A 以实物形式支持了计算基础设施与平台费用。无私营部门资助。任何赞助商均不对城市评分、等级分配或方法论产生任何影响。所有排名完全由已声明的模型生成。本指数为两人研究成果：Dr Non Arkaraprasertkul（主笔，智慧城市从业者）与副教授 Poon Thiengburanathum（研究顾问）。除上述基础设施支持外，本指数与任何城市、政府或私营实体均无商业关系。",
  },
  ko: {
    eyebrow: "출판 프로토콜",
    reuseLabel: "재사용 및 출처 표기",
    reuseBody: "SLIC는 공개 인용, 교육, 복제 및 비평을 위해 제공됩니다. 출처를 명확히 하고, 선언된 방법론을 유지하며, 유료 배치나 보증을 암시하지 마세요.",
    creditLabel: "권장 출처 표기",
    creditBody: `${authorProse("ko")}, Smart and Liveable Cities Index (SLIC), 공개 순위 모델, 접속일 [date], 사용된 배포 URL 포함.`,
    aiLabel: "알고리즘 및 AI 공개",
    aiBody: "게시된 보드는 검증된 SLIC 워크북 익스포트에서 발행됩니다. 각 도시는 하나의 공개 점수, 5개의 기둥 값, 그리고 가능한 경우 지표 수준의 출처와 함께 표시됩니다.",
    liveLabel: "지속적 모델",
    liveBody: "게시된 페이지는 현재 검증된 워크북 익스포트를 반영합니다. 새로운 검증된 데이터가 채택되면 워크북 익스포트와 공개 보드가 함께 업데이트됩니다. 아이디어 페이지의 도시 사진은 Unsplash 라이선스에 따라 Unsplash에서 제공되며, 개별 사진가의 크레딧이 각 사진에 표시됩니다.",
    fundingLabel: "자금 지원 및 편집의 독립성",
    fundingBody: "프로젝트 후원 기관: PMU-A, RCAD, 그리고 depa(디지털 경제 진흥원)와 태국 스마트시티 오피스. depa와 PMU-A는 컴퓨팅 인프라 및 플랫폼 비용을 현물로 지원했습니다. 민간 부문의 자금 지원은 없습니다. 어떤 후원자도 도시 점수, 등급 배치 또는 방법론에 영향을 미치지 않습니다. 모든 순위는 선언된 모델에 의해서만 생성됩니다. 이 연구는 Dr Non Arkaraprasertkul(수석 저자, 스마트 시티 실무자)와 Assoc. Prof. Poon Thiengburanathum(연구 고문) 두 사람의 노력으로 이루어졌습니다. 이 지수는 앞서 언급한 인프라 지원 외에는 어떤 도시, 정부 또는 민간 단체와도 상업적 관계가 없습니다.",
  },
  ja: {
    eyebrow: "出版プロトコル",
    reuseLabel: "再利用とクレジット",
    reuseBody: "SLICは、公開引用、教育、複製、および批評を目的としています。情報源を明記し、宣言された方法論を維持し、有料の配置や推奨を暗示しないでください。",
    creditLabel: "推奨されるクレジット",
    creditBody: `${authorProse("ja")}、Smart and Liveable Cities Index（SLIC）、公開ランキングモデル、アクセス日 [date]、および使用されたデプロイURL。`,
    aiLabel: "アルゴリズムとAIの開示",
    aiBody: "公開されたボードは、検証済みのSLICワークブックエクスポートから発行されています。各都市は、1つの公開スコア、5つの柱の値、および可能であれば指標レベルの出所とともに表示されます。",
    liveLabel: "継続的モデル",
    liveBody: "公開されたページは、現在検証済みのワークブックエクスポートを反映しています。新しい検証済みデータが採用されると、ワークブックエクスポートと公開ボードが共に更新されます。アイデアページの都市写真は、Unsplashライセンスの下でUnsplashから提供されており、個々の写真家のクレジットが各写真に表示されます。",
    fundingLabel: "資金提供と編集の独立性",
    fundingBody: "プロジェクトの後援機関：PMU-A、RCAD、そしてdepa（デジタル経済振興庁）とタイ・スマートシティ・オフィス。depaとPMU-Aは計算インフラとプラットフォームの費用を現物で支援しました。民間部門からの資金提供はありません。スポンサーが都市のスコア、ティアの配置、または方法論に影響を与えることはありません。すべてのランキングは、宣言されたモデルによってのみ作成されます。これは、Dr Non Arkaraprasertkul（筆頭著者、スマートシティ実務家）とAssoc. Prof. Poon Thiengburanathum（研究顧問）の2名による研究の成果です。このインデックスは、上記のインフラストラクチャの支援以外に、いかなる都市、政府、または民間企業とも商業的な関係を持っていません。",
  },
};

function navigateLink(
  event: React.MouseEvent<HTMLAnchorElement>,
  onNavigate: (path: SitePath) => void,
  path: SitePath,
) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  event.preventDefault();
  onNavigate(path);
}

export default function SiteFooter({
  onNavigate,
  locale,
}: {
  onNavigate: (path: SitePath) => void;
  locale: Locale;
}) {
  const copy = getCopy(locale);
  const endnotes = pickLocale(footerEndnoteCopy, locale);
  const footerHighlights = [
    copy.footer.disclosure,
    copy.footer.privacy,
    copy.footer.coverage,
  ];
  const protocolCards = [
    {
      label: endnotes.reuseLabel,
      body: `${endnotes.reuseBody} ${endnotes.creditBody}`,
    },
    {
      label: endnotes.aiLabel,
      body: `${endnotes.aiBody} ${endnotes.liveBody}`,
    },
    {
      label: endnotes.fundingLabel,
      body: endnotes.fundingBody,
    },
  ];
  const footerNote =
    locale === "th"
      ? "ระเบียบวิธี น้ำหนัก และแหล่งอ้างอิงยังคงเปิดเผยต่อสาธารณะ"
      : locale === "zh"
        ? "方法、权重与来源链条仍保持公开。"
        : locale === "ko"
          ? "방법론, 가중치, 제외 도시 목록, 모든 인용 소스는 방법론 섹션에 공개되어 있습니다."
          : locale === "ja"
            ? "方法論、重み付け、除外都市リスト、すべての引用ソースは方法論セクションで公開されています。"
            : "Methodology, weights, and provenance remain public.";

  const archiveLabels =
    locale === "th"
      ? { v1: "คลัง V1 ↗", v2: "คลัง V2 ↗", v25: "คลัง V2 ↗.5" }
      : locale === "zh"
        ? { v1: "V1 归档 ↗", v2: "V2 归档 ↗", v25: "V2.5 归档 ↗" }
        : locale === "ko"
          ? { v1: "V1 아카이브 ↗", v2: "V2 아카이브 ↗", v25: "V2.5 아카이브 ↗" }
          : locale === "ja"
            ? { v1: "V1アーカイブ ↗", v2: "V2アーカイブ ↗", v25: "V2.5アーカイブ ↗" }
            : { v1: "V1 Archive ↗", v2: "V2 Archive ↗", v25: "V2.5 Archive ↗" };

  const navAriaLabel =
    locale === "th"
      ? "เมนูหลัก"
      : locale === "zh"
        ? "网站导航"
        : locale === "ko"
          ? "사이트 탐색"
          : locale === "ja"
            ? "サイトナビゲーション"
            : "Site navigation";

  // Publication facts come from the bundle, never a literal. The footer used
  // to claim "Last published: May 2026" while the data was generated 2026-07-04,
  // and ko/ja stated a different fact again from en/th/zh. See publicationMeta.ts.
  const vintageNote = dataVintageLine(locale);
  const citation = citationLine(locale);

  return (
    <footer className="site-footer section">
      <div className="site-footer-grid">
        <div className="site-footer-brand">
          <BrandLockup eyebrow={copy.footer.eyebrow} microCopy={copy.footer.title} />
          <p className="site-footer-summary">{copy.footer.summary}</p>
          <p className="site-footer-edition" aria-label="V3 final edition">
            <span className="site-footer-edition-mark">FINAL EDITION</span>
            <span>·</span>
            <span>INDEX {SCORE_MODEL_VERSION_SHORT}</span>
          </p>
        </div>

        <article className="site-footer-card">
          <p className="panel-label">{copy.footer.transparencyLabel}</p>
          <ul className="site-footer-brief-list">
            {footerHighlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </div>

      {/* The row of key supporters, across the full width of the footer.
          It used to be a third column of the grid: four logos in four
          bordered boxes, wrapped onto two rows, with a hole in the corner
          and a white plate under each mark. The marks in one line need the
          width of the page, not the width of a column. */}
      <section className="site-footer-supporters" aria-label={copy.footer.collaborationLabel}>
        <div className="site-footer-supporters-text">
          <p className="panel-label">{copy.footer.collaborationLabel}</p>
          <p>{copy.footer.collaboration}</p>
        </div>
        <div className="partner-logo-strip">
          {collaborationLogos.map((logo) => (
            <img
              className="partner-logo"
              key={logo.name}
              src={`${BASE}${logo.src}`}
              alt={logo.alt}
              loading="lazy"
              decoding="async"
              width={logo.width}
              height={logo.height}
            />
          ))}
        </div>
      </section>

      <div className="site-footer-endnotes">
        <div className="section-heading compact-heading">
          <p className="eyebrow">{endnotes.eyebrow}</p>
        </div>
        <div className="site-footer-endnote-grid">
          {protocolCards.map((card) => (
            <article className="site-footer-endnote" key={card.label}>
              <p className="panel-label">{card.label}</p>
              <p>{card.body}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="site-footer-bottom">
        <nav className="site-footer-nav" aria-label={navAriaLabel}>
          <a href={appHref("/")} onClick={(event) => navigateLink(event, onNavigate, "/")}>
            {copy.nav.home}
          </a>
          {navGroups.map((group) => {
            const { label, headingPath, items } = navGroupEntries(group.id, locale);
            return (
              <div className="site-footer-nav-group" key={group.id}>
                {headingPath ? (
                  <a
                    className="site-footer-nav-label"
                    href={appHref(headingPath)}
                    onClick={(event) => navigateLink(event, onNavigate, headingPath)}
                  >
                    {label}
                  </a>
                ) : (
                  <p className="site-footer-nav-label">{label}</p>
                )}
                {items.map((item) => (
                  <a
                    key={item.path}
                    href={appHref(item.path)}
                    onClick={(event) => navigateLink(event, onNavigate, item.path)}
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            );
          })}
          <div className="site-footer-nav-group site-footer-nav-group--archives">
            <p className="site-footer-nav-label">
              {locale === "th" ? "คลัง" : locale === "zh" ? "归档" : locale === "ko" ? "아카이브" : locale === "ja" ? "アーカイブ" : "Archives"}
            </p>
            <a href="https://nonarkara.github.io/SLIC-Index-V1/" target="_blank" rel="noopener noreferrer">
              {archiveLabels.v1}
            </a>
            <a href="https://nonarkara.github.io/SLIC-Index-V2/" target="_blank" rel="noopener noreferrer">
              {archiveLabels.v2}
            </a>
          </div>
        </nav>
        <p className="site-footer-note">{footerNote}</p>
        <p className="site-footer-vintage">{vintageNote}</p>
        <p className="site-footer-citation">{citation}</p>
      </div>
    </footer>
  );
}
