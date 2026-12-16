// ============================================================
// EDIT THIS FILE to change what appears on the site.
// Anything marked TODO is a placeholder for you to replace.
// Do NOT put your phone number anywhere on this site.
// ============================================================

export const profile = {
  name: 'Seshie Emmanuel Kobina',
  firstName: 'Emmanuel',
  role: 'Junior Developer · Mathematics Educator',
  // Words wrapped in *stars* are shown in the elegant italic accent style.
  headline: ['I build software', 'with the *clarity*', 'of a *mathematician*.'],
  intro:
    'Final-year Mathematics Education student at the University of Education, Winneba, and a junior developer building clean, secure web apps.',
  email: 'eseshie57@gmail.com',
  // Put your CV file at public/cv/Emmanuel-Seshie-CV.pdf (same name), or change this path.
  cv: '/cv/Emmanuel-Seshie-CV.pdf',
  links: [
    { label: 'GitHub', href: 'https://github.com/Kobina2-Emmanuel' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/emmanuel-seshie-b916a83a9' },
  ],
}

// Replace the SVG placeholders in /public/photos with your real photos
// (compressed .webp, about 1600px wide) and update the file names here.
// "label" is the big word shown while that photo is on screen in the photo reel.
export const photos = [
  { src: '/photos/photo-1.webp', alt: 'Emmanuel in a white traditional outfit, standing outdoors', position: 'center 14%', label: 'Developer' },
  { src: '/photos/photo-2.webp', alt: 'Emmanuel in a beige sweater and light jeans, hands in pockets', position: 'center 20%', label: 'Educator' },
  { src: '/photos/photo-3.webp', alt: 'Emmanuel in a blue shirt, hand on chin, looking into the camera', position: 'center 38%', label: 'Builder' },
  { src: '/photos/photo-4.webp', alt: 'Emmanuel in a gold African print shirt, shot from below', position: 'center 34%', label: 'Learner' },
  { src: '/photos/photo-5.webp', alt: 'Emmanuel in a white shirt holding an award trophy', position: 'center 38%', label: 'Next chapter' },
]

// Hero video (silent, loops). Replace the files in /public/video to change it.
export const heroVideo = {
  webm: '/video/hero.webm',
  mp4: '/video/hero.mp4',
  poster: '/video/hero-poster.webp',
}

export const about = [
  'I am a final-year Mathematics Education student at the University of Education, Winneba, and I also work as a junior developer.',
  'I like problems with structure. Mathematics taught me to reason step by step, and programming lets me turn that reasoning into tools people can use, especially in education.',
  // TODO: add a sentence or two in your own voice
]

export const facts = [
  { k: 'Studying', v: 'BSc Mathematics Education, Level 400 (2023 to 2027)' },
  { k: 'University', v: 'University of Education, Winneba' },
  { k: 'Working as', v: 'Junior developer' },
  { k: 'Focus', v: 'Secure web apps and AI' }, // TODO: edit
]

// status: use 'Live', 'In progress' or 'Planned' honestly.
export const projects = [
  {
    title: 'AssessWes',
    status: 'Live',
    text: 'An AI assessment platform where teachers set timed tests, generate questions and marking schemes, and mark handwritten answers from photos. .',
    stack: ['React', 'Supabase', 'Groq', 'Vercel'],
    href: 'https://assesswes.vercel.app',
  },
  {
    title: 'Function Notation Lesson',
    status: 'Live',
    text: 'An interactive SHS 1 elective maths lesson with practice questions, an end-of-lesson assessment, progress tracking and an AI Maths Tutor. Built with my group for ICTD 361.',
    stack: ['Web app', 'AI tutor'], // TODO: add the real stack
    href: 'https://updated-it-assignment-group7.vercel.app/',
  },
  {
    title: 'Arithmetic Progressions Lesson',
    status: 'Live',
    text: 'An interactive 60-minute lesson in seven steps, using real-life Ghanaian examples like trotro fares to build up the formula, with practice questions and an exit ticket.',
    stack: ['Web app', 'Interactive lesson'], // TODO: add the real stack
    href: 'https://internshiplesson.vercel.app/',
  },
  {
    title: 'Class Portal',
    status: 'Planned', // TODO: update
    text: 'A student portal for the 3 Agric 1 and 2 classes (Maths and Agric) with an AI helper.',
    stack: ['React', 'Supabase', 'Groq', 'Cloudflare'],
    href: '',
  },
  {
    title: 'Interns Management System',
    status: 'Planned', // TODO: update
    text: 'A system for managing the interns in the school: records, supervision and progress.',
    stack: ['React', 'Supabase'], // TODO: confirm
    href: '',
  },
  {
    title: 'This Portfolio',
    status: 'Live',
    text: 'A scroll-driven portfolio with a secure AI assistant that answers questions about me.',
    stack: ['React', 'GSAP', 'Cloudflare Workers', 'Groq'],
    href: '',
  },
]

export const skills = [
  'React',
  'JavaScript',
  'HTML & CSS',
  'Supabase',
  'AI integration',
  'Secure web apps',
  'Mathematics',
  'Teaching',
  'Problem solving', // TODO: edit to match what you really know
]

// org and year are shown only when filled in.
export const achievements = [
  { title: 'Best Developer of the Year', org: '', year: '' }, // TODO: add org and year
]

export const goals = [
  'Grow into a full-stack developer who ships secure, reliable products.',
  'Use software to make teaching and learning easier in Ghanaian schools.',
  'Complete my BSc and keep building in public.',
  // TODO: replace with your real goals
]

// Only allow https and mailto links (stops javascript: and other tricks).
export const safeHref = (h) => (/^(https:\/\/|mailto:)/i.test(h || '') ? h : null)