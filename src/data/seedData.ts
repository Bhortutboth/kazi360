import type {
  ApplicationRecord,
  AssessmentCatalogItem,
  AssessmentResultRecord,
  CredentialRecord,
  InvoiceRecord,
  LegalChecklistItem,
  NotificationRecord,
  OpportunityRecord,
  PaymentProfileRecord,
  PortfolioProjectRecord,
  ReferenceRecord,
  SkillEvidenceRecord,
  SkillRecord,
  VerificationRequestRecord,
  WorkPassportProfile,
} from '../types/kazi';

export const ASSETS = {
  heroPassport: '/src/assets/images/hero_work_passport_1795783113766.jpg',
  aminaAvatar: '/src/assets/images/amina_avatar_1795783114775.jpg',
  kazitechOffice: '/src/assets/images/kazitech_office_1795783113689.jpg',
  portfolioClinic: '/src/assets/images/portfolio_clinic_app_1795783114517.jpg',
  portfolioAgri: '/src/assets/images/portfolio_agri_supply_1795783115162.jpg',
};

export const DEMO_IDS = {
  aminaUid: 'demo_amina_deng',
  employerUid: 'demo_kazitech_solutions',
  adminUid: 'demo_kazi360_admin',
  aminaPassportId: 'KAZI-2026-AD84',
};

export const SAMPLE_RAW_CREDENTIAL_TEXT = `REPUBLIC OF UGANDA — EAST AFRICAN TECHNICAL BRIDGING INSTITUTE
OFFICIAL ACADEMIC CERTIFICATE & TRANSCRIPT SUMMARY
Candidate Name: Amina Deng
Program: Higher Diploma in Software & Web Systems Engineering
Institution: Kampala Digital Skills Institute (accredited partner bridging program)
Issue Date: 18 November 2025
Graduation Year: 2025
Modules Completed: Modern JavaScript (ES2023), TypeScript & React Architecture, RESTful APIs with Node.js & Express, Relational Databases (PostgreSQL), Automated Testing & Git Workflows.
Academic Standing: Distinction (88% weighted coursework average).`;

