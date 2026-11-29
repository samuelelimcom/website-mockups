// Single source of truth for business facts. Only verified facts (from the
// prospect sheet and the business's own Facebook page). No rating is shown
// because the Google profile was not verified. Never invent prices, years in
// business, licences, guarantees or testimonials.
export const site = {
  name: 'A Wash Above Pressure Washing',
  short: 'A Wash Above',
  tagline: 'Pressure washing · Mobile, AL',
  city: 'Mobile',
  region: 'AL',
  area: 'Mobile, AL and nearby',
  phoneHref: '+12517530396',
  phoneDisplay: '(251) 753-0396',
  facebook: 'https://www.facebook.com/p/A-Wash-Above-Pressure-Washing-LLC-100083278003677/',
  designer: { name: 'Samuel Lim', url: 'https://samuelelim.com' },
};

export const services = [
  {
    slug: 'truck-fleet-washing',
    surface: 'truck',
    job: 'truck',
    name: 'Truck & fleet washing',
    short: 'Box trucks, work vans and trailers. Road film, diesel soot and lovebugs off, so the truck reads like a billboard again.',
    kicker: 'For businesses',
    headline: 'Your truck is the ad that drives past every customer.',
    lede: 'A white box truck turns grey one mile at a time. Road spray, exhaust film and two lovebug seasons a year bake on in the Gulf Coast heat, and customers notice before you do.',
    what: [
      ['Road film', 'A greasy grey layer thrown up from wet roads. It dulls paint and hides lettering.'],
      ['Lovebugs and insects', 'May and September on the Gulf Coast. Left in the sun, they are acidic enough to mark paint.'],
      ['Exhaust and brake dust', 'Soot along the back doors and black rings on the wheels.'],
    ],
    steps: [
      ['Plan around your routes', 'Early mornings, evenings or weekends, so a truck is never off the road when it should be earning.'],
      ['Loosen, then wash', 'A vehicle-safe detergent breaks the film down before any pressure touches the paint, decals or wrap.'],
      ['Rinse top to bottom', 'Box, cab, wheels and back doors, finished so nothing streaks back down as it dries.'],
    ],
    faqs: [
      ['Can you wash several trucks in one visit?', 'That is the usual way to do it: one visit, every vehicle parked in one place, washed in turn.'],
      ['Is it safe for wraps and vinyl lettering?', 'Yes, with the right detergent, distance and nozzle. Edges of decals are never blasted head on.'],
      ['Can we set up a regular schedule?', 'Most fleets do, monthly or every couple of weeks. Ask about it when you request a quote.'],
    ],
  },
  {
    slug: 'house-washing',
    surface: 'siding',
    job: 'house',
    name: 'House washing',
    short: 'Green mildew, pine pollen and spider webs off vinyl, brick and painted siding, at a pressure that does not hurt it.',
    kicker: 'For homes',
    headline: 'That green on the shady side is not dirt. It is growing.',
    lede: 'Mobile gets more rain than almost anywhere in the country, and the humidity never really leaves. Mildew and algae love the north wall and anywhere shrubs keep the siding damp.',
    what: [
      ['Mildew and algae', 'The green and black film that shows up first on the shady side and under eaves.'],
      ['Pine pollen', 'The yellow coat every spring that turns to grey streaks after the first rain.'],
      ['Webs and wasp nests', 'Tucked under soffits, around porch lights and window frames.'],
    ],
    steps: [
      ['Walk the house first', 'Plants, outlets, lights and window seals are checked before any water comes out.'],
      ['Treat the growth', 'A siding-safe cleaner goes on and is given time to work, so the pressure can stay low.'],
      ['Rinse gently', 'A wide, soft rinse carries everything away. No lifted panels, no water forced behind them.'],
    ],
    faqs: [
      ['Will it damage my siding or windows?', 'House washing uses low pressure on purpose. The cleaner does the work, not the force.'],
      ['What about my plants?', 'Plants near the house are wetted before and rinsed after, so the cleaner does not sit on them.'],
      ['Do I need to be home?', 'Usually not. Access to an outdoor tap and the sides of the house is enough.'],
    ],
  },
  {
    slug: 'driveways-sidewalks',
    surface: 'concrete',
    job: 'driveway',
    name: 'Driveways & sidewalks',
    short: 'Black mildew, oak leaf stains and tyre marks lifted in even passes, edge to edge, so the concrete dries without stripes.',
    kicker: 'For homes & lots',
    headline: 'Your driveway is the first thing every visitor walks on.',
    lede: 'Concrete under live oaks and pines darkens so slowly you stop seeing it. Then one clean strip shows the colour it was poured in, and the rest suddenly looks tired.',
    what: [
      ['Black mildew', 'The dark film that also makes walkways slick after a summer storm.'],
      ['Leaf and tannin stains', 'Brown shadows left by wet oak leaves that sat for a season.'],
      ['Tyre marks and oil', 'Ground in a little every day where the car turns and parks.'],
    ],
    steps: [
      ['Clear and pre-treat', 'Debris is blown off and stubborn stains get a treatment before washing.'],
      ['Surface-clean in passes', 'Overlapping, even passes so the concrete dries one colour, not striped.'],
      ['Edges and joints', 'Curbs, expansion joints and the garage threshold are finished by hand.'],
    ],
    faqs: [
      ['Can pressure washing damage concrete?', 'Used correctly, no. The right tip, distance and pace clean the surface without cutting into it.'],
      ['Do you wash business parking areas too?', 'Sidewalks, entrances, dumpster pads and lots are the same work on a bigger scale.'],
      ['How long does it stay clean?', 'In this climate, growth comes back eventually. Most people wash once or twice a year.'],
    ],
  },
];
