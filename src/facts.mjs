// facts.mjs: what the app does, written ONCE and read by every place that lists it.
//
// The home page's feature grid, the MobileApplication node's featureList (seo.mjs)
// and /llms.txt (llms.mjs) all read this list. They used to be three hand-typed
// lists, and they drifted: on 2026-09-28 an AI assistant, asked to compare
// Tsamaya with an emergency app, answered "panic button: no" and "live location
// sharing: not a core feature", because the SOS button appeared nowhere on the
// site and trip sharing was one line in a grid. Add a feature here and it
// reaches all three.
//
// Every line must be true of the app that installs from the store TODAY. Check a
// claim against the app repo before adding it (the source is named beside each
// one). Brand rules apply: lower-risk language, never "safe" as a promise, no em
// dashes, straight quotes.
import { stats, fmt, longDate } from '../site.config.mjs';

// THE OPEN ROAD, written once. The national routes and the main regional routes have
// been rated between the metros since 2026-11-03 (docs/N_ROAD_EVIDENCE_REGISTER.md in
// the app repo, "Applied live": N1 to N12, N14, N17, N18 and 31 R routes, about
// 17 100 km), while two pages and eight metro FAQs still said that ground was blank.
// Say "most": a few pieces have no row (the N12 through Meiringspoort), and inside a
// metro the metro's own ratings apply. Never imply that every R road is covered.
export const OPEN_ROAD = {
  outside: 'Outside the rated places, the main national and regional routes carry ratings of their own. Everywhere else Tsamaya is an ordinary map and navigator with no risk data.',
  rated: 'Most of the national routes and the main regional routes are rated between the cities too, from police figures for crime against motorists in the precincts each road crosses.',
  rest: 'Smaller roads between the rated places have no rating, and a blank map means no data, not no risk.',
};
// For one named road: "the N1 between them carries ${ROUTE_RATING}." Only for a road
// that has route rows end to end between the two places.
export const ROUTE_RATING = 'Tsamaya\'s route rating, which rates a road by the police precincts it crosses';

// LIVE NOTICES FROM DRIVERS, written once: the home grid, the FAQ, the closures page,
// the Waze page, the visitor guide and the technical page all said "police and
// roadblock, for an hour" for a month after the app went to nine kinds (What's New,
// 23 November 2026). Source: NOTICE_RULES in the app repo's src/lib/liveIncidents.ts
// (kinds, ttlMin, capMin, review). `npm run check:facts` compares the kinds and the
// lifetimes. Always say that a notice never changes a route or a rating.
export const NOTICES = {
  kinds: ['police', 'roadblock', 'crash', 'hazard', 'pothole', 'robot out', 'hijacking', 'smash and grab', 'spiking'],
  list: 'police, a roadblock, a crash, a hazard, a pothole, a robot that is out, a hijacking, a smash-and-grab or spiking',
  // minutes from the last report, for check:facts; the sentence below says them in words
  minutes: { usual: 60, 'robot out': 180, pothole: 5760 },
  life: 'Most last an hour, a robot out three hours and a pothole four days, and each new report keeps a notice up for a while longer.',
  only: 'These are notices only: they never change your route or the risk ratings.',
  review: 'Roadblock, hijacking, smash-and-grab and spiking reports also go to the review team.',
};