export const INITIAL_ASSESSMENT_CATALOG: AssessmentCatalogItem[] = [
  {
    id: 'assess_js_core',
    title: 'JavaScript Practical Engineering Assessment',
    skillName: 'JavaScript',
    durationMinutes: 25,
    difficulty: 'intermediate',
    questionCount: 4,
    description:
      'Evaluates asynchronous control flow, array transformations, immutability, closure behavior, and practical API error handling.',
    questions: [
      {
        id: 'js_q1',
        prompt: 'Which pattern safely runs three independent API requests in parallel and reports individual failures without aborting the batch?',
        options: [
          'Promise.all([req1, req2, req3])',
          'Promise.allSettled([req1, req2, req3])',
          'await req1; await req2; await req3;',
          'Promise.race([req1, req2, req3])',
        ],
        correctIndex: 1,
        explanation: 'Promise.allSettled resolves with status objects for every promise regardless of individual rejections.',
      },
      {
        id: 'js_q2',
        prompt: 'What is the cleanest way to remove duplicate skill names case-insensitively while preserving the original casing of the first match?',
        options: [
          'Array.from(new Set(skills))',
          'Use a Map keyed by skill.trim().toLowerCase() storing the first seen value',
          'Sort the array and compare adjacent elements with ===',
          'Call skills.filter((s, i) => skills.indexOf(s) === i)',
        ],
        correctIndex: 1,
        explanation: 'A normalized Map key handles case differences while retaining the canonical display string.',
      },
      {
        id: 'js_q3',
        prompt: 'When parsing untrusted JSON input from an uploaded webhook payload, what is the safest practice?',
        options: [
          'Use eval() inside an async function',
          'Wrap JSON.parse in try/catch and validate expected keys and types explicitly',
          'Trust the Content-Type header without parsing checks',
          'Spread the parsed object directly into database queries',
        ],
        correctIndex: 1,
        explanation: 'Wrapping JSON.parse in try/catch and validating fields protects against malformed payloads and injection.',
      },
      {
        id: 'js_q4',
        prompt: 'Why should financial or match totals avoid floating-point accumulation without rounding?',
        options: [
          'JavaScript numbers are IEEE-754 floats, so 0.1 + 0.2 !== 0.3',
          'JavaScript integers overflow at 1,000',
          'Strict mode disables decimal addition',
          'JSON.stringify converts numbers to booleans',
        ],
        correctIndex: 0,
        explanation: 'Binary floating-point arithmetic introduces representation drift; integer cents or explicit rounding prevents errors.',
      },
    ],
    practicalPrompt:
      'Practical Task: Describe how you would structure a resilient fetch wrapper in JavaScript that handles timeouts (AbortController), non-2xx HTTP codes, and retryable 503 responses.',
    practicalChecklist: [
      'Uses AbortController with clearTimeout cleanup in finally',
      'Checks response.ok before parsing JSON',
      'Applies bounded exponential backoff for transient 503/429 errors',
    ],
  },
  {
    id: 'assess_react_ts',
    title: 'React & TypeScript Architecture Assessment',
    skillName: 'React',
    durationMinutes: 30,
    difficulty: 'intermediate',
    questionCount: 4,
    description:
      'Assesses component state boundaries, TypeScript discriminated unions, accessible forms, and render performance.',
    questions: [
      {
        id: 'rt_q1',
        prompt: 'How do you prevent stale state updates when incrementing a counter multiple times inside an event handler?',
        options: [
          'setCount(count + 1) three times',
          'Use the functional updater setCount(prev => prev + 1)',
          'Mutate state directly and call forceUpdate',
          'Store the counter in document.title',
        ],
        correctIndex: 1,
        explanation: 'Functional updaters receive the latest queued state snapshot.',
      },
      {
        id: 'rt_q2',
        prompt: 'Which TypeScript pattern best models an async request with idle, loading, error, and success states?',
        options: [
          'Four independent optional booleans and strings',
          'A discriminated union on a `status` literal field',
          'Using `any` for the state object',
          'Casting null to the response type',
        ],
        correctIndex: 1,
        explanation: 'Discriminated unions make invalid state combinations unrepresentable at compile time.',
      },
      {
        id: 'rt_q3',
        prompt: 'What is the most accessible way to associate an error message with a form input?',
        options: [
          'Color the border red only',
          'Link input via aria-invalid and aria-describedby pointing to the error text element',
          'Display a window.alert on keystroke',
          'Hide the label and put the error in placeholder text',
        ],
        correctIndex: 1,
        explanation: 'aria-invalid and aria-describedby announce validation context to screen readers.',
      },
      {
        id: 'rt_q4',
        prompt: 'Why should keys in rendered lists never rely on array index when items can be reordered or deleted?',
        options: [
          'React throws a syntax error',
          'Index keys cause component state and DOM focus to bind to the wrong item after mutations',
          'Strings are faster than numbers in CSS',
          'Array indices break TypeScript compilation',
        ],
        correctIndex: 1,
        explanation: 'Stable unique IDs preserve component identity across insertions and deletions.',
      },
    ],
    practicalPrompt:
      'Practical Task: Outline how you design a reusable accessible modal/drawer component in React + TypeScript with keyboard Escape handling and focus management.',
    practicalChecklist: [
      'Closes on Escape keydown listener with cleanup',
      'Uses role="dialog" and aria-modal="true" with aria-labelledby',
      'Prevents background click bleed and restores focus on close',
    ],
  },
  {
    id: 'assess_node_api',
    title: 'Node.js & REST API Design Assessment',
    skillName: 'Node.js',
    durationMinutes: 25,
    difficulty: 'intermediate',
    questionCount: 3,
    description:
      'Validates Express route design, input validation, authentication boundaries, and structured HTTP status codes.',
    questions: [
      {
        id: 'nd_q1',
        prompt: 'Which HTTP status code is most appropriate when an authenticated user attempts to modify another user’s private credential?',
        options: ['200 OK', '403 Forbidden', '404 Not Found only', '500 Internal Server Error'],
        correctIndex: 1,
        explanation: '403 Forbidden signals authenticated authorization denial.',
      },
      {
        id: 'nd_q2',
        prompt: 'Where must third-party AI API keys live in a full-stack web application?',
        options: [
          'In Vite client environment variables (VITE_*)',
          'In server-side environment variables accessed exclusively by backend routes',
          'Committed in src/config.ts',
          'Passed via URL query parameters from the browser',
        ],
        correctIndex: 1,
        explanation: 'Keeping secrets exclusively on the server prevents client bundle exposure.',
      },
      {
        id: 'nd_q3',
        prompt: 'What prevents oversized JSON payloads from exhausting Express server memory?',
        options: [
          'Disabling CORS',
          'Configuring express.json({ limit: "..." }) and validating field lengths',
          'Using GET requests for file uploads',
          'Removing Content-Type headers',
        ],
        correctIndex: 1,
        explanation: 'Explicit body size limits and schema validation protect server stability.',
      },
    ],
    practicalPrompt:
      'Practical Task: Describe the validation and error-handling pipeline you would implement on a POST /api/invoices endpoint.',
    practicalChecklist: [
      'Verifies caller authentication and ownership before persistence',
      'Validates numeric amount > 0, currency ISO code, and bounded strings',
      'Returns structured 400 validation errors without leaking stack traces',
    ],
  },
  {
    id: 'assess_sql_data',
    title: 'SQL & Data Modeling Assessment',
    skillName: 'PostgreSQL / SQL',
    durationMinutes: 20,
    difficulty: 'foundational',
    questionCount: 3,
    description:
      'Tests relational normalization, parameterized queries, indexing strategy, and aggregation queries.',
    questions: [
      {
        id: 'sq_q1',
        prompt: 'How do you eliminate SQL injection vulnerabilities in database queries?',
        options: [
          'Strip single quotes with .replace()',
          'Use parameterized queries / prepared statements',
          'Base64-encode user strings',
          'Run queries inside a try/catch block',
        ],
        correctIndex: 1,
        explanation: 'Parameterized queries separate SQL syntax from user-supplied values at the driver level.',
      },
      {
        id: 'sq_q2',
        prompt: 'When querying applications by (employerId, status) ordered by createdAt, what index helps most?',
        options: [
          'A composite index on (employerId, status, createdAt)',
          'An index on coverNote text',
          'No indexes, rely on sequential scan',
          'A unique index on status alone',
        ],
        correctIndex: 0,
        explanation: 'A composite index matching equality filters followed by the sort column avoids full table scans.',
      },
      {
        id: 'sq_q3',
        prompt: 'Why should calculated invoice totals be stored with explicit currency codes?',
        options: [
          'To make CSV exports prettier',
          'To avoid ambiguity across multi-currency international contracts',
          'Because SQL lacks numeric columns',
          'To skip due-date validation',
        ],
        correctIndex: 1,
        explanation: 'International remote contractors work across USD, EUR, KES, UGX; currency must travel with every amount.',
      },
    ],
    practicalPrompt:
      'Practical Task: Explain how you model a many-to-many relationship between candidates, skills, and supporting evidence items cleanly.',
    practicalChecklist: [
      'Separates skills from individual evidence records via foreign keys',
      'Supports multiple evidence types per skill without duplicating skill rows',
      'Tracks provenance and timestamps per evidence entry',
    ],
  },
];

