import { processSteps as defaultProcessSteps, servicesList as defaultServicesList } from '../data/siteConfig.ts';

export interface EditableFaqItem {
  question: string;
  answer: string;
}

export interface EditableProcessStep {
  number: string;
  title: string;
  description: string;
  tags: string[];
}

export interface EditableServiceEntry {
  id: string;
  number: string;
  title: string;
  shortDescription: string;
  description: string;
  deliverables: string[];
  benefits: string[];
}

export interface EditablePrivacySection {
  heading: string;
  body: string;
}

export interface HomePageContent {
  heroEyebrow: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroHint: string;
  enginesEyebrow: string;
  enginesHeading: string;
  enginesSubtitle: string;
  engine1Label: string;
  engine1Title: string;
  engine1Body: string;
  engine2Label: string;
  engine2Title: string;
  engine2Body: string;
  servicesEyebrow: string;
  servicesHeading: string;
  servicesSubtitle: string;
  servicesCta: string;
  featuredEyebrow: string;
  featuredHeading: string;
  featuredSubtitle: string;
  featuredCta: string;
  processEyebrow: string;
  processHeading: string;
  processSteps: EditableProcessStep[];
  aboutEyebrow: string;
  aboutHeadingPrefix: string;
  aboutHeadingHighlight: string;
  aboutBody: string;
  aboutNote: string;
  aboutCta: string;
  faqEyebrow: string;
  faqHeading: string;
  faqSubtitle: string;
  faqItems: EditableFaqItem[];
  ctaEyebrow: string;
  ctaTitleLine1: string;
  ctaTitleLine2: string;
  ctaSubtitle: string;
  ctaPrimary: string;
  ctaSecondary: string;
}

export interface ProductsPageContent {
  heroEyebrow: string;
  heroHeading: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroScrollHint: string;
  searchPlaceholder: string;
  emptyTitle: string;
  emptySubtitle: string;
}

export interface ServicesPageContent {
  heroEyebrow: string;
  heroHeading: string;
  heroSubtitle: string;
  services: EditableServiceEntry[];
  ctaHeading: string;
  ctaSubtitle: string;
  ctaLabel: string;
}

export interface AboutPageContent {
  heroEyebrow: string;
  heroHeading: string;
  heroSubtitle: string;
  storyEyebrow: string;
  storyHeading: string;
  storyParagraph1: string;
  storyParagraph2: string;
  visionEyebrow: string;
  visionHeading: string;
  visionBody: string;
  missionEyebrow: string;
  missionHeading: string;
  missionBody: string;
  capabilitiesEyebrow: string;
  capabilitiesHeading: string;
  capabilitiesSubtitle: string;
  teamEyebrow: string;
  teamHeading: string;
  teamSubtitle: string;
  teamNote: string;
  ctaHeading: string;
  ctaSubtitle: string;
  ctaLabel: string;
}

export interface ContactPageContent {
  heroEyebrow: string;
  heroHeading: string;
  heroSubtitle: string;
  submitLabel: string;
  privacyHint: string;
  directTitle: string;
  emptyDirectNote: string;
  socialTitle: string;
}

export interface PrivacyPageContent {
  title: string;
  subtitle: string;
  sections: EditablePrivacySection[];
}

export interface AllPagesContent {
  home: HomePageContent;
  products: ProductsPageContent;
  services: ServicesPageContent;
  about: AboutPageContent;
  contact: ContactPageContent;
  privacy: PrivacyPageContent;
}

const DEFAULT_STEP_TAGS: Record<string, string[]> = {
  '01': ['Goals & Context', 'Audience Research', 'Constraints Audit'],
  '02': ['Scope & Structure', 'Content Hierarchy', 'Technical Blueprint'],
  '03': ['Visual Identity', 'Typography Systems', 'Interactive Prototypes'],
  '04': ['Responsive Build', 'Web & Mobile Apps', 'Print Preparation'],
  '05': ['Real-World Polish', 'Performance Tuning', 'Long-Term Care'],
};

