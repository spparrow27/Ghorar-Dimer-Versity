import type {
  BillboardItem,
  CampusConfig,
  ConfessionCategory,
  ConfessionItem,
  Department,
  DeveloperConfig,
  IdeaContributorConfig,
  RoastItem,
  WarQuestionId,
  WarTally,
} from './types';
import heroFunnyCampusImg from '../assets/images/gdv_funny_campus_hero_1798021279529.jpg';

export const ADMIN_EMAIL = 'shadow.spinner07@gmail.com';

export const DEVELOPER_TITLE_SUGGESTIONS = [
  'ভুলবশত ডেভেলপার (আসলে এ এম টি-র স্টুডেন্ট!)',
  'সুতা-কাঁটা ছেড়ে কোড-কাঁটা!',
  'সার্টিফিকেট ছাড়া ফুল-স্ট্যাক ফ্যাব্রিক ইঞ্জিনিয়ার',
  'ফিতা হাতে ওয়েবসাইট মাপার কারিগর',
  'ক্যাম্পাসের অঘোষিত আইটি মিস্ত্রি (AMT Edition)',
];

export const DEFAULT_DEVELOPER_CONFIG: DeveloperConfig = {
  sectionTitle: 'ভুলবশত ডেভেলপার (আসলে এ এম টি-র স্টুডেন্ট!)',
  name: 'মোঃ মাহমুদুল হাসান জিহাদ',
  department: 'এপ্যারেল ম্যানুফেকচার এন্ড টেকনোলজি',
  section: '২০২৪-২০২৬',
  studentId: 'AMT2502027015',
  description:
    'আমি কিন্তু কোনো সফটওয়্যার ডেভেলপার না! এ এম টি ডিপার্টমেন্টে প্যাটার্ন আর ফ্যাব্রিক পড়তে এসে কীভাবে যে এই পুরো ওয়েবসাইট বানিয়ে ফেললাম, তা আমি নিজেও জানি না। বাগ পেলে ভাববেন এটা আসলে ডিজাইনের অংশ!',
  phoneNote:
    'নাম্বার দিয়ে কী করবেন? আমি তো নিজেই কল রিসিভ করি না! (বাকি চা খাওয়ানোর অফার হলে মেইল দিন)',
  email: 'jihad27amt@gmail.com',
  socialLabel: 'ফেসবুক / প্রোফাইল লিংক',
  socialUrl: '',
  photoUrl: '/assets/aistudio/image_71c5ab19.png',
};

export const IDEA_CONTRIBUTOR: IdeaContributorConfig = {
  badge: 'আইডিয়া দাতা · Chief Idea Master',
  roleTag: 'বুদ্ধির গোডাউন (অঘোষিত সিইও!)',
  name: 'মোঃ বায়েজিদ',
  department: 'Apparel Manufacture & Technology',
  studentId: 'AMT 2502027094',
  description:
    'কোড এক লাইনও লেখেননি, কিন্তু চায়ের কাপে বসে “ভাই, এরকম একটা ফাটাফাটি ওয়েবসাইট বানা!” বলে পুরো ঝামেলাটা ডেভেলপারের ঘাড়ে চাপিয়ে দিয়েছেন! সাইট হিট হলে ৫০% ক্রেডিট ওনার, আর বাগ হলে সব দোষ ডেভেলপারের!',
  funnyNote: 'আইডিয়া চার্জ: ১ কাপ চা ও ২টা সিঙ্গারা (এখনও বকেয়া!)',
  photoUrl: '/assets/aistudio/ISEA_11178151.PNG',
};

export const HERO_DEFAULT_IMAGE = heroFunnyCampusImg;