export const INITIAL_AMINA_PROFILE: WorkPassportProfile = {
  id: 'profile_amina_deng',
  userId: DEMO_IDS.aminaUid,
  passportId: DEMO_IDS.aminaPassportId,
  fullName: 'Amina Deng',
  headline: 'Junior Full-Stack Developer · React, TypeScript & Node.js',
  summary:
    'Displaced software engineer based in Kampala with 2+ years of hands-on web development experience building community health intake tools and regional supply-chain dashboards. Focused on accessible TypeScript frontends, clean REST APIs, and verifiable engineering delivery for remote teams.',
  location: 'Kampala, Uganda (Remote-Ready · UTC+3)',
  languages: [
    { language: 'English', proficiency: 'Fluent / Native' },
    { language: 'Arabic (Juba)', proficiency: 'Fluent / Native' },
    { language: 'Swahili', proficiency: 'Conversational' },
  ],
  education: [
    {
      id: 'edu_1',
      institution: 'Kampala Digital Skills Institute',
      degree: 'Higher Diploma in Software & Web Systems Engineering',
      fieldOfStudy: 'Full-Stack Web Engineering',
      startYear: '2024',
      endYear: '2025',
      location: 'Kampala, Uganda',
      provenance: 'EVIDENCE_PROVIDED',
    },
    {
      id: 'edu_2',
      institution: 'University of Juba (Coursework Interrupted Prior to Relocation)',
      degree: 'BSc Computer Science (3 Years Completed)',
      fieldOfStudy: 'Computer Science & Algorithms',
      startYear: '2020',
      endYear: '2023',
      location: 'Juba, South Sudan',
      provenance: 'SELF_REPORTED',
    },
  ],
  experience: [
    {
      id: 'exp_1',
      role: 'Junior Web Developer (Contract)',
      organization: 'NileCare Community Health Initiative',
      location: 'Kampala, Uganda (Hybrid)',
      startDate: 'Jan 2025',
      endDate: 'Present',
      summary:
        'Built an offline-tolerant clinic patient intake and appointment web application using React, TypeScript, and Express, reducing intake wait times by 35% across 2 partner clinics.',
      provenance: 'EVIDENCE_PROVIDED',
    },
    {
      id: 'exp_2',
      role: 'Frontend Engineering Fellow',
      organization: 'East Africa Civic Tech Lab',
      location: 'Remote',
      startDate: 'Jun 2024',
      endDate: 'Dec 2024',
      summary:
        'Developed accessible inventory and dispatch reporting views with responsive tables, automated form validation, and CSV export workflows.',
      provenance: 'EVIDENCE_PROVIDED',
    },
  ],
  isShareable: true,
  availability: 'immediate',
  workMode: 'remote',
  avatarUrl: ASSETS.aminaAvatar,
  createdAt: '2026-10-12T09:00:00Z',
  updatedAt: '2026-11-20T14:20:00Z',
};

export const INITIAL_CREDENTIALS: CredentialRecord[] = [
  {
    id: 'cred_amina_diploma',
    userId: DEMO_IDS.aminaUid,
    title: 'Higher Diploma in Software & Web Systems Engineering',
    documentType: 'Academic Diploma',
    institution: 'Kampala Digital Skills Institute',
    qualification: 'Higher Diploma (Distinction — 88%)',
    candidateName: 'Amina Deng',
    issueDate: '2025-11-18',
    graduationYear: '2025',
    relevantSkills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'PostgreSQL / SQL'],
    sourceProvenance: 'EVIDENCE_PROVIDED',
    verificationStatus: 'evidence_provided',
    fileName: 'amina_deng_kdsi_diploma_2025.pdf',
    plainSummary:
      'Completed intensive 12-month full-stack software engineering program covering ES2023 JavaScript, TypeScript, React, Node.js REST APIs, and PostgreSQL with 88% coursework distinction.',
    isShareableSummary: true,
    createdAt: '2026-10-14T10:15:00Z',
    updatedAt: '2026-11-12T11:30:00Z',
  },
  {
    id: 'cred_amina_juba',
    userId: DEMO_IDS.aminaUid,
    title: 'BSc Computer Science — Partial Academic Transcript (Years 1–3)',
    documentType: 'Academic Transcript',
    institution: 'University of Juba',
    qualification: 'BSc Computer Science (Incomplete due to displacement)',
    candidateName: 'Amina Deng',
    issueDate: '2023-06-10',
    graduationYear: '2023',
    relevantSkills: ['JavaScript', 'PostgreSQL / SQL', 'REST API Design'],
    sourceProvenance: 'AI_EXTRACTED',
    verificationStatus: 'needs_review',
    fileName: 'uoj_transcript_scan_pages1_3.pdf',
    plainSummary:
      'Document indicates completion of 3 years of undergraduate Computer Science coursework (Data Structures, Database Systems, Web Architecture) prior to relocation. Extracted by AI and awaiting human verification.',
    isShareableSummary: true,
    createdAt: '2026-10-18T08:00:00Z',
    updatedAt: '2026-11-05T16:40:00Z',
  },
];

