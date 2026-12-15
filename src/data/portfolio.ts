export interface ProjectMedia {
  type: 'youtube';
  videoId: string;
  watchUrl: string;
  title: string;
  caption: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  period: string;
  role: string;
  stackSummary: string;
  stack: string[];
  category: 'EVENT PLATFORM / QA' | 'MOBILE + WEB REALTIME' | 'NATIVE ANDROID' | 'BRAND & MOTION';
  summary: string;
  architectureNote: string;
  deliverables: string[];
  highlights: string[];
  plateType: '3ven' | 'horizon-go' | 'pema' | 'horizon-motorsports';
  media?: ProjectMedia;
  links?: { label: string; href: string }[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  location?: string;
  summary: string;
  details: string[];
  tags: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  program: string;
  period: string;
  honors: string[];
}

export interface LanguageItem {
  name: string;
  proficiency: string;
}

export const RESUME_PDF_PATH = '/Yusuf-Resume-2027.pdf';
export const RESUME_DOWNLOAD_FILENAME = 'Ahmad-Yusuf-Fardeen-Resume-2027.pdf';

export const IDENTITY = {
  fullName: 'Ahmad Yusuf Fardeen Bin Ajhar',
  displayName: 'Ahmad Yusuf Fardeen',
  monogram: 'AYF',
  headline: 'Software Developer crafting interactive frontends, mobile systems, and bulletproof QA.',
  roleLine: 'Software Developer: Frontend Development | Software Engineering | QA & Testing',
  location: 'Seri Kembangan, Selangor, Malaysia',
  locationShort: 'SERI KEMBANGAN, MY',
  educationShort: 'UNIKL MIIT SOFTWARE ENGINEERING',
  focusShort: 'FRONTEND / MOBILE / QA',
  status: 'OPEN TO OPPORTUNITIES',
  email: 'ahmadajhar22@gmail.com',
  phone: '011-27420903',
  github: 'https://github.com/Ahmadusoap',
  githubHandle: 'github.com/Ahmadusoap',
  linkedin: 'https://linkedin.com/in/ahmad-yusuf-3b49a3280',
  linkedinHandle: 'linkedin.com/in/ahmad-yusuf-3b49a3280',
  bio: 'Final-year Bachelor of IT (Software Engineering) student at UniKL MIIT, currently working on 3VEN, a live event management platform, as a Software Engineering Intern at Softpillow Mollycoddle & Co. Builds mobile and web applications with Flutter, Java, Firebase, React, Next.js, TypeScript, Vite, and Tailwind CSS. Combines frontend engineering with structured functional/accessibility QA testing, live on-site event technical support, and 4 years of freelance graphic design and motion editing.',
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: '3ven',
    index: '01',
    title: '3VEN Event Management Platform & MICE Prototype',
    shortTitle: '3VEN Platform & MICE',
    period: '2026 – Present',
    role: 'Software Engineering Intern @ Softpillow Mollycoddle & Co',
    stackSummary: 'React · Next.js · QA',
    stack: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Functional QA (T01–T19)', 'Accessibility Audits'],
    category: 'EVENT PLATFORM / QA',
    summary:
      'Live event management platform and interactive MICE / Annual Dinner prototype spanning attendee flows, crew stations, structured functional QA, accessibility auditing, and live summit technical operations.',
    architectureNote:
      'Modular React / Next.js TSX interface paired with 19 end-to-end functional test suites (T01–T19) and cross-device keyboard & screen-reader verification for high-throughput event operations.',
    deliverables: [
      'Interactive 3VEN MICE & Annual Dinner frontend prototype',
      'React / Next.js layout, sidebar navigation & micro-interaction refinements',
      'Structured functional test execution (T01–T19)',
      'Cross-device keyboard & screen-reader accessibility audit',
      'On-site technical operations at IHH Healthcare 11th Quality Summit Malaysia 2026 (350+ attendees)',
    ],
    highlights: [
      'Built an interactive frontend prototype for 3VEN MICE and Annual Dinner covering crew management, live dashboard, attendee experience, trip itinerary, post-event gallery, seating, voting, and multi-form registration.',
      'Engineered frontend refinements in React/Next.js, TSX, and Tailwind CSS (layouts, navigation/sidebar architecture, responsive behavior, hover micro-interactions).',
      'Executed structured functional test suites (T01–T19) across RSVP, automation workflows, AI landing variants, PDF extraction, travel/hotel/seating, and live voting.',
      'Conducted keyboard-only and screen-reader accessibility audits across devices (identified an iPad Add-to-Home-Screen keyboard input defect in Crew Station).',
      'Audited 3VEN Assistant automation UX for non-technical users and delivered on-site technical support at the IHH Healthcare 11th Quality Summit Malaysia 2026 (350+ attendees).',
    ],
    plateType: '3ven',
  },
  {
    id: 'horizon-go',
    index: '02',
    title: 'HORIZON-GO — Go-Kart Live Timing & Booking Platform',
    shortTitle: 'HORIZON-GO Live Timing',
    period: 'Degree Final Year Project',
    role: 'Full-Stack Mobile & Web Developer',
    stackSummary: 'Flutter · React · Firebase',
    stack: ['Flutter', 'Dart', 'Cloud Firestore', 'Firebase Auth', 'React', 'Vite', 'JavaScript'],
    category: 'MOBILE + WEB REALTIME',
    summary:
      'Dual-surface go-kart track operations system connecting a Flutter driver mobile app and a React + Vite trackside admin dashboard through real-time Cloud Firestore synchronization.',
    architectureNote:
      'Single real-time Firestore state graph unifying mobile driver bookings, memberships, and live session telemetry with role-scoped web admin timing controls.',
    deliverables: [
      'Cross-platform Flutter & Dart mobile application',
      'Paired React + Vite web admin dashboard',
      'Real-time Cloud Firestore race timing & booking sync',
      'Role & user-scoped Firebase Authentication access rules',
    ],
    highlights: [
      'Built a Flutter & Dart mobile app backed by Cloud Firestore for go-kart bookings, memberships, live race session tracking, and race history.',
      'Built a paired React + Vite web admin dashboard for managing bookings and real-time race timing data.',
      'Engineered real-time Firestore synchronization with role/user-based data access across mobile and web.',
    ],
    plateType: 'horizon-go',
    media: {
      type: 'youtube',
      videoId: 'RaMfmAsH99Y',
      watchUrl: 'https://www.youtube.com/watch?v=RaMfmAsH99Y',
      title: 'HORIZON-GO Video Promotion',
      caption: 'Promo walkthrough — mobile booking, live timing, QR check-in & admin race control',
    },
    links: [{ label: 'GitHub Profile', href: 'https://github.com/Ahmadusoap' }],
  },
  {
    id: 'pema',
    index: '03',
    title: 'PEMA — PTSS Event Management System',
    shortTitle: 'PEMA Android System',
    period: 'Diploma Final Year Project',
    role: 'Native Android Developer',
    stackSummary: 'Java · Android Studio · Firebase',
    stack: ['Java', 'Android Studio', 'Firebase Auth', 'Cloud Firestore', 'Realtime DB', 'Firebase Storage', 'MPAndroidChart'],
    category: 'NATIVE ANDROID',
    summary:
      'Native Java Android campus event platform supporting three distinct operational roles (Admin, Organizer, User) with event publishing, calendar reminders, ratings, and admin analytics.',
    architectureNote:
      'Multi-role Android architecture integrating Cloud Firestore, Firebase Storage media pipelines, RecyclerView search filtering, native Calendar intents, and MPAndroidChart reporting.',
    deliverables: [
      'Role-based native Java Android client (Admin, Organizer, User)',
      'Cloud Firestore & Firebase Storage event publishing pipeline',
      'Searchable RecyclerView organizer directory & device calendar reminders',
      'Star-rating feedback loop & MPAndroidChart admin analytics dashboard',
    ],
    highlights: [
      'Built a native Android event management app in Java with role-based access (Admin, Organizer, User).',
      'Implemented event publishing with Cloud Firestore and Firebase Storage image uploads, searchable organizer management (RecyclerView), device calendar reminders, star-rating feedback, and an admin analytics dashboard powered by MPAndroidChart.',
    ],
    plateType: 'pema',
    links: [{ label: 'GitHub Profile', href: 'https://github.com/Ahmadusoap' }],
  },
  {
    id: 'horizon-motorsports',
    index: '04',
    title: 'Horizon Motorsports — Visual Design & Motion Direction',
    shortTitle: 'Horizon Motorsports Visuals',
    period: '2022 – Present',
    role: 'Freelance Graphic Designer & Video Editor',
    stackSummary: 'Premiere · AE · Design',
    stack: ['Adobe Premiere Pro', 'After Effects', 'Photoshop', 'Canva'],
    category: 'BRAND & MOTION',
    summary:
      'Multi-year motorsport visual identity, print/digital collateral, and instructional & promotional video production for Horizon Racing Team and Horizon Beranang Circuit.',
    architectureNote:
      'End-to-end visual production system spanning print posters, race catalogues, pitch decks, motion graphics, and on-circuit instructional video editing.',
    deliverables: [
      'Branding assets, posters, catalogues & decks for Horizon Racing Team (2023–2024)',
      'Circuit collateral & visual assets for Horizon Beranang Circuit (2025)',
      'Promotional & event edits for go-karting and MSBK race coverage',
      '2025 Safety Briefing Video for Horizon Beranang Circuit',
    ],
    highlights: [
      'Designed branding assets, posters, catalogues, and presentation decks for Horizon Racing Team (2023–2024) and Horizon Beranang Circuit (2025).',
      'Produced and edited promotional and instructional videos for go-karting and MSBK events, including the 2025 Safety Briefing Video for Horizon Beranang Circuit.',
    ],
    plateType: 'horizon-motorsports',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'softpillow',
    role: 'Software Engineering Intern',
    organization: 'Softpillow Mollycoddle & Co',
    period: 'Oct 2026 – Present',
    location: '3VEN Live Event Management Platform',
    summary:
      'Frontend engineering, MICE/Annual Dinner prototyping, functional & accessibility QA (T01–T19), and live summit technical support.',
    details: [
      'Engineered React, Next.js, TypeScript, and Tailwind CSS layout, navigation/sidebar, responsive, and micro-interaction refinements across 3VEN.',
      'Built the interactive 3VEN MICE & Annual Dinner prototype covering crew stations, live dashboards, itineraries, seating, voting, gallery, and multi-form registration.',
      'Executed T01–T19 functional test suites spanning RSVP, automation workflows, AI landing variants, PDF extraction, travel/hotel/seating, and live voting.',
      'Conducted keyboard-only and screen-reader accessibility audits across devices, uncovering an iPad Add-to-Home-Screen keyboard input defect in Crew Station.',
      'Audited 3VEN Assistant automation UX for non-technical users and supported 350+ attendees on-site at the IHH Healthcare 11th Quality Summit Malaysia 2026.',
    ],
    tags: ['React / Next.js', 'TypeScript', 'QA T01–T19', 'A11y Audit', 'Live Ops'],
  },
  {
    id: 'freelance-design',
    role: 'Freelance Graphic Designer & Video Editor',
    organization: 'Self-employed',
    period: '2022 – Present',
    location: '4 Years Practice',
    summary:
      'Motorsport brand systems, event print/digital assets, motion graphics, and promotional/safety video editing.',
    details: [
      'Delivered branding assets, posters, catalogues, and presentation decks for Horizon Racing Team (2023–2024) and Horizon Beranang Circuit (2025).',
      'Edited promotional and instructional video pieces for go-karting and MSBK motorsport events.',
      'Produced the 2025 Safety Briefing Video for Horizon Beranang Circuit using Adobe Premiere Pro, After Effects, Photoshop, and Canva.',
    ],
    tags: ['Premiere Pro', 'After Effects', 'Photoshop', 'Canva'],
  },
  {
    id: 'event-crew',
    role: 'Event Crew & Promoter',
    organization: 'Freelance',
    period: '2024 – Present',
    location: 'Live Activations & Large-Scale Events',
    summary:
      'Front-line brand activation execution and high-tempo live event operations across national venues.',
    details: [
      'Executed brand activations for KitKat, CaltexGO, Montigo, Nestlé Milo, Chagee, and CelcomDigi.',
      'Supported live on-ground event operations at Redline MIECC (2025 & 2026), Hardtech Sepang, and MONIE Fest by Pinn Yang.',
    ],
    tags: ['Brand Activations', 'Redline MIECC', 'Hardtech Sepang', 'MONIE Fest'],
  },
  {
    id: 'ok-computer',
    role: 'IT Technician (Intern)',
    organization: 'OK Computer Solution',
    period: 'Sep 2023 – Feb 2024',
    location: 'Seri Kembangan, Selangor',
    summary:
      'Hardware diagnostics, laptop/desktop repair, OS and software deployment, malware remediation, and front-line technical support.',
    details: [
      'Diagnosed and repaired laptop and desktop hardware faults down to component-level replacements.',
      'Handled operating system imaging, software deployment, and malware removal workflows.',
      'Delivered direct front-line customer troubleshooting and service handover.',
    ],
    tags: ['Hardware Diagnostics', 'OS Deployment', 'Malware Removal', 'Support'],
  },
];

