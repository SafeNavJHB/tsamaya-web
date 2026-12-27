import { stats, fmt } from '../../site.config.mjs';
import { F } from '../faqs.mjs';
import { sec } from '../kit.mjs';
import { topicPage, prose, ul, grid, table } from '../topic.mjs';
import { BANDS_LEAD, NIGHT_PAGES } from '../night.mjs';
import { PREMIUM_NOTE, PREMIUM_COST, OPEN_ROAD } from '../facts.mjs';

// Long drives and road trips (added 2026-11-29, for the December holiday
// campaign: docs/growth/PLAN.md, experiment E5, in the app repo). The site had
// no page for the three things the app does for a drive between cities: the
// road trip planner (What's New 2026-10-23), the stretches-to-watch list on a
// drive of over 150 km (2026-10-16) and the rated national and regional
// roads (2026-11-02 and 2026-11-03). The slug is not seasonal on purpose: the December section
// is one section, so the page is not dead in January.
//
// Every claim about the app is taken from a released What's New entry or from
// copy already on this site. EDITORIAL RULES as everywhere: roads and metros
// only, never a suburb or a town named as risky; never "safe" as a promise;
// figures from stats.json; no em dashes; other apps by kind only.

const nMetros = stats.totals.metros;
const red = (t) => stats.byTime[t].red;

const why = sec({
  id: 'why',
  kick: 'Why a long drive is different',
  title: 'You will be somewhere else when it gets dark',
  lead: BANDS_LEAD,
  inner: prose(
    `<p>A drive across town happens in one part of the day. A drive of six hours does not: you leave in daylight and can reach the last city in the evening or after dark, when its ratings are different. Tsamaya scores each part of a trip at the time you will drive it, so the same route can read well at 06:00 and poorly at 15:00.</p>`,
    `<p>Across the ${nMetros} places Tsamaya rates, ${fmt(red('night'))} of ${fmt(stats.totals.zones)} rated areas are high risk at night, against ${fmt(red('day'))} in the day. These are counts of rated areas, not a forecast of what will happen on a given drive.</p>`,
  ),
});

const plan = sec({
  id: 'plan',
  kick: 'Plan it',
  title: 'Road trip, in the Where to? bar',
  lead: 'Tap Road trip, put your stops on the map, and say when you are leaving. The planner works out the rest by the clock.',
  inner: `${grid([
    ['Stops on a map', 'Add the places you will stop and how long you will spend at each. Drag them into order, or let Best order work out the quickest one. Your destination stays last.'],
    ['Rated by the clock', 'Each part of the drive is rated at the time you will drive it, from when you leave and how long each stop takes.'],
    ['Every stop, on arrival', 'Each stop shows how its area is rated at the hour you will get there, so a fuel stop that is fine at noon is not a surprise at dusk.'],
    ['Where it runs into the dark', 'A strip shows the whole drive and the point where it runs into the evening and the night. Move your leaving time and watch it change.'],
    ['The evening before', 'Save the trip and Tsamaya reminds you the evening before. A checklist helps you get the car ready.'],
    ['Bring a trip with you', 'A trip you have already laid out in Google Maps can be imported instead of built again.'],
  ])}
    ${prose(`<p>The planner is free. With Tsamaya Premium it takes up to 10 stops, places overnight stops for you from the daily limits you set, and shows fuel stations along the way. ${PREMIUM_NOTE} ${PREMIUM_COST}</p>`)}`,
});

const stretches = sec({
  id: 'stretches',
  kick: 'On the route card',
  title: 'The stretches to watch, in the order you reach them',
  lead: 'On a drive of over 150 km, or over 150 km between two stops, each route option shows a list instead of an A to E letter. One letter cannot describe six hours of road.',
  inner: prose(
    ul([
      'The medium- and high-risk roads and areas on the route, in the order you will reach them.',
      'Roughly what time you will get to each one, and whether that is in the evening or after dark.',
      'How long each stretch is.',
      'A city\'s areas grouped together, with the low-risk ones a tap away.',
      'A line at the bottom that says how much of the drive has no risk rating yet.',
    ]),
    `<p>This list is free for everyone. Compare it across the Fastest, Balanced and Lower-risk options before you choose, and again with a different leaving time.</p>`,
  ),
});