export const DEFAULT_SITE_CONFIG: CampusConfig = {
  heroImageUrl: HERO_DEFAULT_IMAGE,
  announcement: '🎓 ভর্তি চলছে — আজীবন! বিলবোর্ড দখল ১০০% ফ্রি!',
  seeded: false,
  heroBadge: 'ভর্তি চলছে — আজীবন! · ১০০% ফ্রি',
  heroTitle: 'ঘোড়ার ডিমের ভার্সিটি!',
  heroSubtitle: 'এই ক্যাম্পাসে ডিগ্রির চেয়ে ফাঁকিবাজির মূল্য বেশি!',
  heroQuote: '“যেখানে পড়াশোনা ঐচ্ছিক, ফাঁকিবাজি বাধ্যতামূলক!”',
  warHeadline: 'কোন ডিপার্টমেন্ট আসল ক্যাম্পাস ডন?',
  warSubtext:
    'ফিতা বনাম ল্যাপটপ, চা বনাম বই — চায়ের দোকানের তর্ক শেষ করে আজই ভোটযুদ্ধে নেমে পড়ুন! যেই ডিপার্টমেন্টের নীল ভোট বেশি, ক্যাম্পাসের গর্বের ট্রফি আজ তাদের!',
  allowTakeover: true,
  allowRoasts: true,
  allowConfessions: true,
  allowWarVoting: true,
  showHallOfFame: true,
  showRoasts: true,
  showConfessions: true,
  showWar: true,
  showDeveloper: true,
  maintenanceMode: false,
  maintenanceMessage:
    'ক্যাম্পাসে এখন চা বিরতি ও জরুরি মেইনটেন্যান্স চলছে! কিছুক্ষণ পর আবার ঘুরে আসুন।',
};
export const LEGEND_IMG_ONE = '/src/assets/images/legend_student_one_1797922608090.jpg';
export const LEGEND_IMG_TWO = '/src/assets/images/legend_student_two_1797922608153.jpg';
export const LEGEND_IMG_THREE = '/src/assets/images/legend_student_three_1797922608957.jpg';
export const ROAST_IMG_CANTEEN = '/src/assets/images/roast_canteen_meme_1797922609262.jpg';

// Validation bounds synchronized verbatim with firebase-blueprint.json
export const LIMITS = {
  NICKNAME_MAX: 50,
  DEPARTMENT_MAX: 40,
  FUNNY_TITLE_MAX: 60,
  BILLBOARD_CAPTION_MAX: 240,
  ROAST_CAPTION_MAX: 280,
  COMMENT_MAX: 240,
  CONFESSION_MIN: 5,
  CONFESSION_MAX: 500,
  SOCIAL_URL_MAX: 200,
  IMAGE_URL_MAX: 160000,
  ANNOUNCEMENT_MAX: 180,
} as const;

export const DEPARTMENTS: Department[] = [
  'AMT',
  'FDT',
  'TE',
  'CSE',
  'BBA',
  'EEE',
  'English',
  'Law',
  'Architecture',
  'ME',
  'CE',
  'NAME',
  'Bangla',
  'JMS',
  'GED',
];