export const INITIAL_EVIDENCE: SkillEvidenceRecord[] = [
  {
    id: 'ev_js_1',
    userId: DEMO_IDS.aminaUid,
    skillName: 'JavaScript',
    evidenceType: 'certificate',
    title: 'Higher Diploma Module: Modern JavaScript (ES2023)',
    summary: 'Passed coursework with 91% score covering async/await, modular state, and unit testing.',
    provenance: 'EVIDENCE_PROVIDED',
    referenceId: 'cred_amina_diploma',
    isShareable: true,
    createdAt: '2026-10-14T10:20:00Z',
    updatedAt: '2026-10-14T10:20:00Z',
  },
  {
    id: 'ev_js_2',
    userId: DEMO_IDS.aminaUid,
    skillName: 'JavaScript',
    evidenceType: 'portfolio_project',
    title: 'NileCare Clinic Intake Web App',
    summary: 'Implemented offline queue synchronization and client validation in JavaScript/TypeScript.',
    provenance: 'EVIDENCE_PROVIDED',
    referenceId: 'proj_clinic',
    isShareable: true,
    createdAt: '2026-10-20T12:00:00Z',
    updatedAt: '2026-10-20T12:00:00Z',
  },
  {
    id: 'ev_js_3',
    userId: DEMO_IDS.aminaUid,
    skillName: 'JavaScript',
    evidenceType: 'practical_assessment',
    title: 'JavaScript Practical Engineering Assessment (89%)',
    summary: 'Completed scenario questions and resilient async fetch architecture review.',
    provenance: 'ASSESSMENT_VERIFIED',
    referenceId: 'res_js_1',
    isShareable: true,
    createdAt: '2026-11-01T15:10:00Z',
    updatedAt: '2026-11-01T15:10:00Z',
  },
  {
    id: 'ev_react_1',
    userId: DEMO_IDS.aminaUid,
    skillName: 'React',
    evidenceType: 'portfolio_project',
    title: 'NileCare Clinic Intake Web App',
    summary: 'Built accessible patient triage forms, schedule views, and status drawers using React 19.',
    provenance: 'EVIDENCE_PROVIDED',
    referenceId: 'proj_clinic',
    isShareable: true,
    createdAt: '2026-10-20T12:05:00Z',
    updatedAt: '2026-10-20T12:05:00Z',
  },
  {
    id: 'ev_react_2',
    userId: DEMO_IDS.aminaUid,
    skillName: 'React',
    evidenceType: 'work_experience',
    title: 'East Africa Civic Tech Lab — Frontend Fellowship',
    summary: '6 months building production React interfaces for logistics operations.',
    provenance: 'EVIDENCE_PROVIDED',
    referenceId: 'exp_2',
    isShareable: true,
    createdAt: '2026-10-22T09:30:00Z',
    updatedAt: '2026-10-22T09:30:00Z',
  },
  {
    id: 'ev_ts_1',
    userId: DEMO_IDS.aminaUid,
    skillName: 'TypeScript',
    evidenceType: 'portfolio_project',
    title: 'AgriTrack Regional Supply Ledger',
    summary: 'Strict TypeScript domain models for multi-warehouse crate inventory and dispatch tracking.',
    provenance: 'EVIDENCE_PROVIDED',
    referenceId: 'proj_agri',
    isShareable: true,
    createdAt: '2026-10-25T11:00:00Z',
    updatedAt: '2026-10-25T11:00:00Z',
  },
  {
    id: 'ev_node_1',
    userId: DEMO_IDS.aminaUid,
    skillName: 'Node.js',
    evidenceType: 'certificate',
    title: 'Higher Diploma Module: RESTful APIs with Node.js & Express',
    summary: 'Built authenticated Express endpoints with input validation and structured JSON responses.',
    provenance: 'EVIDENCE_PROVIDED',
    referenceId: 'cred_amina_diploma',
    isShareable: true,
    createdAt: '2026-10-14T10:30:00Z',
    updatedAt: '2026-10-14T10:30:00Z',
  },
  {
    id: 'ev_sql_1',
    userId: DEMO_IDS.aminaUid,
    skillName: 'PostgreSQL / SQL',
    evidenceType: 'work_experience',
    title: 'NileCare Relational Patient Schema',
    summary: 'Designed normalized PostgreSQL tables and indexed reporting queries.',
    provenance: 'EVIDENCE_PROVIDED',
    referenceId: 'exp_1',
    isShareable: true,
    createdAt: '2026-10-26T14:00:00Z',
    updatedAt: '2026-10-26T14:00:00Z',
  },
];

