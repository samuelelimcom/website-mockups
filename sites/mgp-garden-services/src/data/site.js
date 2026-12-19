// Single source of truth for business facts. Only verified facts go here
// (from the prospect sheet and the business's own Facebook page). Never invent
// prices, years in business, licences, guarantees, ratings or testimonials.
export const site = {
  name: 'MGP Garden Services',
  short: 'MGP',
  tagline: 'Garden services · Perth',
  city: 'Perth',
  region: 'WA',
  area: 'Perth, Western Australia',
  phoneHref: '+61451457944',
  phoneDisplay: '0451 457 944',
  designer: { name: 'Samuel Lim', url: 'https://samuelelim.com' },
};

// The five services the business lists on its own Facebook page. Copy is
// general and true of the trade, not claims about this business.
export const services = [
  {
    key: 'lawn',
    name: 'Lawn care',
    short: 'Regular mowing, edging and a clean finish, so the lawn looks looked-after every week, not just after a big clean-up.',
    icon: 'M4 20h16M6 20c0-4 1-7 2-9M10 20c0-5 .5-9 2-12M14 20c0-4 1-7 3-10M18 20c0-3 .5-5 1-6',
  },
  {
    key: 'garden',
    name: 'Gardening',
    short: 'Weeding, pruning, hedging and tidy beds. The jobs that slip when weekends fill up.',
    icon: 'M12 21v-8M12 13c-4 0-6-3-6-7 4 0 6 3 6 7zM12 13c4 0 6-3 6-7-4 0-6 3-6 7z',
  },
  {
    key: 'retic',
    name: 'Reticulation',
    short: 'Sprinklers that pop up, spray where they should and stop wasting water on the paving. Repairs, adjustments and new zones.',
    icon: 'M12 21v-6M9 15h6M12 15V9M12 9c-3-2-6-2-8-1M12 9c3-2 6-2 8-1M12 9c-1-3-1-5 0-6',
  },
  {
    key: 'stump',
    name: 'Stump grinding',
    short: 'That old stump in the lawn ground down below the surface, so you can mow, plant or pave right over the spot.',
    icon: 'M5 20h14M7 20v-7c0-2 2-3 5-3s5 1 5 3v7M9 13c1 1 5 1 6 0M12 10V6M12 6l-2-2M12 6l2-2',
  },
  {
    key: 'landscape',
    name: 'Landscaping',
    short: 'New beds, mulch, plants that cope with Perth summers and a layout that is easy to look after.',
    icon: 'M3 20h18M5 20l5-9 3 5 2-3 4 7M15 7a2 2 0 1 0 0-.01',
  },
];