export const FUNNY_DEPARTMENTS: {
  code: Department;
  bnName: string;
  tagline: string;
  specialty: string;
  attendance: string;
}[] = [
  {
    code: 'AMT',
    bnName: 'এ এম টি (এপারেল ম্যানুফ্যাকচার এন্ড টেকনোলজি)',
    tagline: 'ক্যাম্পাসে সবচেয়ে বড় ফ্যাশন আর সেলাইয়ের সম্রাটরা!',
    specialty: 'প্যাটার্ন, গার্মেন্টস ফ্লোর ও চায়ের কাপে এক্সপোর্ট প্ল্যান',
    attendance: '৬৯% (ল্যাবে ফিতা হাতে)',
  },
  {
    code: 'FDT',
    bnName: 'এফ ডি টি (ফ্যাশন ডিজাইন এন্ড টেকনোলজি)',
    tagline: 'প্রতিদিনের ক্লাসটাই আমাদের জন্য র‍্যাম্প ওয়াক!',
    specialty: 'রাত জেগে স্কেচ, কাপড় কাটা আর রঙ মেলানো',
    attendance: '৭৭% (ড্রেস কোড চেক করতে)',
  },
  {
    code: 'TE',
    bnName: 'টি ই (টেক্সটাইল ইঞ্জিনিয়ারিং)',
    tagline: 'সুতা ছিঁড়ে গেলেও আমাদের বন্ধুত্ব আর ঘুম ভাঙে না!',
    specialty: 'ইয়ার্ন, ফ্যাব্রিক ও মেশিনের আওয়াজে আড্ডা দেওয়া',
    attendance: '৬৪% (ফ্যাক্টরি ভিজিট বাদে)',
  },
  {
    code: 'CSE',
    bnName: 'সিএসই (কপি-পেস্ট ও স্লিপ ইঞ্জিনিয়ারিং)',
    tagline: 'কোড চলে না, তবুও চায়ের কাপে স্টার্টআপ প্ল্যান!',
    specialty: 'Stack Overflow ও AI প্রম্পট ম্যানেজমেন্ট',
    attendance: '১২% (প্রক্সি সহ)',
  },
  {
    code: 'BBA',
    bnName: 'বিবিএ (প্রেজেন্টেশন ও স্যুট ডিপার্টমেন্ট)',
    tagline: 'পকেটে ভাঙতি নাই, কিন্তু কনফিডেন্স ১ কোটি টাকা!',
    specialty: '৫ মিনিটের প্রেজেন্টেশনে ৫০টা স্লাইড',
    attendance: '৮৮% (সেলফি তুলতে)',
  },
  {
    code: 'EEE',
    bnName: 'ইইই (কারেন্ট খাওয়া ও ল্যাব ভুক্তভোগী)',
    tagline: 'জীবনে কোনো স্পার্ক নাই, সব স্পার্ক ল্যাবের সার্কিটে!',
    specialty: 'রাত ৩টায় রিপোর্ট লেখা ও ব্রেডবোর্ড পূজা',
    attendance: '৭২% (ভয়ে ভয়ে)',
  },
  {
    code: 'English',
    bnName: 'ইংরেজি (সাহিত্য ও চা-বিলাস অনুষদ)',
    tagline: 'শেক্সপিয়রের চেয়ে ক্যান্টিনের শিঙাড়ার প্রেমে বেশি!',
    specialty: 'কবিতার লাইনে ডিপ থট দেওয়া',
    attendance: '৫৪%',
  },
  {
    code: 'Law',
    bnName: 'আইন (তর্ক ও নো-কম্প্রোমাইজ ডিপার্টমেন্ট)',
    tagline: 'স্যারকে বলো "অবজেকশন, এটা সিলেবাসে ছিল না!"',
    specialty: 'ফ্রি-তে বন্ধুদের রিলেশনশিপ কেস সলভ করা',
    attendance: '৬৩%',
  },
  {
    code: 'Architecture',
    bnName: 'আর্কিটেকচার (ঘুমহীন নিশাচর জোট)',
    tagline: 'চোখের নিচে ডার্ক সার্কেলই আমাদের আসল ডিগ্রি!',
    specialty: 'সপ্তাহে ৪ ঘণ্টা ঘুম ও মডেল গ্লু ঘ্রাণ',
    attendance: '৯১% (স্টুডিওতে বসবাস)',
  },
  {
    code: 'ME',
    bnName: 'মেকানিকাল ইঞ্জিনিয়ারিং (রেঞ্চ ও গিয়ার জোট)',
    tagline: 'সবকিছুরই মেরামত জানি, শুধু নিজের ঘুমের না!',
    specialty: 'থার্মোডায়নামিক্স দেখে দীর্ঘশ্বাস ফেলা',
    attendance: '৭৪% (ওয়ার্কশপ থেকে পালিয়ে)',
  },
  {
    code: 'CE',
    bnName: 'সিভিল ইঞ্জিনিয়ারিং (রড-সিমেন্ট ও ভবন বাহিনী)',
    tagline: 'ভবিষ্যতের ব্রিজ বানাবো, আগে ক্যান্টিনের চেয়ার ঠিক করি!',
    specialty: 'রাস্তার গর্ত আর বিল্ডিংয়ের কলাম গুনতে থাকা',
    attendance: '৭৮% (হেলমেট সেলফি সহ)',
  },
  {
    code: 'NAME',
    bnName: 'নেভাল এন্ড ম্যারিন ইঞ্জিনিয়ারিং (জাহাজ ও ঢেউ দল)',
    tagline: 'ক্লাসে না থেকেও মনে মনে সাগরে জাহাজ চালাই!',
    specialty: 'শহরের জ্যামে বসে সমুদ্রের স্বপ্ন দেখা',
    attendance: '৬৬% (জোয়ার-ভাটার হিসাব করে)',
  },
  {
    code: 'Bangla',
    bnName: 'বাংলা (কবিতা ও আড্ডা অনুষদ)',
    tagline: 'কথায় কথায় ছন্দ মিলাই, কিন্তু পরীক্ষার খাতায় খালি গল্প!',
    specialty: 'এক কাপ চায়েই উপন্যাস লিখে ফেলা',
    attendance: '৫৮% (লিটল ম্যাগাজিন আড্ডায়)',
  },
  {
    code: 'JMS',
    bnName: 'জার্নালিজম এন্ড মিডিয়া স্টাডিজ (ব্রেকিং নিউজ টিম)',
    tagline: 'ক্যাম্পাসে কে কাকে দেখছে—আমাদের কাছে সব খবর আছে!',
    specialty: 'মাইক ছাড়াই সব জায়গায় ইন্টারভিউ নেওয়া',
    attendance: '৮১% (খবর সংগ্রহ করতে)',
  },
  {
    code: 'GED',
    bnName: 'জেনারেল এডুকেশন (সবজান্তা ও অলরাউন্ডার বিভাগ)',
    tagline: 'একটু সবকিছুই পড়ি, তাই সবাইকে জ্ঞান দিতে পারি!',
    specialty: 'সবার ক্লাসেই উঁকি দিয়ে আসা',
    attendance: '৬৫% (মিশ্র অনুপাতে)',
  },
];

