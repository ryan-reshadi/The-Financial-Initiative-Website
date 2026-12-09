import bridgeNetworkLogo from '../assets/partners/bridge-network-logo.svg';
import civicCapitalLabLogo from '../assets/partners/civic-capital-lab-logo.svg';

export const programs = [
  {
    num: '01',
    slug: 'budgeting-saving',
    title: 'Budgeting & Saving',
    desc: 'Master the fundamentals of managing money. From tracking income and expenses to building an emergency fund, students leave this session with a real, working budget they can use immediately.',
    topics: ['50/30/20 Rule', 'Emergency Funds', 'Expense Tracking'],
    outcomes: [
      'Build a working budget you can use immediately.',
      'Track income and expenses.',
      'Start an emergency fund.',
    ],
    tool: {
      label: 'Try the budget splitter',
      to: '/tools#budget-tool',
    },
  },
  {
    num: '02',
    slug: 'investing-101',
    title: 'Investing 101',
    desc: 'Demystifying the stock market for beginners. Covering index funds, compound interest, risk tolerance, and why starting young gives you a massive advantage over time.',
    topics: ['Index Funds', 'Compound Interest', 'Risk & Return'],
    outcomes: [
      'Explain how index funds work.',
      'See how compound interest grows money over time.',
      'Describe risk tolerance and risk versus return.',
    ],
    tool: {
      label: 'Try the compound growth estimate',
      to: '/tools#compound-tool',
    },
  },
  {
    num: '03',
    slug: 'credit-debt',
    title: 'Credit & Debt',
    desc: 'Understanding credit scores, how debt works, and how to use credit cards responsibly. We break down what lenders actually look at and how to build a strong financial reputation early.',
    topics: ['Credit Scores', 'Interest Rates', 'Debt Management'],
    outcomes: [
      'Understand what makes up a credit score.',
      'Compare interest rates and their cost.',
      'Use a credit card responsibly.',
    ],
  },
  {
    num: '04',
    slug: 'taxes-income',
    title: 'Taxes & Income',
    desc: 'A practical guide to understanding your paycheck, filing taxes for the first time, and learning what deductions and credits actually mean for your wallet.',
    topics: ['W-2 & 1099', 'Tax Filing', 'Deductions & Credits'],
    outcomes: [
      'Read a paycheck and understand W-2 and 1099 forms.',
      'Know the first steps to file a tax return.',
      'Understand deductions and credits.',
    ],
  },
  {
    num: '05',
    slug: 'esg-investing',
    title: 'ESG & Sustainable Investing',
    desc: 'An introduction to Environmental, Social, and Governance (ESG) investing — how values-aligned portfolios work, why companies are rated on sustainability, and how young investors can build a future they believe in.',
    topics: ['ESG Ratings', 'Green Finance', 'Impact Investing'],
    outcomes: [
      'Explain how ESG ratings work.',
      'Describe values-aligned portfolios.',
      'Compare green finance and impact investing options.',
    ],
  },
];

export const impactStats = [
  {
    value: 2000,
    suffix: '+',
    label: 'Students Reached',
    desc: 'Across workshops, events, and outreach',
  },
  {
    value: 12,
    suffix: '',
    label: 'Countries Reached',
    desc: 'Growing Globally',
  },
  {
    value: 100,
    suffix: '%',
    label: 'Free Programs',
    desc: 'No cost, ever',
  },
];

export const partners = [
  {
    img: 'https://media.base44.com/images/public/6a0df060db6599875b161311/cea921b3e_image.png',
    name: 'PinkAware',
    role: 'Community Impact Partner',
    bg: '#fff0f5',
  },
  {
    img: bridgeNetworkLogo,
    name: 'The Bridge Network',
    role: 'Strategic Partnership',
    bg: '#0f1419',
  },
  {
    img: civicCapitalLabLogo,
    name: 'Civic Capital Lab',
    role: 'International & Research Partner',
    bg: '#fff',
  },{
    name: 'William Blair',
    role: 'Corporate Partner',
    img: '/images.jpeg', 
    bg: '#ffffff'
  },{
    name: 'Young Investors Society',
    role: 'Strategic Outreach Partner',
    img: '/yis-logo.svg', 
    bg: '#ffffff'
  },
  {
    name: 'Dodge & Cox',
    role: 'Corporate Partner',
    img: '/DC_socialmedia_1200x1200.png', 
    bg: '#ffffff'
  },
];

export const CONTACT_EMAIL = 'thefinancialinitiative52@gmail.com';
