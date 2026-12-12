import type { Locale } from "./types";

const DEPA_URL = "https://www.depa.or.th/";
const PMUA_URL = "https://www.nxpo.or.th/A/";
const AXIOM_URL = "https://nonarkara.github.io/Axiom/";

export interface PartnerCard {
  name: string;
  role: string;
  body: string;
  logoSrc?: string;
  url?: string;
}

interface SlicProfileContent {
  eyebrow: string;
  title: string;
  intro: string;
  independence: string;
  leadsLabel: string;
  leads: PartnerCard[];
  techLabel: string;
  techTitle: string;
  techSummary: string;
  techPartners: PartnerCard[];
  resourceLabel: string;
  resourcesTitle: string;
  bridgeBody: string;
  methodologyLabel: string;
}

export const slicProfileData: Record<Locale, SlicProfileContent> = {
  en: {
    eyebrow: "Independent research",
    title: "About SLIC Index",
    intro:
      "How well can you live in a city on a local income? Dr Non Arkaraprasertkul and Associate Professor Poon Thiengburanathum created the Smart and Liveable Cities Index to compare the cost and conditions of city life.",
    independence: "The two researchers publish the method, weights, scores and sources. Patrons support the work but do not choose cities or change ranks. No city pays to be ranked.",
    leadsLabel: "Patrons",
    leads: [
      {
        name: "PMU-A",
        role: "Program Management Unit for Area Based Development",
        body: "Thailand's funding unit for area-based development research. A patron of the project, with in-kind computing infrastructure and platform support.",
        logoSrc: "/thumbs/192/Logos/pmu-a.png",
        url: PMUA_URL,
      },
      {
        name: "RCAD",
        role: "Research and Innovation Acceleration Agency for Competitiveness and Area Development",
        body: "A public organisation supervised by the Ministry of Higher Education, Science, Research and Innovation, working on competitiveness and area development. A patron of the project.",
        logoSrc: "/thumbs/288/Logos/rcad-sdw.png",
      },
      {
        name: "depa",
        role: "Digital Economy Promotion Agency · Smart City Thailand Office",
        body: "depa sits under the Ministry of Digital Economy and Society and runs the Smart City Thailand Office. A patron of the project, with in-kind computing infrastructure and platform support.",
        logoSrc: "/thumbs/256/Logos/depa_logo.png",
        url: DEPA_URL,
      },
    ],
    techLabel: "Technology partners",
    techTitle: "Axiom × ReTL — AI with humans in the loop",
    techSummary:
      "AI can assist reading and analysis of public city data, but the researchers remain accountable for source selection, stated weights, and publication decisions. Known national proxies and coverage gaps limit the model. Human review makes choices open to challenge; it does not guarantee neutrality, complete coverage, or freedom from bias.",
    techPartners: [
      {
        name: "Axiom",
        role: "AI strategy and comprehension",
        body: "Axiom designs the AI-assisted research pipeline — how models read public sources, how provenance is tracked, how prompts and data flows stay auditable. The goal is not to automate judgement but to scale the reading work so humans can focus on the judgement.",
        logoSrc: "/Logos/axiom_logo.png",
        url: AXIOM_URL,
      },
      {
        name: "ReTL",
        role: "The Reason to Live Company — product and presentation",
        body: "ReTL builds the public surface of the index: the interactions, the typography, the data presentation, the mobile experience. Their remit is to make transparent methodology also readable — so citizens, mayors, and journalists can all use the same board without needing to be specialists.",
        logoSrc: "/Logos/retl_logo.png",
      },
    ],
    resourceLabel: "Resources",
    resourcesTitle: "Go deeper",
    bridgeBody:
      "Open the methodology paper for the full scoring specification, anchors, and source tiers.",
    methodologyLabel: "Read the methodology",
  },
  th: {
    eyebrow: "งานวิจัยอิสระ",
    title: "เกี่ยวกับ SLIC Index",
    intro:
      "ด้วยรายได้ในท้องถิ่น คุณจะใช้ชีวิตในเมืองหนึ่งได้ดีแค่ไหน? ดร.นน อัครประเสริฐกุล และรองศาสตราจารย์ ปุ่น เที่ยงบูรณธรรม จัดทำ Smart and Liveable Cities Index เพื่อเปรียบเทียบค่าครองชีพและเงื่อนไขการใช้ชีวิตในแต่ละเมือง",
    independence: "นักวิจัยสองคนเผยแพร่วิธีคำนวณ น้ำหนัก คะแนน และแหล่งข้อมูล ผู้อุปถัมภ์สนับสนุนโครงการ แต่ไม่ได้เลือกเมืองหรือเปลี่ยนอันดับ ไม่มีเมืองใดจ่ายเงินเพื่อให้ได้รับการจัดอันดับ",
    leadsLabel: "ผู้อุปถัมภ์โครงการ",
    leads: [
      {
        name: "PMU-A",
        role: "หน่วยบริหารและจัดการทุนด้านการพัฒนาระดับพื้นที่ (บพท.)",
        body: "หน่วยบริหารทุนวิจัยเพื่อการพัฒนาระดับพื้นที่ของไทย เป็นผู้อุปถัมภ์โครงการ และสนับสนุนโครงสร้างพื้นฐานคอมพิวเตอร์และแพลตฟอร์มที่ไม่ใช่ตัวเงิน",
        logoSrc: "/thumbs/192/Logos/pmu-a.png",
        url: PMUA_URL,
      },
      {
        name: "RCAD",
        role: "สำนักงานเร่งรัดการวิจัยและนวัตกรรมเพื่อเพิ่มความสามารถการแข่งขันและการพัฒนาพื้นที่ (องค์การมหาชน)",
        body: "องค์การมหาชนในกำกับของกระทรวงการอุดมศึกษา วิทยาศาสตร์ วิจัยและนวัตกรรม ทำงานด้านความสามารถการแข่งขันและการพัฒนาพื้นที่ เป็นผู้อุปถัมภ์โครงการ",
        logoSrc: "/thumbs/288/Logos/rcad-sdw.png",
      },
      {
        name: "depa",
        role: "สำนักงานส่งเสริมเศรษฐกิจดิจิทัล · สำนักงานเมืองอัจฉริยะประเทศไทย",
        body: "ดีป้าอยู่ภายใต้กระทรวงดิจิทัลเพื่อเศรษฐกิจและสังคม และดูแลสำนักงานเมืองอัจฉริยะประเทศไทย เป็นผู้อุปถัมภ์โครงการ และสนับสนุนโครงสร้างพื้นฐานคอมพิวเตอร์และแพลตฟอร์มที่ไม่ใช่ตัวเงิน",
        logoSrc: "/thumbs/256/Logos/depa_logo.png",
        url: DEPA_URL,
      },
    ],
    techLabel: "พันธมิตรด้านเทคโนโลยี",
    techTitle: "Axiom × ReTL — AI ที่มีมนุษย์อยู่ในวงจร",
    techSummary:
      "AI ช่วยอ่านและวิเคราะห์ข้อมูลเมืองสาธารณะได้ แต่นักวิจัยยังรับผิดชอบการเลือกแหล่งข้อมูล น้ำหนักที่ประกาศ และการตัดสินใจเผยแพร่ ตัวแทนระดับประเทศและช่องว่างของข้อมูลเป็นข้อจำกัดของแบบจำลอง การตรวจทานโดยมนุษย์เปิดให้โต้แย้งทางเลือกเหล่านี้ ไม่ได้รับประกันความเป็นกลาง ความครอบคลุมทั้งหมด หรือการปราศจากอคติ",
    techPartners: [
      {
        name: "Axiom",
        role: "กลยุทธ์และความเข้าใจด้าน AI",
        body: "Axiom ออกแบบกระบวนการวิจัยที่มี AI ช่วย วิธีที่โมเดลอ่านแหล่งข้อมูลสาธารณะ วิธีติดตามที่มาของข้อมูล และวิธีรักษา prompt และข้อมูลให้ตรวจสอบย้อนได้ เป้าหมายไม่ใช่การแทนที่ดุลยพินิจ แต่ขยายงานอ่านเพื่อให้มนุษย์โฟกัสที่การตัดสินใจ",
        logoSrc: "/Logos/axiom_logo.png",
        url: AXIOM_URL,
      },
      {
        name: "ReTL",
        role: "The Reason to Live Company — ผลิตภัณฑ์และการนำเสนอ",
        body: "ReTL สร้างหน้าสาธารณะของดัชนี ทั้งการปฏิสัมพันธ์ การจัดตัวอักษร การแสดงข้อมูล และประสบการณ์บนมือถือ ภารกิจคือทำให้ระเบียบวิธีโปร่งใสนั้นอ่านเข้าใจได้ เพื่อให้ประชาชน นายกเทศมนตรี และนักข่าวใช้บอร์ดเดียวกันได้โดยไม่ต้องเป็นผู้เชี่ยวชาญ",
        logoSrc: "/Logos/retl_logo.png",
      },
    ],
    resourceLabel: "ทรัพยากร",
    resourcesTitle: "ลงลึกเพิ่มเติม",
    bridgeBody:
      "เปิดหน้าระเบียบวิธีเพื่อดูข้อกำหนดการให้คะแนน จุดอ้างอิง และระดับแหล่งข้อมูลทั้งหมด",
    methodologyLabel: "เปิดหน้าระเบียบวิธี",
  },
  zh: {
    eyebrow: "独立研究",
    title: "关于 SLIC Index",
    intro:
      "靠当地收入，在一座城市能过得怎么样？Dr Non Arkaraprasertkul 与副教授 Poon Thiengburanathum 编制智慧宜居城市指数，比较各城市的生活成本与条件。",
    independence: "两位研究者公开方法、权重、评分和数据来源。赞助机构支持项目，但不挑选城市，也不改变排名。没有城市付费上榜。",
    leadsLabel: "项目赞助机构",
    leads: [
      {
        name: "PMU-A",
        role: "区域发展项目管理机构",
        body: "泰国区域发展研究的资助管理单位。本项目赞助机构，并提供计算基础设施和平台的实物支持。",
        logoSrc: "/thumbs/192/Logos/pmu-a.png",
        url: PMUA_URL,
      },
      {
        name: "RCAD",
        role: "泰国竞争与区域发展研究与创新加速署",
        body: "隶属高等教育、科学、研究与创新部监管的公共机构，致力于竞争力与区域发展。本项目赞助机构。",
        logoSrc: "/thumbs/288/Logos/rcad-sdw.png",
      },
      {
        name: "depa",
        role: "泰国数字经济促进局 · 泰国智慧城市办公室",
        body: "depa 隶属数字经济与社会部，并主管泰国智慧城市办公室。本项目赞助机构，并提供计算基础设施和平台的实物支持。",
        logoSrc: "/thumbs/256/Logos/depa_logo.png",
        url: DEPA_URL,
      },
    ],
    techLabel: "技术合作伙伴",
    techTitle: "Axiom × ReTL — 带人在回路的 AI",
    techSummary:
      "AI 可以协助阅读与分析城市公共数据，但研究者仍对来源选择、声明的权重和出版决定负责。已知的国家级代理数据和覆盖缺口限制了模型。人工审查使这些选择可以被质疑，并不保证中立、全面覆盖或没有偏见。",
    techPartners: [
      {
        name: "Axiom",
        role: "AI 策略与理解",
        body: "Axiom 设计 AI 辅助的研究流水线——模型如何阅读公共来源、如何追踪数据出处、prompt 与数据流如何保持可审计。目标不是把判断自动化，而是扩大阅读工作的规模，让人类专注于判断。",
        logoSrc: "/Logos/axiom_logo.png",
        url: AXIOM_URL,
      },
      {
        name: "ReTL",
        role: "The Reason to Live Company — 产品与呈现",
        body: "ReTL 负责指数的公共界面——交互、字体、数据呈现和移动端体验。他们的任务是让透明的方法论也能被读懂，让市民、市长与记者都能共用同一块榜单，而不必是专业人士。",
        logoSrc: "/Logos/retl_logo.png",
      },
    ],
    resourceLabel: "资源",
    resourcesTitle: "深入阅读",
    bridgeBody:
      "打开方法论文件查看完整评分规格、锚点与来源分级。",
    methodologyLabel: "打开方法论文件",
  },
  ko: {
    eyebrow: "독립 연구",
    title: "SLIC Index 소개",
    intro:
      "현지 소득으로 그 도시에서 얼마나 잘 살 수 있을까요? Dr Non Arkaraprasertkul과 Poon Thiengburanathum 부교수는 도시의 생활비와 생활 여건을 비교하기 위해 Smart and Liveable Cities Index를 만들었습니다.",
    independence: "두 연구자가 연구 방법과 가중치, 점수, 자료 출처를 공개합니다. 후원 기관은 사업을 지원하지만 도시를 고르거나 순위를 바꾸지 않습니다. 순위에 오르기 위해 비용을 지불한 도시는 없습니다.",
    leadsLabel: "후원 기관",
    leads: [
      {
        name: "PMU-A",
        role: "지역기반개발사업관리기구",
        body: "태국의 지역 개발 연구비 관리 기관입니다. 프로젝트 후원 기관이며 컴퓨팅 인프라와 플랫폼을 현물 지원합니다.",
        logoSrc: "/thumbs/192/Logos/pmu-a.png",
        url: PMUA_URL,
      },
      {
        name: "RCAD",
        role: "경쟁력 및 지역개발 연구혁신 가속청",
        body: "고등교육과학연구혁신부가 감독하는 공공기관으로 경쟁력과 지역 개발을 다룹니다. 프로젝트 후원 기관입니다.",
        logoSrc: "/thumbs/288/Logos/rcad-sdw.png",
      },
      {
        name: "depa",
        role: "태국 디지털경제진흥원 · 태국 스마트시티 오피스",
        body: "depa는 디지털경제사회부 산하 기관으로 태국 스마트시티 오피스를 운영합니다. 프로젝트 후원 기관이며 컴퓨팅 인프라와 플랫폼을 현물 지원합니다.",
        logoSrc: "/thumbs/256/Logos/depa_logo.png",
        url: DEPA_URL,
      },
    ],
    techLabel: "기술 파트너",
    techTitle: "Axiom × ReTL — 인간이 루프 안에 있는 AI",
    techSummary:
      "AI는 도시 공개 데이터의 독해와 분석을 도울 수 있지만 출처 선택, 명시된 가중치 및 발행 결정은 연구자가 책임집니다. 알려진 국가 단위 대리 지표와 데이터 공백이 모델을 제한합니다. 인간의 검토는 선택에 이의를 제기할 수 있게 할 뿐, 중립성이나 완전한 포괄성, 편향 부재를 보장하지 않습니다.",
    techPartners: [
      {
        name: "Axiom",
        role: "AI 전략 및 이해",
        body: "Axiom은 AI 보조 연구 파이프라인을 설계합니다. 모델이 공공 출처를 읽는 방법, 출처를 추적하는 방법, 프롬프트와 데이터 흐름이 감사 가능한 상태를 유지하는 방법을 포함합니다. 목표는 판단을 자동화하는 것이 아니라 독해 작업을 확장하여 인간이 판단에 집중할 수 있도록 하는 것입니다.",
        logoSrc: "/Logos/axiom_logo.png",
        url: AXIOM_URL,
      },
      {
        name: "ReTL",
        role: "The Reason to Live Company — 제품 및 프레젠테이션",
        body: "ReTL은 인덱스의 공개 인터페이스를 구축합니다. 인터랙션, 타이포그래피, 데이터 표현, 모바일 경험이 그 범위에 포함됩니다. 그들의 임무는 투명한 방법론을 읽기 쉽게 만들어, 시민·시장·기자 모두가 전문가가 아니어도 동일한 순위표를 활용할 수 있도록 하는 것입니다.",
        logoSrc: "/Logos/retl_logo.png",
      },
    ],
    resourceLabel: "리소스",
    resourcesTitle: "더 깊이 살펴보기",
    bridgeBody:
      "방법론 문서를 열어 전체 점수 산정 사양, 앵커, 출처 등급을 확인하십시오.",
    methodologyLabel: "방법론 문서 열기",
  },
  ja: {
    eyebrow: "独立研究",
    title: "SLIC Indexについて",
    intro:
      "現地の収入で、その都市ではどのような暮らしができるでしょうか。Dr Non ArkaraprasertkulとPoon Thiengburanathum准教授は、都市の生活費や暮らしの条件を比較するためにSmart and Liveable Cities Indexを作成しました。",
    independence: "二人の研究者が評価方法、ウェイト、スコア、出典を公開します。後援機関はプロジェクトを支えますが、都市の選定や順位の変更は行いません。掲載のために費用を支払った都市はありません。",
    leadsLabel: "後援機関",
    leads: [
      {
        name: "PMU-A",
        role: "地域基盤開発プログラム管理機構",
        body: "タイの地域開発研究の資金管理機関です。プロジェクトの後援機関であり、計算インフラとプラットフォームを現物支援しています。",
        logoSrc: "/thumbs/192/Logos/pmu-a.png",
        url: PMUA_URL,
      },
      {
        name: "RCAD",
        role: "競争力・地域開発研究イノベーション加速機構",
        body: "高等教育・科学・研究・イノベーション省が監督する公的機関で、競争力と地域開発に取り組みます。プロジェクトの後援機関です。",
        logoSrc: "/thumbs/288/Logos/rcad-sdw.png",
      },
      {
        name: "depa",
        role: "タイ・デジタル経済振興庁 · タイ・スマートシティ・オフィス",
        body: "depaはデジタル経済社会省の傘下で、タイ・スマートシティ・オフィスを運営しています。プロジェクトの後援機関であり、計算インフラとプラットフォームを現物支援しています。",
        logoSrc: "/thumbs/256/Logos/depa_logo.png",
        url: DEPA_URL,
      },
    ],
    techLabel: "テクノロジーパートナー",
    techTitle: "Axiom × ReTL — 人間がループ内にいるAI",
    techSummary:
      "AIは都市の公開データの読解と分析を支援できますが、出典の選択、明示したウェイト、発行判断には研究者が責任を負います。既知の国レベルの代理指標やデータの欠落がモデルを制限します。人による検討は選択への異議を可能にするもので、中立性、完全な網羅性、偏りのなさを保証しません。",
    techPartners: [
      {
        name: "Axiom",
        role: "AI戦略・理解",
        body: "AxiomはAI支援の研究パイプラインを設計しています。モデルが公開情報源を読む方法、出典を追跡する方法、プロンプトとデータフローが監査可能な状態を維持する方法が含まれます。目標は判断を自動化することではなく、読解作業を拡張して人間が判断に集中できるようにすることです。",
        logoSrc: "/Logos/axiom_logo.png",
        url: AXIOM_URL,
      },
      {
        name: "ReTL",
        role: "The Reason to Live Company — プロダクト・プレゼンテーション",
        body: "ReTLはインデックスの公開インターフェースを構築しています。インタラクション、タイポグラフィ、データ表示、モバイル体験がその範囲です。透明な方法論を読みやすくし、市民・市長・ジャーナリストが専門家でなくても同じ順位表を利用できるようにすることが彼らの使命です。",
        logoSrc: "/Logos/retl_logo.png",
      },
    ],
    resourceLabel: "リソース",
    resourcesTitle: "さらに深く読む",
    bridgeBody:
      "方法論文書を開いて、完全なスコアリング仕様、アンカー、出典階層を確認してください。",
    methodologyLabel: "方法論文書を開く",
  },
};