export const FEATURES = [
  // getSafeRoute + withOrderedOptions (src/services/routing.ts)
  ['Three options', 'Fastest, Balanced and Lower-risk, each with an A to E grade.'],
  // planRoute (src/services/routing.ts): MAX_STOPS = 4 intermediate stops, each
  // leg planned and risk-checked on its own; stops are announced by name.
  ['Stops', 'Add up to four stops to a trip, or up to 10 in the Road trip planner with Tsamaya Premium. Each leg is risk-checked on its own, and each stop is announced by name.'],
  // the zone and corridor overlay on the home map
  ['Live overlay', 'Turn it on to see every rated area and road, colour-coded.'],
  // SosSheet.tsx + sosAlertContact in app/navigation.tsx
  // The button is on the PHONE's drive screen. Before 1.8 it hides while
  // CarPlay is connected (navigation.tsx, !carPlayConnected); from 1.8 (build
  // 28, SafeNavJHB/SafeNav#253, 2026-09-29) it stays, and the car map's
  // Guardian shield became an SOS button whose menu holds Guardian
  // (src/carplay/sosFlow.ts; Call 112 from the car screen from build 29).
  // Both public builds are 1.8 or later since 2026-10 (the App Store
  // and Google Play production both serve 1.13.0), so the pre-1.8 caveat is gone. The text opens ready to send; the driver sends it. The
  // link updates while the drive screen is open, then shows the last position
  // until it expires after 24 hours.
  ['SOS', 'One button on the phone\'s drive screen calls 10111 or 112, or opens a text to your emergency contact, ready to send, with where you are and a link that follows you live while you drive and stays up for 24 hours.'],
  // the saved police and hospital list (24 Dec 2026): from OpenStreetMap, on the phone
  ['Police and hospitals nearby', 'Tap Nearby, then Police or Hospital. With no connection, Tsamaya shows places from a list saved on your phone, with how far each one is and in which direction. Not every place is on the list, so in an emergency call 10111 or 112.'],
  // liveTrips.ts + the tracker page (track.html)
  ['Share a trip', 'Send someone a link and they follow your drive live in any browser, down to an Arrived screen. They need no app.'],
  // src/lib/liveIncidents.ts
  ['Driver notices', `Other drivers' reports of ${NOTICES.list} show on the map at once and are spoken when they are ahead. ${NOTICES.life} They never change your route.`],
  // speed cameras: assets/data/speed_cameras_v1.json plus the admin camera tool;
  // report flow (ReportSheet / reportFlow) files a fixed camera or a van.
  // The list is NOT exhaustive (the file says so): never promise coverage.
  ['Speed cameras', 'Known fixed speed cameras show on the map with a spoken heads-up. Drivers can report permanent cameras and camera vans. It is a list of the cameras we know about, not a complete one.'],
  // averageSpeed.ts + assets/data/average_speed_sections_v1.json (8 Dec 2026): nine
  // sections, NOT exhaustive; the limit is spoken only where it is official.
  ['Average speed checks', 'On the average speed sections it knows, on the N1 through the Karoo, the R61, the N2 over Sir Lowry\'s Pass and Houwhoek, the R27 and Cape Town\'s M3 and M5, Tsamaya tells you when one starts, how far it runs and when it ends, with the limit where it is published. Your average between the cameras is what counts. It is not a complete list, and some sections may no longer be operating.'],
  // unpaved.ts (route screen), unpavedAvoid.ts (tar roads only), unpavedAhead.ts
  // (the heads-up while driving), 20 Dec 2026
  ['Gravel roads', 'The route screen says when a route has a known gravel or dirt road, and can plan the trip again on tar roads only, where a tar road goes there. As you drive, you hear about it roughly a kilometre and a half before the tar ends. It comes from map data, which does not mark every gravel road.'],
  // breakReminder.ts: BREAK_AFTER_MS 3 h, REST_MIN_MS 15 min (18 Dec 2026)
  ['Break reminder', 'After three hours of driving without a stop of 15 minutes or more, Tsamaya reminds you to take a break while it guides you.'],
  // the sound button's four modes (18 Dec 2026)
  ['Sound', 'Four settings on the drive screen: Voice, Navigation, Alerts and Muted. Navigation speaks only the directions and your arrival, while the map and the screen warnings still show every alert.'],
  // assets/data/hotspots_v1.json; awareness only, no routing impact
  ['Hotspots', 'Reported hijacking and smash-and-grab spots show on the map, with a spoken heads-up as you approach one. They are awareness only and never change your route.'],
  // NavReportSheet + reportFlow + src/lib/voiceReport.ts (26 Sep 2026)
  ['Report as you drive', 'Tap Report, or say it: police, roadblock, speed camera or crash. It works on the phone and on the car screen, with a few seconds to Undo.'],
  // protest watch → temporary corridors, closed-road corridors
  // The Fastest option still drives a closure and marks it (routing.ts, the
  // blocked-road rules); the other two go around one where a way round exists.
  ['Closures', 'Road closures and protest reports are picked up daily, and the Balanced and Lower-risk routes go around them where there is a way round.'],
  // getArrivalDarkAdvice (src/hooks/useTimeBand.ts)
  // Two separate messages: 'after-dark', or (daytime, arriving before 17:30 with
  // little to spare) 'leave-soon'.
  ['Before dark', 'The route card warns when a trip will arrive after dark, and when time is tight, how soon to leave to arrive in daylight.'],
  // app/offline-maps.tsx
  ['Offline maps', 'Download the map for an area so it keeps drawing where the signal drops.'],
  // Discover tour + LandmarkLayer (29 Jul 2026); decorative, never a routing input
  ['Discover', 'A guided flyover of your metro, landmark to landmark, with a quick guide at each stop. Landmarks never change your route.'],
  // src/carplay/*. Android Auto is in the public Google Play build from 1.8.0
  // (approved by Google 2026-10-09), and in the production release since 1.12.0
  // (2026-12-09).
  ['CarPlay', 'The same routes, voice guidance and alerts on the car\'s own screen, with Apple CarPlay or Android Auto.'],
  // src/carplay/searchFlow.ts (10 Dec 2026); it needs a connection
  ['Fuel nearby', 'On CarPlay and Android Auto, Where to? lists the closest petrol stations in one tap, with nothing to type. During a drive you can add one as a stop. It needs a data connection.'],
  // speedLimitHold.ts + overspeedCadence.ts
  ['Speed', 'A speed limit readout and a gentle over-speed chime.'],
  // ReportSheet.tsx
  ['Report a corner', 'Tell us where we got it wrong, from inside the app.'],
  ['Outside the rated places', 'The main national and regional routes carry ratings of their own. Everywhere else it is an ordinary map and navigator, with no risk data.'],
];

