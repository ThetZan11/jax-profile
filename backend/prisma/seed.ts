import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import 'dotenv/config';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as QRCode from 'qrcode';

const prisma = new PrismaClient();
const FRONTEND_SEED_DIR = path.resolve(
  process.cwd(),
  '..',
  'frontend',
  'public',
  'seed',
);

function svgSoftwareLogo(
  bg1: string,
  bg2: string,
  code: string,
  accent: string,
  extra = '',
) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
  </defs>
  <rect width="128" height="128" rx="28" fill="url(#g)"/>
  <rect x="6" y="6" width="116" height="116" rx="22" stroke="${accent}" stroke-opacity="0.35" stroke-width="2.5"/>
  ${extra}
  <text x="64" y="80" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-weight="800" font-size="${code.length > 3 ? 28 : 48}" fill="${accent}" letter-spacing="-1">${code}</text>
</svg>`;
}

function svgProjectCover(
  title: string,
  subtitle: string,
  c1: string,
  c2: string,
  c3: string,
  motif: string,
) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="960" y2="540" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="52%" stop-color="${c2}"/>
      <stop offset="100%" stop-color="${c3}"/>
    </linearGradient>
    <radialGradient id="glow" cx="72%" cy="28%" r="60%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="960" height="540" fill="url(#bg)"/>
  <rect width="960" height="540" fill="url(#glow)"/>
  ${motif}
  <rect x="44" y="388" width="872" height="108" rx="20" fill="#170a0d" fill-opacity="0.42" stroke="#ffffff" stroke-opacity="0.22"/>
  <text x="74" y="434" font-family="system-ui,-apple-system,sans-serif" font-size="18" font-weight="700" fill="#fde7b5" letter-spacing="3.2">${subtitle.toUpperCase()}</text>
  <text x="74" y="472" font-family="system-ui,-apple-system,sans-serif" font-size="34" font-weight="800" fill="#ffffff">${title}</text>
</svg>`;
}

const PROFILE_PORTRAIT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 640" fill="none">
  <defs>
    <linearGradient id="pbg" x1="0" y1="0" x2="600" y2="640" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#3a1721"/>
      <stop offset="50%" stop-color="#8b2f34"/>
      <stop offset="100%" stop-color="#e87e42"/>
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="38%" r="45%">
      <stop offset="0%" stop-color="#ffd580" stop-opacity="0.85"/>
      <stop offset="60%" stop-color="#ff8c42" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#ff8c42" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="jacket" x1="150" y1="390" x2="450" y2="640" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#251319"/>
      <stop offset="100%" stop-color="#13090c"/>
    </linearGradient>
  </defs>
  <rect width="600" height="640" fill="url(#pbg)"/>
  <circle cx="300" cy="245" r="240" fill="url(#halo)"/>
  <circle cx="300" cy="240" r="142" stroke="#ffffff" stroke-opacity="0.2" stroke-width="2" stroke-dasharray="6 10"/>
  <!-- Stylized Studio Creator Portrait -->
  <path d="M126 640 C132 496 198 430 300 430 C402 430 468 496 474 640 Z" fill="url(#jacket)"/>
  <path d="M242 436 L300 505 L358 436" stroke="#f7b267" stroke-width="4" stroke-opacity="0.65" fill="none"/>
  <rect x="266" y="346" width="68" height="94" rx="34" fill="#d99771"/>
  <ellipse cx="300" cy="252" rx="88" ry="104" fill="#e6a882"/>
  <!-- Hair -->
  <path d="M210 245 C208 164 252 128 310 132 C368 136 402 178 392 252 C376 205 344 190 296 194 C252 197 224 218 210 245 Z" fill="#1e1116"/>
  <!-- Subtle camera & clapper accents -->
  <g opacity="0.88" transform="translate(415 110) rotate(12)">
    <rect x="0" y="0" width="96" height="68" rx="14" fill="#1a0d12" fill-opacity="0.55" stroke="#fff" stroke-opacity="0.4" stroke-width="2"/>
    <circle cx="48" cy="34" r="16" stroke="#ffd580" stroke-width="3"/>
    <circle cx="48" cy="34" r="6" fill="#ffd580"/>
  </g>
  <g opacity="0.82" transform="translate(76 410) rotate(-10)">
    <rect x="0" y="0" width="110" height="32" rx="16" fill="#1a0d12" fill-opacity="0.55" stroke="#fff" stroke-opacity="0.35" stroke-width="1.5"/>
    <circle cx="22" cy="16" r="5" fill="#ff5d5d"/>
    <text x="36" y="21" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="#fff">REC 4K</text>
  </g>
  <text x="300" y="592" text-anchor="middle" font-family="system-ui,sans-serif" font-size="16" font-weight="600" fill="#fde7b5" fill-opacity="0.72" letter-spacing="3">ZAYYAR YE YINT · JAX STUDIO</text>