// The national roads people drive in the holidays, with the rated places each
// one passes. Keys are checked against stats.json at build time, so a metro
// that is renamed or removed fails the build instead of leaving a dead link.
const metro = Object.fromEntries(stats.metros.map((m) => [m.key, m]));
const places = (keys) => keys.map((k) => {
  if (!metro[k]) throw new Error(`road-trips.mjs: no metro "${k}" in stats.json`);
  return `<a href="${metro[k].slug}.html">${metro[k].name}</a>`;
}).join(', ');
const ROADS = [
  ['Gauteng to Durban', 'N3', ['johannesburg', 'ekurhuleni', 'pietermaritzburg', 'durban']],
  ['Gauteng to Cape Town', 'N1', ['johannesburg', 'vaal', 'welkom', 'bloemfontein', 'beaufort_west', 'paarl', 'cape_town']],
  ['Cape Town along the coast to the Eastern Cape', 'N2', ['cape_town', 'mossel_bay', 'george', 'gqeberha', 'east_london', 'mthatha']],
  ['Gauteng to the Kruger National Park', 'N4 and N12', ['pretoria', 'emalahleni', 'kruger']],
  ['Gauteng to Limpopo', 'N1', ['pretoria', 'polokwane', 'thohoyandou']],
  ['Gauteng to Sun City and Pilanesberg', 'N4', ['pretoria', 'madibeng', 'rustenburg', 'pilanesberg']],
];

const openRoad = sec({
  id: 'open-road',
  kick: 'Between the cities',
  title: 'What is rated on the open road, and what is not',
  lead: `Tsamaya has ratings in ${nMetros} places, and on the main roads between them. Smaller roads have none.`,
  inner: `${prose(
    `<p>${OPEN_ROAD.rated} That rating is the same at every hour, because the police figures carry no time of day. It describes a whole precinct, not one spot on the road.</p>`,
    `<p>On top of it, some stretches of the N1, N2, N3, N4 and N12 are rated on evidence of their own, such as the N3 between the De Hoek and Wilge toll plazas, which is rated high risk after dark. Your route list names a stretch like that with the time of day you will reach it.</p>`,
    `<p>${OPEN_ROAD.rest} Tsamaya still gives turn-by-turn directions with voice anywhere in the country.</p>`,
  )}
    ${table({
      label: 'Rated places along the main holiday routes',
      head: ['Drive', 'Road', 'Rated places on the way'],
      rows: ROADS.map(([drive, road, keys]) => [drive, road, places(keys)]),
    })}`,
});

const costs = sec({
  id: 'costs',
  kick: 'On the way',
  title: 'Toll gates, gravel, breaks and no signal',
  inner: grid([
    ['Toll gates', 'The route screen says how many toll gates a route passes, names them and marks each one on the map. Tsamaya Premium adds what each gate costs for your vehicle.'],
    ['Gravel roads', 'The route screen says when a route has a known gravel or dirt road, and can plan it again on tar roads only, where a tar road goes there. For a trip from the planner, switch that on in Settings, under Routes. As you drive, you hear about it roughly a kilometre and a half before the tar ends. Map data does not mark every gravel road.'],
    ['Breaks', 'After three hours of driving without a stop of 15 minutes or more, Tsamaya reminds you to take a break while it guides you.'],
    ['Average speed checks', 'On the sections it knows, such as the N1 through the Karoo, you hear when an average speed check starts, how far it runs and when it ends.'],
    ['Fuel price changes', 'An alert the evening before a fuel price change says how much it moves and what filling up in time saves. Choose your fuel in Settings, under Alerts.'],
    ['Rain', 'When the weather says it is raining where you are, you hear a reminder to switch your headlights on. It is said once, then stays quiet for three hours.'],
    ['No signal', 'Download the map for the parts of the route where the signal drops, and the map keeps drawing. Nearby can still show police stations and hospitals from a list saved on your phone. Planning a new route needs a connection.'],
    ['Someone watching', 'Share the trip and send the link. It opens in any browser, with no app to install, and shows where you are and when you will arrive.'],
    ['Closures', 'Road closures and protests are picked up each morning, and the Balanced and Lower-risk routes go around them where there is a way round.'],
  ]),
});