export const HALL_OF_FAME_CATEGORIES: {
  id: string;
  titleBn: string;
  titleEn: string;
  holder: string;
  department: Department;
  record: string;
  image: string;
  badgeCode: string;
}[] = [
  {
    id: 'backbench',
    titleBn: 'ব্যাকবেঞ্চ কিংবদন্তি',
    titleEn: 'Backbench Legend',
    holder: 'তানভীর "লাস্ট-বেঞ্চ" হাসান',
    department: 'CSE',
    record: 'এক সেমিস্টারে ১ বারও বোর্ড দেখেনি',
    image: LEGEND_IMG_ONE,
    badgeCode: 'GDV-001',
  },
  {
    id: 'canteen',
    titleBn: 'ক্যান্টিন রাজা',
    titleEn: 'Canteen King',
    holder: 'নাফিস "বাকি-খাওয়া" রহমান',
    department: 'BBA',
    record: 'মামা চা বাকির খাতায় ২ বছর ধরে টপ স্কোরার',
    image: LEGEND_IMG_THREE,
    badgeCode: 'GDV-007',
  },
  {
    id: 'fankibaz',
    titleBn: 'প্রফেশনাল ফাঁকিবাজ',
    titleEn: 'Professional Fankibaz',
    holder: 'সাদিয়া "মাইগ্রেন-সার্টিফিকেট"',
    department: 'English',
    record: 'একই দাদিকে ৪ বার অসুস্থ দেখিয়ে মিড স্কিপ',
    image: LEGEND_IMG_TWO,
    badgeCode: 'GDV-013',
  },
  {
    id: 'assign',
    titleBn: 'অ্যাসাইনমেন্ট কপি মাস্টার',
    titleEn: 'Assignment Copy Master',
    holder: 'রাকিবুল "Ctrl+C"',
    department: 'EEE',
    record: 'ফন্ট বদলানো ছাড়াই বন্ধুর নাম মুছে সাবমিট',
    image: '',
    badgeCode: 'GDV-021',
  },
  {
    id: 'crush',
    titleBn: 'ক্রাশ ম্যানেজমেন্ট এক্সপার্ট',
    titleEn: 'Crush Management Expert',
    holder: 'মেহেদী "সিন-জোনড"',
    department: 'Law',
    record: 'একসাথে ৬টা ব্যাচে হাই বলেও ব্লক না হওয়ার রেকর্ড',
    image: '',
    badgeCode: 'GDV-034',
  },
  {
    id: 'single',
    titleBn: 'অফিসিয়াল সিঙ্গেল',
    titleEn: 'Official Single',
    holder: 'অর্পণ "সিন্স-বার্থ"',
    department: 'AMT',
    record: '১৪ ফেব্রুয়ারি ক্লাস রুটিন চেক করে দিন কাটানো',
    image: '',
    badgeCode: 'GDV-042',
  },
  {
    id: 'lastnight',
    titleBn: 'লাস্ট নাইট স্টাডি চ্যাম্পিয়ন',
    titleEn: 'Last Night Study Champion',
    holder: 'তাসনিম "ওয়ান-নাইট-পিডিএফ"',
    department: 'Architecture',
    record: 'সকাল ৮টার পরীক্ষার আগে ৭:৪৫-এ সিলেবাস ওপেন',
    image: '',
    badgeCode: 'GDV-099',
  },
];

export const CONFESSION_CATEGORIES: ConfessionCategory[] = [
  'Crush Confession',
  'Friendship',
  'Campus Secrets',
  'Funny Love Stories',
  'Teacher Appreciation',
];

