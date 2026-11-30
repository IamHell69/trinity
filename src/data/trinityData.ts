export type PageRoute = 'home' | 'events' | 'workshops' | 'orations' | 'tedx';

export interface ScheduleSlot {
  id: string;
  itemId: string;
  title: string;
  date: string;
  dayNumber: number;
  dayLabel: string;
  time: string;
  venue: string;
  stage?: string;
}

export interface EventItem {
  id: string;
  number: string;
  name: string;
  category: string;
  summary: string;
  brochureNote?: string;
}

export interface WorkshopItem {
  id: string;
  number: string;
  name: string;
  subtitle: string;
  summary: string;
}

export interface OratorItem {
  id: string;
  name: string;
  honorific?: string;
  role: string;
  group: 'distinguished' | 'padma' | 'clinical';
  sessionTitle?: string;
}

export interface ChronicleMilestone {
  year: string;
  entity: 'LTMMC & GH' | 'TRINITY';
  title: string;
  summary: string;
  detail: string;
}

export interface FlythroughChapter {
  id: string;
  index: string;
  label: string;
  title: string;
  align: 'split' | 'left' | 'right' | 'center';
  zPos: number;
}

export const CONFERENCE_META = {
  name: 'TRINITY 2027',
  edition: '13th Edition',
  motto: 'Think · Testify · Triumph',
  dates: '1st – 6th February 2027',
  venue: 'LTMMC & GH, Sion, Mumbai',
  institution: 'Lokmanya Tilak Municipal Medical College & General Hospital, Mumbai',
  affiliation: 'Maharashtra University of Health Sciences, Nashik',
  recognition: 'National Medical Commission (NMC)',
  instagram: '@ltmmctrinity',
};

export const FLYTHROUGH_CHAPTERS: FlythroughChapter[] = [
  {
    id: 'chapter-dashboard',
    index: '01',
    label: 'Command Overview',
    title: 'TRINITY 2027 × LTMMC & GH',
    align: 'split',
    zPos: 22,
  },
  {
    id: 'chapter-trinity',
    index: '02',
    label: 'About TRINITY',
    title: 'The Six-Day Medical Colloquium',
    align: 'left',
    zPos: -8,
  },
  {
    id: 'chapter-ltmmc',
    index: '03',
    label: 'About LTMMC & GH',
    title: 'Sion Hospital Since 1947',
    align: 'right',
    zPos: -38,
  },
  {
    id: 'chapter-clinical',
    index: '04',
    label: 'Clinical & Academic Core',
    title: 'Trauma, Neonatology & Discovery',
    align: 'left',
    zPos: -68,
  },
  {
    id: 'chapter-programme',
    index: '05',
    label: 'Programme Architecture',
    title: 'Four Pillars & Six-Day Rhythm',
    align: 'right',
    zPos: -98,
  },
  {
    id: 'chapter-scale',
    index: '06',
    label: 'Scale & Partnerships',
    title: 'Outreach, Glenmark & Contacts',
    align: 'center',
    zPos: -128,
  },
];

export const TRINITY_LONGFORM = {
  tagline: 'India’s First International Medical Students’ Conference',
  lead:
    'TRINITY is the official flagship annual fest and international medical colloquium of Lokmanya Tilak Municipal Medical College & General Hospital (LTMMC & GH), Sion, Mumbai. Built on the enduring ethos “by the students, of the students, for the students,” it exists to turn textbook curiosity into clinical mastery.',
  paragraphs: [
    'What began in 2011 as a modest, single-day academic gathering inside LTMMC has evolved over twelve editions into a prestigious six-day international Medical Colloquium. Returning for its 13th Edition from 1st to 6th February 2027, TRINITY convenes undergraduate medical students, resident doctors, professors, researchers, and distinguished luminaries under one roof at Sion.',
    'Guided by its triad motto — Think. Testify. Triumph. — the conference balances scholarly rigor with practical bedside training. Delegates engage with Nobel-caliber and Padma-honored speakers during Keynote Addresses and Orations, test pre-clinical speed and clinical diagnosis in eight flagship Academic Competitions, defend original scientific inquiry in Paper, Case, and Poster arenas, and train directly on simulators in seven Hands-on Workshops.',
    'Uniting participants across MBBS, dentistry, physiotherapy, occupational therapy, and allied health disciplines from across India and abroad, TRINITY 2027 expects ~4,000 total footfall across its six days with outreach targeting ~200 medical colleges nationwide.',
  ],
  highlights: [
    { label: 'Inaugural Year', value: '2011' },
    { label: '2027 Edition', value: '13th' },
    { label: 'Format', value: '6-Day Colloquium' },
    { label: 'Expected Footfall', value: '~4,000' },
  ],
};

