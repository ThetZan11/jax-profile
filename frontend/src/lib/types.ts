export interface SiteContent {
  id: number;
  seoTitle: string;
  seoDescription: string;

  eyebrow: string;
  greeting: string;
  displayName: string;
  taglineLine1: string;
  taglineLine2: string;
  photoCaption: string;
  showPhotoCaption: boolean;
  profilePhotoPath: string;
  heroPrimaryCtaLabel: string;
  heroSecondaryCtaLabel: string;
  heroScrollLabel: string;

  showAbout: boolean;
  aboutEyebrow: string;
  aboutHeading: string;
  aboutText: string;
  resumeLabel: string;
  resumeUrl: string;

  showSkills: boolean;
  skillsEyebrow: string;
  skillsHeading: string;
  showSoftware: boolean;
  softwareHeading: string;

  showProjects: boolean;
  projectsEyebrow: string;
  projectsHeading: string;
  projectLinkLabel: string;

  showContact: boolean;
  contactEyebrow: string;
  contactHeading: string;
  contactIntro: string;
  email: string;
  instagram: string;
  phoneDisplay: string;
  phoneLink: string;
  showQrCard: boolean;
  qrImagePath: string;
  qrCaption: string;

  footerText: string;

  headingFont: string;
  bodyFont: string;
  defaultTheme: "light" | "dark" | "system";
  updatedAt: string;
}

export interface Skill {
  id: string;
  name: string;
  icon: string;
  description: string;
  visible: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface SoftwareTool {
  id: string;
  name: string;
  logoPath: string;
  visible: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  link: string;
  imagePath: string;
  visible: boolean;
  sortOrder: number;
  clicks?: number;
  createdAt: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  visible: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface PortfolioData {
  content: SiteContent;
  skills: Skill[];
  software: SoftwareTool[];
  projects: Project[];
  socials: SocialLink[];
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface SiteStats {
  visitsTotal: number;
  visitorsTotal: number;
  visits7d: number;
  visitors7d: number;
  visitsToday: number;
  clicksTotal: number;
  unreadMessages: number;
  totalMessages: number;
  skillsCount: number;
  softwareCount: number;
  projectsCount: number;
  daily: { day: string; visits: number; visitors: number }[];
  projectClicks: {
    projectId: string;
    title: string;
    visible: boolean;
    clicks: number;
  }[];
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  lastLoginAt: string | null;
}

export interface UploadedMediaItem {
  name: string;
  path: string;
  size: number;
  updatedAt: string;
}