// WHAT SETS IT APART (Kyle, 2026-10-28: "it needs to stand out"). Read by the
// Why Tsamaya page, /llms.txt and the app node's keywords. RULE: never "first" or
// "only". Other South African apps already offer crime maps and risk-scored
// routes (checked 2026-10-28), so a "first" claim is false and a "only" claim is
// one competitor update away from false. Each line says what Tsamaya does, never
// what another app lacks. Same sourcing rule as FEATURES: true of the app that
// installs today.
const road = fmt(stats.totals.corridorsSafe + stats.totals.corridorsDanger);
export const POSITIONING = 'Risk-aware navigation, proudly South African.';
export const STANDOUT = [
  // segmentBands + scoreCandidateAcrossBands (src/services/routing.ts)
  ['Rated for the hour you drive', 'Every rated area has its own daytime, evening and night rating. A trip that starts at five and ends after dark is checked against the rating for the time you reach each part of it.'],
  // rated roads = checked + flagged (stats.totals); closed roads carry no rating; safeCorridorCertifies, dangerRowClaims (geometry.ts)
  ['Roads as well as areas', `${road} road stretches carry ratings of their own, checked or flagged. A main road can count as the better way through a rated area, and a flagged road you only cross is not held against the route.`],
  // getSafeRoute + withOrderedOptions; withinBudget (src/services/routing.ts)
  ['Three routes, graded', 'Fastest, Balanced and Lower-risk, each graded A to E, with what each one goes around. A detour that adds too much is left out of the three, and when there is no sensible way round, the app says so.'],
  // useNavSession drives the phone and the car (src/hooks/useNavSession.ts)
  ['A full navigator, in the car too', 'Turn-by-turn voice on the phone, Apple CarPlay and Android Auto, from the same routing. It guides the whole drive, not only the plan before you leave.'],
  // protest watch + blocked corridors
  ['Closures and protests, daily', 'Road closures and protest reports are picked up every day, and the Balanced and Lower-risk routes go around them while they last, where there is a way round.'],
  // SosSheet, liveTrips, Guardian (src/carplay/sosFlow.ts)
  ['Help if it goes wrong', 'An SOS button that calls 10111 or 112 or texts your emergency contact, and live trip links anyone can follow in a browser.'],
  // the pipeline's review stage and the report review queue
  ['Checked by people', 'Ratings start from published SAPS crime statistics, get an AI second opinion and a person\'s sense-check. A person reads every driver report on a road or area before its rating changes.'],
  // no account, no ads (privacy policy)
  ['Free, nothing to sign up for', 'No account and no ads, and nothing about you is sold. Routing around risk, SOS and trip sharing stay free.'],
];