export const LTMMC_LONGFORM = {
  tagline: 'Lokmanya Tilak Municipal Medical College & General Hospital · Sion, Mumbai',
  lead:
    'Popularly known across Mumbai and India as Sion Hospital, LTMMC & GH is one of the nation’s premier public tertiary-care hospitals and medical teaching institutes—affiliated with the Maharashtra University of Health Sciences (MUHS), Nashik and recognized by the National Medical Commission (NMC).',
  paragraphs: [
    'Its story began in 1947, the year of India’s independence, as a modest 10-bed municipal general hospital established to serve central Mumbai’s rapidly expanding neighborhoods. In 1964, Lokmanya Tilak Municipal Medical College was formally founded—named in honor of Lokmanya Bal Gangadhar Tilak—to anchor formal undergraduate and postgraduate medical education alongside relentless clinical service.',
    'Today, managed by the Brihanmumbai Municipal Corporation (BMC), the institution operates with over 1,900+ hospital beds and treats millions of patients annually. That extraordinary clinical volume exposes ~200 annual MBBS entrants, MD/MS residents, and DM/MCh super-specialty fellows to rare pathologies, high-acuity emergencies, and real-world public health challenges.',
    'In 1989, LTMMC & GH made medical history by pioneering Asia’s first Human Milk Bank, revolutionizing neonatal survival. Globally acclaimed for excellence in Trauma Care, Neonatology, Emergency Medicine, and Disaster & Mass Casualty Management, Sion Hospital pairs high-stakes clinical action with extensive laboratories, high-tech lecture theaters, and a sprawling central medical library.',
  ],
  highlights: [
    { label: 'Hospital Founded', value: '1947 (10 Beds)' },
    { label: 'College Founded', value: '1964' },
    { label: 'Current Capacity', value: '1,900+ Beds' },
    { label: 'Landmark First', value: 'Asia’s 1st Milk Bank' },
  ],
};

export const CHRONICLE_MILESTONES: ChronicleMilestone[] = [
  {
    year: '1947',
    entity: 'LTMMC & GH',
    title: 'Sion Hospital established in Mumbai',
    summary:
      'Founded at India’s independence as a modest 10-bed general hospital serving central Mumbai.',
    detail:
      'Popularly known as Sion Hospital, it grew over decades into one of India’s busiest public tertiary care hospitals, renowned for trauma care, neonatology, emergency medicine, and disaster management.',
  },
  {
    year: '1964',
    entity: 'LTMMC & GH',
    title: 'Lokmanya Tilak Municipal Medical College founded',
    summary:
      'Established as a teaching medical college named in honor of Lokmanya Bal Gangadhar Tilak.',
    detail:
      'Affiliated with the Maharashtra University of Health Sciences (MUHS), Nashik and recognized by the NMC, LTMMC trains ~200 MBBS undergraduates annually alongside postgraduate MD/MS and super-specialty DM/MCh scholars.',
  },
  {
    year: '1989',
    entity: 'LTMMC & GH',
    title: 'Asia’s first Human Milk Bank pioneered',
    summary:
      'LTMMC & GH established Asia’s first human milk bank, transforming neonatal survival.',
    detail:
      'Alongside pioneering neonatal care, Sion Hospital remains a flagship center for mass-casualty handling, public health research, and high-volume clinical training across 1,900+ hospital beds.',
  },
  {
    year: '2011',
    entity: 'TRINITY',
    title: 'Inaugural edition of TRINITY',
    summary:
      'Launched as a one-day academic gathering with Glenmark standing beside the conference from its formative year.',
    detail:
      'Organized by students, for students, TRINITY set out to bridge classroom theory and clinical insight through scientific inquiry, debate, and hands-on medical training.',
  },
  {
    year: '2027',
    entity: 'TRINITY',
    title: '13th Edition · Six-day International Medical Colloquium',
    summary:
      'India’s first international medical students’ conference returns 1–6 February 2027 with ~4,000 expected footfall.',
    detail:
      'Spanning Keynote Orations, 8 flagship Academic Events, and 7 Hands-on Workshops across six days at LTMMC & GH, Sion, with outreach across ~200 medical colleges.',
  },
];

