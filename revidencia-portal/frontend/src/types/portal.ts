export type Role = 'ADMIN' | 'EDITOR' | 'COLUMNIST';

export type ArticleStatus = 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  specialty?: string;
  bio?: string;
  orcid?: string;
}

export interface Article {
  id: number;
  title: string;
  slug: string;
  category: string;
  markdownContent: string;
  sanitizedHtml: string;
  excerpt: string;
  wordCount: number;
  readingTimeMinutes: number;
  referencesText?: string;
  status: ArticleStatus;
  author: User;
  createdAt: string;
  publishedAt?: string;
}

export interface CollaborationProposal {
  id?: number;
  fullName: string;
  email: string;
  institution: string;
  areaOfExpertise: string;
  proposalSummary: string;
  submittedAt?: string;
}
