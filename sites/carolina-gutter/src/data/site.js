// Single source of truth for business facts. Only verified facts go here.
// Verified: name, town (Lincolnton, NC), trade (seamless gutters), public Facebook page.
// NOT verified, so deliberately absent: phone, Google rating and review count,
// prices, years in business, licences, insurance, warranties, staff names.
export const site = {
  name: 'Carolina Gutter',
  short: 'Carolina Gutter',
  tagline: 'Seamless gutters · Lincolnton, NC',
  city: 'Lincolnton',
  region: 'NC',
  area: 'Lincolnton and Lincoln County',
  facebook: 'https://www.facebook.com/carolinaGutterservices',
  gbp: 'https://www.google.com/maps/search/?api=1&query=Carolina+Gutter+Services+Lincolnton+NC',
  designer: { name: 'Samuel Lim', url: 'https://samuelelim.com' },
};

export const services = [
  {
    slug: 'seamless-gutters',
    variant: 'install',
    pre: 'new',
    name: 'Seamless gutters',
    short: 'Formed on site from one coil to the exact length of your eave, so there are no joints along the run to drip or pull apart.',
    kicker: 'Installation',
    headline: 'Every joint in a gutter is a leak waiting for a hard rain.',
    lede: 'Sectional gutters are pieced together from short lengths, and every seam is sealed with caulk that dries out. A seamless gutter is rolled out in one continuous piece at your house, cut to fit, and only joined where it has to be: the corners and the outlets.',
    what: [
      ['Measured on the house', 'Each run is measured from the eave itself, then formed to that length on the spot.'],
      ['K-style profile', 'The classic profile on most Carolina homes. It holds more water than a half-round of the same width and sits neatly against the fascia.'],
      ['Downspouts placed with purpose', 'Outlets go where the water can be led away from the foundation, beds and walkways.'],
    ],
    steps: [
      ['Walk the roofline', 'Fascia condition, roof pitch, valleys and where the water should end up are all checked first.'],
      ['Form it on site', 'Coil goes into the gutter machine and comes out as one length, cut to fit your eave.'],
      ['Hang, pitch and test', 'Hidden hangers, a gentle slope toward each outlet, and a hose test before anyone leaves.'],
    ],
    faqs: [
      ['What does seamless actually mean?', 'No joints along a straight run. The only seams are where they cannot be avoided: inside and outside corners, end caps and downspout outlets.'],
      ['Why does my old gutter leak at the seams?', 'Sectional gutters rely on sealant at every joint. Sun and temperature swings dry it out, and the joint starts to drip, usually right where you do not want it.'],
      ['How long does an install take?', 'That depends on the size and shape of the house. You will get a time estimate along with your quote.'],
    ],
  },
  {
    slug: 'gutter-cleaning',
    variant: 'clean',
    pre: 'clean',
    name: 'Gutter cleaning',
    short: 'Leaves, pine needles and roof grit cleared out by hand, then flushed so the downspouts run free again.',
    kicker: 'Cleaning',
    headline: 'A full gutter is just a ledge for water to fall off.',
    lede: 'Lincoln County is oak, maple and pine country. By late fall a gutter can be packed tight, and the next storm pours straight over the front edge, onto the beds and against the foundation. Cleaning puts the system back to work.',
    what: [
      ['Leaves and needles', 'They mat together in the trough and in the top of each downspout.'],
      ['Roof grit', 'Shingle granules settle in the bottom and turn the debris into sludge.'],
      ['Blocked downspouts', 'Water that cannot get out backs up and spills over the front.'],
    ],
    steps: [
      ['Clear by hand', 'Debris is scooped out along every run, not just blown off the roof into your yard.'],
      ['Flush the system', 'Each run is flushed so you can see the water reach the outlet and leave the downspout.'],
      ['Report back', 'Loose hangers, sagging runs or drips at corners get pointed out so nothing is a surprise.'],
    ],
    faqs: [
      ['How often should gutters be cleaned?', 'Most homes under trees need it at least once a year, usually after the leaves drop. Heavy pine cover can need more.'],
      ['Do I need to be home?', 'Usually not, as long as there is safe access to the roofline and an outdoor tap.'],
      ['Can a clogged gutter damage the house?', 'Overflow soaks the fascia and the ground right at the foundation. Over time that is how fascia rots and crawlspaces get wet.'],
    ],
  },
  {
    slug: 'gutter-guards',
    variant: 'guard',
    pre: 'guards',
    name: 'Gutter guards',
    short: 'A cover over the trough that lets rain through and sends leaves over the edge, so the gutter stays open between cleanings.',
    kicker: 'Protection',
    headline: 'Let the rain in. Keep the leaves out.',
    lede: 'A guard sits over the top of the gutter. Water passes through the openings and into the trough, while leaves and needles ride off the front. It does not make a gutter maintenance free, but it keeps the big stuff from packing in.',
    what: [
      ['Leaves stay on top', 'They dry out on the guard and blow or wash off instead of rotting in the trough.'],
      ['Water still gets in', 'Rain runs through the openings and along the gutter to the downspout.'],
      ['Fewer ladder days', 'Less debris in the trough means fewer clogs between cleanings.'],
    ],
    steps: [
      ['Clean first', 'Guards go onto a clean, sound gutter, so the system starts empty.'],
      ['Fit the guard', 'Sections are fitted to the gutter and fastened so wind cannot lift them.'],
      ['Check the flow', 'Water is run across the roof edge to make sure it ends up in the gutter, not over it.'],
    ],
    faqs: [
      ['Do guards stop all cleaning?', 'No guard is truly maintenance free. They keep leaves out of the trough, but the top may still need an occasional brush-off.'],
      ['Will they work with pine needles?', 'Fine-opening guards handle needles better than wide-opening ones. Which suits your roof is part of the quote.'],
      ['Can guards go on my existing gutters?', 'Often, if the gutters are sound and pitched correctly. If they are not, it may make more sense to replace the run.'],
    ],
  },
];