export const PROGRAMME_PILLARS = [
  {
    id: 'orations',
    route: 'orations' as PageRoute,
    title: 'Keynote Addresses & Orations',
    description:
      'Delivered by distinguished luminaries, physician-scientists, and public health leaders from across India.',
    actionLabel: 'Explore Orations',
  },
  {
    id: 'events',
    route: 'events' as PageRoute,
    title: 'Academic Competitions',
    description:
      'Eight competitive arenas testing clinical reasoning, pre-clinical speed, debate, and diagnostic acuity.',
    actionLabel: 'View Events',
  },
  {
    id: 'workshops',
    route: 'workshops' as PageRoute,
    title: 'Hands-on Workshops',
    description:
      'Seven practical training modules in suturing, BLS, pediatric emergencies, GI endoscopy, orthopedics, and radiology.',
    actionLabel: 'Browse Workshops',
  },
  {
    id: 'research',
    route: 'events' as PageRoute,
    title: 'Research Presentations',
    description:
      'Case, Paper, and Poster platforms where medical students defend original scholarship and clinical enigmas.',
    actionLabel: 'See Research Events',
  },
];

export const EVENTS_LIST: EventItem[] = [
  {
    id: 'symposium',
    number: '01',
    name: 'Symposium',
    category: 'Intercollege Academic Forum',
    summary:
      'An elite intercollege symposium where brilliant minds converge to showcase innovation, debate ideas, and compete intellectually—celebrating academic excellence, creative discourse, and the spirit of scholarly rivalry across diverse disciplines.',
  },
  {
    id: 'genxys',
    number: '02',
    name: 'Genxys',
    category: 'Doctor–Student Debate',
    summary:
      'Genxys is a dynamic doctor–student debate where sharp minds engage in spirited discourse on abstract themes, blending logic, perspective, and medical insight to ignite thought-provoking conversations beyond the conventional.',
  },
  {
    id: 'diagknows',
    number: '03',
    name: 'Diagknows',
    category: 'Clinical Diagnostic Challenge',
    summary:
      'Designed to probe the diagnostic intellect of emerging medical minds, Diagknows challenges participants to harness their clinical insight and reasoning to unravel complex cases and arrive at accurate diagnoses.',
  },
  {
    id: 'incepto',
    number: '04',
    name: 'Incepto',
    category: 'Pre-Clinical Quiz',
    summary:
      'Incepto offers budding medicos a high-stakes arena to showcase their mastery of pre-clinical sciences—challenging their knowledge, precision, and speed against the relentless ticking of time.',
  },
  {
    id: 'case-presentation',
    number: '05',
    name: 'Case Presentation',
    category: 'Clinical Research & Storytelling',
    summary:
      'A prestigious platform where clinical curiosity meets analytical precision—this case presentation competition challenges participants to unravel real-life medical enigmas, showcasing diagnostic insight, evidence-based reasoning, and the art of clinical storytelling.',
  },
  {
    id: 'paper-presentation',
    number: '06',
    name: 'Paper Presentation',
    category: 'Original Research',
    summary:
      'An intellectual showcase where innovation meets articulation—this paper presentation competition invites scholars to unveil groundbreaking ideas, defend their research, and captivate minds through eloquence, evidence, and the power of academic expression.',
  },
  {
    id: 'poster-presentation',
    number: '07',
    name: 'Poster Presentation',
    category: 'Visual Scholarship',
    summary:
      'A vibrant arena of visual scholarship, the poster presentation competition invites creative thinkers to distill complex concepts into compelling visuals—merging art, science, and storytelling to inspire dialogue and discovery.',
  },
  {
    id: 'panel-discussion',
    number: '08',
    name: 'Panel Discussion & Field Visit',
    category: 'Colloquium & Partner Showcase',
    summary:
      'Featuring cross-disciplinary Panel Discussions alongside an institutional Field Visit hosted in partnership with long-standing collaborator Glenmark (x LTMMC), connecting students with real-world clinical and pharmaceutical practice.',
    brochureNote:
      'Listed on page 15 of the TRINITY 2027 brochure alongside Glenmark x LTMMC.',
  },
];

