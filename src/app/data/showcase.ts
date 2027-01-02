/**
 * Website and brand projects, and the views of the Work area. Product case studies stay in site.ts / caseStudies.ts.
 * No imports except types, so the search index and the build can load this in plain Node. Images live in
 * public/projects, which also gives every page a picture for link previews.
 */

export type Skill = 'product' | 'website' | 'brand';
export type WorkView = 'all' | 'products' | 'websites' | 'brands';

export const SKILL_LABEL: Record<Skill, string> = { product: 'Product', website: 'Website', brand: 'Brand' };

export interface WorkViewCopy {
  id: WorkView;
  path: string;
  /** The tab and button label. */
  label: string;
  skill?: Skill;
  headline: string;
  line: string;
  /** Subject of the "Email me" button. */
  subject: string;
  pageTitle: string;
}

export const WORK_VIEWS: WorkViewCopy[] = [
  {
    id: 'all',
    path: '/work',
    label: 'All work',
    headline: 'Selected work',
    line: 'Products, websites and brands. Pick one to see only that.',
    subject: 'A project for you',
    pageTitle: 'Selected work — Tobi Olowu',
  },
  {
    id: 'products',
    path: '/products',
    label: 'Products',
    skill: 'product',
    headline: 'I make complicated products usable.',
    line: 'Banking, investment, AI and analytics tools, designed for the people who depend on them.',
    subject: 'A product design project',
    pageTitle: 'Product design — Tobi Olowu',
  },
  {
    id: 'websites',
    path: '/websites',
    label: 'Websites',
    skill: 'website',
    headline: 'I make complicated companies easy to understand.',
    line: 'Websites that make the offer clear from the first screen.',
    subject: 'A website project',
    pageTitle: 'Website design — Tobi Olowu',
  },
  {
    id: 'brands',
    path: '/brands',
    label: 'Brands',
    skill: 'brand',
    headline: 'I make new companies easy to recognise.',
    line: 'Logos, colour, type and guidelines that hold together everywhere people see them.',
    subject: 'A brand project',
    pageTitle: 'Brand design — Tobi Olowu',
  },
];

export const viewByPath = (pathname: string) => WORK_VIEWS.find((v) => v.path === (pathname.replace(/\/+$/, '') || '/'));
export const viewBySkill = (skill: Skill) => WORK_VIEWS.find((v) => v.skill === skill)!;

export interface ShowcaseImage {
  src: string;
  alt: string;
  /** Name of this chapter in the case study's menu. */
  short: string;
  title: string;
  /** Shown beside the picture. Start a paragraph with "**Label**: " to give it a small heading. */
  text: string[];
}

export interface ShowcaseProject {
  id: string;
  slug: string;
  searchKey: string;
  skill: 'website' | 'brand';
  /** Projects for the same client share this, so "All work" shows one card per client with every label on it. */
  client: string;
  clientName: string;
  title: string;
  description: string;
  sector: string;
  role: string;
  /** What the client needed. */
  brief: string;
  /** The thought that shaped the design. */
  idea: string;
  delivered: string[];
  /** What is true of it today. Facts only, never an estimate. */
  result: string;
  liveUrl?: string;
  cover: string;
  images: ShowcaseImage[];
  phone?: ShowcaseImage;
  keywords: string[];
}

const img = (name: string) => `/projects/${name}.jpg`;

