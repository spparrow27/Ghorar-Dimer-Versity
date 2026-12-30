export type Department =
  | 'AMT'
  | 'FDT'
  | 'TE'
  | 'CSE'
  | 'BBA'
  | 'EEE'
  | 'English'
  | 'Law'
  | 'Architecture'
  | 'ME'
  | 'CE'
  | 'NAME'
  | 'Bangla'
  | 'JMS'
  | 'GED';

export type WarQuestionId = 'laziest' | 'best_memes' | 'most_legends';

export type ContentStatus = 'pending' | 'approved' | 'rejected';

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

export const WAR_QUESTIONS: { id: WarQuestionId; label: string }[] = [
  { id: 'laziest', label: 'সবচেয়ে বড় আলসে ডিপার্টমেন্ট' },
  { id: 'best_memes', label: 'সেরা মিম বানায় কোন ডিপার্টমেন্ট' },
  { id: 'most_legends', label: 'সবচেয়ে বেশি কিংবদন্তি' },
];

export const DEFAULT_WAR_TALLIES: Record<WarQuestionId, Record<Department, number> & { totalVotes: number }> = {
  laziest: {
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

export interface RegisteredUserDoc {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  nickname?: string;
  department?: string;
  campusTitle?: string;
  username?: string;
  phone?: string;
  updatedAt?: unknown;
}

export interface BillboardDoc {
  id: string;
  ownerId: string;
  nickname: string;
  department: string;
  funnyTitle: string;
  caption: string;
  imageUrl: string;
  socialUrl: string;
  durationHours: number;
  status: ContentStatus;
  likesCount: number;
  laughCount: number;
  fireCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  approvedAt?: unknown;
}

export interface RoastDoc {
  id: string;
  authorId: string;
  authorName: string;
  department: string;
  caption: string;
  imageUrl: string;
  likesCount: number;
  laughCount: number;
  commentsCount: number;
  createdAt?: unknown;
}

export interface ConfessionDoc {
  id: string;
  submitterId: string;
  category: string;
  content: string;
  status: ContentStatus;
  likesCount: number;
  createdAt?: unknown;
}

export interface WarTallyDoc {
  id: WarQuestionId;
  questionId: WarQuestionId;
  totalVotes: number;
  [dept: string]: unknown;
}

export interface CampusConfigDoc {
  heroImageUrl: string;
  announcement: string;
  seeded: boolean;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroQuote: string;
  warHeadline: string;
  warSubtext: string;
  allowTakeover: boolean;
  allowRoasts: boolean;
  allowConfessions: boolean;
  allowWarVoting: boolean;
  showHallOfFame: boolean;
  showRoasts: boolean;
  showConfessions: boolean;
  showWar: boolean;
  showDeveloper: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

export const DEFAULT_SITE_CONFIG_FIELDS = {
  announcement: '🎓 ভর্তি চলছে — আজীবন! বিলবোর্ড দখল ১০০% ফ্রি!',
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

export interface DeveloperConfigDoc {
  sectionTitle: string;
  name: string;
  department: string;
  section: string;
  studentId: string;
  description: string;
  phoneNote: string;
  email: string;
  socialLabel: string;
  socialUrl: string;
  photoUrl: string;
}

export interface IdeaContributorConfigDoc {
  badge: string;
  roleTag: string;
  name: string;
  department: string;
  studentId: string;
  description: string;
  funnyNote: string;
  photoUrl: string;
}

export const DEVELOPER_TITLE_SUGGESTIONS = [
  'ভুলবশত ডেভেলপার (আসলে এ এম টি-র স্টুডেন্ট!)',
  'সুতা-কাঁটা ছেড়ে কোড-কাঁটা!',
  'সার্টিফিকেট ছাড়া ফুল-স্ট্যাক ফ্যাব্রিক ইঞ্জিনিয়ার',
  'ফিতা হাতে ওয়েবসাইট মাপার কারিগর',
  'ক্যাম্পাসের অঘোষিত আইটি মিস্ত্রি (AMT Edition)',
];

export const DEFAULT_DEVELOPER_CONFIG: DeveloperConfigDoc = {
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

export const DEFAULT_IDEA_CONTRIBUTOR: IdeaContributorConfigDoc = {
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