export const EVENT_SCHEDULE: ScheduleSlot[] = [
  {
    id: 'ev-slot-1',
    itemId: 'incepto',
    title: 'Incepto — Prelims & Finals',
    date: '2027-02-01',
    dayNumber: 1,
    dayLabel: 'Mon, Feb 1',
    time: '10:30 – 13:30 IST',
    venue: 'LTMMC Lecture Hall 1',
    stage: 'Day 1',
  },
  {
    id: 'ev-slot-2',
    itemId: 'poster-presentation',
    title: 'Poster Presentation Exhibition',
    date: '2027-02-02',
    dayNumber: 2,
    dayLabel: 'Tue, Feb 2',
    time: '09:30 – 13:00 IST',
    venue: 'Central Foyer & Gallery',
    stage: 'Day 2',
  },
  {
    id: 'ev-slot-3',
    itemId: 'diagknows',
    title: 'Diagknows — Clinical Rounds',
    date: '2027-02-02',
    dayNumber: 2,
    dayLabel: 'Tue, Feb 2',
    time: '14:00 – 17:00 IST',
    venue: 'LTMMC Auditorium',
    stage: 'Day 2',
  },
  {
    id: 'ev-slot-4',
    itemId: 'paper-presentation',
    title: 'Paper Presentation',
    date: '2027-02-03',
    dayNumber: 3,
    dayLabel: 'Wed, Feb 3',
    time: '10:00 – 13:30 IST',
    venue: 'Academic Seminar Hall',
    stage: 'Day 3',
  },
  {
    id: 'ev-slot-5',
    itemId: 'genxys',
    title: 'Genxys — Doctor–Student Debate',
    date: '2027-02-04',
    dayNumber: 4,
    dayLabel: 'Thu, Feb 4',
    time: '14:30 – 17:30 IST',
    venue: 'LTMMC Main Auditorium',
    stage: 'Day 4',
  },
  {
    id: 'ev-slot-6',
    itemId: 'case-presentation',
    title: 'Case Presentation Finals',
    date: '2027-02-05',
    dayNumber: 5,
    dayLabel: 'Fri, Feb 5',
    time: '09:30 – 13:00 IST',
    venue: 'LTMMC Lecture Hall 2',
    stage: 'Day 5',
  },
  {
    id: 'ev-slot-7',
    itemId: 'panel-discussion',
    title: 'Field Visit & Panel Discussion (x LTMMC)',
    date: '2027-02-05',
    dayNumber: 5,
    dayLabel: 'Fri, Feb 5',
    time: '14:00 – 17:00 IST',
    venue: 'Sion Campus & Partner Site',
    stage: 'Day 5',
  },
  {
    id: 'ev-slot-8',
    itemId: 'symposium',
    title: 'Symposium — Grand Colloquium',
    date: '2027-02-06',
    dayNumber: 6,
    dayLabel: 'Sat, Feb 6',
    time: '10:00 – 13:30 IST',
    venue: 'LTMMC Main Auditorium',
    stage: 'Day 6',
  },
];

