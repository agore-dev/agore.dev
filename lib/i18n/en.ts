import brandDirectory from '@/registry/agore-projects.json';

interface FaqItem {
  question: string;
  answer: string;
  links?: { label: string; href: string }[];
}

const en = {
  meta: {
    title: 'Agore — Open-Source Tools for Agent Engineering',
    description:
      'Small, standalone open-source tools for Agent engineering—clear boundaries, reproducible workflows, all under Apache-2.0.',
  },
  nav: {
    principles: 'Engineering Principles',
    projects: 'Projects',
    brand: 'Brand visuals',
    about: 'About',
    viewProjects: 'Projects',
    exploreProjects: 'Explore projects',
    projectSites: 'Project sites',
    github: 'GitHub',
    main: 'Main',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    mobileMenu: 'Site menu',
    home: 'Agore home',
    skipToContent: 'Skip to content',
  },
  language: {
    switch: 'Change language',
    en: 'English',
    zh: '中文',
  },
  theme: {
    toggle: 'Toggle theme',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
  },
  footer: {
    description: 'Small, standalone open-source tools for Agent engineering.',
    projects: 'Projects',
    ecosystem: 'About',
    community: 'Community',
    githubOrg: 'GitHub org',
    principles: 'Engineering Principles',
    faq: 'FAQ',
    license: 'Apache-2.0 License',
    github: 'GitHub',
    x: 'X / Twitter',
    discord: 'Discord / #agore',
    contribute: 'Contribute',
    builtInOpen: 'Built in the open',
    apache: 'Apache-2.0 · Open Source',
    rights: 'Open-sourced under Apache-2.0.',
  },
  home: {
    hero: {
      badge: 'Open Source',
      badgeSub: 'Apache-2.0 · Standalone Agent Tooling',
      titleBefore: 'Open-source tools for ',
      titleAccent: 'Agent engineering.',
      titleAfter: '',
      titleBreakAfterAccent: false,
      description: `${brandDirectory.slogan.en} Adopt any single tool without lock-in, or combine them across your workflow.`,
      explore: 'Explore projects',
      github: 'GitHub',
      chips: ['Single binaries', 'Zero lock-in', 'Apache-2.0'],
      highlights: [
        {
          kicker: '01 · Scope',
          title: 'Single-purpose CLIs',
          hint: 'One sharp job per tool',
        },
        {
          kicker: '02 · Fit',
          title: 'Zero framework lock-in',
          hint: 'Plain files, YAML, and Git',
        },
        {
          kicker: '03 · Trust',
          title: 'Reproducible by default',
          hint: 'Offline checks & recorded runs',
        },
        {
          kicker: '04 · License',
          title: 'Apache-2.0',
          hint: 'Open source on GitHub',
        },
      ],
    },
    projects: {
      eyebrow: 'Projects · 01',
      titleBefore: 'Standalone tools,',
      titleAfter: 'ready for your repo.',
      description:
        'Every Agore project solves one concrete problem, installs as a single binary, and keeps its full documentation on its own subdomain.',
      allGithub: 'GitHub org',
      openSite: 'Open docs',
      viewSource: 'GitHub',
      exploreDocs: 'Read the docs',
      moreTitle: 'More tools join as they mature.',
      moreText:
        'Every project starts from a clear boundary and earns its place here once it ships with its own docs and CI.',
      readPrinciples: 'Read Engineering Principles',
      followGithub: 'Follow on GitHub',
    },
    principlesTeaser: {
      eyebrow: 'Engineering Principles · 02',
      title: 'How Agore builds software.',
      description:
        'Restrained scope, consistent craft across every tool, and dogfooding everything in our own daily workflows.',
      cta: 'Read Engineering Principles',
      pillars: [
        {
          title: 'Restrained features, clear boundaries',
          hint: 'Each tool owns one focused domain and stays free of framework lock-in.',
        },
        {
          title: 'Consistent taste ages like fine wine',
          hint: 'Polished TUIs, seamless CI/CD integration, and clear docs across every project.',
        },
        {
          title: 'Eat our own dog food',
          hint: 'We build for our own real repos and pipelines first before shipping to everyone.',
        },
      ],
    },
    faq: {
      eyebrow: 'FAQ · 03',
      title: 'Common questions.',
      description: 'How Agore projects work together, where docs live, and how licensing works.',
      items: [
        {
          question: 'Do I have to adopt multiple Agore tools together?',
          answer:
            'No. Every Agore tool installs, runs, and versions independently. Use whichever one solves your problem today, and pair more only when you need them.',
        },
        {
          question: 'Where can I find documentation and quickstarts?',
          answer:
            'agore.dev is the overview, principles, and brand assets. Each project hosts its full documentation and CLI reference directly on its own subdomain.',
          links: [
            { label: 'skill.agore.dev', href: 'https://skill.agore.dev/en/docs' },
            { label: 'eval.agore.dev', href: 'https://eval.agore.dev/en/docs' },
          ],
        },
        {
          question: 'How do new projects join Agore?',
          answer:
            'We add a project when it addresses a distinct Agent engineering problem, follows our engineering principles, and ships with passing CI and its own docs site.',
        },
        {
          question: 'How can I report a bug or contribute?',
          answer:
            'All repositories live in the open on GitHub. Open an issue or pull request directly in the relevant project repo.',
          links: [{ label: 'github.com/agore-dev', href: 'https://github.com/agore-dev' }],
        },
        {
          question: 'What license does Agore use?',
          answer:
            'All Agore projects are open-sourced under Apache-2.0—permissive and free for personal and commercial use.',
        },
      ] as FaqItem[],
    },
    cta: {
      eyebrow: 'Open Source · 04',
      titleBefore: 'Pick a tool,',
      titleAccent: 'try it in minutes.',
      description:
        'Open any project site above for the quickstart, read our engineering principles, or browse the repositories on GitHub.',
      githubOrg: 'GitHub org',
      browse: 'Engineering Principles',
      chips: ['Apache-2.0', 'Single binaries', 'Zero lock-in', 'CI-ready', 'Open source'],
    },
  },
  principlesPage: {
    metaTitle: 'Engineering Principles',
    metaDescription:
      'How Agore builds software: our origin, restrained scope with clear boundaries, consistent engineering taste, and eating our own dog food.',
    eyebrow: 'Engineering Principles',
    titleBefore: 'How Agore ',
    titleAccent: 'builds software.',
    description:
      'Defend clear boundaries, care deeply about craft, and run every tool in our own daily workflows first.',
    anchors: [
      { num: '01', label: 'Origin', href: '#origin' },
      { num: '02', label: 'Boundaries', href: '#principle-1' },
      { num: '03', label: 'Craft & Taste', href: '#principle-2' },
      { num: '04', label: 'Dogfooding', href: '#principle-3' },
    ],
    originEyebrow: '01 · Origin',
    originTitle: 'Agora, with an e.',
    originParagraphs: [
      'In ancient Greece, an agora was the public square where people exchanged ideas, tools, and craft. Agore carries that spirit into Agent engineering with standalone tools licensed under Apache-2.0.',
      'Our mark pairs two strokes and two dots—an A and a lightweight scaffold shared across every independent project in the organization.',
    ],
    originPronounce: 'agore /əˌɡɔːr/',
    originTagline: 'open tooling for agent engineering',
    principlesEyebrow: '02 · Engineering Principles',
    principlesTitle: 'Three commitments behind everything we ship.',
    principles: [
      {
        kicker: 'Boundary',
        title: 'Restrained features, clear boundaries',
        summary:
          'Adding features is easy; knowing what to leave out is hard. We avoid monolithic frameworks—every tool owns one sharp domain over plain files and Git, easy to adopt and easy to replace.',
        keywords: ['Single focus', 'Independent', 'Zero lock-in'],
      },
      {
        kicker: 'Craft',
        title: 'Consistent technical taste ages like fine wine',
        summary:
          'Developer tools deserve more than "good enough." From readable local TUIs to first-class CI/CD integration and cohesive documentation, we hold every detail to the same standard.',
        keywords: ['Polished TUI', 'CI/CD native', 'Cohesive feel'],
      },
      {
        kicker: 'Dogfooding',
        title: 'Eat our own dog food',
        summary:
          'Every Agore tool starts from friction we hit in our own repositories and pipelines. We run them every day, sand down every rough edge, and ship only what we rely on ourselves.',
        keywords: ['Real pain', 'Self-hosted CI', 'Daily use'],
      },
    ],
    ctaTitle: 'See these principles in the tools.',
    ctaText: 'Explore the projects on the home page or inspect the source code on GitHub.',
    exploreProjects: 'Explore projects',
    githubOrg: 'GitHub org',
  },
  brandPage: {
    metaTitle: 'Agore Brand System',
    metaDescription:
      'Official Agore symbols, product lockups, colors, typography and shadcn registry assets for Agore, SKILL and EVAL.',
    eyebrow: 'Agore / Brand system',
    titleBefore: 'One mark. ',
    titleAccent: 'Clear product boundaries.',
    description:
      'A shared symbol connects every Agore tool. Product tags and accents create clear identities without redrawing the mark.',
    heroNote: 'Open assets. Consistent by design.',
    lockupLight: 'Light',
    lockupDark: 'Ink',
    lockupPreview: 'Preview surface',
    copy: 'Copy',
    copied: 'Copied',
    positionEyebrow: '01 / Design position',
    positionTitle: 'Shared foundations, distinct products.',
    positionDescription:
      'The identity is a system for building tools in the open. A stable mark creates trust, product boundaries preserve clarity, and published assets keep every consumer aligned.',
    principles: [
      { title: 'One shared mark', text: 'Every project uses the same connected A. Never redraw it for an individual tool.' },
      { title: 'Boundaries through lockups', text: 'Product names and accents carry identity while the core symbol stays unchanged.' },
      { title: 'A single source of truth', text: 'The website, registry and downstream projects consume the same generated assets.' },
    ],
    logoEyebrow: '02 / Logo construction',
    logoTitle: 'Measured geometry, intentional space.',
    logoDescription:
      'SVG assets are tightly cropped to their real content. Clear space belongs to the surrounding layout, not inside the file, so alignment stays predictable.',
    symbolAlt: 'Agore symbol construction',
    clearSpaceLabel: 'External clear space = 25% · not baked into the SVG',
    minimumLabel: 'Minimum digital size',
    symbolMinimum: 'Symbol: 24 × 24 px',
    lockupMinimum: 'Lockup: 160 px wide',
    rulesTitle: 'Preserve the construction',
    rules: [
      'Keep the original proportions and clear space.',
      'Use the shared symbol for every product.',
      'Keep mint and periwinkle strokes unchanged.',
      'Set AGORE in bold and product names in Medium, with cap-height dividers.',
      'Use light and dark SVG variants instead of recoloring the asset.',
      'Do not rotate, redraw, outline or rearrange the mark.',
    ],
    graphicEyebrow: '05 / Graphic language',
    graphicTitle: 'Connections made visible.',
    graphicDescription:
      'Nodes, fine lines and measured grids express how independent tools work together. Decoration never substitutes for engineering evidence.',
    graphicItems: [
      { title: 'Nodes', text: 'Small points represent tools, checks and reproducible evidence.' },
      { title: 'Connections', text: 'Fine lines show dependencies without creating visual noise.' },
      { title: 'Structure', text: 'Measured grids keep product surfaces aligned and reviewable.' },
    ],
    practiceEyebrow: '06 / In practice',
    practiceTitle: 'One system, working across real products.',
    practiceDescription:
      'The same symbol, lockups and slogan connect the ecosystem overview with each standalone project site.',
    practiceCta: 'Open project',
    assetsEyebrow: '03 / Asset library',
    assetsTitle: 'Symbols and lockups.',
    assetsDescription:
      'Every project shares one Symbol SVG. Product identities are expressed through complete Symbol + Agore + product lockups. Download the original files instead of recreating them.',
    symbolLabel: 'Shared symbol SVG',
    lockupLabel: 'Symbol + text + project SVG',
    downloadSymbol: 'Download symbol',
    downloadLockup: 'Download lockup',
    colorEyebrow: '03 / Color system',
    colorTitle: 'One foundation, two signals.',
    colorDescription:
      'Mint expresses construction and delivery. Periwinkle marks evaluation and evidence. Ink and paper keep the system readable.',
    colorLabels: ['Mint', 'Periwinkle', 'Ink', 'Paper'],
    colorUsage: ['SKILL / build & delivery signal', 'EVAL / evaluation & evidence signal', 'Type, icons and dark showcases', 'Page foundation and editorial space'],
    colorText: [
      'Use #0A6B4A for text on light; bright mint is for fills and graphics.',
      'Use #4C46B6 for text on light; periwinkle is for fills and graphics.',
      '17.09:1 body contrast on paper; use #F5F5F0 on dark surfaces.',
      'Carries ink typography; the dark-mode foundation becomes #111318.',
    ],
    tokenTitle: 'Semantic tokens, one source in both modes.',
    tokenDescription: 'Design and engineering read the same variables. Warm paper on the left, warm charcoal on the right.',
    typeEyebrow: '04 / Typography',
    typeTitle: 'Editorial clarity, engineering precision.',
    typeDescription:
      'Playfair Display and Noto Serif SC carry bilingual headlines. Inter and Noto Sans SC serve interfaces. JetBrains Mono keeps data exact.',
    displaySample: 'Agore for Agentic Engineering',
    serifSample: '小而独立的开源工具，让 Agent 工程保持清晰与可复现。',
    sansLabel: 'Inter + Noto Sans SC / Interface & body',
    bodySample: 'Clear boundaries make every build, check and release easier to understand. 清晰的边界，让每一次构建与交付保持可复现。',
    monoLabel: 'JetBrains Mono / Code & metadata',
    typeZhSpecimenLabel: 'Chinese editorial display · Noto Serif SC',
    typeEnSpecimenLabel: 'English editorial display · Playfair Display',
    typeWeightLabel: 'Font weight',
    typePresetLabel: 'Editorial theme',
    typeScaleTitle: 'Bilingual type scale',
    typePresets: [
      {
        id: 'manifesto',
        label: 'Brand manifesto',
        zhHeadline: '小而独立的开源工具，让 Agent 工程保持清晰与可复现。',
        enHeadline: 'Small tools, clear boundaries, reproducible engineering.',
        body: 'Open-source tools should feel considered in every interaction. 清晰的边界，让每一次构建与交付保持可复现。',
        mono: 'agore.dev / manifesto\n--brand-ink: #111318\n--brand-paper: #F7F7F2',
      },
      {
        id: 'architecture',
        label: 'Architectural specification',
        zhHeadline: '精确的几何，让独立工具保持清晰边界。',
        enHeadline: 'Measured geometry for independent tools.',
        body: 'Plain files, stable tokens, and explicit interfaces keep every tool easy to inspect. 普通文件与明确接口，让系统始终可审查。',
        mono: 'pnpm dlx shadcn@latest add @agore/agore-tokens --overwrite\nBASELINE 92.5 · CENTER 72',
      },
      {
        id: 'ecosystem',
        label: 'Ecosystem boundaries',
        zhHeadline: '共享一个标记，连接开放的 Agent 工程生态。',
        enHeadline: 'One shared mark across an open ecosystem.',
        body: 'Adopt one tool or compose several without framework lock-in. 按需选用单个工具，也可以自由组合，而不绑定框架。',
        mono: 'pnpm dlx shadcn@latest add @agore/agore-shell --overwrite\nSKILL / BUILD · EVAL / EVIDENCE',
      },
    ],
    registryEyebrow: '06 / Registry',
    registryTitle: 'Install the source of truth.',
    registryDescription:
      'The registry publishes the same SVG assets and stable project links used by this page. Consumers install the files and keep their builds offline.',
    registryCommand: 'pnpm dlx shadcn@latest add @agore/agore-brand --overwrite',
    registryOutput: 'Official asset files written for offline use',
    registryNote: 'Symbols, lockups and project directory · framework-neutral',
    registryCta: 'Registry documentation',
  },
  aboutPage: {
    metaTitle: 'About Agore & XaC Labs',
    metaDescription: 'Learn about Agore, an open-source project collection by XaC Labs, and find our official contact channels.',
    eyebrow: 'About / XaC Labs',
    titleBefore: 'Open tools, ',
    titleAccent: 'shared foundations.',
    description: 'Agore is an open-source project collection by XaC Labs, focused on small, standalone Agent engineering tools with clear boundaries and reproducible workflows.',
    organizationEyebrow: '01 / Organization',
    organizationTitle: 'Built by XaC Labs.',
    organizationDescription: 'XaC Labs is an open engineering lab exploring developer tools, systems, and shared foundations. Agore brings that work into focused open-source projects.',
    websiteLabel: 'Visit xaclabs.dev',
    contactEyebrow: '02 / Contact',
    contactTitle: 'Official channels.',
    contactDescription: 'Follow XaC Labs and contact the team through these official channels.',
    website: 'xaclabs.dev',
    x: '@yufeiminds',
    discord: '#agore',
    discordNote: 'XaC Labs Discord',
  },
  notFound: {
    eyebrow: '404',
    title: 'Page not found.',
    description: 'That page does not exist or has moved. Head back home or read our principles.',
    browseProjects: 'Explore projects',
    principles: 'Engineering Principles',
    backHome: 'Back home',
    github: 'GitHub',
  },
};

export default en;
export type Dictionary = typeof en;
