import { createRoot } from 'react-dom/client'
import Elias from './elias-author-hero'
import type { EliasProps } from './elias-author-hero'

/**
 * Home page hero for Virtual Business Management (Jonel Enad), built from the Elias author hero.
 * The three ways the business grows, plus systems, stand in for the books; the letter carries the
 * promises from the services and how-it-works sections.
 */

const BOOKS: NonNullable< EliasProps['books'] > = [
  {
    label: 'Get more customers',
    title: 'More Customers',
    coverLines: ['More', 'custo-', 'mers'],
    topics: ['Social', 'SEO', 'Google'],
    art: 'sunrise',
    colors: { cover: '#dfe5fb', type: '#00072d', spine: '#5b74ff' },
    chapter: 'Lever 01',
    chapterTitle: '7.5M+ views',
    text: 'Social media, SEO, your Google profile, and a website that turns visitors into inquiries. My top 5 reels reached 7.5M+ views.'
  },
  {
    label: 'Turn inquiries into sales',
    title: 'More Sales',
    coverLines: ['More', 'sales'],
    topics: ['CRM', 'Follow-ups', 'Sales'],
    art: 'lamp',
    colors: { cover: '#d6e2f3', type: '#00072d', spine: '#7f9ccc' },
    chapter: 'Lever 02',
    chapterTitle: '$109.2K in sales',
    text: 'Fast replies, a CRM that tracks every lead, and follow-ups. I handle the sales process from first reply to paid invoice.'
  },
  {
    label: 'Bring customers back',
    title: 'Repeat Customers',
    coverLines: ['Repeat', 'custo-', 'mers'],
    topics: ['Email', 'SMS', 'Reviews'],
    art: 'path',
    colors: { cover: '#e2daf0', type: '#00072d', spine: '#b4a6d8' },
    chapter: 'Lever 03',
    chapterTitle: '$1.32M in sales',
    text: 'Email and SMS campaigns, review requests, and offers that bring repeat orders, including $54K from email marketing in 30 days.'
  },
  {
    label: 'Get your time back',
    title: 'Your Time Back',
    coverLines: ['Your', 'time', 'back'],
    topics: ['Systems', 'SOPs', 'Team'],
    art: 'days',
    colors: { cover: '#d3e6f1', type: '#00072d', spine: '#a3c8de' },
    chapter: 'Foundation',
    chapterTitle: 'Every task, an owner',
    text: 'A CRM, SOPs, and a management checklist, so every task has an owner and a due date. Then I hire and train your team.'
  }
]

const props: EliasProps = {
  brand: { name: 'VBM', href: 'index.html' },
  navLinks: {
    left: [
      { label: 'Home', href: 'index.html', active: true },
      { label: 'Services', href: 'services.html' }
    ],
    right: [
      { label: 'Portfolio', href: 'portfolio.html' },
      { label: 'Resources', href: 'resources.html' }
    ]
  },
  navCta: { label: 'Let’s talk', href: '#contact' },
  navStatus: { label: 'Now booking', detail: 'Growth reviews' },
  name: { first: 'Jonel', last: 'Enad' },
  intro: {
    roles: ['Virtual business manager'],
    headline: ['More customers.', 'More sales.', 'Less of your time.'],
    description:
      'I set up your CRM, follow-ups and marketing, then I run them for you, so more inquiries become paying customers.'
  },
  portrait: {
    src: 'jonel-hero-cutout.webp',
    width: 1225,
    height: 1175,
    alt: 'Jonel Enad in a white shirt, smiling'
  },
  books: BOOKS,
  bookCard: { href: 'services.html', open: 'Open', close: 'Close and show the next', folio: '1' },
  letter: {
    eyebrow: 'My promise to you',
    greeting: 'Dear business owner,',
    stamp: 'Signed & sent',
    postmark: 'Delivered',
    seal: 'J',
    sealing: 'On its way',
    messages: [
      'I will answer every new inquiry fast, so no lead goes cold.',
      'I will log every customer in your CRM and follow up on every quote.',
      'I will bring past customers back with email, SMS and review requests.',
      'I will review the numbers with you every month, in plain language.'
    ],
    counter: 'Promise'
  },
  socialLinks: [
    { label: 'Growth review', href: '#contact' },
    { label: 'Results', href: '#work' },
    { label: 'How it works', href: '#how' }
  ],
  motion: { cursor: { readLabel: 'Open' } }
}

const mount = document.getElementById('elias-root')

if (mount) {
  createRoot(mount).render(<Elias {...props} />)

  // The site's header waits off screen while the hero (and its own navbar) is in view
  const header = document.querySelector< HTMLElement >('header.nav-float')

  if (header) {
    new IntersectionObserver(([entry]) => header.classList.toggle('is-shown', !entry.isIntersecting), {
      rootMargin: '-80px 0px 0px 0px'
    }).observe(mount)
  }
}