export const CONFESSION_CATEGORY_BN: Record<ConfessionCategory, string> = {
  'Crush Confession': 'ক্রাশ কনফেশন',
  Friendship: 'বন্ধুত্ব',
  'Campus Secrets': 'ক্যাম্পাস সিক্রেট',
  'Funny Love Stories': 'মজার প্রেমের গল্প',
  'Teacher Appreciation': 'স্যার/ম্যাম প্রশংসা',
};

export const WAR_QUESTIONS: {
  id: WarQuestionId;
  questionBn: string;
  questionEn: string;
}[] = [
  {
    id: 'laziest',
    questionBn: 'কোন ডিপার্টমেন্ট সবচেয়ে বড় আলসে?',
    questionEn: 'Which department is the laziest?',
  },
  {
    id: 'best_memes',
    questionBn: 'কোন ডিপার্টমেন্টের মিম সবচেয়ে আগুন?',
    questionEn: 'Which department has the best memes?',
  },
  {
    id: 'most_legends',
    questionBn: 'কোন ডিপার্টমেন্টে সবচেয়ে বেশি ক্যাম্পাস কিংবদন্তি?',
    questionEn: 'Which department has the most campus legends?',
  },
];

export const QUIZ_BANK: {
  question: string;
  options: { label: string; reply: string }[];
}[] = [
  {
    question: 'ক্লাসে ঘুমানোর জন্য আপনার কী যোগ্যতা আছে?',
    options: [
      { label: 'চোখ বন্ধ করলেই ঘুম', reply: 'অসাধারণ প্রতিভা! স্যার বুঝতেই পারবেন না।' },
      { label: 'Attendance দিয়ে পালিয়ে যাই', reply: 'সত্যিকারের কিংবদন্তি স্ট্র্যাটেজি!' },
      { label: 'বেঞ্চ দেখলেই ঘুম আসে', reply: 'ন্যাচারাল ক্যাম্পাস ট্যালেন্ট ডিটেক্টেড।' },
    ],
  },
  {
    question: 'আপনার CGPA কত?',
    options: [
      { label: 'শিক্ষকও জানে না', reply: 'রহস্যময় মানুষ! ভর্তি নিশ্চিত।' },
      { label: 'পাশ করলেই খুশি', reply: 'সুস্থ মানসিকতার বিরল নিদর্শন!' },
      { label: 'CGPA গোপনীয় বিষয়', reply: 'ন্যাশনাল সিকিউরিটি লেভেল প্রোটেকশন।' },
    ],
  },
  {
    question: 'ক্যাম্পাসে আপনার পরিচয় কী?',
    options: [
      { label: 'Backbench Legend', reply: 'শেষ বেঞ্চ আপনার জন্য রিজার্ভড!' },
      { label: 'Canteen VIP', reply: 'মামা আপনার জন্য আলাদা সিঙাড়া রাখবেন।' },
      { label: 'Professional Fankibaz', reply: 'ডিগ্রি পাওয়ার জন্য আপনি পুরোপুরি যোগ্য।' },
      { label: 'Campus Crush Expert', reply: 'সাবধান, রিলেশনশিপ সাবজেক্টে ফেইল করবেন না!' },
    ],
  },
  {
    question: 'পরীক্ষার আগের রাতে আপনার পরিকল্পনা কী থাকে?',
    options: [
      { label: 'পিডিএফ ডাউনলোড করে ঘুমানো', reply: 'ক্লাসিক ঘোড়ার ডিমের মেথড।' },
      { label: 'বন্ধুকে ফোন দিয়ে সাজেশন চাওয়া', reply: 'টিমওয়ার্ক ১০/১০!' },
      { label: 'হলরুমে বসেই ভাগ্য বদলানো', reply: 'আত্মবিশ্বাস এভারেস্ট সমান!' },
    ],
  },
  {
    question: 'ক্যান্টিনে বিল দেওয়ার সময় আপনি কী করেন?',
    options: [
      { label: 'হঠাৎ কল আসে বলে সরে পড়া', reply: 'অস্কার লেভেল অভিনয়!' },
      { label: 'পার্স খুঁজে পাওয়ার অভিনয়', reply: 'অত্যন্ত দক্ষ ফাঁকিবাজ।' },
      { label: 'বাকি খাতায় নাম লেখানো', reply: 'মামা আপনাকে চিনে ফেলেছেন!' },
    ],
  },
];