export const INITIAL_SKILLS: SkillRecord[] = [
  {
    id: 'skill_js',
    userId: DEMO_IDS.aminaUid,
    name: 'JavaScript',
    level: 'advanced',
    evidenceCount: 3,
    confidenceScore: 87,
    evidenceTypes: ['certificate', 'portfolio_project', 'practical_assessment'],
    assessmentResult: '89% · Advanced Competency',
    provenance: 'ASSESSMENT_VERIFIED',
    isShareable: true,
    lastUpdated: '2026-11-01',
    createdAt: '2026-10-14T10:20:00Z',
    updatedAt: '2026-11-01T15:10:00Z',
  },
  {
    id: 'skill_react',
    userId: DEMO_IDS.aminaUid,
    name: 'React',
    level: 'intermediate',
    evidenceCount: 2,
    confidenceScore: 68,
    evidenceTypes: ['portfolio_project', 'work_experience'],
    provenance: 'EVIDENCE_PROVIDED',
    isShareable: true,
    lastUpdated: '2026-10-22',
    createdAt: '2026-10-20T12:05:00Z',
    updatedAt: '2026-10-22T09:30:00Z',
  },
  {
    id: 'skill_ts',
    userId: DEMO_IDS.aminaUid,
    name: 'TypeScript',
    level: 'intermediate',
    evidenceCount: 1,
    confidenceScore: 52,
    evidenceTypes: ['portfolio_project'],
    provenance: 'EVIDENCE_PROVIDED',
    isShareable: true,
    lastUpdated: '2026-10-25',
    createdAt: '2026-10-25T11:00:00Z',
    updatedAt: '2026-10-25T11:00:00Z',
  },
  {
    id: 'skill_node',
    userId: DEMO_IDS.aminaUid,
    name: 'Node.js',
    level: 'intermediate',
    evidenceCount: 1,
    confidenceScore: 52,
    evidenceTypes: ['certificate'],
    provenance: 'EVIDENCE_PROVIDED',
    isShareable: true,
    lastUpdated: '2026-10-14',
    createdAt: '2026-10-14T10:30:00Z',
    updatedAt: '2026-10-14T10:30:00Z',
  },
  {
    id: 'skill_sql',
    userId: DEMO_IDS.aminaUid,
    name: 'PostgreSQL / SQL',
    level: 'intermediate',
    evidenceCount: 1,
    confidenceScore: 52,
    evidenceTypes: ['work_experience'],
    provenance: 'EVIDENCE_PROVIDED',
    isShareable: true,
    lastUpdated: '2026-10-26',
    createdAt: '2026-10-26T14:00:00Z',
    updatedAt: '2026-10-26T14:00:00Z',
  },
];

export const INITIAL_ASSESSMENT_RESULTS: AssessmentResultRecord[] = [
  {
    id: 'res_js_1',
    userId: DEMO_IDS.aminaUid,
    assessmentId: 'assess_js_core',
    skillName: 'JavaScript',
    score: 89,
    competencyLevel: 'advanced',
    practicalTaskSummary:
      'Implemented AbortController timeout handling, explicit response.ok error boundaries, and bounded exponential retry logic for transient 503 responses.',
    provenance: 'ASSESSMENT_VERIFIED',
    isShareable: true,
    completedAt: '2026-11-01',
    createdAt: '2026-11-01T15:10:00Z',
    updatedAt: '2026-11-01T15:10:00Z',
  },
];

export const INITIAL_PORTFOLIO: PortfolioProjectRecord[] = [
  {
    id: 'proj_clinic',
    userId: DEMO_IDS.aminaUid,
    title: 'NileCare Community Clinic Intake Portal',
    description:
      'Tablet-first web application enabling community health reception teams to check in patients, triage appointment slots, and export daily summaries even on intermittent connectivity.',
    technologies: ['React', 'TypeScript', 'JavaScript', 'Node.js', 'PostgreSQL / SQL'],
    projectUrl: 'https://nilecare-demo.example.org',
    githubUrl: 'https://github.com/amina-deng-dev/nilecare-intake',
    screenshotUrl: ASSETS.portfolioClinic,
    role: 'Lead Junior Frontend & API Developer',
    outcome: 'Cut average patient intake check-in time by 35% across 2 partner community clinics.',
    isShareable: true,
    createdAt: '2026-10-20T12:00:00Z',
    updatedAt: '2026-10-20T12:00:00Z',
  },
  {
    id: 'proj_agri',
    userId: DEMO_IDS.aminaUid,
    title: 'AgriTrack Regional Supply & Crate Ledger',
    description:
      'Operational inventory and dispatch tracker built for regional agricultural cooperatives to log inbound harvest crates, monitor cold-chain status, and generate partner receipts.',
    technologies: ['TypeScript', 'React', 'JavaScript', 'REST API Design'],
    projectUrl: 'https://agritrack-demo.example.org',
    githubUrl: 'https://github.com/amina-deng-dev/agritrack-ledger',
    screenshotUrl: ASSETS.portfolioAgri,
    role: 'Full-Stack Developer',
    outcome: 'Digitized 1,400+ weekly crate movements and eliminated paper tally reconciliation errors.',
    isShareable: true,
    createdAt: '2026-10-25T11:00:00Z',
    updatedAt: '2026-10-25T11:00:00Z',
  },
];

