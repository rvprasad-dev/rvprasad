export interface CaseStudy {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly category: string;
  readonly meta: string;
  readonly previewTag: string;
  readonly previewHeadline: string;
  readonly previewMetric: string;
  readonly previewTone: 'obsidian' | 'purple' | 'cherry' | 'champagne';
  readonly problem: string;
  readonly architecture: string;
  readonly metrics: readonly {
    readonly label: string;
    readonly value: string;
  }[];
  readonly stack: readonly string[];
  readonly liveUrl: string;
}

export interface ShipmentLog {
  readonly index: string;
  readonly title: string;
  readonly outcome: string;
  readonly meta: string;
}

export type DeliverableId = 'landing-page' | 'full-stack' | 'ai-automation';
export type TimelineId = '24-hours' | '48-hours' | 'flexible';

export interface ScopeSummary {
  readonly deliverableLabel: string;
  readonly timelineLabel: string;
  readonly summary: string;
  readonly deliverables: readonly string[];
  readonly stack: string;
}

export const portfolioConfig = {
  profile: {
    name: 'Prasad',
    studio: 'Ixoriee AI Studio',
    handle: 'rvprasad',
    role: 'Full-Stack Engineer & UI Architect',
    email: 'rvprasad.dev@gmail.com',
    whatsappUrl: 'https://wa.me/message/MTORVP6YP2XUP1',
    whatsappNumber: '919876543210',
    whatsappGreeting:
      'Hi Prasad, I reviewed your portfolio and would like to discuss a new project.',
    availabilityLabel: 'Available for new projects',
    version: 'v2.0.0',
    timezone: 'IST',
    copyright: '© 2026 Prasad · Ixoriee AI Studio. Engineered with precision.',
    socials: [
      { label: 'GitHub', href: 'https://github.com/rvprasad' },
      { label: 'LinkedIn', href: 'https://linkedin.com/in/rvprasad' },
      { label: 'X', href: 'https://x.com/rvprasad' },
    ] as const,
  },
  hero: {
    h1: 'I build digital experiences that turn visitors into customers.',
    subheadline:
      'Prasad — Freelance Developer & Founder of Ixoriee AI Studio. Architecting high-converting landing pages, full-stack systems, and seamless AI workflows.',
    ctaLabel: 'Start a Project',
  },
  caseStudies: [
    {
      id: 'ixoriee',
      index: '01',
      title: 'IXORIEE',
      category: 'AI Creative Studio & Flagship System',
      meta: 'NEXT.JS · GEMINI · MOTION',
      previewTag: 'FLAGSHIP // STUDIO_OS',
      previewHeadline: 'Autonomous Creative & Conversion Engine',
      previewMetric: '3.4× Lead Velocity',
      previewTone: 'purple',
      problem:
        'Founders and product teams needed an integrated AI studio platform capable of orchestrating brand systems, interactive web prototypes, and conversion-focused engineering workflows without fragmented tooling.',
      architecture:
        'Architected IXORIEE as a modular Next.js App Router studio platform combining Gemini structured orchestration, low-latency edge caching, and bespoke motion choreography tuned for sub-second interaction.',
      metrics: [
        { label: 'Lead Velocity', value: '3.4×' },
        { label: 'Lighthouse Score', value: '100 / 100' },
        { label: 'Interaction Latency', value: '14 ms' },
      ],
      stack: ['Next.js', 'TypeScript', 'Gemini API', 'GSAP', 'Motion', 'Tailwind CSS'],
      liveUrl: 'https://ixoriee.com',
    },
    {
      id: 'nexus-cloud',
      index: '02',
      title: 'Nexus Cloud Workspace',
      category: 'Full-Stack Web App',
      meta: 'NEXT.JS · SUPABASE',
      previewTag: 'SAAS // TELEMETRY_CORE',
      previewHeadline: 'Multi-Tenant Edge Deployment Console',
      previewMetric: '38 ms P95 Latency',
      previewTone: 'champagne',
      problem:
        'Multi-tenant engineering teams lacked a unified, low-latency dashboard to audit deployment pipelines, billing quotas, and role-based permissions without switching between four separate internal tools.',
      architecture:
        'Engineered an App Router workspace backed by Supabase Row-Level Security, optimistic React server actions, edge-cached telemetry queries, and webhook-driven Stripe seat synchronization.',
      metrics: [
        { label: 'P95 API Latency', value: '38 ms' },
        { label: 'Onboarding Drop-off', value: '-42%' },
        { label: 'Daily Active Teams', value: '1,400+' },
      ],
      stack: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Stripe', 'Tailwind CSS'],
      liveUrl: 'https://example.com/nexus-cloud',
    },
    {
      id: 'kinetic-launch',
      index: '03',
      title: 'Kinetic Studio Launch',
      category: 'High-Converting Landing Page',
      meta: 'NEXT.JS · GSAP · MOTION',
      previewTag: 'GROWTH // CONVERSION_UI',
      previewHeadline: 'Scroll-Choreographed Product Narrative',
      previewMetric: '4.8% Demo Conv.',
      previewTone: 'cherry',
      problem:
        'A developer-tools seed startup had strong organic traffic but a 1.4% demo conversion rate due to vague product storytelling, heavy hero assets, and sluggish mobile scrolling.',
      architecture:
        'Rebuilt the marketing surface with static-first Next.js routing, GPU-composited GSAP ScrollTrigger sequences, interactive ROI pricing controls, and zero-CLS asset preloading.',
      metrics: [
        { label: 'Demo Conversion', value: '4.8%' },
        { label: 'Lighthouse Performance', value: '99 / 100' },
        { label: 'First Contentful Paint', value: '0.6 s' },
      ],
      stack: ['Next.js', 'GSAP', 'Motion', 'Tailwind CSS', 'Vercel Edge'],
      liveUrl: 'https://example.com/kinetic-launch',
    },
    {
      id: 'synthesis-engine',
      index: '04',
      title: 'Synthesis Support Router',
      category: 'AI Workflow Automation',
      meta: 'TYPESCRIPT · GEMINI · QUEUES',
      previewTag: 'AGENTS // ORCHESTRATION',
      previewHeadline: 'Deterministic Triage & Escalation Router',
      previewMetric: '84% Time Saved',
      previewTone: 'obsidian',
      problem:
        'Operations leads were spending 18+ hours weekly manually triaging inbound technical tickets, extracting account metadata, and drafting escalation summaries across Slack and Linear.',
      architecture:
        'Built a deterministic AI orchestration pipeline using structured Gemini function calling, idempotent background job queues, semantic doc retrieval, and human-in-the-loop approval webhooks.',
      metrics: [
        { label: 'Triage Time Saved', value: '84%' },
        { label: 'Routing Precision', value: '96.4%' },
        { label: 'Median Resolution', value: '2.1 min' },
      ],
      stack: ['TypeScript', 'Gemini API', 'Redis Queues', 'Linear API', 'PostgreSQL'],
      liveUrl: 'https://example.com/synthesis-engine',
    },
  ] satisfies readonly CaseStudy[],
  about: {
    heading: 'Prasad — Freelance Developer & Founder of Ixoriee AI Studio.',
    paragraphs: [
      "I'm Prasad, an aspiring entrepreneur, independent developer, and technology enthusiast passionate about building meaningful digital experiences.",
      'As the founder of Ixoriee AI Studio, I focus on web development, AI-powered solutions, and creative technology. I enjoy exploring emerging technologies, transforming ideas into practical solutions, and helping businesses establish a stronger digital presence.',
      'I believe in continuous learning, thoughtful execution, and building things that create real value.',
    ] as const,
    shipments: [
      {
        index: '01',
        title: 'Multi-Tenant Telemetry Billing Core',
        outcome: 'Sub-40ms usage metering with zero invoice drift',
        meta: 'NEXT.JS · POSTGRES',
      },
      {
        index: '02',
        title: 'Deterministic LLM Extraction Pipeline',
        outcome: 'Automated 12k+ monthly document workflows',
        meta: 'TS · GEMINI · QUEUES',
      },
      {
        index: '03',
        title: 'Swiss Design System & Motion Kit',
        outcome: '60fps accessible primitives across 40+ views',
        meta: 'REACT · GSAP · MOTION',
      },
    ] satisfies readonly ShipmentLog[],
  },
  scopeBuilder: {
    deliverableOptions: [
      { value: 'landing-page', label: 'Landing Page', hint: 'Conversion UI' },
      { value: 'full-stack', label: 'Full-Stack App', hint: 'End-to-End SaaS' },
      { value: 'ai-automation', label: 'AI Automation', hint: 'Agentic Flows' },
    ] as const,
    timelineOptions: [
      { value: '24-hours', label: '24 Hours', hint: 'Ultra Premium' },
      { value: '48-hours', label: '48 Hours', hint: 'Premium' },
      { value: 'flexible', label: 'Flexible', hint: '2–3+ Days · Complex' },
    ] as const,
    executionTiers: {
      '24-hours': {
        badge: 'ULTRA PREMIUM TIER',
        note: 'Ultra-fast priority delivery within 24 hours',
        description:
          'Dedicated rapid sprint. Direct founder execution with priority turnaround inside 24 hours.',
      },
      '48-hours': {
        badge: 'PREMIUM TIER',
        note: 'Accelerated priority build delivered within 48 hours',
        description:
          'Focused 48-hour build cycle covering custom UI, responsive engineering, and deployment.',
      },
      flexible: {
        badge: 'CUSTOM ARCHITECTURE',
        note: 'Extended timeline scaled to full project complexity',
        description:
          '2–3+ days scaled to scope complexity for multi-page systems, integrations, and custom workflows.',
      },
    } as const,
    marqueeStack: [
      'Next.js',
      'TypeScript',
      'Tailwind CSS',
      'GSAP',
      'Framer Motion',
      'Supabase',
      'Vercel Edge',
      'OpenAI / Gemini',
    ] as const,
    resolveScope(deliverable: DeliverableId, timeline: TimelineId): ScopeSummary {
      const timelineLabels: Record<TimelineId, string> = {
        '24-hours': '24 Hours',
        '48-hours': '48 Hours',
        flexible: 'Flexible',
      };

      const configs: Record<
        DeliverableId,
        {
          label: string;
          stack: string;
          byTimeline: Record<
            TimelineId,
            { summary: string; deliverables: readonly string[] }
          >;
        }
      > = {
        'landing-page': {
          label: 'Landing Page',
          stack: 'Next.js · Tailwind CSS · GSAP · Motion · Vercel Edge',
          byTimeline: {
            '24-hours': {
              summary:
                'Focused conversion sprint engineered to launch a flagship product story with 99+ Lighthouse performance.',
              deliverables: [
                'Conversion-first responsive layout & Swiss typographic hierarchy',
                'Custom scroll choreography & interactive product proof blocks',
                'Lead capture form, analytics telemetry & SEO/OG metadata',
              ],
            },
            '48-hours': {
              summary:
                'Full narrative marketing site with interactive component demos, CMS-ready sections, and A/B test hooks.',
              deliverables: [
                'Multi-section bespoke UI architecture with dual-theme tokens',
                'Interactive scope/pricing widgets & high-FPS motion polish',
                'Headless CMS integration, analytics events & launch QA',
              ],
            },
            flexible: {
              summary:
                'Iterative design-and-engineering partnership covering launch pages, experiments, and ongoing conversion lifts.',
              deliverables: [
                'Modular landing system with reusable conversion sections',
                'Continuous Core Web Vitals & funnel optimization passes',
                'Design token library ready for future product launches',
              ],
            },
          },
        },
        'full-stack': {
          label: 'Full-Stack App',
          stack: 'Next.js · TypeScript · Supabase / Postgres · Stripe · Tailwind',
          byTimeline: {
            '24-hours': {
              summary:
                'Lean MVP build validating your core workflow in production with real auth, database persistence, and billing.',
              deliverables: [
                'Production auth, database schema & row-level security',
                'Core user dashboard with responsive CRUD workflows',
                'Stripe checkout/subscription sync & deployment pipeline',
              ],
            },
            '48-hours': {
              summary:
                'Complete v1 web application engineered for scale, clean multi-tenant data boundaries, and crisp UX.',
              deliverables: [
                'End-to-end App Router architecture & typed API layer',
                'Role-based workspaces, Stripe billing & transactional emails',
                'Automated tests, error telemetry & production hardening',
              ],
            },
            flexible: {
              summary:
                'Phased systems engineering for complex SaaS products, internal platforms, or multi-milestone roadmaps.',
              deliverables: [
                'Scalable domain architecture & shared UI component kit',
                'Weekly production milestones with CI/CD & observability',
                'Long-term performance tuning & feature expansion',
              ],
            },
          },
        },
        'ai-automation': {
          label: 'AI Automation',
          stack: 'TypeScript · Gemini API · Structured Outputs · Queues · Webhooks',
          byTimeline: {
            '24-hours': {
              summary:
                'High-ROI workflow automation eliminating repetitive manual triage, extraction, or reporting.',
              deliverables: [
                'Deterministic structured-output LLM pipeline with validation',
                'Webhook triggers & CRM/Slack/Linear integration',
                'Fallback guardrails & execution audit logging',
              ],
            },
            '48-hours': {
              summary:
                'Production agentic workflow with retrieval context, async job queues, and an operator review UI.',
              deliverables: [
                'Multi-step orchestration engine with retry & rate-limit safety',
                'Operator dashboard for human-in-the-loop approvals',
                'Evaluation harness measuring accuracy, cost & latency',
              ],
            },
            flexible: {
              summary:
                'Custom AI systems integration across your data warehouse, internal tools, and customer touchpoints.',
              deliverables: [
                'End-to-end automation architecture & evaluation suite',
                'Continuous prompt/model tuning & cost optimization',
                'Clean internal operator tooling & runbook documentation',
              ],
            },
          },
        },
      };

      const selected = configs[deliverable];
      const detail = selected.byTimeline[timeline];

      return {
        deliverableLabel: selected.label,
        timelineLabel: timelineLabels[timeline],
        summary: detail.summary,
        deliverables: detail.deliverables,
        stack: selected.stack,
      };
    },
  },
} as const;
