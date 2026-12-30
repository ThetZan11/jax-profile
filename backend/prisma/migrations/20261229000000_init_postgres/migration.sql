-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "admin_users" (
    "id" VARCHAR(191) NOT NULL,
    "email" VARCHAR(191) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "role" VARCHAR(32) NOT NULL DEFAULT 'admin',
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_content" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "seoTitle" VARCHAR(200) NOT NULL DEFAULT 'Zayyar Ye Yint — Content Creator Portfolio',
    "seoDescription" TEXT NOT NULL DEFAULT '',
    "eyebrow" VARCHAR(200) NOT NULL DEFAULT 'Content Creator · Video Editor · Designer',
    "greeting" VARCHAR(100) NOT NULL DEFAULT 'Hi, I’m',
    "displayName" VARCHAR(120) NOT NULL DEFAULT 'Zayyar',
    "taglineLine1" VARCHAR(255) NOT NULL DEFAULT 'Turning ideas into visuals.',
    "taglineLine2" VARCHAR(255) NOT NULL DEFAULT 'And visuals into stories.',
    "photoCaption" VARCHAR(255) NOT NULL DEFAULT 'A creative mind. A storyteller at heart.',
    "profilePhotoPath" VARCHAR(500) NOT NULL DEFAULT '',
    "heroPrimaryCtaLabel" VARCHAR(80) NOT NULL DEFAULT 'Email Me',
    "heroSecondaryCtaLabel" VARCHAR(80) NOT NULL DEFAULT 'Send a Message',
    "heroScrollLabel" VARCHAR(80) NOT NULL DEFAULT 'Explore my work',
    "showAbout" BOOLEAN NOT NULL DEFAULT true,
    "aboutEyebrow" VARCHAR(200) NOT NULL DEFAULT '01 / The person behind the pixels',
    "aboutHeading" VARCHAR(120) NOT NULL DEFAULT 'About Me',
    "aboutText" TEXT NOT NULL DEFAULT '',
    "resumeLabel" VARCHAR(80) NOT NULL DEFAULT 'View Resume',
    "resumeUrl" VARCHAR(500) NOT NULL DEFAULT '',
    "showSkills" BOOLEAN NOT NULL DEFAULT true,
    "skillsEyebrow" VARCHAR(200) NOT NULL DEFAULT '02 / My creative toolkit',
    "skillsHeading" VARCHAR(120) NOT NULL DEFAULT 'Skills',
    "showSoftware" BOOLEAN NOT NULL DEFAULT true,
    "softwareHeading" VARCHAR(120) NOT NULL DEFAULT 'Software',
    "showProjects" BOOLEAN NOT NULL DEFAULT true,
    "projectsEyebrow" VARCHAR(200) NOT NULL DEFAULT '03 / Ideas brought to life',
    "projectsHeading" VARCHAR(120) NOT NULL DEFAULT 'Projects',
    "projectLinkLabel" VARCHAR(100) NOT NULL DEFAULT 'Click for more details',
    "showContact" BOOLEAN NOT NULL DEFAULT true,
    "contactEyebrow" VARCHAR(200) NOT NULL DEFAULT '04 / Let’s create something together',
    "contactHeading" VARCHAR(120) NOT NULL DEFAULT 'Contact Me',
    "contactIntro" TEXT NOT NULL DEFAULT '',
    "email" VARCHAR(255) NOT NULL DEFAULT '',
    "instagram" VARCHAR(120) NOT NULL DEFAULT '',
    "phoneDisplay" VARCHAR(80) NOT NULL DEFAULT '',
    "phoneLink" VARCHAR(80) NOT NULL DEFAULT '',
    "showQrCard" BOOLEAN NOT NULL DEFAULT true,
    "qrImagePath" VARCHAR(500) NOT NULL DEFAULT '',
    "qrCaption" VARCHAR(160) NOT NULL DEFAULT 'Scan to call Zayyar',
    "footerText" VARCHAR(255) NOT NULL DEFAULT '',
    "headingFont" VARCHAR(80) NOT NULL DEFAULT 'Anton',
    "bodyFont" VARCHAR(80) NOT NULL DEFAULT 'Mona Sans',
    "defaultTheme" VARCHAR(16) NOT NULL DEFAULT 'light',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "site_content_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skills" (
    "id" VARCHAR(191) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "icon" VARCHAR(64) NOT NULL DEFAULT 'sparkles',
    "description" VARCHAR(300) NOT NULL DEFAULT '',
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "software_tools" (
    "id" VARCHAR(191) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "logoPath" VARCHAR(500) NOT NULL DEFAULT '',
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "software_tools_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" VARCHAR(191) NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "category" VARCHAR(80) NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "link" VARCHAR(500) NOT NULL DEFAULT '',
    "imagePath" VARCHAR(500) NOT NULL DEFAULT '',
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "social_links" (
    "id" VARCHAR(191) NOT NULL,
    "platform" VARCHAR(60) NOT NULL,
    "label" VARCHAR(100) NOT NULL,
    "url" VARCHAR(500) NOT NULL,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "social_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contact_messages" (
    "id" VARCHAR(191) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "email" VARCHAR(191) NOT NULL,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "adminNote" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contact_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_events" (
    "id" SERIAL NOT NULL,
    "kind" VARCHAR(32) NOT NULL,
    "projectId" VARCHAR(191),
    "visitorId" VARCHAR(64) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_email_key" ON "admin_users"("email");

-- CreateIndex
CREATE INDEX "skills_sortOrder_idx" ON "skills"("sortOrder");

-- CreateIndex
CREATE INDEX "software_tools_sortOrder_idx" ON "software_tools"("sortOrder");

-- CreateIndex
CREATE INDEX "projects_sortOrder_idx" ON "projects"("sortOrder");

-- CreateIndex
CREATE INDEX "social_links_sortOrder_idx" ON "social_links"("sortOrder");

-- CreateIndex
CREATE INDEX "contact_messages_createdAt_idx" ON "contact_messages"("createdAt");

-- CreateIndex
CREATE INDEX "contact_messages_isRead_createdAt_idx" ON "contact_messages"("isRead", "createdAt");

-- CreateIndex
CREATE INDEX "site_events_createdAt_idx" ON "site_events"("createdAt");

-- CreateIndex
CREATE INDEX "site_events_kind_createdAt_idx" ON "site_events"("kind", "createdAt");

-- CreateIndex
CREATE INDEX "site_events_projectId_idx" ON "site_events"("projectId");

-- AddForeignKey
ALTER TABLE "site_events" ADD CONSTRAINT "site_events_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

