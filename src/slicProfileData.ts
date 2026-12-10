import type { Locale } from "./types";

export const OFFICIAL_SLIC_URL = "https://nonarkara.github.io/slic-landing-page/slic/";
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
  summaryTitle: string;
  summary: string[];
  leadsLabel: string;
  leadsTitle: string;
  leadsSummary: string;
  leads: PartnerCard[];
  techLabel: string;
  techTitle: string;
  techSummary: string;
  techPartners: PartnerCard[];
  publicationLabel: string;
  publicationTitle: string;
  publicationSummary: string;
  resourceLabel: string;
  resourcesTitle: string;
  bridgeBody: string;
  inspiration: string;
  inspirationLinkLabel: string;
  methodologyLabel: string;
}

export const slicProfileData: Record<Locale, SlicProfileContent> = {
  en: {
    eyebrow: "Independent research · with the patronage of Thai public agencies",
    title: "SLIC Index is an independent two-person research publication",
    intro:
      "The Smart and Liveable Cities Index is a public-interest research publication by Dr Non Arkaraprasertkul and Associate Professor Poon Thiengburanathum. It compares the cost and conditions of living in cities through a declared model. Its patrons are PMU-A, RCAD, and depa with its Smart City Thailand Office.",
    summaryTitle: "Why this framing",
    summary: [
      "Patrons back the project. They do not choose cities, set weights, or change a rank.",
      "The idea took its inspiration from SLIC. The Index is now a separate publication.",
      "Methodology, weights, scoring, and provenance are all published openly — no paid placement, no sponsor influence on rank.",
    ],
    leadsLabel: "Patrons",
    leadsTitle: "The agencies behind the project",
    leadsSummary:
      "PMU-A, RCAD, and depa with its Smart City Thailand Office are patrons of the Index. The two researchers remain responsible for the methodology and the published board.",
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
    publicationLabel: "Publication context",
    publicationTitle: "A public-interest index, published in the open.",
    publicationSummary:
      "The live board, methodology, Thailand track, and scoring workbook are outputs of this independent research publication. The photos below document convening, dialogue, and the public presentation of the work. They preserve the project's history, but do not themselves establish agency commissioning, publishing authority, endorsement, or independent academic review.",
    resourceLabel: "Resources",
    resourcesTitle: "Go deeper",
    bridgeBody:
      "Open the methodology paper for the full scoring specification, anchors, and source tiers.",
    inspiration: "The Index grew out of ideas from SLIC and is now independent of it.",
    inspirationLinkLabel: "About SLIC, the inspiration",
    methodologyLabel: "Open the methodology paper",
  },
  th: {
    eyebrow: "งานวิจัยอิสระ · ได้รับการอุปถัมภ์จากหน่วยงานภาครัฐไทย",
    title: "SLIC Index เป็นสิ่งพิมพ์งานวิจัยอิสระของนักวิจัยสองคน",
    intro:
      "ดัชนี Smart and Liveable Cities Index เป็นสิ่งพิมพ์งานวิจัยเพื่อสาธารณะโดย ดร.นน อัครประเสริฐกุล และ Associate Professor Poon Thiengburanathum เปรียบเทียบต้นทุนและเงื่อนไขการใช้ชีวิตในเมืองผ่านแบบจำลองที่ประกาศไว้ ผู้อุปถัมภ์โครงการคือ บพท. (PMU-A), รวพ. (RCAD) และดีป้า (depa) พร้อมสำนักงานเมืองอัจฉริยะประเทศไทย",
    summaryTitle: "ทำไมต้องจัดกรอบแบบนี้",
    summary: [
      "ผู้อุปถัมภ์สนับสนุนโครงการ แต่ไม่ได้เลือกเมือง กำหนดน้ำหนัก หรือเปลี่ยนอันดับ",
      "แนวคิดได้แรงบันดาลใจจาก SLIC ปัจจุบันดัชนีเป็นสิ่งพิมพ์แยกต่างหาก",
      "ระเบียบวิธี น้ำหนัก คะแนน และแหล่งอ้างอิงเปิดเผยทั้งหมด ไม่มีตำแหน่งที่ซื้อได้ ไม่มีอิทธิพลของผู้สนับสนุนต่ออันดับ",
    ],
    leadsLabel: "ผู้อุปถัมภ์โครงการ",
    leadsTitle: "หน่วยงานที่อยู่เบื้องหลังโครงการ",
    leadsSummary:
      "บพท. (PMU-A), รวพ. (RCAD) และดีป้า พร้อมสำนักงานเมืองอัจฉริยะประเทศไทย เป็นผู้อุปถัมภ์ดัชนี นักวิจัยสองคนยังคงรับผิดชอบระเบียบวิธีและบอร์ดที่เผยแพร่",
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
    publicationLabel: "บริบทของสิ่งพิมพ์",
    publicationTitle: "ดัชนีเพื่อสาธารณะ เผยแพร่อย่างเปิดเผย",
    publicationSummary:
      "บอร์ดแบบสด ระเบียบวิธี เส้นทางประเทศไทย และเวิร์กบุ๊กคะแนนเป็นผลลัพธ์ของสิ่งพิมพ์งานวิจัยอิสระนี้ ภาพด้านล่างบันทึกการประชุม การสนทนา และการนำเสนองานต่อสาธารณะ โดยรักษาประวัติของโครงการไว้ แต่ภาพไม่ได้ยืนยันการว่าจ้าง อำนาจเผยแพร่ การรับรองจากหน่วยงาน หรือการทบทวนทางวิชาการอย่างอิสระ",
    resourceLabel: "ทรัพยากร",
    resourcesTitle: "ลงลึกเพิ่มเติม",
    bridgeBody:
      "เปิดหน้าระเบียบวิธีเพื่อดูข้อกำหนดการให้คะแนน จุดอ้างอิง และระดับแหล่งข้อมูลทั้งหมด",
    inspiration: "ดัชนีเติบโตจากแนวคิดของ SLIC และปัจจุบันเป็นอิสระจาก SLIC",
    inspirationLinkLabel: "รู้จัก SLIC ผู้จุดแรงบันดาลใจ",
    methodologyLabel: "เปิดหน้าระเบียบวิธี",
  },
  zh: {
    eyebrow: "独立研究 · 获泰国公共机构支持",
    title: "SLIC Index 是两位研究者的独立研究出版物",
    intro:
      "智慧宜居城市指数是 Dr Non Arkaraprasertkul 与副教授 Poon Thiengburanathum 的公共利益研究出版物，通过已声明的模型比较城市生活的成本与条件。项目赞助机构为 PMU-A、RCAD，以及 depa 及其泰国智慧城市办公室。",
    summaryTitle: "为何如此定位",
    summary: [
      "赞助机构支持本项目，但不挑选城市、不设定权重、不改变排名。",
      "本指数的构想受 SLIC 启发，如今是一份独立的出版物。",
      "方法、权重、评分与数据来源全部公开——没有付费上榜，没有赞助方影响排名。",
    ],
    leadsLabel: "项目赞助机构",
    leadsTitle: "支持本项目的机构",
    leadsSummary:
      "PMU-A、RCAD，以及 depa 及其泰国智慧城市办公室是本指数的赞助机构。方法论与公开榜单仍由两位研究者负责。",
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
    publicationLabel: "发布语境",
    publicationTitle: "公共利益指数，公开发布。",
    publicationSummary:
      "实时榜单、方法论、泰国分榜和评分工作簿是本独立研究出版物的成果。下方照片记录了会议、对话及公开展示，保留项目历史，但照片本身不能证明机构委托、出版授权、认可或独立学术评审。",
    resourceLabel: "资源",
    resourcesTitle: "深入阅读",
    bridgeBody:
      "打开方法论文件查看完整评分规格、锚点与来源分级。",
    inspiration: "本指数源自 SLIC 的启发，现已独立于 SLIC。",
    inspirationLinkLabel: "了解启发本指数的 SLIC",
    methodologyLabel: "打开方法论文件",
  },
  ko: {
    eyebrow: "독립 연구 · 태국 공공기관의 후원",
    title: "SLIC Index는 두 연구자의 독립 연구 출판물입니다",
    intro:
      "Smart and Liveable Cities Index는 Dr Non Arkaraprasertkul과 Poon Thiengburanathum 부교수의 공익 연구 출판물입니다. 선언된 모델로 도시 생활의 비용과 조건을 비교합니다. 후원 기관은 PMU-A, RCAD, 그리고 depa와 태국 스마트시티 오피스입니다.",
    summaryTitle: "이 접근 방식의 의미",
    summary: [
      "후원 기관은 프로젝트를 지원하지만 도시를 고르거나 가중치를 정하거나 순위를 바꾸지 않습니다.",
      "이 지수의 발상은 SLIC에서 영감을 받았으며, 지금은 별도의 출판물입니다.",
      "방법론, 가중치, 점수, 출처는 모두 공개됩니다. 유료 게재는 없으며, 후원자가 순위에 영향을 미치지 않습니다.",
    ],
    leadsLabel: "후원 기관",
    leadsTitle: "프로젝트를 뒷받침하는 기관",
    leadsSummary:
      "PMU-A, RCAD, 그리고 depa와 태국 스마트시티 오피스가 이 지수의 후원 기관입니다. 방법론과 공개 순위표의 책임은 두 연구자에게 있습니다.",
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
    publicationLabel: "발행 맥락",
    publicationTitle: "공공이익 인덱스, 공개적으로 발행됩니다.",
    publicationSummary:
      "실시간 순위표, 방법론, 태국 트랙 및 점수 워크북은 이 독립 연구 출판물의 결과물입니다. 아래 사진은 회의, 대화 및 공개 발표를 기록하며 프로젝트의 역사를 보존합니다. 사진 자체가 기관 위탁, 발행 권한, 보증 또는 독립 학술 검토를 입증하지는 않습니다.",
    resourceLabel: "리소스",
    resourcesTitle: "더 깊이 살펴보기",
    bridgeBody:
      "방법론 문서를 열어 전체 점수 산정 사양, 앵커, 출처 등급을 확인하십시오.",
    inspiration: "이 지수는 SLIC의 영감에서 출발했으며 현재는 SLIC와 독립되어 있습니다.",
    inspirationLinkLabel: "영감을 준 SLIC 알아보기",
    methodologyLabel: "방법론 문서 열기",
  },
  ja: {
    eyebrow: "独立研究 · タイの公的機関の後援",
    title: "SLIC Indexは二人の研究者による独立した研究出版物です",
    intro:
      "Smart and Liveable Cities Indexは、Dr Non ArkaraprasertkulとPoon Thiengburanathum准教授による公益的な研究出版物です。明示したモデルで都市生活の費用と条件を比較します。後援機関はPMU-A、RCAD、そしてdepaとタイ・スマートシティ・オフィスです。",
    summaryTitle: "このフレーミングの意義",
    summary: [
      "後援機関はプロジェクトを支えますが、都市の選定、ウェイトの設定、順位の変更は行いません。",
      "この指数の着想はSLICから得たもので、現在は独立した出版物です。",
      "方法論、ウェイト、スコア、出典はすべて公開されています。有料掲載はなく、スポンサーが順位に影響を与えることもありません。",
    ],
    leadsLabel: "後援機関",
    leadsTitle: "プロジェクトを支える機関",
    leadsSummary:
      "PMU-A、RCAD、そしてdepaとタイ・スマートシティ・オフィスが本指数の後援機関です。方法論と公開順位表には引き続き二人の研究者が責任を負います。",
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
    publicationLabel: "発行の文脈",
    publicationTitle: "公益インデックス、公開で発行。",
    publicationSummary:
      "ライブ順位表、方法論、タイランドトラック、スコアリングワークブックは、この独立した研究出版物の成果です。下の写真は会合、対話、公開発表を記録し、プロジェクトの歴史を残します。ただし写真自体は機関の委託、発行権限、保証、独立した学術審査を証明しません。",
    resourceLabel: "リソース",
    resourcesTitle: "さらに深く読む",
    bridgeBody:
      "方法論文書を開いて、完全なスコアリング仕様、アンカー、出典階層を確認してください。",
    inspiration: "本指数はSLICの着想から生まれ、現在はSLICから独立しています。",
    inspirationLinkLabel: "着想の源となったSLICについて",
    methodologyLabel: "方法論文書を開く",
  },
};
