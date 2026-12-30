import type { Timestamp } from 'firebase/firestore';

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

export type BillboardStatus = 'pending' | 'approved' | 'rejected';

export type BillboardReactionType = 'like' | 'laugh' | 'fire';

export interface BillboardItem {
  id: string;
  ownerId: string;
  nickname: string;
  department: string;
  funnyTitle: string;
  caption: string;
  imageUrl: string;
  socialUrl: string;
  durationHours: 24 | 72 | 168;
  status: BillboardStatus;
  likesCount: number;
  laughCount: number;
  fireCount: number;
  createdAt: Timestamp | Date | number;
  updatedAt: Timestamp | Date | number;
  approvedAt?: Timestamp | Date | number | null;
  expiresAt?: Timestamp | Date | number | null;
  isDemo?: boolean;
}

export interface RoastItem {
  id: string;
  authorId: string;
  authorName: string;
  department: string;
  caption: string;
  imageUrl: string;
  likesCount: number;
  laughCount: number;
  commentsCount: number;
  createdAt: Timestamp | Date | number;
  updatedAt: Timestamp | Date | number;
  isDemo?: boolean;
}

export interface RoastComment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: Timestamp | Date | number;
}

export type ConfessionCategory =
  | 'Crush Confession'
  | 'Friendship'
  | 'Campus Secrets'
  | 'Funny Love Stories'
  | 'Teacher Appreciation';

export interface ConfessionItem {
  id: string;
  submitterId: string;
  category: ConfessionCategory;
  content: string;
  status: BillboardStatus;
  likesCount: number;
  createdAt: Timestamp | Date | number;
  updatedAt: Timestamp | Date | number;
  isDemo?: boolean;
}

export type WarQuestionId = 'laziest' | 'best_memes' | 'most_legends';

export interface WarTally {
  questionId: WarQuestionId;
  AMT?: number;
  FDT?: number;
  TE?: number;
  CSE: number;
  BBA: number;
  EEE: number;
  English: number;
  Law: number;
  Pharmacy?: number;
  Architecture: number;
  ME?: number;
  CE?: number;
  NAME?: number;
  Bangla?: number;
  JMS?: number;
  GED?: number;
  totalVotes: number;
  updatedAt?: Timestamp | Date | number;
}

export interface CampusConfig {
  heroImageUrl: string;
  announcement: string;
  seeded: boolean;
  heroBadge?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroQuote?: string;
  warHeadline?: string;
  warSubtext?: string;
  allowTakeover?: boolean;
  allowRoasts?: boolean;
  allowConfessions?: boolean;
  allowWarVoting?: boolean;
  showHallOfFame?: boolean;
  showRoasts?: boolean;
  showConfessions?: boolean;
  showWar?: boolean;
  showDeveloper?: boolean;
  maintenanceMode?: boolean;
  maintenanceMessage?: string;
  updatedAt?: Timestamp | Date | number;
}

export interface DeveloperConfig {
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
  updatedAt?: Timestamp | Date | number;
}

export interface IdeaContributorConfig {
  badge: string;
  roleTag: string;
  name: string;
  department: string;
  studentId: string;
  description: string;
  funnyNote: string;
  photoUrl: string;
  updatedAt?: Timestamp | Date | number;
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'error';
}