</svg>`;

async function ensureSeedMedia(phoneLink: string) {
  // On Vercel or CI when running from backend/ alone, static seed files already live in frontend/public/seed/
  const frontendPublicParent = path.dirname(FRONTEND_SEED_DIR);
  try {
    await fs.access(frontendPublicParent);
  } catch {
    return;
  }

  await fs.mkdir(FRONTEND_SEED_DIR, { recursive: true });

  const files: Record<string, string> = {
    'profile-photo.svg': PROFILE_PORTRAIT_SVG,
    'premiere.svg': svgSoftwareLogo('#100426', '#2b0b5e', 'Pr', '#a896ff'),
    'davinci.svg': svgSoftwareLogo(
      '#101829',
      '#1d2a45',
      'DR',
      '#f8fafc',
      '<circle cx="46" cy="34" r="11" fill="#38bdf8" opacity="0.85"/><circle cx="82" cy="34" r="11" fill="#f97316" opacity="0.85"/><circle cx="64" cy="24" r="11" fill="#4ade80" opacity="0.85"/>',
    ),
    'capcut.svg': svgSoftwareLogo(
      '#0b0b0f',
      '#24242e',
      'CC',
      '#ffffff',
      '<path d="M26 30 L102 98 M102 30 L26 98" stroke="#ffffff" stroke-opacity="0.18" stroke-width="10" stroke-linecap="round"/>',
    ),
    'canva.svg': svgSoftwareLogo('#00c4cc', '#6420ff', 'Canva', '#ffffff'),
    'creative-short-video.svg': svgProjectCover(
      'Creative Short Video',
      'Reels · TikTok · Vertical Storytelling',
      '#f59e0b',
      '#ea580c',
      '#9f1239',
      '<rect x="370" y="42" width="220" height="310" rx="28" fill="#180a10" fill-opacity="0.45" stroke="#fff" stroke-opacity="0.45" stroke-width="3"/><polygon points="462,162 462,232 522,197" fill="#fde7b5"/><rect x="86" y="110" width="220" height="18" rx="9" fill="#fff" fill-opacity="0.22"/><rect x="86" y="148" width="160" height="14" rx="7" fill="#fff" fill-opacity="0.16"/><rect x="650" y="130" width="210" height="18" rx="9" fill="#fff" fill-opacity="0.22"/><rect x="650" y="168" width="145" height="14" rx="7" fill="#fff" fill-opacity="0.16"/>',
    ),
    'brand-visual-motion.svg': svgProjectCover(
      'Brand Visual Motion',
      'Kinetic Typography · Motion Identity',
      '#fb7185',
      '#be123c',
      '#3b0764',
      '<circle cx="480" cy="195" r="126" stroke="#fde7b5" stroke-opacity="0.55" stroke-width="4"/><circle cx="480" cy="195" r="82" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="10 10"/><path d="M180 280 Q480 40 780 260" stroke="#ffd166" stroke-width="6" stroke-linecap="round" opacity="0.8"/><circle cx="780" cy="260" r="14" fill="#ffd166"/>',
    ),
    'designs-concept.svg': svgProjectCover(
      'Designs Concept',
      'Posters · Social Campaigns · Branding',
      '#f97316',
      '#db2777',
      '#4c1d95',
      '<rect x="140" y="64" width="240" height="270" rx="22" transform="rotate(-7 260 199)" fill="#ffffff" fill-opacity="0.16" stroke="#fff" stroke-opacity="0.35" stroke-width="2"/><rect x="370" y="54" width="240" height="270" rx="22" fill="#ffffff" fill-opacity="0.24" stroke="#fff" stroke-opacity="0.5" stroke-width="2"/><rect x="595" y="76" width="220" height="250" rx="22" transform="rotate(8 705 201)" fill="#ffffff" fill-opacity="0.14" stroke="#fff" stroke-opacity="0.3" stroke-width="2"/>',
    ),
    'edited-video.svg': svgProjectCover(
      'Edited Video',
      'Color Grading · Sound Design · Pacing',
      '#7c2d12',
      '#c2410c',
      '#ea580c',
      '<rect x="90" y="90" width="780" height="175" rx="18" fill="#120709" fill-opacity="0.45" stroke="#fff" stroke-opacity="0.28"/><rect x="122" y="128" width="260" height="36" rx="8" fill="#fb923c" fill-opacity="0.85"/><rect x="396" y="128" width="320" height="36" rx="8" fill="#f43f5e" fill-opacity="0.85"/><rect x="180" y="180" width="430" height="30" rx="8" fill="#fde047" fill-opacity="0.72"/><line x1="485" y1="74" x2="485" y2="285" stroke="#ffffff" stroke-width="3"/><polygon points="475,74 495,74 485,90" fill="#ffffff"/>',
    ),
    'animation.svg': svgProjectCover(
      'Animation',
      '2D Motion · Keyframes · Explainers',
      '#ec4899',
      '#9333ea',
      '#312e81',
      '<circle cx="240" cy="235" r="46" fill="#fde047" fill-opacity="0.22"/><circle cx="345" cy="185" r="54" fill="#fde047" fill-opacity="0.42"/><circle cx="470" cy="155" r="62" fill="#fde047" fill-opacity="0.72"/><circle cx="620" cy="180" r="70" fill="#ffffff" fill-opacity="0.9"/><path d="M180 265 C320 90 540 90 730 220" stroke="#ffffff" stroke-opacity="0.55" stroke-width="3" stroke-dasharray="8 8"/>',
    ),
    'comic-storyboard.svg': svgProjectCover(
      'Comic & Story Board',
      'Visual Scripts · Panels · Narrative Flow',
      '#b45309',
      '#be123c',
      '#1e1b4b',
      '<rect x="115" y="64" width="225" height="270" rx="14" fill="#fff" fill-opacity="0.16" stroke="#fff" stroke-opacity="0.5" stroke-width="3"/><rect x="368" y="64" width="225" height="125" rx="14" fill="#fff" fill-opacity="0.22" stroke="#fff" stroke-opacity="0.5" stroke-width="3"/><rect x="368" y="209" width="225" height="125" rx="14" fill="#fff" fill-opacity="0.16" stroke="#fff" stroke-opacity="0.5" stroke-width="3"/><rect x="621" y="64" width="225" height="270" rx="14" fill="#fff" fill-opacity="0.2" stroke="#fff" stroke-opacity="0.5" stroke-width="3"/>',
    ),
  };

  for (const [filename, content] of Object.entries(files)) {
    const dest = path.join(FRONTEND_SEED_DIR, filename);
    await fs.writeFile(dest, content, 'utf8');
  }

  // Generate a real scannable QR code PNG for calling Zayyar
  await QRCode.toFile(
    path.join(FRONTEND_SEED_DIR, 'qr-zayyar.png'),
    `tel:${phoneLink || '+959967374114'}`,
    {
      width: 512,
      margin: 2,
      color: { dark: '#261414', light: '#ffffff' },
    },
  );
}

async function main() {
  const adminEmail = (
    process.env.ADMIN_EMAIL || 'yeyintzayyar2022@gmail.com'
  )
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'JaxAdmin@2026';
  const adminName = process.env.ADMIN_NAME || 'Zayyar Ye Yint';

  await ensureSeedMedia('+959967374114');

  // 1. Admin owner account (idempotent)
  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail },
  });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        name: adminName,
        passwordHash,
        role: 'admin',
      },
    });
    console.log(`Created owner account: ${adminEmail}`);
  } else {
    console.log(`Owner account already exists: ${adminEmail}`);
  }

  // 2. Site content (single row id = 1)
  await prisma.siteContent.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      seoTitle: 'Zayyar Ye Yint — Content Creator Portfolio',
      seoDescription:
        'Explore the portfolio of Zayyar Ye Yint, a content creator specializing in video editing, graphic design, and digital storytelling.',
      eyebrow: 'Content Creator · Video Editor · Designer',
      greeting: 'Hi, I’m',
      displayName: 'Zayyar',
      taglineLine1: 'Turning ideas into visuals.',
      taglineLine2: 'And visuals into stories.',
      photoCaption: 'A creative mind. A storyteller at heart.',
      profilePhotoPath: '/seed/profile-photo.svg',
      heroPrimaryCtaLabel: 'Email Me',
      heroSecondaryCtaLabel: 'Send a Message',
      heroScrollLabel: 'Explore my work',

      showAbout: true,
      aboutEyebrow: '01 / The person behind the pixels',
      aboutHeading: 'About Me',
      aboutText:
        'I am a passionate and creative content creator who enjoys crafting engaging visuals, videos and digital experiences. I love making stories through design and brand.',
      resumeLabel: 'View Resume',
      resumeUrl:
        'https://resumemecv.my.canva.site/presonalprofileofzayyaryeyint',

      showSkills: true,
      skillsEyebrow: '02 / My creative toolkit',
      skillsHeading: 'Skills',
      showSoftware: true,
      softwareHeading: 'Software',

      showProjects: true,
      projectsEyebrow: '03 / Ideas brought to life',
      projectsHeading: 'Projects',
      projectLinkLabel: 'Click for more details',

      showContact: true,
      contactEyebrow: '04 / Let’s create something together',
      contactHeading: 'Contact Me',
      contactIntro: 'Have an idea in mind? Let’s bring it to life.',
      email: 'yeyintzayyar2022@gmail.com',
      instagram: 'de_rek_yourbawdarjax_p',
      phoneDisplay: '+95 996 737 4114',
      phoneLink: '+959967374114',
      showQrCard: true,
      qrImagePath: '/seed/qr-zayyar.png',
      qrCaption: 'Scan to call Zayyar',

      footerText: '@2026 Zayyar Ye Yint. Profile Portfolios',
      headingFont: 'Anton',
      bodyFont: 'Mona Sans',
      defaultTheme: 'light',
    },
  });

  // 3. Skills (seed only if empty)
  if ((await prisma.skill.count()) === 0) {
    await prisma.skill.createMany({
      data: [
        { name: 'Video Editing', icon: 'video', description: 'Short-form & long-form storytelling edits', sortOrder: 1 },
        { name: 'Graphic Design', icon: 'palette', description: 'Brand visuals, posters & social graphics', sortOrder: 2 },
        { name: 'Photography', icon: 'camera', description: 'Creative framing, lighting & visual direction', sortOrder: 3 },
        { name: 'Social Media', icon: 'share', description: 'Platform-native content growth & hooks', sortOrder: 4 },
        { name: 'Script Writing', icon: 'pen', description: 'Engaging hooks, storyboards & dialogue', sortOrder: 5 },
        { name: 'Narration', icon: 'mic', description: 'Expressive voiceovers & audio pacing', sortOrder: 6 },
        { name: 'Social Media Talent', icon: 'users', description: 'On-camera presence & brand storytelling', sortOrder: 7 },
      ],
    });
    console.log('Seeded 7 skills.');
  }

  // 4. Software Tools (seed only if empty)
  if ((await prisma.softwareTool.count()) === 0) {
    await prisma.softwareTool.createMany({
      data: [
        { name: 'Adobe Premiere Pro', logoPath: '/seed/premiere.svg', sortOrder: 1 },
        { name: 'DaVinci Resolve', logoPath: '/seed/davinci.svg', sortOrder: 2 },
        { name: 'CapCut', logoPath: '/seed/capcut.svg', sortOrder: 3 },
        { name: 'Canva', logoPath: '/seed/canva.svg', sortOrder: 4 },
      ],
    });
    console.log('Seeded 4 software tools.');
  }

  // 5. Projects (seed only if empty)
  if ((await prisma.project.count()) === 0) {
    await prisma.project.createMany({
      data: [
        {
          title: 'Creative Short Video (Reels, TikTok)',
          category: 'Short-Form Video',
          description: 'Fast-paced vertical edits crafted for Reels and TikTok retention.',
          link: 'https://resumemecv.my.canva.site/sample-creative-short-videos-projects',
          imagePath: '/seed/creative-short-video.svg',
          sortOrder: 1,
        },
        {
          title: 'Brand Visual Motion',
          category: 'Motion Design',
          description: 'Dynamic brand motion graphics, intros, and animated visual identity.',
          link: 'https://resumemecv.my.canva.site/my-visual-motion-projects',
          imagePath: '/seed/brand-visual-motion.svg',
          sortOrder: 2,
        },
        {
          title: 'Designs Concept',
          category: 'Graphic Design',
          description: 'Social campaign graphics, promotional layouts, and visual concepts.',
          link: 'https://resumemecv.my.canva.site/sample-designs-projects',
          imagePath: '/seed/designs-concept.svg',
          sortOrder: 3,
        },
        {
          title: 'Edited Video',
          category: 'Video Editing',
          description: 'Narrative edits featuring clean pacing, color grading, and sound design.',
          link: 'https://resumemecv.my.canva.site/edited-video',
          imagePath: '/seed/edited-video.svg',
          sortOrder: 4,
        },
        {
          title: 'Animation',
          category: '2D Animation',
          description: 'Expressive animated stories, brand bumpers, and character motion.',
          link: 'https://resumemecv.my.canva.site/brand-animation',
          imagePath: '/seed/animation.svg',
          sortOrder: 5,
        },
        {
          title: 'Comic and Story Board',
          category: 'Storyboarding',
          description: 'Illustrated comic strips and pre-production storyboard sequences.',
          link: 'https://resumemecv.my.canva.site/brand-comic-and-story-board',
          imagePath: '/seed/comic-storyboard.svg',
          sortOrder: 6,
        },
      ],
    });
    console.log('Seeded 6 projects.');
  }

  // 6. Social Links (seed only if empty)
  if ((await prisma.socialLink.count()) === 0) {
    await prisma.socialLink.createMany({
      data: [
        {
          platform: 'tiktok',
          label: 'TikTok',
          url: 'https://www.tiktok.com/@jaxthehoneybadger',
          sortOrder: 1,
        },
        {
          platform: 'linkedin',
          label: 'LinkedIn',
          url: 'https://www.linkedin.com/in/zayyar-ye-yint-a28813375',
          sortOrder: 2,
        },
        {
          platform: 'instagram',
          label: 'Instagram',
          url: 'https://instagram.com/de_rek_yourbawdarjax_p',
          sortOrder: 3,
        },
      ],
    });
    console.log('Seeded 3 social links.');
  }

  console.log('Jax Portfolio PostgreSQL seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
