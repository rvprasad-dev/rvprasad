export type AvailabilityState = 'available' | 'limited' | 'booked';

export type RouteIconName = 'home' | 'laptop' | 'user' | 'settings' | 'phone';

export type RouteId = 'hero' | 'work' | 'about' | 'services' | 'contact';

export interface RouteConfig {
  readonly id: RouteId;
  readonly sectionId: RouteId;
  readonly href: string;
  readonly label: string;
  readonly icon: RouteIconName;
  readonly cta: string;
}

export interface SiteConfig {
  readonly site: {
    readonly name: string;
    readonly studio: string;
    readonly email: string;
    readonly whatsappUrl: string;
    readonly whatsappNumber: string;
    readonly whatsappDefaultMessage: string;
    readonly whatsappServiceMessageTemplate: string;
    readonly instagramUrl: string;
    readonly bookCallUrl: string;
  };
  readonly status: {
    readonly state: AvailabilityState;
    readonly label: string;
  };
  readonly greetings: readonly [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
  ];
  readonly heroQuotes: readonly string[];
  readonly greetingTimings: {
    readonly displayMs: number;
    readonly swapMs: number;
    readonly sessionStorageKey: string;
  };
  readonly nudges: {
    readonly endOfPageCta: string;
    readonly bottomThresholdPx: number;
  };
  readonly scroll: {
    readonly minimiseAfterPx: number;
    readonly deltaThresholdPx: number;
  };
  readonly copy: {
    readonly copiedLabel: string;
    readonly copiedDurationMs: number;
    readonly whatsappLabel: string;
    readonly navAriaLabel: string;
    readonly openDockLabel: string;
    readonly closeDockLabel: string;
    readonly openTrayLabel: string;
    readonly closeTrayLabel: string;
    readonly copyEmailLabel: string;
    readonly instagramLabel: string;
    readonly callLabel: string;
    readonly announcements: {
      readonly dockOpened: string;
      readonly trayOpened: string;
      readonly closed: string;
      readonly copied: string;
    };
  };
  readonly routes: readonly RouteConfig[];
}

export const siteConfig: SiteConfig = {
  site: {
    name: 'Prasad',
    studio: 'Ixoriee AI Studio',
    email: 'rvprasad.dev@gmail.com',
    whatsappUrl: 'https://wa.me/message/MTORVP6YP2XUP1',
    whatsappNumber: '919876543210',
    whatsappDefaultMessage:
      'Hi Prasad, I saw your portfolio and have a project in mind.',
    whatsappServiceMessageTemplate:
      "Hi Prasad, I'm interested in [Service].",
    instagramUrl: 'https://instagram.com/rvprasad.dev',
    bookCallUrl: 'https://wa.me/message/MTORVP6YP2XUP1',
  },
  status: {
    state: 'available',
    label: 'Available for projects',
  },
  greetings: [
    'Hello',
    'Namaste',
    'Bonjour',
    'Hola',
    'Ciao',
    'Olá',
    'Konnichiwa',
  ],
  heroQuotes: [
    'Engineered for speed & conversion',
    'Zero-bloat full-stack systems',
    'Crafted at Ixoriee AI Studio',
  ],
  greetingTimings: {
    displayMs: 1200,
    swapMs: 250,
    sessionStorageKey: 'liquid_capsule_greetings_seen_v1',
  },
  nudges: {
    endOfPageCta: 'Got a project?',
    bottomThresholdPx: 120,
  },
  scroll: {
    minimiseAfterPx: 80,
    deltaThresholdPx: 8,
  },
  copy: {
    copiedLabel: 'Copied',
    copiedDurationMs: 1500,
    whatsappLabel: 'WhatsApp',
    navAriaLabel: 'Primary',
    openDockLabel: 'Open navigation menu',
    closeDockLabel: 'Close navigation menu',
    openTrayLabel: 'Open contextual island',
    closeTrayLabel: 'Close contextual island',
    copyEmailLabel: 'Copy email address',
    instagramLabel: 'Open Instagram profile',
    callLabel: 'Start a direct call',
    announcements: {
      dockOpened: 'Navigation menu expanded',
      trayOpened: 'Contextual island expanded',
      closed: 'Menu closed',
      copied: 'Copied',
    },
  },
  routes: [
    {
      id: 'hero',
      sectionId: 'hero',
      href: '/#hero',
      label: 'Home',
      icon: 'home',
      cta: 'Prasad · Studio',
    },
    {
      id: 'work',
      sectionId: 'work',
      href: '/#work',
      label: 'Work',
      icon: 'laptop',
      cta: 'Selected Work',
    },
    {
      id: 'about',
      sectionId: 'about',
      href: '/#about',
      label: 'About',
      icon: 'user',
      cta: 'Ixoriee Studio',
    },
    {
      id: 'services',
      sectionId: 'services',
      href: '/#services',
      label: 'Services',
      icon: 'settings',
      cta: 'Scope Builder',
    },
    {
      id: 'contact',
      sectionId: 'contact',
      href: '/#contact',
      label: 'Contact',
      icon: 'phone',
      cta: "Let's talk",
    },
  ],
};

export function getRouteByPathname(pathname: string): RouteConfig {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  if (normalized === '/' || normalized === '') {
    return siteConfig.routes[0];
  }
  const matched = siteConfig.routes.find(
    (route) => route.href === normalized || route.href.endsWith(normalized),
  );
  return matched ?? siteConfig.routes[0];
}

export function getRouteBySectionId(sectionId: RouteId): RouteConfig {
  return (
    siteConfig.routes.find((route) => route.sectionId === sectionId) ??
    siteConfig.routes[0]
  );
}