const before = sec({
  id: 'before',
  kick: 'Before you leave',
  title: 'A short routine for a long drive',
  inner: prose(
    ul([
      'Plan it the evening before, with the time you will really leave, not the time you hope to.',
      'Look at where the trip runs into the dark. Leaving an hour earlier, or shortening one stop, often moves the last city back into daylight.',
      'Read the stretches to watch for each route option, and choose with them in front of you.',
      'Check the closures and notices for the places you will pass.',
      'Add an emergency contact in Settings, so the SOS button can text them your location and a live link.',
      'Share the trip with someone who will watch it, and download the offline map for the gaps in the signal.',
    ]),
    `<p>Tsamaya cuts your exposure to areas with a history of vehicle crime. It cannot make a drive safe, and lower risk is not no risk. Use it as better information, and keep your own judgement about where and when to stop.</p>`,
  ),
});

const december = sec({
  id: 'december',
  kick: 'December and the holidays',
  title: 'The long drive most of us do once a year',
  inner: prose(
    `<p>Most holiday drives are planned around traffic and where to eat. Fewer are planned around where you will be when the light goes. On the routes above, that is usually the last city: the one you reach tired, late in the day, and know least.</p>`,
    ul([
      'Work back from the far end. Decide when you want to be parked, then let the planner tell you when to leave.',
      'Put your fuel and rest stops in before you go, so each one is rated for the hour you will be there.',
      'Fuel prices change on the first Wednesday of the month. The alert the evening before tells you whether to fill up first.',
      'Coming home is the same drive at a different hour. Plan it again; do not reuse the trip out.',
    ]),
  ),
});

const faqs = [
  {
    q: 'Does Tsamaya work for a long drive between cities?',
    a: `Yes. It gives turn-by-turn directions with voice anywhere in South Africa. It has risk ratings in ${nMetros} places. ${OPEN_ROAD.rated} ${OPEN_ROAD.rest}`,
  },
  {
    q: 'How does Tsamaya rate a drive that takes all day?',
    a: 'It scores each part of the trip at the time you will drive it, using the daytime, evening or night rating for that hour. On a drive of over 150 km, each route option lists the stretches to watch in the order you will reach them, with roughly what time you will get to each, instead of a single A to E letter.',
  },
  {
    q: 'Is the road trip planner free?',
    a: 'Yes. Planning a trip with stops, seeing how each stop is rated when you get there and where the drive runs into the dark are free. Tsamaya Premium adds up to 10 stops, overnight stops placed for you and fuel stations along the way. Premium is on sale on iPhone and Android.',
  },
  F.times, F.offline, F.share, F.guarantee,
];

export default topicPage({
  slug: 'road-trips.html',
  title: 'Long drives and road trips',
  headTitle: 'Long drives and road trips in South Africa, planned by the hour · Tsamaya',
  description: 'Plan a long drive in South Africa with Tsamaya: stops rated for the hour you arrive, the stretches to watch in the order you reach them, toll gates, and where the trip runs into the dark.',
  meta: 'Between the cities · by the hour',
  h1: 'The long drive, planned by the hour.',
  lead: 'Gauteng to the coast, the Garden Route, the road to the Kruger. Tsamaya rates each part of a long drive for the time you will be on it, and shows where the trip runs into the dark before you leave.',
  sections: [why, plan, stretches, openRoad, costs, before, december],
  faqs,
  links: [['All features', 'features.html'], ['Live trip sharing', 'live-trip-sharing.html'], ['Closures and protests', 'closures-and-protests.html'], ['Driving from the airport', 'airports.html'], ['Driving here as a visitor', 'driving-in-south-africa.html'], ['Coverage', 'coverage.html'], ...NIGHT_PAGES],
  ctaTitle: 'Plan it the evening before.',
});