export const WORKSHOPS_LIST: WorkshopItem[] = [
  {
    id: 'stitch-the-glitch',
    number: '01',
    name: 'Stitch the Glitch',
    subtitle: 'Suturing',
    summary:
      'The art of surgical finesse in a meticulously designed suturing workshop, where medical undergraduates refine dexterity through guided practice, precision techniques, and immersive, hands-on experience under expert clinical mentorship.',
  },
  {
    id: 'criticare',
    number: '02',
    name: 'Criticare',
    subtitle: 'Pediatric Emergency',
    summary:
      'Hands-on paediatric emergency workshop where undergraduate minds are ignited through interactive simulations, expert-led sessions, and real-world case challenges—cultivating confidence, precision, and life saving clinical acumen.',
  },
  {
    id: 'to-the-rescue',
    number: '03',
    name: 'To the Rescue',
    subtitle: 'Basic Life Support',
    summary:
      'Transformative CPR and Basic Life Support workshop where undergraduates master life saving techniques through expert instruction, realistic simulations, and confidence-building emergency response training.',
  },
  {
    id: 'enterocam',
    number: '04',
    name: 'Enterocam',
    subtitle: 'GI Endoscopy',
    summary:
      'Cutting-edge mock endoscopy workshop where undergraduates explore the art of minimally invasive diagnostics through guided simulations, expert mentorship, and hands-on experience with advanced endoscopic techniques.',
  },
  {
    id: 'psychology-relationships',
    number: '05',
    name: 'Psychology of Human Relationships',
    subtitle: 'Clinical Communication & Empathy',
    summary:
      'The intricate world of psychology and human relationships through an enriching workshop designed for medical undergraduates, blending theory, empathy-building, and interactive discussions to foster emotionally intelligent future healthcare professionals.',
  },
  {
    id: 'swift-fix',
    number: '06',
    name: 'Swift Fix',
    subtitle: 'Fracture Repair',
    summary:
      'Hands-on training session focused on the principles and techniques of managing bone fractures. Learn fracture classification, fixation methods, and use of orthopedic instruments, guided by expert faculty.',
  },
  {
    id: 'radio-logic',
    number: '07',
    name: 'Radio Logic',
    subtitle: 'Radiology',
    summary:
      'Discover the evolving realm of Interventional Radiology through our dynamic workshop—where advanced techniques meet targeted therapy, inspiring medical students to explore image-guided, minimally invasive procedures with clarity and confidence.',
  },
];

export const WORKSHOP_SCHEDULE: ScheduleSlot[] = [
  {
    id: 'ws-slot-1',
    itemId: 'to-the-rescue',
    title: 'To the Rescue: Basic Life Support',
    date: '2027-02-01',
    dayNumber: 1,
    dayLabel: 'Mon, Feb 1',
    time: '09:00 – 12:30 IST',
    venue: 'Skills & Simulation Lab',
    stage: 'Day 1',
  },
  {
    id: 'ws-slot-2',
    itemId: 'stitch-the-glitch',
    title: 'Stitch the Glitch: Suturing',
    date: '2027-02-02',
    dayNumber: 2,
    dayLabel: 'Tue, Feb 2',
    time: '09:30 – 13:00 IST',
    venue: 'Surgical Skills Hall',
    stage: 'Day 2',
  },
  {
    id: 'ws-slot-3',
    itemId: 'criticare',
    title: 'Criticare: Pediatric Emergency',
    date: '2027-02-03',
    dayNumber: 3,
    dayLabel: 'Wed, Feb 3',
    time: '09:30 – 13:00 IST',
    venue: 'Pediatrics Simulation Suite',
    stage: 'Day 3',
  },
  {
    id: 'ws-slot-4',
    itemId: 'enterocam',
    title: 'Enterocam: GI Endoscopy',
    date: '2027-02-03',
    dayNumber: 3,
    dayLabel: 'Wed, Feb 3',
    time: '14:00 – 17:00 IST',
    venue: 'Endoscopy Training Bay',
    stage: 'Day 3',
  },
  {
    id: 'ws-slot-5',
    itemId: 'psychology-relationships',
    title: 'Psychology of Human Relationships',
    date: '2027-02-04',
    dayNumber: 4,
    dayLabel: 'Thu, Feb 4',
    time: '10:00 – 13:00 IST',
    venue: 'LTMMC Seminar Room A',
    stage: 'Day 4',
  },
  {
    id: 'ws-slot-6',
    itemId: 'swift-fix',
    title: 'Swift Fix: Fracture Repair',
    date: '2027-02-05',
    dayNumber: 5,
    dayLabel: 'Fri, Feb 5',
    time: '09:30 – 13:00 IST',
    venue: 'Orthopedics Workshop Lab',
    stage: 'Day 5',
  },
  {
    id: 'ws-slot-7',
    itemId: 'radio-logic',
    title: 'Radio Logic: Radiology',
    date: '2027-02-06',
    dayNumber: 6,
    dayLabel: 'Sat, Feb 6',
    time: '09:30 – 12:30 IST',
    venue: 'Interventional Radiology Suite',
    stage: 'Day 6',
  },
];