export const HERO_FLOATING_LABELS = [
  'No CGPA Guarantee',
  'Officially Unofficial University',
  'Campus Legends Only',
  'Attendance: Optional',
  'Future: Uncertain',
];

export const DURATION_OPTIONS: { hours: 24 | 72 | 168; label: string; note: string }[] = [
  { hours: 24, label: '২৪ ঘণ্টা (24 Hours)', note: 'ফ্রি!' },
  { hours: 72, label: '৩ দিন (3 Days)', note: 'ফ্রি!' },
  { hours: 168, label: '৭ দিন (7 Days)', note: 'একদম ফ্রি!' },
];

// Initial visual preview data shown until Firestore is seeded by admin.
// None of these pretend to be live transactions—clearly marked isDemo when not yet in Firestore.
export const DEFAULT_DEMO_BILLBOARDS: BillboardItem[] = [
  {
    id: 'demo-billboard-1',
    ownerId: 'demo-user-1',
    nickname: 'তানভীর দ্য সিঙ্গেল লর্ড',
    department: 'CSE',
    funnyTitle: 'Head of Backbench Operations',
    caption: 'সকাল ৮টার ক্লাস? আমার এলার্মও ওই সময় ঘুমিয়ে থাকে। এই ক্যাম্পাসে ডিগ্রির চেয়ে দুপুরের ভাতঘুম বেশি জরুরি!',
    imageUrl: LEGEND_IMG_ONE,
    socialUrl: '',
    durationHours: 168,
    status: 'approved',
    likesCount: 142,
    laughCount: 89,
    fireCount: 54,
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000,
    approvedAt: Date.now() - 86400000,
    expiresAt: Date.now() + 3600000 * 18 + 60000 * 32,
    isDemo: true,
  },
  {
    id: 'demo-billboard-2',
    ownerId: 'demo-user-2',
    nickname: 'তাসনিম "অ্যাসাইনমেন্ট-মামা"',
    department: 'English',
    funnyTitle: 'Queen of Last-Minute Slides',
    caption: 'বন্ধুদের নোট আর ক্যান্টিনের এক কাপ চা—এই দুইয়ের জোরে আজ পর্যন্ত ৬টা সেমিস্টার পার করে দিলাম!',
    imageUrl: LEGEND_IMG_TWO,
    socialUrl: '',
    durationHours: 72,
    status: 'approved',
    likesCount: 118,
    laughCount: 64,
    fireCount: 39,
    createdAt: Date.now() - 86400000 * 5,
    updatedAt: Date.now() - 86400000 * 4,
    approvedAt: Date.now() - 86400000 * 4,
    expiresAt: Date.now() + 3600000 * 46,
    isDemo: true,
  },
  {
    id: 'demo-billboard-3',
    ownerId: 'demo-user-3',
    nickname: 'রাফি "কোড-ফাটবে-না"',
    department: 'EEE',
    funnyTitle: 'Canteen Ambassador',
    caption: 'ব্রেডবোর্ডের চেয়ে সিঙাড়ার সস বেশি বুঝতে পারি। যে কেউ চাইলে ফ্রি-তে চা খাওয়ানোর বিনিময়ে প্রক্সি দিতে পারি!',
    imageUrl: LEGEND_IMG_THREE,
    socialUrl: '',
    durationHours: 72,
    status: 'approved',
    likesCount: 95,
    laughCount: 73,
    fireCount: 28,
    createdAt: Date.now() - 86400000 * 8,
    updatedAt: Date.now() - 86400000 * 7,
    approvedAt: Date.now() - 86400000 * 7,
    expiresAt: Date.now() + 3600000 * 11,
    isDemo: true,
  },
];