export const SHOWCASE: ShowcaseProject[] = [
  // Websites, in the order they appear under /websites
  {
    id: 'web-qore',
    slug: 'qore-website',
    searchKey: 'qore-website',
    skill: 'website',
    client: 'qore',
    clientName: 'Qore',
    title: 'Qore: a banking infrastructure company, explained',
    description: 'The company website for Qore, whose core banking software runs behind 300+ microfinance banks.',
    sector: 'Banking infrastructure',
    role: 'Website design',
    brief: 'Qore sells core banking and fintech infrastructure: several products, for several kinds of financial institution. The website had to make that range easy to follow for a buyer who does not know the product names yet.',
    idea: 'Start from the problem, not the product. The homepage asks what the visitor needs to solve and leads each answer to the right product.',
    delivered: ['Homepage built around customer problems', 'Product and solution pages', '3D product illustrations used as one visual system', 'Phone layout'],
    result: 'One site that covers the whole product range, with a route in for each kind of institution.',
    liveUrl: 'https://qore.inc/',
    cover: img('qore-website-cover'),
    images: [
      {
        src: img('qore-website-1'),
        alt: 'The website homepage',
        short: 'First screen',
        title: 'One promise, two ways in',
        text: ['**What it says**: The first screen names what Qore does, digital banking infrastructure, in a few words.', '**What it asks**: There are only two actions. Explore the company, or book a meeting. A buyer who already knows Qore can skip the tour.'],
      },
      {
        src: img('qore-website-2'),
        alt: 'Qore website section asking what the visitor needs to solve',
        short: 'Problem first',
        title: 'Start with the problem, not the product name',
        text: ['**The question**: The homepage asks what the visitor needs to solve, such as using AI, controlling risk or automating back-office work.', '**Why**: A new buyer knows their own problem long before they know the names Qore gives its products.'],
      },
      {
        src: img('qore-website-3'),
        alt: 'Qore website products section on a dark background',
        short: 'Product range',
        title: 'Every product in one visual system',
        text: ['**One family**: Each solution has its own 3D object, all built from the same glass, metal and gold.', '**What it solves**: The products look related, so a long range reads as one company and not a list of separate tools.'],
      },
    ],
    phone: {
        src: img('qore-website-phone'),
        alt: 'Qore website homepage on a phone',
        short: 'On a phone',
        title: 'The same order on a small screen',
        text: ['On a phone the page keeps its order: the promise, then the problems, then the products. The main actions become full-width buttons.'],
      },
    keywords: ['website', 'web design', 'core banking', 'fintech', 'B2B website', 'corporate website'],
  },
  {
    id: 'web-moore',
    slug: 'moore-website',
    searchKey: 'moore-website',
    skill: 'website',
    client: 'moore',
    clientName: 'Moore',
    title: 'Moore: a bank you can understand in one scroll',
    description: 'The marketing website for Moore, a digital banking app in Nigeria.',
    sector: 'Digital banking',
    role: 'Website design',
    brief: 'Moore needed a website that shows what the app does and gets people to download it, without reading like a bank brochure.',
    idea: 'Put a person and the real app side by side, and borrow the lean in the logo for every edge on the page, so the site and the app feel like one thing.',
    delivered: ['Homepage and feature pages', 'App download journey', 'Four-step sign-up explainer', 'Phone layout'],
    result: 'The site, the app and the brand share the same slant, colours and type.',
    cover: img('moore-website-cover'),
    images: [
      {
        src: img('moore-website-1'),
        alt: 'The website homepage',
        short: 'First screen',
        title: 'A person and the real app',
        text: ['**What you see**: A customer holding the actual app, with a real balance screen, next to a short promise.', '**The lean**: The headline, the button and the bottom edge of the page all follow the slant of the logo.'],
      },
      {
        src: img('moore-website-2'),
        alt: 'Moore website feature cards for transfers, rewards, bills and WhatsApp banking',
        short: 'Features',
        title: 'One card, one idea',
        text: ['Each feature gets a card, a line of text and a picture. Transfers, rewards, bills and WhatsApp banking can be understood at a glance, and each card opens more detail for people who want it.'],
      },
      {
        src: img('moore-website-3'),
        alt: 'Moore website showing four rising steps to start using the app',
        short: 'Getting started',
        title: 'Four steps that climb',
        text: ['**The steps**: Download, sign up, verify, then set a PIN. They rise across the page and get darker as they go.', '**Why**: Opening a bank account sounds like work. Showing the whole process at once makes it look as short as it is.'],
      },
    ],
    phone: {
        src: img('moore-website-phone'),
        alt: 'Moore website homepage on a phone',
        short: 'On a phone',
        title: 'Built for the phone it will be installed on',
        text: ['Most of the page is about getting the app, so on a phone the download button stays near the top and the four steps stack into a simple list.'],
      },
    keywords: ['website', 'web design', 'landing page', 'app website', 'fintech', 'bank website'],
  },
  {
    id: 'web-korrency',
    slug: 'korrency-website',
    searchKey: 'korrency-website',
    skill: 'website',
    client: 'korrency',
    clientName: 'Korrency',
    title: 'Korrency: the rate and the fee, before anything else',
    description: 'A website for a money transfer app, with a live rate calculator on the first screen.',
    sector: 'Money transfer',
    role: 'Website design',
    brief: 'Korrency helps people in Canada, the UK and Europe send money abroad. People comparing transfer apps want two answers first: what rate will I get, and what will it cost?',
    idea: 'Make the calculator the hero. The visitor gets a real rate before they are asked to download anything.',
    delivered: ['Homepage with a live rate calculator', 'Product pages', 'Destination country pages', 'Phone layout'],
    result: 'Live at korrency.com, covering 35 destination countries.',
    liveUrl: 'https://korrency.com/',
    cover: img('korrency-website-cover'),
    images: [
      {
        src: img('korrency-website-1'),
        alt: 'The website homepage',
        short: 'First screen',
        title: 'The calculator is the hero',
        text: ['**What it does**: Type an amount and see the rate before downloading anything.', '**Why**: It answers the question people came with, and shows the product working instead of describing it.'],
      },
      {
        src: img('korrency-website-2'),
        alt: 'Korrency website money transfer section with the app screen',
        short: 'Products',
        title: 'Show the screen, not a promise',
        text: ['Each product sits on its own block of brand colour, next to the app screen people will use. The text says plainly how long a transfer can take and when the fee is shown.'],
      },
      {
        src: img('korrency-website-3'),
        alt: 'Korrency website section listing the countries people can send money to',
        short: 'Destinations',
        title: 'Countries you recognise at a glance',
        text: ['**The list**: 35 destination countries, each with a landmark and a flag.', '**Why**: People look for one country, the one their family is in. Pictures make it quicker to find than a long list of names.'],
      },
    ],
    phone: {
        src: img('korrency-website-phone'),
        alt: 'Korrency website homepage on a phone',
        short: 'On a phone',
        title: 'Products as a stack of cards',
        text: ['On a phone the product blocks become tall cards in blue, yellow and peach. The calculator still comes first.'],
      },
    keywords: ['website', 'web design', 'remittance', 'money transfer', 'fintech', 'rate calculator'],
  },
  {
    id: 'project6',
    slug: 'Signature-Bank',
    searchKey: 'signature-bank',
    skill: 'website',
    client: 'signature-bank',
    clientName: 'Signature Bank',
    title: 'Signature Bank: every way to bank, on one site',
    description: 'A public website for a Nigerian bank, built to make digital banking feel straightforward.',
    sector: 'Banking',
    role: 'Website design',
    brief: 'The bank serves personal, private, business and institutional customers, who can bank by app, online, by USSD or in a branch. The website had to send each of them the right way.',
    idea: 'Lead with the everyday customer and the app, then give every other audience its own clear door.',
    delivered: ['Homepage', 'Personal, private, business and institutional sections', 'App and USSD banking pages', 'Phone layout'],
    result: 'Live at signaturebankng.com.',
    liveUrl: 'https://www.signaturebankng.com/',
    cover: img('signature-bank-website-cover'),
    images: [
      {
        src: img('signature-bank-website-1'),
        alt: 'The website homepage',
        short: 'First screen',
        title: 'Lead with the app',
        text: ['The first screen shows the app in a hand with one short line and the two store buttons. The menu above it sorts everyone else: personal, private, business and institutional.'],
      },
      {
        src: img('signature-bank-website-2'),
        alt: 'Signature Bank website cards for cards, business, lifestyle and digital banking',
        short: 'Services',
        title: 'Everything a customer needs, as picture cards',
        text: ['**The cards**: Cards, business banking, private banking, the app and USSD each get one picture and one button.', '**What it solves**: A bank has a lot to list. Cards with one action each keep that list easy to scan.'],
      },
      {
        src: img('signature-bank-website-3'),
        alt: 'Signature Bank website section about the mobile app',
        short: 'The app',
        title: 'Give the app its own moment',
        text: ['Halfway down, the page slows and gives the app a full section, with its three main benefits underneath. Customers who scrolled past the first screen get a second chance to download it.'],
      },
    ],
    phone: {
        src: img('signature-bank-website-phone'),
        alt: 'Signature Bank website homepage on a phone',
        short: 'On a phone',
        title: 'The app fills the screen',
        text: ['On a phone the picture of the app takes the whole first screen, with the store buttons in easy reach of a thumb.'],
      },
    keywords: ['website', 'web design', 'bank website', 'Nigeria', 'corporate website'],
  },
  {
    id: 'web-bespoka',
    slug: 'bespoka-website',
    searchKey: 'bespoka-website',
    skill: 'website',
    client: 'bespoka',
    clientName: 'Bespoka',
    title: 'Bespoka: from “how much?” to fully paid',
    description: 'The website for my own product, software for people who make clothes to order.',
    sector: 'Fashion software',
    role: 'Founder, website design',
    brief: 'Tailors and designers run their business in chats and notebooks. The website had to describe the software in the words they already use, not in software language.',
    idea: 'Tell the story of one order. The page follows it from the first price question to the final payment.',
    delivered: ['Business website', 'Marketplace homepage for buyers', 'Pricing page', 'Phone layout'],
    result: 'Live at bespoka.co.',
    liveUrl: 'https://bespoka.co/business',
    cover: img('bespoka-website-cover'),
    images: [
      {
        src: img('bespoka-website-1'),
        alt: 'The website homepage',
        short: 'First screen',
        title: 'A headline in the customer’s own words',
        text: ['**The line**: “From how much? to fully paid” is the whole story of a made-to-order job, from the first message to the last payment.', '**The proof**: Three real screens from the app sit beside it: the overview, a new order and an invoice.'],
      },
      {
        src: img('bespoka-website-2'),
        alt: 'Bespoka website section about telling the assistant what happened',
        short: 'The assistant',
        title: 'Explain AI without saying much about AI',
        text: ['**The message**: Tell Bespoka what happened and it fills in the forms.', '**The reassurance**: The next line answers the obvious worry. Nothing is saved until you approve it.'],
      },
      {
        src: img('bespoka-website-3'),
        alt: 'Bespoka website section showing portfolio pages in the app',
        short: 'Portfolio pages',
        title: 'Let the work do the selling',
        text: ['This section shows tailors what a buyer will see: their own designs, prices and reviews on a page of their own.'],
      },
    ],
    phone: {
        src: img('bespoka-website-phone'),
        alt: 'Bespoka business website on a phone',
        short: 'On a phone',
        title: 'Where tailors will read it',
        text: ['Tailors run their business from a phone, so the phone layout carries everything: the marketplace, the assistant and the cutting guides.'],
      },
    keywords: ['website', 'web design', 'SaaS website', 'fashion', 'landing page', 'tailors'],
  },
  {
    id: 'web-little-nemo',
    slug: 'little-nemo-website',
    searchKey: 'little-nemo-website',
    skill: 'website',
    client: 'little-nemo',
    clientName: 'Little Nemo Nursery',
    title: 'Little Nemo: the questions parents ask first',
    description: 'A website for a London day nursery, with a calculator for government-funded hours.',
    sector: 'Childcare',
    role: 'Website design',
    brief: 'Little Nemo is a day nursery in Tufnell Park, London. Parents want to know if their child will be happy there, what it will cost, and how to visit.',
    idea: 'Warm pictures answer the first question, a funding calculator answers the second, and a tour booking is never far away.',
    delivered: ['Homepage and nursery pages', 'Childcare funding calculator', 'Tour booking journey', 'Phone layout'],
    result: 'Live at littlenemonursery.co.uk.',
    liveUrl: 'https://littlenemonursery.co.uk/',
    cover: img('little-nemo-website-cover'),
    images: [
      {
        src: img('little-nemo-website-1'),
        alt: 'The website homepage',
        short: 'First screen',
        title: 'Warm before anything else',
        text: ['A child ready for the day, bright shapes and the nursery’s fish mascot set the mood. Two buttons sit beside them: book a visit, or get in touch.'],
      },
      {
        src: img('little-nemo-website-2'),
        alt: 'Little Nemo website cards about early years care',
        short: 'How they care',
        title: 'Childcare terms, made plain',
        text: ['Three short cards explain the early years curriculum, the key person each child is given, and how parents are kept informed. Small drawings keep it friendly.'],
      },
      {
        src: img('little-nemo-website-3'),
        alt: 'Little Nemo website funding calculator results and tour booking banner',
        short: 'Funding calculator',
        title: 'What will it cost us?',
        text: ['**What it does**: Parents choose the child’s age, their borough and their hours, then see the funded hours and an estimated weekly cost.', '**What comes next**: The offer of a tour sits right below the answer.'],
      },
    ],
    phone: {
        src: img('little-nemo-website-phone'),
        alt: 'Little Nemo website homepage on a phone',
        short: 'On a phone',
        title: 'Easy to use with one hand',
        text: ['The calculator becomes a single column of large menus, and the menu button stays in the same corner all the way down.'],
      },
    keywords: ['website', 'web design', 'nursery', 'education', 'childcare', 'small business website', 'London'],
  },
  {
    id: 'web-mango',
    slug: 'mango-website',
    searchKey: 'mango-website',
    skill: 'website',
    client: 'mango',
    clientName: 'Mango Asset Management',
    title: 'Mango: investing, sorted by who you are',
    description: 'A website for an investment manager serving individuals, institutions and intermediaries.',
    sector: 'Investment management',
    role: 'Website design',
    brief: 'Mango Asset Management looks after money for very different clients. One homepage speaking to all of them at once would have spoken clearly to none.',
    idea: 'Ask one question at the door: what type of investor are you? Everything after that is written for the answer.',
    delivered: ['Investor type landing page', 'A separate journey for each type of investor', 'Service pages', 'Phone layout'],
    result: 'Live at mangoam.com.',
    liveUrl: 'https://mangoam.com/',
    cover: img('mango-website-cover'),
    images: [
      {
        src: img('mango-website-1'),
        alt: 'The website homepage',
        short: 'First screen',
        title: 'Calm, and short on words',
        text: ['One line, one button and a gold block picture that stands for a portfolio built piece by piece. A lot of white space keeps the page feeling considered.'],
      },
      {
        src: img('mango-website-2'),
        alt: 'Mango website section showing the services on offer',
        short: 'Services',
        title: 'Services for this investor only',
        text: ['By this point the visitor has said what type of investor they are, so the services shown are the ones that apply to them.'],
      },
      {
        src: img('mango-website-3'),
        alt: 'Mango website section about the MAMVest app',
        short: 'Into the app',
        title: 'From the website to the first investment',
        text: ['**The handover**: The page says you can start with ₦1,000, then offers the MAMVest app.', '**The link**: I designed that app too, so the move from website to app feels like one journey.'],
      },
    ],
    phone: {
        src: img('mango-website-phone'),
        alt: 'Mango website for individual investors on a phone',
        short: 'On a phone',
        title: 'The question comes first',
        text: ['On a phone, the investor question opens as a clear list: institution, individual or intermediary. Each has examples, so people can tell which one they are.'],
      },
    keywords: ['website', 'web design', 'investment', 'wealth management', 'finance website'],
  },
  {
    id: 'web-cvspan',
    slug: 'cvspan-website',
    searchKey: 'cvspan-website',
    skill: 'website',
    client: 'cvspan',
    clientName: 'CVSpan',
    title: 'CVSpan: a design agency that shows its work',
    description: 'The website for CVSpan, a digital product design and development agency.',
    sector: 'Design agency',
    role: 'Website design',
    brief: 'CVSpan designs and builds digital products for private and public clients. Its own website had to prove the standard of work before anyone read a word.',
    idea: 'High contrast, big type and glossy 3D shapes set the tone, then services and finished projects follow quickly.',
    delivered: ['Homepage', 'Service pages', 'Portfolio pages', 'Phone layout'],
    result: 'Live at cvspan.com.',
    liveUrl: 'https://www.cvspan.com/',
    cover: img('cvspan-website-cover'),
    images: [
      {
        src: img('cvspan-website-1'),
        alt: 'The website homepage',
        short: 'First screen',
        title: 'Say it with confidence',
        text: ['Very large type, a dark background and two glossy 3D shapes in the brand’s blue and green. The headline is four words long.'],
      },
      {
        src: img('cvspan-website-2'),
        alt: 'CVSpan website services section',
        short: 'Services',
        title: 'Two kinds of help',
        text: ['Services are split into design and development with a simple switch, so a client only reads the half they need.'],
      },
      {
        src: img('cvspan-website-3'),
        alt: 'CVSpan website featured projects section',
        short: 'Proof',
        title: 'Finished work, then recognition',
        text: ['**The work**: Real projects appear with large pictures and a line on what each one does.', '**The recognition**: Reviews and awards follow straight after, when the visitor is already interested.'],
      },
    ],
    phone: {
        src: img('cvspan-website-phone'),
        alt: 'CVSpan website homepage on a phone',
        short: 'On a phone',
        title: 'Just as bold on a small screen',
        text: ['The big type and high contrast carry over to a phone. Services and results become a single column of dark cards.'],
      },
    keywords: ['website', 'web design', 'agency website', 'portfolio website'],
  },
  {
    id: 'web-bspdx',
    slug: 'bspdx-website',
    searchKey: 'bspdx-website',
    skill: 'website',
    client: 'bspdx',
    clientName: 'BSPDX',
    title: 'BSPDX: a studio site with one bright idea',
    description: 'The website for BSPDX, a digital experience company in London.',
    sector: 'Digital studio',
    role: 'Founder, website design',
    brief: 'BSPDX designs and builds digital products. The website had to explain what it does and who it is for, and make starting a conversation easy.',
    idea: 'Keep almost everything dark and quiet, so the one orange accent always marks what matters next.',
    delivered: ['Homepage', 'Service and industry pages', 'Case study pages', 'Phone layout'],
    result: 'Live at bspdx.co.',
    liveUrl: 'https://bspdx.co/',
    cover: img('bspdx-website-cover'),
    images: [
      {
        src: img('bspdx-website-1'),
        alt: 'The website homepage',
        short: 'First screen',
        title: 'One bright line',
        text: ['The page is dark and quiet except for two words in orange: commercial impact. That is the promise, so that is what gets the colour.'],
      },
      {
        src: img('bspdx-website-2'),
        alt: 'BSPDX website clients and products section',
        short: 'Clients and work',
        title: 'Names first, then the work',
        text: ['Client names come straight after the introduction, followed by the products that were designed and built.'],
      },
      {
        src: img('bspdx-website-3'),
        alt: 'BSPDX website list of services',
        short: 'Services',
        title: 'Three services, a few seconds each',
        text: ['Design, product engineering and software services each get one line of explanation and a short list. Nothing needs to be opened to understand the offer.'],
      },
    ],
    phone: {
        src: img('bspdx-website-phone'),
        alt: 'BSPDX website homepage on a phone',
        short: 'On a phone',
        title: 'The same quiet layout',
        text: ['The thin lines and single accent colour hold up well on a phone. Each service simply stacks under the last.'],
      },
    keywords: ['website', 'web design', 'studio website', 'agency website', 'London'],
  },

  // Brands, in the order they appear under /brands
  {
    id: 'brand-moore',
    slug: 'moore-brand',
    searchKey: 'moore-brand',
    skill: 'brand',
    client: 'moore',
    clientName: 'Moore',
    title: 'Moore: a bank that leans forward',
    description: 'The identity for a digital bank, built from one leaning letter.',
    sector: 'Digital banking',
    role: 'Brand design',
    brief: 'Moore wanted to look like an everyday friend who is good with money, and to be recognised in an app, on a poster and on a T-shirt.',
    idea: 'The M in the logo leans forward, so everything else does too: the edge of a page, the main button, a poster headline, the cut in every icon.',
    delivered: ['Logo and app icon', 'Colour and type', 'An icon set', 'Posters, cards and social templates', 'A 50-page brand guide'],
    result: 'One rule, the lean, now ties together the app, the website and print.',
    cover: img('moore-brand-cover'),
    images: [
      {
        src: img('moore-brand-2'),
        alt: 'The Moore logo, a leaning white M on blue',
        short: 'The logo',
        title: 'A letter that leans',
        text: ['**The mark**: One solid M, tilted forward.', '**In use**: It works with the name beside it, stacked above it, or alone in a small square such as an app icon.'],
      },
      {
        src: img('moore-brand-3'),
        alt: 'Moore brand idea page reading Lean in',
        short: 'The idea',
        title: 'Lean in',
        text: ['The lean says Moore is moving, and on your side. It became the rule for everything else: headlines, buttons, page edges and pictures all take the same angle.'],
      },
      {
        src: img('moore-brand-4'),
        alt: 'The Moore colour palette of blues',
        short: 'Colour',
        title: 'One blue and its family',
        text: ['Blue leads, navy replaces black, and lighter blues give the page room. Keeping to one colour makes Moore easy to spot among banks that use several.'],
      },
      {
        src: img('moore-brand-5'),
        alt: 'The Moore icon set',
        short: 'Icons',
        title: 'Icons cut from the same angle',
        text: ['The icons are solid shapes with a slanted cut, drawn as a set so they always look like they belong to Moore.'],
      },
      {
        src: img('moore-brand-6'),
        alt: 'Moore posters and business cards',
        short: 'Posters and cards',
        title: 'Short words, set large',
        text: ['**Posters**: Two to six words, big enough to read from across the road.', '**Cards**: The mark on the front, the details on the back.'],
      },
    ],
    keywords: ['brand', 'branding', 'logo', 'identity', 'brand guidelines', 'icons', 'fintech'],
  },
  {
    id: 'brand-korrency',
    slug: 'korrency-brand',
    searchKey: 'korrency-brand',
    skill: 'brand',
    client: 'korrency',
    clientName: 'Korrency',
    title: 'Korrency: money transfer with a friendly face',
    description: 'Logo, colour, type and characters for a money transfer app.',
    sector: 'Money transfer',
    role: 'Brand design',
    brief: 'Korrency moves money between countries. It had to look safe enough to trust with savings, and friendly enough not to feel like a bank.',
    idea: 'A solid, geometric K carries the trust. A cast of walking coins and a K with a face carries the warmth.',
    delivered: ['Logo and symbol', 'Colour and type', 'Character illustrations', 'Pattern and gradient', 'A 36-page brand guide'],
    result: 'The identity is in use on korrency.com and in the app.',
    cover: img('korrency-brand-cover'),
    images: [
      {
        src: img('korrency-brand-2'),
        alt: 'The Korrency logo on four backgrounds',
        short: 'The logo',
        title: 'Solid enough to trust',
        text: ['The K is heavy and geometric. It works on light, dark and coloured backgrounds, and the space around it is measured from the letter itself.'],
      },
      {
        src: img('korrency-brand-3'),
        alt: 'Korrency illustrations of a K and a coin with faces, arms and legs',
        short: 'Characters',
        title: 'Money with a friendly face',
        text: ['**The cast**: A K and a coin, each with a face, arms and boots, in blue, yellow and peach.', '**Why**: Sending money home is personal. The characters bring warmth to a subject that usually feels cold.'],
      },
      {
        src: img('korrency-brand-4'),
        alt: 'Korrency social profile and a portrait on a patterned background',
        short: 'Pattern and gradient',
        title: 'The symbol becomes a pattern',
        text: ['Repeated small, the K turns into a texture for photographs, cards and social posts. A blue to yellow gradient adds energy where a flat colour would feel plain.'],
      },
      {
        src: img('korrency-brand-5'),
        alt: 'The Korrency K symbol in white on black',
        short: 'The symbol',
        title: 'Straight cuts and quarter circles',
        text: ['Up close, the K is made from only two kinds of line. That is what keeps it sharp at the size of an app icon and at the size of a wall.'],
      },
    ],
    keywords: ['brand', 'branding', 'logo', 'identity', 'brand guidelines', 'illustration', 'fintech'],
  },
  {
    id: 'brand-terraops',
    slug: 'terraops-brand',
    searchKey: 'terraops-brand',
    skill: 'brand',
    client: 'terraops',
    clientName: 'TerraOps',
    title: 'TerraOps: protection, without the aggression',
    description: 'The identity for an executive movement and protocol service in Nigeria.',
    sector: 'Executive protection',
    role: 'Brand design',
    brief: 'TerraOps looks after executives, diplomats and expats on the move. Its clients value discretion, so the brand had to feel serious without looking like a security firm.',
    idea: 'A shield made of pillars. It reads as protection and as an institution, with a T for Terra across the top.',
    delivered: ['Logo and symbol', 'Colour and type', 'Pattern and icon set', 'Photography and tone of voice', 'Stationery and uniform mockups'],
    result: 'A complete brand guide, from the symbol to the lapel pin.',
    cover: img('terraops-brand-cover'),
    images: [
      {
        src: img('terraops-brand-4'),
        alt: 'A black and gold TerraOps envelope on a desk',
        short: 'Stationery',
        title: 'Quiet until you look closely',
        text: ['A black envelope, a gold flap and the symbol as a faint pattern. It feels expensive without raising its voice. This is a mockup.'],
      },
      {
        src: img('terraops-brand-1'),
        alt: 'The cover of the TerraOps brand guidelines',
        short: 'The guide',
        title: 'The symbol as a texture',
        text: ['The guide’s cover sets the tone: near black, plenty of space, and the symbol repeated until it becomes a pattern.'],
      },
      {
        src: img('terraops-brand-2'),
        alt: 'The TerraOps symbol on four backgrounds',
        short: 'The symbol',
        title: 'A shield made of pillars',
        text: ['**Protection**: The outline is a shield.', '**Institution**: Inside it stand five pillars, with a bar across the top that turns the whole thing into a T.'],
      },
      {
        src: img('terraops-brand-3'),
        alt: 'The TerraOps colour palette',
        short: 'Colour',
        title: 'Mostly black, a little gold',
        text: ['Black, white and cream do most of the work. Gold is kept for emphasis, so it still means something when it appears.'],
      },
      {
        src: img('terraops-brand-5'),
        alt: 'A TerraOps lapel pin on a suit and an embroidered polo shirt',
        short: 'Worn by the team',
        title: 'Small enough to be discreet',
        text: ['A lapel pin for a suit and an embroidered mark for a polo shirt. People who need to know will recognise it, and nobody else has to. These are mockups.'],
      },
    ],
    keywords: ['brand', 'branding', 'logo', 'identity', 'brand guidelines', 'security', 'luxury'],
  },
  {
    id: 'brand-bespoka',
    slug: 'bespoka-brand',
    searchKey: 'bespoka-brand',
    skill: 'brand',
    client: 'bespoka',
    clientName: 'Bespoka',
    title: 'Bespoka: a letter cut from cloth',
    description: 'The identity for my own product, drawn from folds, stitches and patterns.',
    sector: 'Fashion software',
    role: 'Founder, brand design',
    brief: 'Bespoka is software for people who make clothes. The brand had to respect the craft and still look at home on a phone screen.',
    idea: 'Two folds run through a solid B, like cloth falling over a body. The same folds become the colour, and stitches and weaves become the patterns.',
    delivered: ['Logo and app icon', 'Colour and gradients', 'Patterns and stitch lines', 'Icon style', 'Packaging and merchandise mockups', 'A 42-page brand guide'],
    result: 'In use across the Bespoka website, app and social posts.',
    cover: img('bespoka-brand-cover'),
    images: [
      {
        src: img('bespoka-brand-2'),
        alt: 'The Bespoka logo, a white B with two folds',
        short: 'The logo',
        title: 'Two folds through a solid B',
        text: ['The logo is called Drape. Two curves run through the letter the way cloth falls over a body. It stays readable from a shop sign down to an app icon.'],
      },
      {
        src: img('bespoka-brand-3'),
        alt: 'The Bespoka colour palette',
        short: 'Colour',
        title: 'Navy first, then violet and pink',
        text: ['Navy carries the text and the main buttons. Violet and pink bring energy to backgrounds and campaigns, never to status messages.'],
      },
      {
        src: img('bespoka-brand-4'),
        alt: 'Bespoka fold gradients in six colours',
        short: 'Backgrounds',
        title: 'Folds in six colours',
        text: ['The drape is used only as a background, always large and never stretched. Six colours give each kind of message its own mood.'],
      },
      {
        src: img('bespoka-brand-5'),
        alt: 'Four Bespoka patterns based on weaving and stitching',
        short: 'Patterns',
        title: 'Borrowed from the workroom',
        text: ['A weave, a row of buttons, a running stitch and a cross stitch. Each one comes from making clothes, and each has its own job.'],
      },
      {
        src: img('bespoka-brand-6'),
        alt: 'Bespoka logo on a box, mug, bottle and notebook',
        short: 'Everyday items',
        title: 'One colour and plenty of space',
        text: ['A delivery box, a mug, a bottle and a notebook show how simple the brand can be. One mark, one colour, lots of room. These are mockups.'],
      },
    ],
    keywords: ['brand', 'branding', 'logo', 'identity', 'brand guidelines', 'pattern', 'fashion'],
  },
  {
    id: 'brand-cvspan',
    slug: 'cvspan-brand',
    searchKey: 'cvspan-brand',
    skill: 'brand',
    client: 'cvspan',
    clientName: 'CVSpan',
    title: 'CVSpan: a bold mark for a design agency',
    description: 'Logo and visual style for a digital design and development agency.',
    sector: 'Design agency',
    role: 'Brand design',
    brief: 'CVSpan needed a mark that stays strong next to the many client logos it appears beside.',
    idea: 'Draw the C and the V as one continuous outline, then give it loud colours to live on: electric blue, bright green and near black.',
    delivered: ['Logo', 'Colour', 'Website look and feel'],
    result: 'In use across cvspan.com.',
    liveUrl: 'https://www.cvspan.com/',
    cover: img('cvspan-brand-cover'),
    images: [
      {
        src: img('cvspan-brand-2'),
        alt: 'The CVSpan mark in four colour pairs',
        short: 'The mark',
        title: 'One line, two letters',
        text: ['The C and the V are drawn as a single outline. It works in every colour pair, which matters for a logo that often sits beside other logos.'],
      },
      {
        src: img('cvspan-brand-1'),
        alt: 'The CVSpan logo in white on near black',
        short: 'The full logo',
        title: 'The mark becomes the name',
        text: ['The outline leads straight into the word SPAN, so the symbol and the name read as one.'],
      },
      {
        src: img('cvspan-website-1'),
        alt: 'The CVSpan website homepage using the brand colours',
        short: 'In use',
        title: 'Loud colours, used with care',
        text: ['On the website the brand’s blue and green appear as light and glass against near black, and the type does the talking.'],
      },
    ],
    keywords: ['brand', 'branding', 'logo', 'identity', 'agency'],
  },
];

/** The client each product case study belongs to, so it can share a card and link to its website and brand. */
export const PRODUCT_CLIENT: Record<string, string> = {
  project8: 'lens',
  project9: 'lens-platform',
  project10: 'strata',
  project1: 'hydra',
  project2: 'qore',
  project3: 'mamvest',
  project4: 'moore',
  project5: 'undp',
  project7: 'bespoka',
};

/** The order clients appear in under "All work", so the first screen mixes products, websites and brands. */
export const CLIENT_ORDER = [
  'lens', 'moore', 'korrency', 'qore', 'terraops', 'bespoka', 'lens-platform', 'signature-bank',
  'hydra', 'little-nemo', 'mamvest', 'mango', 'undp', 'cvspan', 'bspdx', 'strata',
];
