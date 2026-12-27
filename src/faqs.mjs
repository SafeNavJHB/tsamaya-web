// faqs.mjs: the answers the topic pages and the FAQ hub share, written once.
//
// A question that appears on the FAQ hub AND on its topic page reads the same
// object here, so the two cannot drift. The home, visitor and metro pages keep
// their own lists; where a question is the same as theirs, the answer below says
// the same thing in the same words.
//
// Every answer must be true of the app people can install today (facts.mjs says
// where each claim is checked). Lower-risk language, no suburb as risky, no em
// dashes, other apps named only by the kind of app they are.
import { stats, fmt } from '../site.config.mjs';
import { SUMMARY, OPEN_ROAD, NOTICES, PREMIUM_COST, PREMIUM_WEEK, PREMIUM_CHECKED } from './facts.mjs';
import { metros } from './data/metros.mjs';

const nMetros = stats.totals.metros;

// High-risk (top band) counts for the Gauteng metros, from the live figures.
export const gauteng = (() => {
  const keys = new Set(metros.filter((m) => m.region === 'Gauteng').map((m) => m.key));
  const rows = stats.metros.filter((m) => keys.has(m.key));
  const sum = (t) => rows.reduce((n, m) => n + m.byTime[t].red, 0);
  return { rows, day: sum('day'), evening: sum('evening'), night: sum('night'), total: rows.reduce((n, m) => n + m.zones, 0) };
})();
const joburg = stats.metros.find((m) => m.key === 'johannesburg');