export const INITIAL_REFERENCES: ReferenceRecord[] = [
  {
    id: 'ref_1',
    userId: DEMO_IDS.aminaUid,
    refereeName: 'Dr. Samuel Okello',
    role: 'Operations Director',
    organization: 'NileCare Community Health Initiative',
    contactEmail: 's.okello@nilecare-clinic.example.org',
    relationship: 'Direct Project Supervisor (2025)',
    endorsementSummary:
      'Amina delivered our clinic check-in interface reliably on tight timelines, communicated clearly with non-technical nurses, and documented her code thoroughly.',
    status: 'evidence_provided',
    createdAt: '2026-10-28T09:00:00Z',
    updatedAt: '2026-10-28T09:00:00Z',
  },
];

export const INITIAL_LEGAL_CHECKLIST: LegalChecklistItem[] = [
  {
    id: 'leg_1',
    label: 'Identity & Displacement Documentation Record Organized',
    guidance:
      'Confirm you hold valid refugee registration, asylum-seeker documentation, or national travel/identity papers required by local authorities or remote contracting platforms.',
    completed: true,
  },
  {
    id: 'leg_2',
    label: 'Local Right-to-Work / Independent Contractor Eligibility Checked',
    guidance:
      'Verify whether your current host-country status permits local employment, remote international contracting, or self-employed service invoicing.',
    completed: true,
  },
  {
    id: 'leg_3',
    label: 'Cross-Border Remote Services Agreement & Tax Residency Reviewed',
    guidance:
      'Review standard independent contractor agreement terms (IP ownership, confidentiality, dispute jurisdiction) and confirm host-country tax registration thresholds.',
    completed: false,
  },
  {
    id: 'leg_4',
    label: 'Credential Recognition / Equivalency Consultation Noted',
    guidance:
      'For regulated roles or degree equivalency, check whether host-country ministry or UNESCO/ENIC qualification assessment is needed.',
    completed: false,
  },
];

export const INITIAL_PAYMENT_PROFILE: PaymentProfileRecord = {
  id: 'pay_amina',
  userId: DEMO_IDS.aminaUid,
  preferredMethod: 'Wise International USD / Mobile Money Settlement',
  currency: 'USD',
  billingName: 'Amina Deng — Independent Software Services',
  payoutReference: 'ACCT-UG-KLA-48291 (Masked)',
  taxNote: 'Independent contractor · Host-country taxpayer registration in progress',
  status: 'ready',
  checklist: [
    { id: 'pc_1', label: 'Verified cross-border payout account or mobile money corridor', completed: true },
    { id: 'pc_2', label: 'Configured invoice billing identity & preferred settlement currency', completed: true },
    { id: 'pc_3', label: 'Confirmed host-country tax identification / withholding declaration', completed: false },
    { id: 'pc_4', label: 'Standard service invoice template tested for employer AP compliance', completed: true },
  ],
  createdAt: '2026-10-30T10:00:00Z',
  updatedAt: '2026-11-18T11:00:00Z',
};

export const INITIAL_INVOICES: InvoiceRecord[] = [
  {
    id: 'inv_101',
    userId: DEMO_IDS.aminaUid,
    invoiceNumber: 'INV-2026-0041',
    clientName: 'NileCare Community Health Initiative',
    serviceDescription: 'Clinic Intake Dashboard Milestone 2 — TypeScript Form Validation & Offline Sync',
    amount: 650,
    currency: 'USD',
    issueDate: '2026-11-01',
    dueDate: '2026-11-15',
    status: 'paid',
    createdAt: '2026-11-01T09:00:00Z',
    updatedAt: '2026-11-14T16:00:00Z',
  },
  {
    id: 'inv_102',
    userId: DEMO_IDS.aminaUid,
    invoiceNumber: 'INV-2026-0042',
    clientName: 'KaziTech Solutions',
    serviceDescription: 'Frontend Onboarding Technical Prototype & Accessibility Audit (Sprint 1)',
    amount: 920,
    currency: 'USD',
    issueDate: '2026-11-24',
    dueDate: '2026-12-08',
    status: 'sent',
    createdAt: '2026-11-24T10:00:00Z',
    updatedAt: '2026-11-24T10:00:00Z',
  },
];