// The one-paragraph answer to "what is Tsamaya?". The home FAQ, llms.txt and the
// visitor guide open with it, so an assistant quoting any of them gets the same
// picture: what it does, the safety tools, the platforms, and the status.
export const SUMMARY =
  'Tsamaya is a free, risk-aware navigation app for South African drivers, proudly built in Johannesburg. It plans driving routes around the places where vehicle crime is known to happen, using ratings that change with the time of day, then guides you turn by turn on your phone, Apple CarPlay or Android Auto. It also has an SOS button and live trip sharing. It is on the App Store for iPhone and on Google Play for Android.';

// WHERE IT INSTALLS TODAY: one statement, with the day it was last checked, read by
// the get-app and car pages and /llms.txt. `verified` is the day someone looked at
// the stores, not the day the wording was written, so move it only after looking:
// the Play listing and the App Store.
// `npm run check:facts` compares these with the stores and fails when it has gone
// more than 45 days without a check. iPhone 1.13.0 (build 50) and Android 1.13.0
// (version code 36) are the public releases, seen live on both stores by Kyle on 18
// December 2026 (docs/BUILD34_RECORD.md section 6 in the app repo).
// Android 7.0 is the floor: the bundle's minimum API level is 24.
export const AVAILABILITY = {
  verified: '2026-12-18',
  androidVersion: '1.13.0',
  iphoneVersion: '1.13.0',
  android: 'Android: Google Play, version 1.13.0, on Android 7.0 or later, with Android Auto.',
  iphone: 'iPhone: the App Store, version 1.13.0, on iOS 16.4 or later.',
};

// HOW RATINGS AND GRADES WORK: the numbers the method section of the technical page
// states, read from one place because the app owns them. `npm run check:facts`
// compares each with the app repo. Sources: routingTunables.ts (pricing, grades),
// timeBandClock.ts (hours), fetch_saps_crimes.py in the pipeline (the quarters).
export const METHOD = {
  costPerKm: { red: 1000, orange: 50, yellow: 20 },
  saturationKm: 5,
  redFloorMetres: 50,
  gradeUnder: { A: 50, B: 250, C: 1000, D: 8000 },
  bands: {
    daytime: ['05:00', '17:30'],
    evening: ['17:30', '19:30'],
    night: ['19:30', '05:00'],
  },
  sapsQuarters: 'July 2025 to June 2026',
};

// WHAT THE RATINGS CANNOT TELL YOU. Read by the technical page and /llms.txt, so a
// person and an assistant get the same limits. Plain text, no markup.
export const LIMITS = [
  ['Reported crime only', 'SAPS counts crime reported to the police. Under-reporting differs by place and by kind of crime, so a low figure is not proof of a quiet place.'],
  ['Precinct, not street', 'A police station\'s total cannot say which street a crime happened on. Spreading it by population is an estimate, and a busy precinct\'s figure can land on an airport, a mine or other land with few residents. We correct those as we find them.'],
  ['History, not a forecast', 'Ratings describe the past, about a year of figures at best. A new pattern shows up late. Only closures and driver reports move faster.'],
  ['After dark is an estimate', 'SAPS does not publish crime by the hour, so evening and night ratings are not measured. They are a review\'s estimate of how a place changes after dark.'],
  ['Not every rating is read by a person', 'A person sense-checks the results and looks closely at what stands out, not at each of the thousands of ratings one by one.'],
  ['Gaps in the map', 'Most side streets have no rating of their own. Outside the rated places only the main national and regional routes have one, and a blank map means no data, not no risk.'],
  ['Not a safety promise', 'Lower risk does not mean safe. No route is guaranteed crime-free, and every driving decision stays yours.'],
];