export const QA_DISCIPLINE = [
  {
    id: 'qa-suites',
    label: 'Functional suites (T01–T19)',
    detail: 'Structured verification across RSVP, automation flows, PDF parsing, seating, travel/hotel, and live voting.',
  },
  {
    id: 'qa-a11y',
    label: 'Keyboard & screen-reader audits',
    detail: 'Cross-device focus & assistive-tech testing — catching edge defects like iPad A2HS Crew Station input failure.',
  },
  {
    id: 'qa-live',
    label: 'On-site live event reliability',
    detail: 'Hands-on summit technical support under real attendee load (IHH Healthcare 11th Quality Summit, 350+ attendees).',
  },
] as const;

export const EDUCATION: EducationItem[] = [
  {
    id: 'unikl',
    institution: 'Universiti Kuala Lumpur (UniKL MIIT)',
    program: 'Bachelor of Information Technology (Hons.) in Software Engineering',
    period: '2024 – Present',
    honors: ["Dean's List — Mar 2025 (GPA 3.51)", "Dean's List — Mar 2026 (GPA 3.52)"],
  },
  {
    id: 'ptss',
    institution: 'Politeknik Tuanku Syed Sirajuddin',
    program: 'Diploma in Information Technology',
    period: '2020 – 2024',
    honors: [
      "Dean's List — Dec 2020 (GPA 3.61)",
      "Dean's List — Sem 4 2022 (GPA 3.71)",
      "Dean's List — Sem 5 2023 (GPA 3.77)",
    ],
  },
];

export const LANGUAGES: LanguageItem[] = [
  { name: 'Bahasa Melayu', proficiency: 'Native / Fluent' },
  { name: 'English', proficiency: 'Fluent' },
  { name: 'French', proficiency: 'B1 DELF' },
];

export const NAV_ITEMS = [
  { id: 'work', label: 'Work' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const;