export const INITIAL_OPPORTUNITIES: OpportunityRecord[] = [
  {
    id: 'opp_kazitech_jr_web',
    employerId: DEMO_IDS.employerUid,
    title: 'Junior Web Developer',
    organization: 'KaziTech Solutions',
    location: 'London / Remote (EMEA & East Africa Timezones)',
    workMode: 'remote',
    contractType: 'full_time',
    compensation: '$1,800 – $2,400 / month',
    requiredSkills: ['JavaScript', 'React', 'TypeScript', 'Node.js'],
    preferredSkills: ['PostgreSQL / SQL', 'REST API Design'],
    experienceLevel: '1–2 years project or contract experience',
    educationRequirement: 'Software diploma, degree coursework, or equivalent portfolio evidence',
    languageRequirement: 'English (Professional fluency)',
    applicationDeadline: '2026-12-20',
    description:
      'Join KaziTech Solutions’ distributed product engineering squad to build accessible web dashboards, reusable TypeScript UI components, and customer-facing REST integrations. We evaluate candidates on practical portfolio evidence and verified skills rather than traditional borders.',
    status: 'open',
    createdAt: '2026-11-18T08:30:00Z',
    updatedAt: '2026-11-22T10:00:00Z',
  },
  {
    id: 'opp_civic_frontend',
    employerId: 'emp_civic_atlas',
    title: 'Frontend Engineer (Accessibility & Data Tables)',
    organization: 'CivicAtlas Foundation',
    location: 'Berlin / Remote',
    workMode: 'remote',
    contractType: 'contract',
    compensation: '$28 – $36 / hour',
    requiredSkills: ['React', 'TypeScript', 'JavaScript'],
    preferredSkills: ['CSS / Tailwind', 'Automated Testing'],
    experienceLevel: '1+ years frontend engineering',
    educationRequirement: 'Demonstrated portfolio or technical assessment',
    languageRequirement: 'English (Conversational to Fluent)',
    applicationDeadline: '2026-12-30',
    description:
      'Support open public-health data portals with clean, WCAG AA accessible React tables, CSV exports, and responsive layouts.',
    status: 'open',
    createdAt: '2026-11-15T11:00:00Z',
    updatedAt: '2026-11-15T11:00:00Z',
  },
  {
    id: 'opp_agri_fullstack',
    employerId: 'emp_verde_ops',
    title: 'Full-Stack Logistics Software Associate',
    organization: 'VerdeChain East Africa',
    location: 'Nairobi, Kenya',
    workMode: 'hybrid',
    contractType: 'full_time',
    compensation: '$1,500 – $2,000 / month',
    requiredSkills: ['JavaScript', 'Node.js', 'PostgreSQL / SQL'],
    preferredSkills: ['React', 'TypeScript'],
    experienceLevel: '1–3 years full-stack or data systems work',
    educationRequirement: 'Diploma or university coursework in CS / Engineering',
    languageRequirement: 'English & Swahili preferred',
    applicationDeadline: '2026-12-18',
    description:
      'Maintain warehouse dispatch APIs, inventory reconciliation workflows, and field tablet dashboards across East African agricultural hubs.',
    status: 'open',
    createdAt: '2026-11-10T14:00:00Z',
    updatedAt: '2026-11-10T14:00:00Z',
  },
];

export const INITIAL_APPLICATIONS: ApplicationRecord[] = [
  {
    id: 'app_amina_kazitech',
    opportunityId: 'opp_kazitech_jr_web',
    userId: DEMO_IDS.aminaUid,
    employerId: DEMO_IDS.employerUid,
    passportId: DEMO_IDS.aminaPassportId,
    matchScore: 89,
    coverNote:
      'I am sharing my KAZI360 Work Passport (KAZI-2026-AD84) with 3 pieces of evidence behind JavaScript (89% practical assessment), React & TypeScript production apps for NileCare and AgriTrack, and full remote readiness in UTC+3.',
    status: 'shortlisted',
    createdAt: '2026-11-22T14:00:00Z',
    updatedAt: '2026-11-24T09:15:00Z',
  },
];