export const DEFAULT_DEMO_ROASTS: RoastItem[] = [
  {
    id: 'demo-roast-1',
    authorId: 'demo-user-1',
    authorName: 'ফাহিম (ক্লাস-ক্যাপ্টেন বিরোধী দল)',
    department: 'CSE',
    caption: 'মামা বললো "৫ মিনিটে ক্লাস শুরু হবে", এরপর ২ ঘণ্টা ধরে আমরা ক্যান্টিনে সিঙাড়া ও জাতীয় অর্থনীতি নিয়ে গবেষণা করলাম।',
    imageUrl: ROAST_IMG_CANTEEN,
    likesCount: 84,
    laughCount: 112,
    commentsCount: 2,
    createdAt: Date.now() - 3600000 * 5,
    updatedAt: Date.now() - 3600000 * 5,
    isDemo: true,
  },
  {
    id: 'demo-roast-2',
    authorId: 'demo-user-2',
    authorName: 'সাবা "ডেডলাইন-সারভাইভার"',
    department: 'BBA',
    caption: 'প্রেজেন্টেশনে আমার একমাত্র কাজ হলো স্লাইড চেঞ্জ করা আর শেষে কনফিডেন্টলি বলা: "Thank you, any questions?"',
    imageUrl: '',
    likesCount: 67,
    laughCount: 94,
    commentsCount: 1,
    createdAt: Date.now() - 3600000 * 14,
    updatedAt: Date.now() - 3600000 * 14,
    isDemo: true,
  },
];

export const DEFAULT_DEMO_CONFESSIONS: ConfessionItem[] = [
  {
    id: 'demo-conf-1',
    submitterId: 'anon',
    category: 'Crush Confession',
    content: 'লিফটের ৩ তলায় রোজ যে ছেলেটা আইডি কার্ড উল্টো করে গলায় ঝুলিয়ে দাঁড়ায়, আপনার হাসিটা সিলেবাসের চেয়েও কঠিন!',
    status: 'approved',
    likesCount: 73,
    createdAt: Date.now() - 3600000 * 6,
    updatedAt: Date.now() - 3600000 * 6,
    isDemo: true,
  },
  {
    id: 'demo-conf-2',
    submitterId: 'anon',
    category: 'Campus Secrets',
    content: 'আজ পর্যন্ত কেউ জানে না সেমিনার রুমের এসি রিমোট কে লুকিয়ে রাখে। সন্দেহটা আমাদের ব্যাচের ফাস্ট বয়ের উপর।',
    status: 'approved',
    likesCount: 51,
    createdAt: Date.now() - 3600000 * 20,
    updatedAt: Date.now() - 3600000 * 20,
    isDemo: true,
  },
  {
    id: 'demo-conf-3',
    submitterId: 'anon',
    category: 'Teacher Appreciation',
    content: 'হামিদ স্যারকে সালাম! উনিই একমাত্র শিক্ষক যিনি "ভালো করে পড়ো" না বলে সরাসরি "পরীক্ষার আগে নোটটা দেখো" বলেন।',
    status: 'approved',
    likesCount: 108,
    createdAt: Date.now() - 3600000 * 32,
    updatedAt: Date.now() - 3600000 * 32,
    isDemo: true,
  },
];

export const DEFAULT_WAR_TALLIES: Record<WarQuestionId, WarTally> = {
  laziest: {
    questionId: 'laziest',
    AMT: 0,
    FDT: 0,
    TE: 0,
    CSE: 0,
    BBA: 0,
    EEE: 0,
    English: 0,
    Law: 0,
    Architecture: 0,
    ME: 0,
    CE: 0,
    NAME: 0,
    Bangla: 0,
    JMS: 0,
    GED: 0,
    totalVotes: 0,
  },
  best_memes: {
    questionId: 'best_memes',
    AMT: 0,
    FDT: 0,
    TE: 0,
    CSE: 0,
    BBA: 0,
    EEE: 0,
    English: 0,
    Law: 0,
    Architecture: 0,
    ME: 0,
    CE: 0,
    NAME: 0,
    Bangla: 0,
    JMS: 0,
    GED: 0,
    totalVotes: 0,
  },
  most_legends: {
    questionId: 'most_legends',
    AMT: 0,
    FDT: 0,
    TE: 0,
    CSE: 0,
    BBA: 0,
    EEE: 0,
    English: 0,
    Law: 0,
    Architecture: 0,
    ME: 0,
    CE: 0,
    NAME: 0,
    Bangla: 0,
    JMS: 0,
    GED: 0,
    totalVotes: 0,
  },
};

export function formatTimeRemaining(expiresAtMs: number): string {
  const diff = Math.max(0, expiresAtMs - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  if (days > 0) {
    return `${days}d ${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
}

export function toMillis(val: unknown): number {
  if (!val) return Date.now();
  if (typeof val === 'number') return val;
  if (val instanceof Date) return val.getTime();
  if (typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export function formatDateBn(val: unknown): string {
  const ms = toMillis(val);
  try {
    return new Intl.DateTimeFormat('bn-BD', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleDateString();
  }
}