export const ORATORS_LIST: OratorItem[] = [
  {
    id: 'apj-kalam',
    name: 'Dr. A. P. J. Abdul Kalam',
    honorific: 'Former President of India · 1931–2015',
    role: 'A visionary statesman, pioneering scientist and revered architect of India’s aerospace programme and India’s renaissance.',
    group: 'distinguished',
  },
  {
    id: 'prakash-amte',
    name: 'Dr. Prakash Baba Amte',
    honorific: 'Humanitarian & Healer',
    role: 'A humanitarian, visionary, selfless healer and a beacon of compassion, empowering tribal lives through his relentless service.',
    group: 'distinguished',
  },
  {
    id: 'farokh-udwadia',
    name: 'Dr. Farokh Udwadia',
    honorific: 'Padma Bhushan',
    role: 'Indian Physician and Author.',
    group: 'padma',
  },
  {
    id: 'nandkishore-laud',
    name: 'Dr. Nandkishore S. Laud',
    honorific: 'Padma Bhushan',
    role: 'Orthopedic Surgeon with pioneering contributions to Joint Replacement Surgery.',
    group: 'padma',
  },
  {
    id: 'raman-gangakhedkar',
    name: 'Dr. Raman Gangakhedkar',
    honorific: 'Padma Shri',
    role: 'Head Scientist of Epidemiology and Communicable Diseases at the Indian Council of Medical Research.',
    group: 'padma',
  },
  {
    id: 'ramakant-deshpande',
    name: 'Dr. Ramakant Deshpande',
    honorific: 'Padma Shri',
    role: 'Pioneer of Thoracoscopic Surgery at the Tata Memorial Hospital.',
    group: 'padma',
  },
  {
    id: 'swati-piramal',
    name: 'Dr. Swati Piramal',
    honorific: 'Padma Shri',
    role: 'Scientist, Alumnus of Harvard School of Public Health.',
    group: 'padma',
  },
  {
    id: 'ashwin-mehta',
    name: 'Dr. Ashwin Mehta',
    honorific: 'Padma Shri',
    role: 'Director of Cardiology Department at Jaslok Hospital, Mumbai.',
    group: 'padma',
  },
  {
    id: 'bhimsen-singhal',
    name: 'Dr. Bhimsen Singhal',
    honorific: 'Padma Shri',
    role: 'Director of Neurology at Bombay Hospital Institute of Medical Sciences, Mumbai.',
    group: 'padma',
  },
  {
    id: 'keiki-mehta',
    name: 'Dr. Keiki Mehta',
    honorific: 'Padma Shri',
    role: 'Father of Phacoemulsification in India.',
    group: 'padma',
  },
  {
    id: 'alaka-deshpande',
    name: 'Dr. Alaka Deshpande',
    honorific: 'Padma Shri',
    role: 'Doctor and Social Worker, known for her work towards AIDS patients.',
    group: 'padma',
  },
  {
    id: 'rajendra-badwe',
    name: 'Dr. Rajendra Badwe',
    honorific: 'Padma Shri',
    role: 'Former Director of Tata Memorial Centre.',
    group: 'padma',
  },
  {
    id: 'himmatrao-bawaskar',
    name: 'Dr. Himmatrao Bawaskar',
    honorific: 'Padma Shri',
    role: 'Renowned for groundbreaking research on treatment for scorpion stings.',
    group: 'clinical',
  },
  {
    id: 'surendra-poonia',
    name: 'Major Dr. Surendra Poonia',
    honorific: 'Former Special Forces Officer',
    role: 'International Award-Winning Sportsman, Limca Book Record Holder, and Former Special Forces Officer of the Indian Army.',
    group: 'clinical',
  },
  {
    id: 'zarir-udwadia',
    name: 'Dr. Zarir Udwadia',
    honorific: 'Pulmonologist & Researcher',
    role: 'Indian Pulmonologist and Researcher, known for his work on Drug-Resistant Tuberculosis.',
    group: 'clinical',
  },
  {
    id: 'rajeev-sivasankar',
    name: 'Surg. Capt. Rajeev Sivasankar',
    honorific: 'AFMC Alumnus',
    role: 'Neuro & Vascular Interventional Radiology Specialist.',
    group: 'clinical',
  },
  {
    id: 'taru-jindal',
    name: 'Dr. Taru Jindal',
    honorific: 'Maternal & Child Health',
    role: 'Known for her dedicated work in improving Maternal and Child Healthcare.',
    group: 'clinical',
  },
  {
    id: 'madhubala-joshi',
    name: 'Dr. Madhubala Joshi',
    honorific: 'Anesthetist & Researcher',
    role: 'Anesthetist and Researcher, participant in the Indian Scientific Expedition to Antarctica.',
    group: 'clinical',
  },
];