export const DEFAULT_ALL_PAGES_CONTENT: AllPagesContent = {
  home: {
    heroEyebrow: 'Curve Studio · curvestudio.in',
    heroTitleLine1: 'Ideas into products.',
    heroTitleLine2: 'Design into experiences.',
    heroSubtitle:
      'A digital creative studio and products platform building brand identities, responsive websites, mobile apps, books, and ready-made digital tools.',
    heroPrimaryCta: 'Start a project',
    heroSecondaryCta: 'Explore products',
    heroHint: 'India · Move or drag cursor to rotate globe',
    enginesEyebrow: 'Studio Overview',
    enginesHeading: 'Two creative engines under one roof',
    enginesSubtitle:
      'Custom client craft paired with our own catalogue of ready-to-launch digital products, books, and printables.',
    engine1Label: '01 · Custom studio work',
    engine1Title: 'Creative Services',
    engine1Body:
      'Branding, custom websites, Android and iOS mobile apps, social media creatives, print collateral, and book publication design tailored to your business.',
    engine2Label: '02 · Built in-house',
    engine2Title: 'Digital Products',
    engine2Body:
      'Ready-made websites, mobile apps, digital and print books, and printable planners ready to explore.',
    servicesEyebrow: 'Our Services',
    servicesHeading: 'Six disciplines built to ship.',
    servicesSubtitle:
      'Scroll through our core creative and engineering capabilities—every engagement stacks strategy, design, and production craft.',
    servicesCta: 'All service details',
    featuredEyebrow: 'Selected work',
    featuredHeading: 'Featured products',
    featuredSubtitle: 'Websites, mobile apps, books, and printables crafted by Curve Studio.',
    featuredCta: 'View all products',
    processEyebrow: 'Process',
    processHeading: 'From idea to reality, in five clear steps.',
    processSteps: defaultProcessSteps.map((step) => ({
      number: step.number,
      title: step.title,
      description: step.description,
      tags: DEFAULT_STEP_TAGS[step.number] || [],
    })),
    aboutEyebrow: 'About Curve Studio',
    aboutHeadingPrefix: 'Built by designers who ',
    aboutHeadingHighlight: 'ship.',
    aboutBody:
      'Curve Studio pairs clear visual direction with dependable engineering—whether building a bespoke product for a client or releasing digital tools of our own.',
    aboutNote:
      'Verified client and partner information is published only with explicit permission. We never display placeholder logos or fabricated reviews.',
    aboutCta: 'Read our story',
    faqEyebrow: 'FAQ',
    faqHeading: 'Frequently asked questions',
    faqSubtitle:
      'Straightforward answers on working together, product delivery, and project enquiries.',
    faqItems: [
      {
        question: 'What types of projects does Curve Studio take on?',
        answer:
          'We work across brand identity, custom websites, Android and iOS mobile applications, social media creatives, print collateral, and book or digital publication design—alongside our own catalogue of ready-made digital products.',
      },
      {
        question: 'How do I start a project enquiry?',
        answer:
          'Send us your name and email address through the contact form. Phone or WhatsApp number, service selection, and project details are optional, so you can reach out quickly and share more context when we reply.',
      },
      {
        question: 'How are ready-made digital products delivered?',
        answer:
          'Digital editions and printable kits are fulfilled externally through Creatly, physical print books through Amazon, and mobile apps through their respective app stores. Website products use a direct purchase enquiry so we can coordinate setup and delivery.',
      },
      {
        question: 'Can I customize a ready-made business website?',
        answer:
          'Yes. Submit an enquiry from the website product detail page and share your brand, content, or feature requirements so we can tailor the launch scope to your business.',
      },
      {
        question: 'Do you support both web and mobile responsiveness?',
        answer:
          'Every website and interface we design is built and checked for mobile, tablet, and desktop layouts with clear typography, light and dark theme considerations, and reduced-motion accessibility.',
      },
    ],
    ctaEyebrow: 'Idea to reality',
    ctaTitleLine1: 'Have an idea?',
    ctaTitleLine2: "Let's build it.",
    ctaSubtitle:
      "Tell us about your website, mobile app, brand identity, or publication—we'll help shape the clearest path forward.",
    ctaPrimary: 'Start a conversation',
    ctaSecondary: 'Explore products',
  },
  products: {
    heroEyebrow: 'Products',
    heroHeading: 'Products built to launch',
    heroSubtitle:
      'Websites, mobile apps, books, and printables crafted by Curve Studio and ready to explore.',
    heroPrimaryCta: 'Browse products',
    heroSecondaryCta: 'Start a project',
    heroScrollHint: 'Scroll into products',
    searchPlaceholder: 'Search products',
    emptyTitle: 'No matching products',
    emptySubtitle: 'Try switching categories or clearing your search term.',
  },
  services: {
    heroEyebrow: 'Creative Services',
    heroHeading: 'Design and engineering tailored to your project.',
    heroSubtitle:
      'We partner with businesses, founders, authors, and independent creators across six core creative and digital disciplines.',
    services: defaultServicesList.map((s) => ({
      id: s.id,
      number: s.number,
      title: s.title,
      shortDescription: s.shortDescription,
      description: s.description,
      deliverables: [...s.deliverables],
      benefits: [...s.benefits],
    })),
    ctaHeading: 'Not sure which service fits best?',
    ctaSubtitle:
      'Share a brief summary of what you are building and we will help shape the right scope together.',
    ctaLabel: 'Start a conversation',
  },
  about: {
    heroEyebrow: 'About Curve Studio',
    heroHeading: 'Independent craft at the intersection of design and technology.',
    heroSubtitle:
      'Curve Studio was built around a clear conviction: digital products and visual identities stand out when clarity, utility, and restraint guide every decision.',
    storyEyebrow: 'Our story',
    storyHeading: 'A studio that also ships its own products',
    storyParagraph1:
      'We operate as both a client-focused creative studio and a maker of ready-made digital products. Building websites, mobile applications, books, and printable tools alongside bespoke engagements keeps us close to the practical craft of shipping real work.',
    storyParagraph2:
      'Whether a project begins as a rough sketch or an evolving roadmap, we focus on reducing complexity and shaping experiences that work reliably across every screen size.',
    visionEyebrow: 'Vision',
    visionHeading: 'Make thoughtful digital design enduring',
    visionBody:
      'To shape digital products and brand systems that remain clear, useful, and dependable well beyond short-lived trends.',
    missionEyebrow: 'Mission',
    missionHeading: 'Turn ambitious ideas into well-built experiences',
    missionBody:
      'To pair confident creative direction with solid engineering across custom services and ready-made digital tools.',
    capabilitiesEyebrow: 'Capabilities',
    capabilitiesHeading: 'Our capabilities',
    capabilitiesSubtitle:
      'Brand identity, interface design, full-stack web and mobile engineering, and print/editorial craft under one roof.',
    teamEyebrow: 'Our Team',
    teamHeading: 'The roles behind the craft',
    teamSubtitle:
      'A multidisciplinary studio spanning strategy, product design, fashion direction, engineering, and digital growth.',
    teamNote:
      'Representative sample portraits shown · Verified member profiles added upon approval',
    ctaHeading: 'Interested in working together?',
    ctaSubtitle:
      'Verified client and partner details will be shared only with explicit permission. Reach out to discuss your next project or product enquiry.',
    ctaLabel: 'Start a conversation',
  },
  contact: {
    heroEyebrow: 'Contact',
    heroHeading: "Let's talk about your next project.",
    heroSubtitle:
      "Drop your name and email—everything else is optional. We'll reply with clear next steps.",
    submitLabel: 'Send project enquiry',
    privacyHint: 'Your enquiry is stored privately and never displayed publicly.',
    directTitle: 'Direct contact',
    emptyDirectNote:
      'Use the project enquiry form to reach Curve Studio. Direct email, phone, and WhatsApp links appear here automatically once configured.',
    socialTitle: 'Social profiles',
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle:
      'Overview of how Curve Studio (curvestudio.in) collects and protects enquiry information.',
    sections: [
      {
        heading: '1. Information you submit',
        body: 'When you submit a website purchase enquiry or a general project enquiry, we collect the details you enter—such as your full name, email address, phone or WhatsApp number, business name (if provided), selected service or website product, and any project details you choose to share.',
      },
      {
        heading: '2. How enquiries are stored and protected',
        body: 'Enquiry records are stored privately on the server and are never exposed publicly or accessible to other visitors. We use validation checks, honeypot spam filtering, and rate limiting to reduce automated abuse.',
      },
      {
        heading: '3. External platforms',
        body: 'Curve Studio does not process internal card payments. Digital editions, printables, physical books, and mobile applications link to external platforms such as Creatly, Amazon, Google Play, or the Apple App Store. Purchases and downloads made on those sites are governed by their respective privacy policies.',
      },
      {
        heading: '4. Contact regarding your data',
        body: 'To request deletion or updates to a previous enquiry, please reach out to Curve Studio through the contact page or our configured studio email.',
      },
    ],
  },
};