// What it is not. Said plainly, because the honest answer is also the one an
// assistant needs to place it next to emergency apps correctly.
export const NOT_A =
  'Tsamaya is not an emergency response service. Its SOS button calls the public emergency numbers (10111 for the police, 112 from any mobile) and opens a text to your own contact; it does not dispatch armed response or an ambulance itself. It aims to lower your exposure to areas with a history of vehicle crime; it cannot guarantee safety.';

// TSAMAYA PREMIUM (docs/PREMIUM_TIER.md in the app repo). On sale on iPhone
// through the App Store since 1.12.0 (6 November 2026) and on Android through
// Google Play (premium_config.sales_android on, December 2026). Kept OUT of FEATURES (the home grid,
// the app's featureList) because those list what is free. The features page and
// llms.txt show it in its own Premium section, with its price since 2026-12-27
// (PREMIUM_PRICES below). Still to come (Kyle, 2026-10-01): "a premium tab/comparison".
// Keep routing, SOS and trip sharing listed as free. Source for each line is
// named beside it.
export const PREMIUM_FEATURES = [
  // searchAllowance.ts: Premium 25 detailed searches a day against the free share
  ['More detailed searches', 'A bigger daily allowance of detailed place searches than the free share.'],
  // vehicleChoice.ts, constants/vehicles.ts
  ['3D vehicles', 'A garage of 3D vehicles in six colours for the map.'],
  // tripHistory.ts freeTripsShown: the last two days stay free (since 2026-11-04)
  ['Trip history', 'Your whole history on the phone with 30-day totals. The last two days of drives stay free.'],
  // logbook.ts, logbookExport.ts
  ['SARS logbook', 'Tag a trip business or personal and export a logbook in the order of SARS\'s own eLogbook.'],
  // leaveBy.ts
  ['Arrive by', 'Pick when you want to arrive and Tsamaya works out when to leave, with a reminder.'],
  // fuelCost.ts, fuelPrices.ts
  ['Fuel cost', 'The fuel cost of a trip from the official fuel price and your car\'s consumption.'],
  // tollCost.ts
  ['Toll prices', 'The toll gates on your route and what they cost for your vehicle class.'],
  // PUSH_NOTIFICATIONS.md §2b: Monday for Premium, the eve for everyone else
  ['Fuel price alert, earlier', 'The alert before a fuel price change arrives a day earlier than it does for free phones.'],
];
export const PREMIUM_NOTE =
  'Tsamaya Premium is an optional subscription, on sale on iPhone through the App Store and on Android through Google Play. It is not needed for anything listed above: routing around risk, the SOS button and trip sharing stay free.';

// WHAT PREMIUM COSTS IN SOUTH AFRICA, read from both stores on the day named (the
// monthly price differs between them on purpose: Kyle, 2026-11-08). Until 2026-12-27
// the site gave no price, so nobody, and no assistant, could answer "what does it
// cost?" from it. `npm run check:facts` compares the iPhone prices with the App Store
// page; the Play page shows only a range, so read Play with the app repo's
// `node scripts/premium-store-setup.mjs play --check`. After ANY price change edit
// this and the store texts together.
export const PREMIUM_PRICES = {
  verified: '2026-12-27',
  iphone: { month: 'R49.99', year: 'R399.99', week: 'R19.99' },
  android: { month: 'R39.99', year: 'R399.99', week: 'R19.99' },
};
const { iphone: ip, android: an } = PREMIUM_PRICES;
export const PREMIUM_COST =
  `In South Africa, Tsamaya Premium costs ${ip.month} a month on iPhone and ${an.month} a month on Android, or ${ip.year} a year on both, with a 7-day free trial for new subscribers.`;
// iPhone: an auto-renewing weekly plan. Android: a prepaid pass that never renews.
export const PREMIUM_WEEK =
  `For a short visit there is a week for ${ip.week}, with no trial: on iPhone it renews each week until you cancel, and on Android it is a pass that ends by itself.`;
export const PREMIUM_CHECKED = `Prices checked ${longDate(PREMIUM_PRICES.verified)}. The store shows the price where you are before you pay.`;