export const ORATION_SCHEDULE: ScheduleSlot[] = [
  {
    id: 'or-slot-1',
    itemId: 'apj-kalam',
    title: 'Inaugural Keynote Address & Lamp Lighting',
    date: '2027-02-01',
    dayNumber: 1,
    dayLabel: 'Mon, Feb 1',
    time: '09:30 – 11:00 IST',
    venue: 'LTMMC Main Auditorium',
    stage: 'Opening Oration',
  },
  {
    id: 'or-slot-2',
    itemId: 'prakash-amte',
    title: 'Humanitarian Medicine & Rural Health Oration',
    date: '2027-02-02',
    dayNumber: 2,
    dayLabel: 'Tue, Feb 2',
    time: '11:30 – 13:00 IST',
    venue: 'LTMMC Main Auditorium',
    stage: 'Day 2 Keynote',
  },
  {
    id: 'or-slot-3',
    itemId: 'farokh-udwadia',
    title: 'Clinical Mastery & Physician Humanities Oration',
    date: '2027-02-03',
    dayNumber: 3,
    dayLabel: 'Wed, Feb 3',
    time: '15:00 – 16:30 IST',
    venue: 'LTMMC Main Auditorium',
    stage: 'Day 3 Keynote',
  },
  {
    id: 'or-slot-4',
    itemId: 'raman-gangakhedkar',
    title: 'Public Health, Epidemiology & Research Oration',
    date: '2027-02-04',
    dayNumber: 4,
    dayLabel: 'Thu, Feb 4',
    time: '11:00 – 12:30 IST',
    venue: 'LTMMC Main Auditorium',
    stage: 'Day 4 Keynote',
  },
  {
    id: 'or-slot-5',
    itemId: 'zarir-udwadia',
    title: 'Frontier Research & Critical Care Address',
    date: '2027-02-05',
    dayNumber: 5,
    dayLabel: 'Fri, Feb 5',
    time: '15:30 – 17:00 IST',
    venue: 'LTMMC Main Auditorium',
    stage: 'Day 5 Keynote',
  },
  {
    id: 'or-slot-6',
    itemId: 'rajendra-badwe',
    title: 'Valedictory Oration & Colloquium Closing',
    date: '2027-02-06',
    dayNumber: 6,
    dayLabel: 'Sat, Feb 6',
    time: '16:00 – 18:00 IST',
    venue: 'LTMMC Main Auditorium',
    stage: 'Valedictory',
  },
];

export const SCALE_STATS = {
  expectedFootfall2027: '~4,000',
  previousFootfall: '~3,000',
  collegesOutreach: '~200',
  footfallIncludes: [
    'Undergraduate medical students',
    'Resident doctors',
    'Professors',
    'Guests',
    'Workshop participants',
    'Participants from other colleges',
    'Other event attendees',
  ],
  disclaimer:
    'All figures are approximate. Footfall reflects total attendance across the event, not unique individuals. The college figure is an outreach target, not confirmed attendance.',
};

export const PARTNERSHIP_BENEFITS = [
  'Brand Visibility across agreed event assets',
  'Educational & Community Impact in medical education',
  'On-Ground Presence & Brand Activation at high-footfall venues',
  'Digital & Social Visibility across @ltmmctrinity channels',
  'Audience Engagement with the LTMMC & GH ecosystem',
  'Event Integration in selected academic events & workshops',
];

export const PR_CONTACTS = [
  { name: 'Vedant Chavan', phone: '+91 99704 99809' },
  { name: 'Mohit Lokhande', phone: '+91 89563 35543' },
  { name: 'Meet Narkhede', phone: '+91 93724 22052' },
];
