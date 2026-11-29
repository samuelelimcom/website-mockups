// Single source of truth for business facts. Only put things here that are
// verified (prospect sheet / the business's own Facebook page). Never invent
// prices, years in business, licences, guarantees, ratings or testimonials.
export const site = {
  name: 'Carolina Cleaning LLC',
  short: 'Carolina Cleaning',
  tagline: 'House cleaning · Little River, SC',
  city: 'Little River',
  region: 'SC',
  area: 'Horry and Brunswick counties',
  phoneHref: '+18433609848',
  phoneDisplay: '(843) 360-9848',
  facebook: 'https://www.facebook.com/carolinacleaningservicellc',
  designer: { name: 'Samuel Lim', url: 'https://samuelelim.com' },
};

// Towns that sit inside the two counties the business says it serves.
export const towns = ['Little River', 'North Myrtle Beach', 'Longs', 'Myrtle Beach', 'Calabash', 'Carolina Shores', 'Sunset Beach', 'Ocean Isle Beach'];

// Example checklist, true of house cleaning in general; to be confirmed with the owner.
export const rooms = [
  ['Kitchen', ['Counters and backsplash wiped', 'Sink and taps shined', 'Appliance fronts cleaned', 'Floor vacuumed and mopped']],
  ['Bathrooms', ['Shower, tub and tile scrubbed', 'Toilet cleaned inside and out', 'Mirrors and taps polished', 'Floor washed']],
  ['Bedrooms & living areas', ['Surfaces dusted', 'Carpets and rugs vacuumed', 'Mirrors and glass wiped', 'Tidy finish, room by room']],
  ['Floors & entry', ['Sand and grit vacuumed up', 'Hard floors mopped', 'Baseboards wiped where reachable', 'Bins emptied']],
];

export const services = [
  {
    slug: 'regular-house-cleaning',
    surface: 'counter',
    pre: 'regular',
    name: 'Regular house cleaning',
    nav: 'Regular cleaning',
    kicker: 'Weekly · every two weeks · monthly',
    short: 'A standing visit that keeps the kitchen, bathrooms and floors under control, so the house never gets ahead of you.',
    headline: 'The house stays clean, and it is not your Saturday that pays for it.',
    lede: 'A regular visit on a rhythm that suits your household. The same routine every time, so you always know what you are coming home to.',
    whatTitle: 'What a regular visit looks after',
    what: [
      ['Kitchen', 'Counters, sink, appliance fronts and the floor: the room that shows a busy week first.'],
      ['Bathrooms', 'Shower, toilet, basin, mirrors and floor, cleaned properly rather than wiped over.'],
      ['Living areas and bedrooms', 'Dusting, vacuuming and a tidy finish in the rooms you actually live in.'],
    ],
    steps: [
      ['Tell us about your home', 'Bedrooms, bathrooms and how often you would like a visit. It takes about a minute.'],
      ['Agree the routine', 'What matters most to you, what to leave alone, and how to get in if you are out.'],
      ['Come home to it done', 'The same care on every visit, on the day you were told.'],
    ],
    faqs: [
      ['How often should I book?', 'Every two weeks suits most households. Weekly makes sense with children, pets or a lot of beach sand; monthly works for a home that is lightly used.'],
      ['Do I need to be home?', 'No. Many people are at work or out when their home is cleaned. Access is agreed with you beforehand.'],
      ['Can I ask for things to be done a certain way?', 'Yes. Tell us what matters to you, and what you would rather was left alone, when you ask for your quote.'],
    ],
  },
  {
    slug: 'deep-cleaning',
    surface: 'tile',
    pre: 'deep',
    name: 'Deep cleaning',
    nav: 'Deep cleaning',
    kicker: 'One-off · seasonal · before guests',
    short: 'A slower, more thorough clean for the build-up a quick tidy never reaches: tile, grout, baseboards and behind things.',
    headline: 'For the corners a quick clean never reaches.',
    lede: 'Soap film on the shower tile, dust along the baseboards, the kitchen after a long season. A deep clean takes more time on purpose and resets the whole house.',
    whatTitle: 'Where a deep clean spends its time',
    what: [
      ['Bathroom tile and grout', 'Soap film and hard-water marks build slowly in a humid coastal climate. They need scrubbing, not wiping.'],
      ['Kitchen build-up', 'Grease on the backsplash and cabinet fronts, and the edges where crumbs collect.'],
      ['The overlooked places', 'Baseboards, door frames, vents, window sills and the tops of things.'],
    ],
    steps: [
      ['Tell us what is bothering you', 'The rooms, the problem spots and when you need it done by.'],
      ['Allow the time it needs', 'A deep clean is longer than a regular visit. You will know what to expect before the day.'],
      ['Start fresh', 'Many people follow a deep clean with regular visits, because keeping it up is far easier than catching up.'],
    ],
    faqs: [
      ['How is a deep clean different from a regular clean?', 'It covers the same rooms and then goes further: build-up on tile and grout, baseboards, door frames and other detail a maintenance visit does not have time for.'],
      ['When is a deep clean worth it?', 'Before guests or the holidays, at the change of season, after building work, or as the first visit before starting regular cleaning.'],
      ['How long does it take?', 'It depends on the size of the home and how long it has been. Tell us about your home and you will get an honest estimate with your quote.'],
    ],
  },
  {
    slug: 'move-in-move-out-cleaning',
    surface: 'floor',
    pre: 'move',
    name: 'Move-in & move-out cleaning',
    nav: 'Move-in / move-out',
    kicker: 'Empty homes · handovers · new starts',
    short: 'An empty-home clean from the top shelf to the floor, for the day you hand back the keys or the day before you unpack.',
    headline: 'Hand over the keys to a home that is properly clean.',
    lede: 'Moving is enough work already. With the furniture out, every cupboard, shelf and floor can be cleaned edge to edge, ready for a walkthrough or for your own boxes.',
    whatTitle: 'What an empty home lets us reach',
    what: [
      ['Inside cupboards and drawers', 'Shelves, drawers and closets wiped out, which is the first place a new owner or tenant looks.'],
      ['Floors, edge to edge', 'Grit and sand vacuumed from the corners, hard floors mopped right to the baseboards.'],
      ['Kitchen and bathrooms', 'The rooms that decide how a walkthrough feels, cleaned in full.'],
    ],
    steps: [
      ['Give us your date', 'Closing day, end of lease or move-in day, and the size of the home.'],
      ['Empty the rooms', 'The clean is most thorough once furniture and boxes are out.'],
      ['Walk through with confidence', 'Hand it over, or start unpacking into a home that is truly clean.'],
    ],
    faqs: [
      ['Should the home be empty first?', 'Ideally, yes. An empty home is the only time every cupboard, corner and floor can be reached.'],
      ['Can you clean before I move in?', 'Yes. A move-in clean is done before your furniture arrives, so everything you unpack goes onto clean shelves and floors.'],
      ['How far ahead should I ask?', 'As soon as you know your date. Moving days cluster at the end of the month.'],
    ],
  },
];