export const INITIAL_VERIFICATION_QUEUE: VerificationRequestRecord[] = [
  {
    id: 'vr_1',
    userId: DEMO_IDS.aminaUid,
    credentialId: 'cred_amina_diploma',
    applicantName: 'Amina Deng',
    credentialTitle: 'Higher Diploma in Software & Web Systems Engineering',
    institution: 'Kampala Digital Skills Institute',
    status: 'evidence_provided',
    reviewerNotes: 'Transcript PDF and coursework grade sheet attached; awaiting registrar confirmation code.',
    createdAt: '2026-11-12T11:30:00Z',
    updatedAt: '2026-11-12T11:30:00Z',
  },
  {
    id: 'vr_2',
    userId: DEMO_IDS.aminaUid,
    credentialId: 'cred_amina_juba',
    applicantName: 'Amina Deng',
    credentialTitle: 'BSc Computer Science — Partial Academic Transcript (Years 1–3)',
    institution: 'University of Juba',
    status: 'needs_review',
    reviewerNotes: 'AI-extracted fields populated from partial scan; flagged for manual displaced-credential bridging review.',
    createdAt: '2026-11-05T16:40:00Z',
    updatedAt: '2026-11-05T16:40:00Z',
  },
  {
    id: 'vr_3',
    userId: 'demo_tariq_almansoor',
    credentialId: 'cred_tariq_civil',
    applicantName: 'Tariq Al-Mansoor',
    credentialTitle: 'BEng Civil & Structural Engineering Certificate',
    institution: 'Aleppo Technical University',
    status: 'pending',
    reviewerNotes: 'Submitted translated degree attestation for review.',
    createdAt: '2026-11-20T09:00:00Z',
    updatedAt: '2026-11-20T09:00:00Z',
  },
  {
    id: 'vr_4',
    userId: 'demo_nadia_kamanzi',
    credentialId: 'cred_nadia_data',
    applicantName: 'Nadia Kamanzi',
    credentialTitle: 'Applied Data Analytics Professional Certificate',
    institution: 'Kigali Data Academy',
    status: 'verified',
    reviewerNotes: 'Verified against issuing academy cohort registry #KDA-2025-114.',
    createdAt: '2026-10-28T13:20:00Z',
    updatedAt: '2026-11-02T10:15:00Z',
  },
  {
    id: 'vr_5',
    userId: 'demo_yusuf_hassan',
    credentialId: 'cred_yusuf_cloud',
    applicantName: 'Yusuf Hassan',
    credentialTitle: 'Linux Systems Administration Diploma',
    institution: 'Mogadishu Polytechnic Institute',
    status: 'rejected',
    reviewerNotes: 'Uploaded scan was cropped and missing issuing seal; applicant notified to re-upload full page.',
    createdAt: '2026-11-08T15:00:00Z',
    updatedAt: '2026-11-11T17:45:00Z',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationRecord[] = [
  {
    id: 'notif_1',
    userId: DEMO_IDS.aminaUid,
    title: 'Shortlisted by KaziTech Solutions',
    body: 'KaziTech Solutions reviewed your Work Passport (KAZI-2026-AD84) for Junior Web Developer.',
    read: false,
    createdAt: '2026-11-24T09:15:00Z',
    updatedAt: '2026-11-24T09:15:00Z',
  },
  {
    id: 'notif_2',
    userId: DEMO_IDS.aminaUid,
    title: 'JavaScript Practical Assessment Recorded',
    body: 'Score 89% (Advanced Competency) linked as ASSESSMENT_VERIFIED evidence.',
    read: true,
    createdAt: '2026-11-01T15:12:00Z',
    updatedAt: '2026-11-01T15:12:00Z',
  },
];

// Additional demonstration talent profiles for Employer Talent Directory & Candidate Matching
export interface DemoCandidateSummary {
  userId: string;
  passportId: string;
  fullName: string;
  headline: string;
  location: string;
  workMode: 'remote' | 'hybrid' | 'onsite' | 'flexible';
  readinessScore: number;
  skills: Array<{ name: string; confidence: number; evidenceCount: number; provenance: SkillRecord['provenance'] }>;
  projectCount: number;
  assessmentCount: number;
  educationCount: number;
  experienceCount: number;
  languages: string[];
}

export const DEMO_OTHER_CANDIDATES: DemoCandidateSummary[] = [
  {
    userId: 'demo_nadia_kamanzi',
    passportId: 'KAZI-2026-NK19',
    fullName: 'Nadia Kamanzi',
    headline: 'Data Analyst & SQL Reporting Specialist',
    location: 'Kigali, Rwanda (Remote-Ready)',
    workMode: 'remote',
    readinessScore: 84,
    skills: [
      { name: 'PostgreSQL / SQL', confidence: 91, evidenceCount: 3, provenance: 'ASSESSMENT_VERIFIED' },
      { name: 'JavaScript', confidence: 64, evidenceCount: 2, provenance: 'EVIDENCE_PROVIDED' },
      { name: 'Data Visualization', confidence: 86, evidenceCount: 3, provenance: 'EXTERNALLY_VERIFIED' },
    ],
    projectCount: 3,
    assessmentCount: 2,
    educationCount: 2,
    experienceCount: 2,
    languages: ['English', 'French', 'Kinyarwanda'],
  },
  {
    userId: 'demo_tariq_almansoor',
    passportId: 'KAZI-2026-TM42',
    fullName: 'Tariq Al-Mansoor',
    headline: 'Backend Node.js & Cloud Infrastructure Developer',
    location: 'Amman, Jordan (Remote-Ready)',
    workMode: 'remote',
    readinessScore: 79,
    skills: [
      { name: 'Node.js', confidence: 88, evidenceCount: 3, provenance: 'ASSESSMENT_VERIFIED' },
      { name: 'TypeScript', confidence: 76, evidenceCount: 2, provenance: 'EVIDENCE_PROVIDED' },
      { name: 'PostgreSQL / SQL', confidence: 82, evidenceCount: 2, provenance: 'EVIDENCE_PROVIDED' },
      { name: 'JavaScript', confidence: 80, evidenceCount: 2, provenance: 'EVIDENCE_PROVIDED' },
    ],
    projectCount: 2,
    assessmentCount: 1,
    educationCount: 1,
    experienceCount: 3,
    languages: ['Arabic', 'English'],
  },
];

// Demonstration Impact & Admin Analytics datasets (explicitly labeled Demonstration Data in UI)
export const DEMO_IMPACT_METRICS = {
  professionalsRegistered: 428,
  skillsDocumented: 1940,
  credentialsProcessed: 612,
  opportunitiesCreated: 94,
  talentMatches: 1285,
  potentialWorkConnections: 164,
  employersActive: 47,
  assessmentsCompleted: 538,
  averageWorkReadiness: 76,
};

export const DEMO_ADMIN_MONTHLY_SERIES = [
  { month: 'Jun', passports: 42, assessments: 48, matches: 110 },
  { month: 'Jul', passports: 58, assessments: 72, matches: 165 },
  { month: 'Aug', passports: 69, assessments: 89, matches: 204 },
  { month: 'Sep', passports: 81, assessments: 102, matches: 248 },
  { month: 'Oct', passports: 86, assessments: 114, matches: 269 },
  { month: 'Nov', passports: 92, assessments: 113, matches: 289 },
];
