import type { Widen } from './config';
import type { Dictionary } from './en';

const zh: Widen<Dictionary> = {
  meta: {
    title: 'Agore — 面向 Agentic AI 的开源生态',
    description:
      'Agore 是面向 Agentic AI 的开源工具生态，涵盖智能体技能构建（agore-skill）与可靠性评测（agore-eval）。项目彼此解耦、按需组合，基于 Apache-2.0 协议开放共建。',
  },
  nav: {
    projects: '项目',
    blog: '博客',
    viewProjects: '查看项目',
    exploreProjects: '探索项目',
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
    description: '面向智能体构建与评测的开源工具生态。模块化工具，一致的工程理念。',
    projects: '项目',
    ecosystem: '生态',
    writing: '写作',
    community: '社区',
    allProjects: '全部项目',
    githubOrg: 'GitHub 组织',
    aboutAgore: '关于 Agore',
    principles: '设计原则',
    faq: '常见问题',
    license: 'Apache-2.0 许可证',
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
      badge: '开源生态',
      badgeSub: 'Apache-2.0 · 模块化 Agent 工具链',
      titleBefore: '为 ',
      titleAccent: 'Agentic AI',
      titleAfter: ' 打造的开源基石。',
      titleBreakAfterAccent: true,
      description:
        'Agore 汇聚了专注于智能体能力构建与评测的独立开源项目。你可以按需引入单一工具，或将它们组合到现有技术栈中，无框架捆绑，开箱即用。',
      explore: '探索项目',
      github: 'GitHub',
      chips: ['模块化设计', '无框架锁定', 'Apache-2.0 开源'],
      stats: [
        { label: '个核心项目', hint: '专注且彼此解耦' },
        { label: '个生态枢纽', hint: '统一索引与入口' },
        { label: '个开源社区', hint: '公开仓库与协作' },
        { label: '开源协议', hint: 'Apache-2.0 许可' },
      ],
    },
    map: {
      umbrella: '开源工具生态',
      projectSites: '模块化项目',
      openSource: '开源',
      visit: '访问项目',
      independentSites: '模块化项目',
      sharedStandards: '清晰边界',
      oneCommunity: '开放协作',
      linksOnly: '直达各项目文档与发布版本',
      theUmbrella: '生态枢纽',
    },
    projects: {
      eyebrow: '核心项目 · 01',
      titleBefore: '专注单一职责，',
      titleAfter: '亦可协同工作。',
      description:
        '每个 Agore 项目都针对 Agent 工程生命周期中的特定痛点，拥有独立的文档站点、演进路线与发布节奏。',
      allGithub: '全部在 GitHub',
      nextLabel: '持续演进',
      nextTitle: '随 Agent 技术栈演进。',
      nextText:
        '新工具在达到生产可用标准并建立独立文档站点后，将正式加入生态索引。',
      followGithub: '在 GitHub 关注',
    },
    why: {
      eyebrow: '关于 Agore · 02',
      titleBefore: '追求清晰边界，',
      titleAccent: '拒绝臃肿捆绑。',
      description:
        'Agent 技术演进迅速。Agore 拒绝大而全的单体框架绑定，而是打造职责单一、轻量精悍的开源项目，让你只引入真正需要的能力。',
      items: [
        {
          title: '按需引入，零包袱',
          description:
            '每个项目均可独立运行。无论需要封装技能还是构建评测集，都可以单独引入，无需接管整套技术栈。',
        },
        {
          title: '文档与演进同步',
          description:
            '技术文档、API 参考与更新日志均托管在各项目的专属站点，与版本发布保持严格同步，直达一线源头。',
        },
        {
          title: 'Apache-2.0 纯粹开源',
          description:
            '所有代码均基于 Apache-2.0 协议宽松开源，仓库、议题与演进路线完全公开，无任何隐藏商业门槛。',
        },
        {
          title: '开放社区共建',
          description:
            '跨仓库共享一致的工程标准。你可以直接在日常使用的项目仓库中提交 Issue、参与讨论或贡献代码。',
        },
      ],
      originEyebrow: '起源 · 命名与标志',
      originTitle: '源于 Agora，为 Agent 而生。',
      originParagraphs: [
        '在古希腊，Agora（市集广场）是城市交流思想、工具与技艺的开放空间。Agore 将这一精神带入 Agentic AI 时代——为开发者提供一个汇聚实用智能体工程工具与开源协作的开放广场。',
        '品牌标志由两笔与两点构成：既形似字母 A 与稳固的脚手架，又象征两个彼此独立却默契交接的项目。薄荷绿代表能力执行（agore-skill），长春花蓝代表质量评估（agore-eval）。',
      ],
      originPronounce: 'agore /əˌɡɔːr/',
      originTagline: '面向智能体工程的开放协作广场',
    },
    faq: {
      eyebrow: '常见问题 · 03',
      title: '常见问题解答。',
      description: '快速了解 Agore 生态的组织方式、项目分工与参与途径。',
      items: [
        {
          question: 'Agore 是什么？它是如何组织的？',
          answer:
            'Agore 是面向 Agentic AI 的开源工具生态。我们不构建臃肿的单体库，而是按核心职责拆分出独立项目（如 agore-skill 与 agore-eval）。每个项目拥有专属文档站点，agore.dev 则作为生态总览与导航枢纽。',
        },
        {
          question: '我需要同时使用所有 Agore 项目吗？',
          answer:
            '不需要。每个项目都在架构上完全解耦，并保持独立的发布节奏。你可以单独使用 agore-skill 封装技能，单独使用 agore-eval 评测效果，也可以在工作流中将两者配合使用。',
        },
        {
          question: '在哪里查看各项目的技术文档与快速开始？',
          answer:
            '每个项目都在各自的专属域名下维护完整文档。访问 skill.agore.dev 可查看 agore-skill 文档，访问 eval.agore.dev 可查看 agore-eval 评测指南。',
        },
        {
          question: '如何参与开源贡献或反馈问题？',
          answer:
            '所有研发工作均在 GitHub（github.com/agore-dev）公开进行。请前往对应项目的代码仓库提交 Issue、参与方案讨论或发起 Pull Request。',
        },
        {
          question: 'Agore 采用什么开源许可证？',
          answer:
            'Agore 旗下的开源项目均采用宽松的 Apache-2.0 许可证，可免费用于个人研究与商业生产环境。',
        },
      ],
    },
    cta: {
      eyebrow: '开源共建 · 04',
      titleBefore: '全程公开构建，',
      titleAccent: '随时融入你的技术栈。',
      description:
        '前往各项目站点阅读技术文档，或直接访问 GitHub 组织查看源码、追踪版本发布并参与社区共建。',
      githubOrg: '访问 GitHub 组织',
      browse: '浏览项目',
      chips: [
        'Apache-2.0 协议',
        '模块化工具',
        '无捆绑锁定',
        '面向工程实践',
        '社区开放共建',
      ],
    },
  },
  projectCard: {
    visitSite: '访问站点',
  },
  projectsPage: {
    metaTitle: '项目目录',
    metaDescription:
      '浏览 Agore 开源生态旗下的核心项目，包括智能体技能框架 agore-skill 与评测体系 agore-eval。',
    eyebrow: '项目目录',
    titleBefore: '面向智能体工程的',
    titleAfter: '独立开源工具。',
    description:
      'Agore 生态中的每个项目都专注于智能体生命周期的特定层级，并独立维护专属文档、版本发布与演进路线。',
    badgeSites: '个项目',
    badges: ['模块化工具', '独立发布', 'Apache-2.0'],
    nextLabel: '持续演进',
    nextTitle: '随 Agent 技术栈演进。',
    nextText:
      '新工具在达到生产可用标准并建立独立文档站点后，将正式加入生态索引。',
    followGithub: '在 GitHub 关注',
    modelEyebrow: '架构理念 · 01',
    modelTitle: '生态协作与组织方式。',
    modelDescription:
      '我们保持项目间的松耦合以便你渐进式引入，同时在组织层面奉行一致的工程质量与开源标准。',
    modelItems: [
      {
        title: '专属项目站点',
        text: '每个项目运行在独立的子域名下，提供针对性的技术文档、快速上手指南与发版说明。',
      },
      {
        title: '渐进式按需引入',
        text: '针对当前痛点选择单一工具即可上手，无需迁移或重写你现有的智能体框架。',
      },
      {
        title: '清晰有序地扩展',
        text: '新工具成熟后将以独立站点发布并接入此目录，确保每个项目始终保持精悍与纯粹。',
      },
    ],
    ctaTitle: '即刻探索项目文档。',
    ctaText: '点击上方任意项目卡片直达其文档站点，或在 GitHub 浏览全部源码仓库。',
    githubOrg: 'GitHub 组织',
  },
  blogPage: {
    metaTitle: '博客',
    metaDescription: 'Agore 的项目公告、工程笔记与生态更新。',
    eyebrow: '博客',
    title: '来自生态的笔记。',
    description: '项目公告、工程笔记与生态更新。产品文档在各自的项目站点。',
    featured: '精选',
    readPost: '阅读文章',
    buildInOpenTitle: '与我们一起公开构建。',
    buildInOpenText: '在 GitHub 追踪版本发布、技术讨论与代码更新。',
    followGithub: '在 GitHub 关注',
    keepReading: '继续阅读',
    backToBlog: '全部文章',
    ctaEyebrow: '探索 Agore',
    ctaTitle: '探索文章背后的开源项目。',
    ctaText: '每个 Agore 项目都有自己的网站、文档与发布节奏。',
    browseProjects: '浏览项目',
    howItWorks: '了解 Agore 生态',
    sidebar: [
      'agore-skill · skill.agore.dev',
      'agore-eval · eval.agore.dev',
      'Apache-2.0',
      'github.com/agore-dev',
    ],
    notesLabel: 'agore / 笔记',
    rssTitle: 'Agore 博客',
    rssDescription: 'Agore 的项目公告、工程笔记与生态更新。',
  },
  notFound: {
    eyebrow: '404',
    title: '未找到该页面。',
    description:
      '网址可能存在拼写错误，或页面已迁移。你可以返回首页，或直接前往项目目录。',
    browseProjects: '浏览项目',
    backHome: '回到首页',
    blog: '博客',
    github: 'GitHub',
  },
};

export default zh;
