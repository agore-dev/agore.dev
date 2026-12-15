import type { Widen } from './config';
import type { Dictionary } from './en';

const zh: Widen<Dictionary> = {
  meta: {
    title: 'Agore — 面向 Agent 工程的开源工具',
    description:
      '小而独立的开源命令行工具，让 Agent 工程保持清晰与可复现，全线基于 Apache-2.0 协议开源。',
  },
  nav: {
    principles: '设计原则',
    blog: '博客',
    viewProjects: '查看项目',
    exploreProjects: '浏览项目',
    projectSites: '项目站点',
    github: 'GitHub',
    main: '主导航',
    openMenu: '打开菜单',
  },
  language: {
    switch: '切换语言',
    en: 'English',
    zh: '中文',
  },
  theme: {
    toggle: '切换主题',
    light: '浅色',
    dark: '深色',
    system: '跟随系统',
  },
  footer: {
    description: '小而独立的开源工具，让 Agent 工程保持清晰与可复现。',
    projects: '项目',
    ecosystem: '关于',
    writing: '文章',
    community: '社区',
    githubOrg: 'GitHub 组织',
    principles: '设计原则',
    faq: '常见问题',
    license: 'Apache-2.0 协议',
    blog: '博客',
    rss: 'RSS',
    github: 'GitHub',
    x: 'X / Twitter',
    contribute: '参与贡献',
    builtInOpen: '开源共建',
    apache: 'Apache-2.0 · 开源',
    rights: '基于 Apache-2.0 协议开源。',
  },
  home: {
    hero: {
      badge: '开源项目',
      badgeSub: 'Apache-2.0 · 独立 Agent 工程工具',
      titleBefore: '面向 ',
      titleAccent: 'Agent 工程',
      titleAfter: ' 的开源工具。',
      titleBreakAfterAccent: true,
      description:
        '小而独立的开源命令行工具，让 Agent 的构建、验证与交付清晰可复现。按需选用单个工具，或自由组合进你的工作流。',
      explore: '查看项目',
      github: 'GitHub',
      chips: ['单文件二进制', '无框架绑定', 'Apache-2.0'],
      highlights: [
        {
          kicker: '01 · 边界',
          title: '职责单一的 CLI',
          hint: '每个工具只做好一件事',
        },
        {
          kicker: '02 · 接入',
          title: '无框架绑定',
          hint: '围绕普通文件与 Git 工作',
        },
        {
          kicker: '03 · 可信',
          title: '默认可复现',
          hint: '确定性检查与过程录制',
        },
        {
          kicker: '04 · 协议',
          title: 'Apache-2.0',
          hint: '全线在 GitHub 公开开发',
        },
      ],
    },
    projects: {
      eyebrow: '项目 · 01',
      titleBefore: '独立工具，',
      titleAfter: '拿来就能接进仓库。',
      description: '每个 Agore 项目都以单文件二进制分发，并在独立子域名维护完整文档与版本节奏。',
      allGithub: 'GitHub 组织',
      openSite: '进入文档站',
      viewSource: 'GitHub',
      exploreDocs: '阅读文档',
      moreTitle: '更多工具持续孵育中。',
      moreText: '只有边界清晰、具备完善 CI 与独立文档站的项目，才会正式加入这里。',
      readPrinciples: '阅读设计原则',
      followGithub: '在 GitHub 关注',
    },
    principlesTeaser: {
      eyebrow: '设计原则 · 02',
      title: 'Agore 的软件开发之道。',
      description: '守住清晰边界、打磨工程品味，并把每一件工具先用到自己的日常研发里。',
      cta: '阅读全文',
      pillars: [
        {
          title: '功能保持克制、边界保持清晰',
          hint: '每个工具只做好自己那一小块事，独立演进，不捆绑技术栈。',
        },
        {
          title: '优雅一致的技术品味，才能酿出美酒醇香',
          hint: '认真打磨 TUI 交互、CI/CD 集成与文档质感，让细节经得起推敲。',
        },
        {
          title: '吃自己的狗粮',
          hint: '所有工具先服务于我们自己的真实仓库与日常流水线，顺手了再交付出去。',
        },
      ],
    },
    faq: {
      eyebrow: '常见问题 · 03',
      title: '常见问题。',
      description: '项目协作方式、文档位置与开源协议说明。',
      items: [
        {
          question: '必须同时使用多个 Agore 工具吗？',
          answer: '不需要。每个工具都完全独立安装和发版，按需选用单个即可，也可以在需要时自然衔接。',
        },
        {
          question: '技术文档和快速开始在哪里看？',
          answer: 'agore.dev 只保留总览、设计原则与博客，每个项目的完整文档都托管在各自的子域名站点。',
          links: [
            { label: 'skill.agore.dev', href: 'https://skill.agore.dev/zh/docs' },
            { label: 'eval.agore.dev', href: 'https://eval.agore.dev/zh/docs' },
          ],
        },
        {
          question: '新项目什么时候会加入这里？',
          answer: '当一个新工具解决明确问题、符合 Agore 的设计原则，并准备好独立文档站与 CI 时，就会加入主页展示。',
        },
        {
          question: '如何反馈问题或参与贡献？',
          answer: '所有研发过程均在 GitHub 公开，直接在对应项目仓库提 Issue 或 PR 即可。',
          links: [{ label: 'github.com/agore-dev', href: 'https://github.com/agore-dev' }],
        },
        {
          question: 'Agore 使用什么开源协议？',
          answer: 'Agore 旗下所有项目统一采用 Apache-2.0 协议开源，个人研究与商业生产均可自由使用。',
        },
      ],
    },
    cta: {
      eyebrow: '开源共建 · 04',
      titleBefore: '挑一个工具，',
      titleAccent: '几分钟跑起来。',
      description: '点开上方任意项目站点的快速开始，阅读设计原则，或直接去 GitHub 浏览源码。',
      githubOrg: 'GitHub 组织',
      browse: '设计原则',
      chips: ['Apache-2.0', '单文件二进制', '无框架绑定', '适合 CI', '开源共建'],
    },
  },
  principlesPage: {
    metaTitle: '设计原则',
    metaDescription:
      'Agore 的软件开发之道：起源、功能保持克制与边界清晰、优雅一致的技术品味，以及吃自己的狗粮。',
    eyebrow: '设计原则',
    titleBefore: 'Agore 的',
    titleAccent: '软件开发之道。',
    description: '守住清晰边界，打磨工程品味，把每一件工具先用到自己的日常研发里。',
    anchors: [
      { num: '01', label: '起源', href: '#origin' },
      { num: '02', label: '克制与边界', href: '#principle-1' },
      { num: '03', label: '技术品味', href: '#principle-2' },
      { num: '04', label: '吃自己的狗粮', href: '#principle-3' },
    ],
    originEyebrow: '01 · 起源',
    originTitle: '源于 Agora。',
    originParagraphs: [
      '在古希腊，Agora（市集广场）是人们交换思想、工具与手艺的开放空间。Agore 借用这个名字，为 Agent 工程打造开放、实用且彼此独立的开源工具，全线采用 Apache-2.0 协议。',
      '标志由两道笔画与两个圆点构成，形似字母 A 与轻巧的脚手架，作为整个组织共享的简洁符号，陪伴旗下每一个项目共同生长。',
    ],
    originPronounce: 'agore /əˌɡɔːr/',
    originTagline: '面向 Agent 工程的开源工具',
    principlesEyebrow: '02 · 设计原则',
    principlesTitle: '三条我们始终守住的底线。',
    principles: [
      {
        kicker: 'Boundary',
        title: '功能保持克制、边界保持清晰',
        summary:
          '做加法很容易，难的是知道什么不该做。我们拒绝大而全的单体框架，每个项目只专注解决一个清晰的问题域，基于普通文件与 Git 独立运行——随时能引入，也随时能替换。',
        keywords: ['单一职责', '独立演进', '无框架绑定'],
      },
      {
        kicker: 'Craft',
        title: '优雅一致的技术品味，才能酿出美酒醇香',
        summary:
          '开发者工具不该只是“能用就行”。从美观清晰的本地 TUI 交互，到开箱即用的 CI/CD 集成与统一视觉语言，我们在每个高频接触的细节上保持同样挑剔的标准。',
        keywords: ['美观 TUI', 'CI/CD 集成', '统一质感'],
      },
      {
        kicker: 'Dogfooding',
        title: '吃自己的狗粮',
        summary:
          '每个工具都源于我们自己在真实研发与流水线里遇到的痛点。我们每天在自己的仓库里重度使用它们，亲身打磨每一处不顺手的地方——只有自己离不开的软件，才值得开源交付。',
        keywords: ['真实痛点', '自用验证', '持续打磨'],
      },
    ],
    ctaTitle: '去看看这些原则长出的工具。',
    ctaText: '回到主页浏览已经发布的项目，或直接前往 GitHub 阅读源码。',
    exploreProjects: '查看项目',
    githubOrg: 'GitHub 组织',
  },
  blogPage: {
    metaTitle: '博客',
    metaDescription: 'Agore 的设计笔记、版本动态与工程思考。',
    eyebrow: '博客',
    title: '笔记与动态。',
    description: '记录设计取舍、版本发布与工程思考。产品文档请前往各项目站点。',
    featured: '最新',
    readPost: '阅读全文',
    buildInOpenTitle: '在 GitHub 关注进展。',
    buildInOpenText: '随时查看版本发布、Issue 讨论与代码更新。',
    followGithub: '在 GitHub 关注',
    keepReading: '更多文章',
    backToBlog: '全部文章',
    ctaEyebrow: 'Agore',
    ctaTitle: '浏览这些工具。',
    ctaText: '每个项目都是独立的开源工具，拥有专属站点、文档与发版节奏。',
    browseProjects: '查看项目',
    howItWorks: '设计原则',
    sidebar: [
      '独立单文件 CLI',
      '专属项目文档站',
      'Apache-2.0',
      'github.com/agore-dev',
    ],
    notesLabel: 'agore / 博客',
    rssTitle: 'Agore 博客',
    rssDescription: 'Agore 的设计笔记、版本动态与工程思考。',
  },
  notFound: {
    eyebrow: '404',
    title: '找不到这个页面。',
    description: '页面可能已经移动或链接有误。你可以返回首页，或查看设计原则。',
    browseProjects: '查看项目',
    principles: '设计原则',
    backHome: '返回首页',
    blog: '博客',
    github: 'GitHub',
  },
};

export default zh;