export const F = {
  what: { q: 'What is Tsamaya?', a: SUMMARY },
  // The two below (2026-10-09) answer the question the way people put it to an
  // assistant, so the answer can be lifted whole. Brand rule: the question says
  // "avoids high-crime areas", never "safest". getSafeRoute in the app repo's
  // src/services/routing.ts is the source for "how": natural routes first, a
  // detour only when none is clean, the detour budget, three graded options.
  how: {
    q: 'How does Tsamaya work?',
    a: 'Pick a destination and Tsamaya checks the usual routes against its rated areas and roads, using the ratings for the time you will drive each part of the trip. It offers three options, Fastest, Balanced and Lower-risk, each graded A to E. When none of the usual routes gets around the high-risk areas, it looks for a detour, and leaves out one that adds too much distance. Then it guides you turn by turn, with voice, on your phone or on Apple CarPlay.',
  },
  avoid: {
    q: 'Is there a navigation app that avoids high-crime areas in South Africa?',
    a: `Yes. Tsamaya is a free navigation app that plans driving routes around areas and roads with a history of vehicle crime in ${nMetros} places in South Africa, using ratings for the hour you drive. It is a full turn-by-turn navigator with voice and Apple CarPlay, not only a risk map, and it adds an SOS button and live trip sharing. Lower risk is not no risk, so stay alert.`,
  },
  // Why Tsamaya (2026-10-28): the "what makes it different" question, answered by
  // what it does, never by what another app lacks (facts.mjs STANDOUT says why).
  different: {
    q: 'What makes Tsamaya different from other navigation and safety apps?',
    a: `It puts risk into the whole drive, not only the map. Every rated area has separate ratings for daytime, evening and night, and each part of a trip is checked at the hour you will reach it. Roads carry ratings of their own as well as areas. You get three routes graded A to E, closures and protests are routed around each day, and it guides you turn by turn on the phone, Apple CarPlay and Android Auto, with an SOS button and live trip sharing. It covers ${nMetros} places in South Africa, and it is free, with no account and no ads.`,
  },
  local: {
    q: 'Is Tsamaya a South African app?',
    a: 'Yes, proudly. It is designed, built and run in Johannesburg by Tsamaya (Pty) Ltd, a South African company, and its risk ratings are built from published South African Police Service crime statistics for South African roads. The name is Sesotho and Setswana for "go", from "tsamaya sentle", go well.',
  },
  who: {
    q: 'Who makes Tsamaya?',
    a: 'Tsamaya (Pty) Ltd, in Johannesburg. It is built and maintained by Kyle Kimble, a Johannesburg chartered accountant, and it is self-funded.',
  },
  free: {
    q: 'Is Tsamaya free?',
    a: 'Yes. Everything that routes you around risk, the SOS button and trip sharing included, is free and stays free. There is no account and there are no ads, and we do not sell anything about you. An optional Premium subscription adds extras such as trip history, a SARS logbook and toll prices. It is on sale on iPhone through the App Store and on Android through Google Play, and nothing free depends on it.',
  },
  premium: {
    q: 'How much does Tsamaya Premium cost?',
    a: `${PREMIUM_COST} ${PREMIUM_WEEK} Routing around risk, the SOS button and trip sharing are free without it. ${PREMIUM_CHECKED}`,
  },
  guarantee: {
    q: 'Does it guarantee I will be safe?',
    a: 'No, and we will never tell you otherwise. Tsamaya cuts your exposure to areas with a history of vehicle crime. Crime is not predictable, and no route is safe. Lower risk is not no risk: treat it as better information for the choice you were going to make anyway.',
  },
  data: {
    q: 'Where does the risk data come from?',
    a: 'Published South African crime statistics, scored against map data to work out where vehicle crime concentrates. An AI review gives a second opinion on the ratings, and a person sense-checks the results, looking closely at any that stand out. After that, drivers\' reports refine the map: a person reads each one before a rating changes.',
  },
  cities: {
    q: 'Which cities does it cover?',
    a: `${nMetros} places: ${stats.metros.map((m) => m.name).join(', ')}. ${OPEN_ROAD.outside} A blank map means no data, not no risk.`,
  },
  longer: {
    q: 'Does a lower-risk route take much longer?',
    a: 'Usually a few minutes. A detour is only offered when it cuts your exposure, and one that adds too much distance is left out of the three options, even when it carries less risk. When there is no sensible way round, Tsamaya says so and marks the risky stretches.',
  },
  times: {
    q: 'How does the time of day change a route?',
    a: 'Every rated area has three ratings: daytime (05:00 to 17:30), evening (17:30 to 19:30) and night (19:30 to 05:00). Tsamaya scores each part of a trip at the time you will drive it, so a route that is fine at lunchtime can be graded lower after dark, and a long trip that runs into the evening is scored that way for its later stretches.',
  },
  grade: {
    q: 'What do the A to E grades mean?',
    a: 'Each route option gets a letter for how much of it runs through rated areas, weighted by how high their rating is: A has the least exposure, E the most. A route that drives 50 m or more on high-risk ground is graded D or E, unless a checked road covers that stretch. The grade compares routes; it is not a promise about any one drive.',
  },
  stops: {
    q: 'Can I add stops to a trip?',
    a: 'Yes. Tap Add stop on the route card for up to four stops, or plan a longer trip in Road trip, which takes up to 10 stops with Tsamaya Premium. Each leg is planned and risk-checked on its own, the voice announces each stop by name, and only the last stop ends the trip.',
  },
  cameras: {
    q: 'Does Tsamaya show speed cameras?',
    a: 'Yes. Known fixed speed cameras show on the map and you hear a heads-up as one comes up. It is a list of the cameras we know about, not a complete one, and coverage is better in some places than others. The pins and the spoken alerts each have a switch in Settings.',
  },
  average: {
    q: 'Does Tsamaya warn about average speed cameras?',
    a: 'On the average speed sections it knows, on the N1 through the Karoo, the R61, the N2 over Sir Lowry\'s Pass and Houwhoek, the R27 and Cape Town\'s M3 and M5, Tsamaya tells you when one starts, how far it runs and when it ends, with the limit where it is published. Your average speed between the cameras is what counts. It is not a complete list, and some sections may no longer be operating, so keep to the limit everywhere.',
  },
  vans: {
    q: 'Can I report speed traps and camera vans?',
    a: 'Yes. When you report a speed camera you say whether it is a permanent camera or a camera van. A van shows in amber for about three hours, and other drivers can confirm it is still there or not there. Tsamaya cannot see a van nobody has reported.',
  },
  gravel: {
    q: 'Can Tsamaya avoid gravel roads?',
    a: 'Mostly. It can keep off the gravel roads it knows about where a tar road goes there. When a route has a known gravel or dirt road, the route screen says so and offers to plan the trip again on tar roads only, or you can switch that on for every trip in Settings, under Routes. It can make a trip much longer. It comes from map data, which does not mark every gravel road.',
  },
  protests: {
    q: 'Does Tsamaya avoid protests and road closures?',
    a: 'Each morning Tsamaya searches the news for planned protests, strikes and road blockades in the places it covers. The Balanced and Lower-risk routes go around them for as long as they last, where there is a way round. A road the search cannot pin down is held for a person to review rather than guessed at. Tsamaya only knows what has been reported, so it can miss a blockade that has not been.',
  },
  notices: {
    q: 'What happens when I report police, a crash or a pothole?',
    a: `Drivers nearby see it on the map at once, and hear it when it is ahead of them, for example "Police reported ahead". You can report ${NOTICES.list}. ${NOTICES.life} ${NOTICES.only} ${NOTICES.review}`,
  },
  hotspots: {
    q: 'Does Tsamaya warn about hijacking hotspots?',
    a: 'Yes. Reported hijacking and smash-and-grab spots show on the map and you hear a heads-up as you approach one. They are awareness only: a hotspot never changes your route, and the list is not complete. Each is labelled by its road, never by the neighbourhood around it.',
  },
  voice: {
    q: 'Can I report something by voice?',
    a: 'Yes. Tap Report, then Speak, and say "police", "roadblock", "speed camera" or "crash". It works on the phone and on the car screen, goes through the same Undo as a tap, and uses the microphone only while you speak. No audio is kept. On iPhone you can also say "Hey Siri, report police in Tsamaya".',
  },
  carplay: {
    q: 'Does Tsamaya work with Apple CarPlay?',
    a: 'Yes. The same routes, voice guidance and alerts appear on the car screen: route options with their grades, the coloured risk border, speed camera and hotspot pins, closure notices and a Report button. The app runs on your phone and the car shows it, so keep the phone with you.',
  },
  aa: {
    q: 'Does Tsamaya work with Android Auto?',
    a: 'Yes, from version 1.8 on Google Play. Connect the phone as you normally do and open Tsamaya on the car screen: it shows the route options with their grades, turn-by-turn guidance with a speed dial, a Report button that takes voice reports, an SOS button, and spoken directions on the car\'s navigation volume. The app runs on your phone and the car shows it, so keep the phone with you.',
  },
  offline: {
    q: 'Does Tsamaya work without mobile data?',
    a: 'Partly. Download offline maps for an area and the map keeps drawing where the signal drops, and the risk ratings are kept on your phone once loaded. Nearby can still show police stations and hospitals from a list saved on the phone, though not every one is on it. Planning a new route, sharing a trip and the live link in an SOS text need data.',
  },
  share: {
    q: 'Can someone at home follow my drive?',
    a: 'Yes. Share a trip from the drive screen and send them the link. It opens in any browser, with no app to install, and shows your route, where you are now, your arrival time, and an Arrived screen when you get there. The link stops updating when you arrive.',
  },
  sos: {
    q: 'Does Tsamaya have an SOS or panic button?',
    a: 'Yes. The SOS button on the phone\'s drive screen calls 10111 (the police) or 112 (any mobile), or opens a text to your emergency contact, ready to send, with your location and a link that follows you live. Tsamaya does not send armed response or an ambulance itself, so keep a dedicated emergency app as well.',
  },
  discover: {
    q: 'What is Discover?',
    a: 'A guided flyover of your metro. Tap the Discover button on the map and Tsamaya flies from landmark to landmark with a quick guide at each, and "Take me there" routes to any of them. Landmarks are for exploring: they never change your route.',
  },
  privacy: {
    q: 'Does Tsamaya track me?',
    a: 'Your location is used on your phone to show the map and plan routes. Route requests send bare coordinates to the map provider, never your name. There is no account, and we keep no trip history on our servers unless you choose to share a live trip.',
  },
  waze: {
    q: 'Is Tsamaya a Waze alternative?',
    a: 'It does a different job. Waze is a general-purpose navigator; Tsamaya is a navigator built around risk on South African roads. If you want routes that account for areas with a history of vehicle crime, closures and protests, Tsamaya is built for that, and you can keep both.',
  },
  google: {
    q: 'Does Tsamaya replace Google Maps?',
    a: 'It can: it is a full turn-by-turn navigator with voice. It can also hand a route to Google Maps with the detour points already in place. Whether to keep Google Maps as well is your call.',
  },
  apple: {
    q: 'Is Tsamaya an Apple Maps alternative?',
    a: 'It does a different job. Apple Maps is the general-purpose map built into the iPhone; Tsamaya is a navigator built around risk on South African roads, rated for the hour you drive. It is a full turn-by-turn navigator with voice on the iPhone and Apple CarPlay, and a place shared from Apple Maps opens in it. You can keep both.',
  },
  night: {
    q: 'How does Tsamaya handle driving at night in Johannesburg?',
    a: `Ratings rise after dark: in Johannesburg ${fmt(joburg.byTime.day.red)} rated areas are high risk in the day and ${fmt(joburg.byTime.night.red)} at night. Tsamaya uses the rating for the hour you drive, warns you when a trip will arrive after dark, and offers a lower-risk route when one exists. It cannot make any route safe, and lower risk is not no risk.`,
  },
};
