// metros.mjs — the editorial content for the per-metro landing pages.
//
// The *numbers* on these pages come from src/data/stats.json (live database).
// The *words* live here. Keeping them apart means a data refresh never silently
// rewrites the prose, and an editing pass never invents a statistic.
//
// EDITORIAL RULE, PLEASE READ BEFORE ADDING ANYTHING:
// These pages never name a suburb, township or sub-place as high-risk. The risk
// data is at census sub-place granularity and the red band is overwhelmingly
// townships and informal settlements — publishing those names as a permanent,
// indexable list would function as a redline map, regardless of intent. Naming
// *roads and routes* is fine (they're public infrastructure and it's what a driver
// actually searches for); naming *where people live* is not. The app shows a
// driver their surroundings in context; a marketing page is a different act.

import { ROUTE_RATING } from '../facts.mjs';

export const metros = [
  {
    key: 'johannesburg',
    slug: 'johannesburg',
    name: 'Johannesburg',
    region: 'Gauteng',
    // Short, keyword-honest description used in <meta> and the coverage grid.
    blurb:
      'Driving routes around risk in Johannesburg, covering the M1 and M2, the N1, N3 and N12, and the main roads through the city centre.',
    // The opening paragraph. Written for a driver, not a search engine, because
    // pages written for search engines now rank worse than pages written for people.
    intro:
      'Johannesburg is where Tsamaya started and it is still the busiest part of the map. Almost everything funnels through a handful of roads: the M1 and M2, Empire, Louis Botha, Oxford. Those roads run close to the places where vehicle crime concentrates. Plan purely for speed and you will be sent through the worst of it at the worst time of night, without being told.',
    // Genuinely useful local driving context. Roads and behaviour, never suburbs.
    context: [
      'The M1 and M2 through the inner city carry more flagged stretches than any other road we map. Most of it is smash-and-grab and robbery at off-ramps and traffic lights.',
      'Ratings move sharply between day and night here. Several roads that carry no penalty at midday sit in the top band after 19:30.',
      'Load-shedding matters. A dark intersection is a different proposition from a lit one, which is why evening and night are rated separately instead of lumped together as "after dark".',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover Soweto and the southern suburbs?',
        a: 'Yes. Coverage spans the whole municipal area: Soweto, the southern suburbs and the inner city, as well as the northern suburbs.',
      },
      {
        q: 'Will it route me the long way round?',
        a: 'Only within limits. A detour has to actually cut your exposure to be offered, and anything dramatically longer than the direct route gets rejected even when it carries less risk. In practice most lower-risk routes across Johannesburg add a few minutes.',
      },
      {
        q: 'Does it work on the highways out of Joburg?',
        a: 'Yes. The N1, N3, N12 and N17 are all mapped, and the major freeways carry protective ratings so the app will not push you off a freeway onto side roads to shave a score.',
      },
    ],
  },
  {
    key: 'cape_town',
    slug: 'cape-town',
    name: 'Cape Town',
    region: 'Western Cape',
    blurb:
      'Driving routes around the risky parts of Cape Town: the N1, N2, R300 and the ways in and out of the city bowl.',
    intro:
      'Cape Town has more rated areas than any other metro we cover, and a geography that makes the routing matter more. Mountain and coastline mean there are often only two or three ways between any two points, so when a route does pass something flagged there is rarely an easy alternative. A thoughtless detour costs you much more here than it would in Johannesburg.',
    context: [
      'The N2 between the airport and the city is the thing people ask about most. It is mapped end to end, rated separately for each time of day.',
      'The N1, N2, N7 and R300 carry protective ratings. Diverting you off a freeway onto side streets to improve a number would leave you worse off, so the router will not do it.',
      'Risk here sits in specific pockets rather than spreading along the main roads. A bigger share of the metro has been checked and rated as carrying no penalty than in Johannesburg, so more of the map is green rather than blank.',
    ],
    faqs: [
      {
        q: 'Is the drive from Cape Town International into the city covered?',
        a: 'Yes. The N2 airport corridor is mapped both ways with separate day, evening and night ratings. If the app takes you a different way, it tells you what it went around.',
      },
      {
        q: 'Does Tsamaya work over Table Mountain and the peninsula?',
        a: 'The full City of Cape Town municipal area is mapped, including the Atlantic seaboard, the southern peninsula and the Cape Flats.',
      },
      {
        q: 'Why does the Cape Town map look emptier than Johannesburg?',
        a: 'Because the rated areas here cluster in parts of the metro instead of running into one another. The blank ground between them means no data, not no risk. An area that was checked and carries no penalty has a rating of its own, the lowest one, and the app shows it differently from a blank.',
      },
    ],
  },
  {
    key: 'pretoria',
    slug: 'pretoria',
    name: 'Pretoria',
    region: 'Gauteng',
    blurb:
      'Driving routes around the risky parts of Pretoria and Tshwane: the N1, N4, the Ben Schoeman and the roads into the CBD.',
    intro:
      'Pretoria sits at the top of the busiest commuter run in the country, and a good share of the driving here is the daily trip down the Ben Schoeman and back. The city has a tight, dense centre wrapped in long arterial roads, which gives it a very different shape from Johannesburg.',
    context: [
      'The Ben Schoeman and the N4 both carry protective ratings. An early version of the data flagged a stretch of the Ben Schoeman badly enough that it would have pushed traffic onto side roads. A validation check caught it before it shipped.',
      'Most of Pretoria\'s flagged areas sit in the middle and caution bands rather than the top one, so a lot of what you see on the map is marked without changing your route.',
      'The CBD and the areas immediately around it change rating between the daytime and evening bands more often than the outer suburbs do.',
      'Since November 2026 the map reaches north to Soshanguve, Mabopane, Winterveld, Hammanskraal and Temba. Each area there is rated on its own crime figures, not just on the busiest police station nearby.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover all of Tshwane or just central Pretoria?',
        a: 'The mapped area covers the Tshwane metro, including Centurion, Mamelodi, Atteridgeville and the eastern suburbs, not only the central city.',
      },
      {
        q: 'Is the Ben Schoeman commute covered end to end?',
        a: 'Yes. The N1 between Pretoria and Johannesburg is mapped from both ends, and both metros are live, so a trip across the two is treated as one drive rather than stopping at a boundary.',
      },
    ],
  },
  {
    key: 'ekurhuleni',
    slug: 'ekurhuleni',
    name: 'Ekurhuleni',
    region: 'Gauteng',
    blurb:
      'Driving routes around the risky parts of Ekurhuleni and the East Rand, including OR Tambo, the N12, N17 and R21.',
    intro:
      'Ekurhuleni is the East Rand: Kempton Park, Benoni, Boksburg, Germiston, Springs, and the belt around OR Tambo. Most drivers pass through it without thinking, because the airport run and the N12 and N17 freight routes cut straight across. Its share of top-band areas is among the highest on the map, level with Johannesburg and well clear of Pretoria.',
    context: [
      'The R21 and N12 around OR Tambo carry a lot of drivers who do not know the area. That is exactly who this is for.',
      'Freight is a big part of why. Truck hijacking shows up in the crime data along the N12 and N17, and those roads carry the ratings to match.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover the drive to OR Tambo?',
        a: 'Yes. The approaches on the R21, N12 and the roads around them are mapped, with separate ratings for day, evening and night.',
      },
      {
        q: 'Is the East Rand the same as Ekurhuleni?',
        a: 'Effectively yes. Ekurhuleni is the municipality covering what most people still call the East Rand: Kempton Park, Benoni, Boksburg, Germiston and Springs.',
      },
    ],
  },
  {
    key: 'west_rand',
    slug: 'west-rand',
    name: 'West Rand',
    region: 'Gauteng',
    blurb:
      'Driving routes around the West Rand: the N14, the R28, and the roads through Roodepoort, Krugersdorp and Randfontein.',
    intro:
      'Roodepoort, Krugersdorp, Randfontein and the mining belt west of Johannesburg. It is a smaller map than those for the metros to the east and a noticeably different one, because a large share of it has been checked and rated as carrying no penalty rather than simply having nothing recorded.',
    context: [
      'The N14 and the R28 are the two routes most West Rand driving depends on, and both are mapped end to end.',
      'Plenty of the West Rand has been checked and found to carry no penalty. That is different from having no data at all. One means we looked, the other means we have not got there yet.',
      'The run into Johannesburg on the N1 and the M5 is covered the whole way, since both metros are live.',
      'Since November 2026 the map covers all of Mogale City, Rand West City and Merafong City: Munsieville, Kagiso and Krugersdorp, and Carletonville, Khutsong and Fochville in the south-west. Each area is rated on its own crime figures, not just on the busiest police station nearby.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover Krugersdorp and Roodepoort?',
        a: 'Yes, both are inside the mapped West Rand area, along with Randfontein and the surrounding routes.',
      },
      {
        q: 'Why does the West Rand have fewer zones than Johannesburg?',
        a: 'It is smaller and less densely populated, so there is genuinely less to map. The lower count reflects the size of the place, not how well we have covered it.',
      },
    ],
  },
  {
    key: 'secunda',
    slug: 'secunda',
    name: 'Secunda',
    region: 'Mpumalanga',
    blurb:
      'Driving routes around Secunda, covering the N17 and the roads through the petrochemical belt.',
    intro:
      'One of the smallest places on the map, and the first that was mapped outside the two big provincial centres. It is here because of the N17, which carries a great deal of shift traffic and freight through the petrochemical belt, much of it driven in the dark at either end of a shift.',
    context: [
      'Shift work puts a lot of the driving here in the evening and night bands, which is when the ratings look least like the daytime picture.',
      'The N17 is the spine of this map and is rated along its whole length.',
      'We have kept coverage tight around the town and its approach roads instead of spreading it thin across the wider district.',
    ],
    faqs: [
      {
        q: 'Why is Secunda on the map when much bigger cities are not?',
        a: 'Because of the N17 and the shift patterns around the petrochemical plants. A lot of ordinary driving happens there after dark, which is when this is most useful.',
      },
      {
        q: 'Does coverage extend to Evander and Trichardt?',
        a: 'The mapped area covers Secunda and the roads leading into it, including the way toward Evander. Trichardt sits just outside it.',
      },
    ],
  },
  {
    key: 'stellenbosch',
    slug: 'stellenbosch',
    name: 'Stellenbosch',
    region: 'Western Cape',
    blurb:
      'Driving routes around Stellenbosch, covering the R44, R304 and the roads between the town and Cape Town.',
    intro:
      'The smallest map we run, and a test of whether any of this works somewhere that is not a sprawling metro. It mostly does, with one adjustment: the rated areas here are small and sit close together, so the routing has to think harder about detours that would be trivial anywhere else.',
    context: [
      'The R44 and R304 connect the town to the N1 and N2. Both are mapped.',
      'The Stellenbosch map overlaps the edge of the Cape Town one, so a trip between them is handled as a single drive.',
      'It is a small map because the town is small, not because we stopped halfway.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya work for the drive between Stellenbosch and Cape Town?',
        a: 'Yes. Both are live and the maps join up, so it is treated as one drive rather than two.',
      },
      {
        q: 'Is a small town really worth mapping?',
        a: 'A lot of after-dark driving happens in a small area here, which suits time-of-day ratings well. It was also a deliberate test of whether any of this works outside the big metros.',
      },
    ],
  },
  {
    key: 'rustenburg',
    slug: 'rustenburg',
    name: 'Rustenburg',
    region: 'North West',
    blurb:
      'Driving routes around Rustenburg, covering the N4 through town, the R24 and the R565 north toward Sun City.',
    intro:
      'Rustenburg sits on the N4 between Pretoria and the Botswana border, with the platinum belt on either side of it. A lot of the driving here is commuting to and from the mines at shift change, plus through-traffic on the N4 and the weekend run up the R565 to Sun City. The map covers the town and the roads that feed it.',
    context: [
      'The N4 is mapped through the town and out both sides. It carries the freight and most of the long-distance traffic, and it is rated separately for day, evening and night.',
      'The R565 to Sun City and the R24 toward Johannesburg are the two roads most visitors use, and both are on the map from end to end.',
      'Shift traffic around the mines means a lot of the local driving happens before dawn and after dark, which is when the ratings differ most from the daytime picture.',
    ],
    faqs: [
      {
        q: 'Does the Rustenburg map join up with Pilanesberg?',
        a: 'Yes. The two maps meet along the R565, so a trip from town to Sun City or the park gates is handled as one drive.',
      },
      {
        q: 'Is the N4 covered outside the town?',
        a: `Yes. The N4 is mapped through Rustenburg and the approaches on both sides of it, and beyond them it carries ${ROUTE_RATING}.`,
      },
    ],
  },
  {
    key: 'pilanesberg',
    slug: 'pilanesberg',
    name: 'Pilanesberg',
    region: 'North West',
    blurb:
      'Driving routes around Sun City and the Pilanesberg National Park, covering the R565, the R510 and the roads through Ledig, Mogwase and Moruleng.',
    intro:
      'Pilanesberg is on the map for the visitors. Sun City, the park gates and the resorts around them draw a steady flow of people who do not know the roads and arrive at odd hours. The map covers the park, Sun City and the towns around the edge of it, along with the roads in from Rustenburg and from the north.',
    context: [
      'Almost everyone arrives on the R565 from Rustenburg or the R510 from the north, often at dusk on the way to a gate that closes. Both are mapped all the way in.',
      'The roads between the park gates and the resorts are short, but they carry a lot of unfamiliar drivers late in the day. Ratings here change more between day and night than the distances suggest.',
      'Inside the park the app works as a normal map. The risk data is for the public roads outside the gates.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover the drive from Johannesburg to Sun City?',
        a: `Yes. The Johannesburg, Rustenburg and Pilanesberg maps cover the start and the end of that trip, and the open N4 between them carries ${ROUTE_RATING}. A smaller road outside the maps has no rating.`,
      },
      {
        q: 'Why is a game reserve on the map at all?',
        a: 'Because of the number of visitors who drive in and out of it, many of them at dusk or after dark, on roads they have never used. That is the situation the time-of-day ratings exist for.',
      },
    ],
  },
  {
    key: 'mossel_bay',
    slug: 'mossel-bay',
    name: 'Mossel Bay',
    region: 'Western Cape',
    blurb:
      'Driving routes around Mossel Bay, covering the N2 and the whole municipality from Gouritsmond to Great Brak River.',
    intro:
      'Mossel Bay is the first Garden Route town on the map. Coverage is the whole municipality rather than just the town: from Gouritsmond in the west, through Mossel Bay itself and the N2, to Great Brak River in the east and Herbertsdale inland. Every part of it has been rated against the police stations that actually serve it.',
    context: [
      'The N2 runs across the top of the town and carries most of the through-traffic on the Garden Route. It is rated along its whole length here, separately for each time of day.',
      'The R328 toward Oudtshoorn and the coastal roads to the Point, Hartenbos and Great Brak River are all mapped.',
      'Holiday traffic changes the picture. A road that is quiet in winter is busy and full of unfamiliar drivers in December, so the map covers the roads visitors use as well as the ones locals do.',
    ],
    faqs: [
      {
        q: 'Does coverage include Hartenbos and Great Brak River?',
        a: 'Yes. The mapped area is the full municipality, so Hartenbos, Little Brak, Great Brak River and Gouritsmond are all inside it.',
      },
      {
        q: 'Is the N2 through Mossel Bay treated as a freeway?',
        a: 'It is mapped end to end and rated for each time of day. It is not given a blanket protective rating the way the big-city freeways are, because it passes close to town for part of its length.',
      },
    ],
  },
  {
    key: 'durban',
    slug: 'durban',
    name: 'Durban',
    region: 'KwaZulu-Natal',
    blurb:
      'Driving routes around Durban and the whole of eThekwini, covering the N2, N3, M4 and M7 and the roads between the city, Pinetown, Umlazi and Umhlanga.',
    intro:
      'Durban is the biggest addition since Cape Town and the first metro on the east coast. Coverage is the whole of eThekwini: the city and the beachfront, Pinetown and the Upper Highway, the south coast down to Umkomaas, and the north through Umhlanga and Tongaat to King Shaka airport. The N2 and the N3 tie all of it together, and they are what most trips here depend on.',
    context: [
      'The N3 climb inland and the N2 along the coast are both mapped end to end and rated for each time of day. Neither is waved through as a protected route, because both pass close to rated areas that carry a real penalty.',
      'The M4 along the northern beachfront, the M7 and the M13 through Westville are the everyday roads for most of the metro, and all three are on the map.',
      'The beachfront changes character after dark. Several stretches that carry a modest rating at midday sit in the top band in the evening and at night, which is why the three time bands are rated separately.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover the drive from King Shaka airport into the city?',
        a: 'Yes. The airport, the N2 and the M4 are all inside the mapped area, so the whole trip is planned with risk data whichever time of day you land.',
      },
      {
        q: 'How far south and inland does coverage go?',
        a: `South to Umkomaas and inland to Cato Ridge, which is the municipal boundary. Beyond that the N2 and the N3 carry ${ROUTE_RATING}. Smaller roads there have no rating.`,
      },
    ],
  },
  {
    key: 'gqeberha',
    slug: 'gqeberha',
    name: 'Gqeberha',
    region: 'Eastern Cape',
    blurb:
      'Driving routes around Gqeberha and the whole of Nelson Mandela Bay, covering the N2, the M4 Settlers Freeway, the R75 to Kariega and the beachfront roads.',
    intro:
      'Gqeberha is the first Eastern Cape metro on the map, and coverage is the whole of Nelson Mandela Bay rather than the old Port Elizabeth town limits: the beachfront and the city centre, the Northern Areas, Motherwell and the northern townships, and Kariega and Despatch in the west. The N2 and the M4 tie it together, and the R75 out to Kariega carries most of the commuting.',
    context: [
      'The N2 is mapped end to end from Colchester in the north-east through to the western edge of the metro, and so is the M4 Settlers Freeway between the centre and the beachfront. Neither gets a blanket protective rating; both pass close to areas that carry a real penalty, so each stretch is rated on its own.',
      'The R75 and the old R102 are the everyday commuter roads for the west of the metro, out toward Kariega and Despatch. Both are mapped.',
      'The beachfront from Kings Beach to Summerstrand is rated separately for each time of day. It carries a modest rating in daylight and a higher one after dark, which is when most visitors are driving between the hotels and the Boardwalk.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover Kariega and Uitenhage?',
        a: 'Yes. Kariega, Despatch and KwaNobuhle are all inside the mapped area, along with the R75 and the N2 that connect them to the city.',
      },
      {
        q: 'Does it cover the drive from the airport?',
        a: 'Yes. Chief Dawid Stuurman International Airport sits inside the mapped area, so the trip from the terminal to the beachfront or the city is planned with risk data from the first turn.',
      },
    ],
  },
  {
    key: 'kruger',
    slug: 'kruger',
    name: 'Kruger & Lowveld',
    region: 'Mpumalanga and Limpopo',
    blurb:
      'Driving routes to all nine Kruger National Park gates, covering the N4, the R40, the R536 and R538, and the roads north to Punda Maria and Pafuri.',
    intro:
      'Kruger is the first place on the map that is not a city. Coverage takes in the whole park, all nine entrance gates and the towns on the roads to them: Mbombela, White River, Hazyview, Bushbuckridge, Hoedspruit, Phalaborwa, Malalane and Komatipoort, up to Punda Maria and Pafuri in the far north. Most people driving here are heading for a gate, so the stretch that matters most is the last few kilometres before it.',
    context: [
      'The R569 to Numbi Gate and the R538 between White River and Hazyview carry the highest rating of any road to the park. UK and US travel advice has warned visitors away from Numbi Gate since a tourist was killed on the approach in 2022, and Phabeni or Paul Kruger Gate are the usual alternatives.',
      'The R536 from Hazyview to Phabeni and Paul Kruger Gate, the R40 north of Hazyview and the N4 from Malalane to Komatipoort are rated a step lower. The N4 east of Malalane is best driven in daylight, because the incidents on record there happen after dark.',
      'The tar roads inside the park are all mapped and carry no risk penalty. The gates close between 17:30 and 18:30 depending on the month, and Phabeni, Phalaborwa and Pafuri turn latecomers away, so plan to arrive in daylight.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya know where the Kruger gates are?',
        a: 'Yes. All nine entrance gates are places you can tap on the map: Malelane, Crocodile Bridge, Numbi, Phabeni, Paul Kruger, Orpen, Phalaborwa, Punda Maria and Pafuri. Each one shows its approach road, what time it closes and a read on the drive in.',
      },
      {
        q: 'Does it cover the drive from Kruger Mpumalanga International Airport?',
        a: 'Yes. The airport outside Mbombela is inside the mapped area, so the drive from the terminal to White River, Hazyview or a gate is planned with risk data from the first turn.',
      },
      {
        q: 'Does it cover the private reserves?',
        a: 'Yes. The Sabi Sand, Timbavati, Klaserie, Manyeleti and Balule reserves are inside the mapped area, along with the roads to their gates.',
      },
    ],
  },
  {
    key: 'bloemfontein',
    slug: 'bloemfontein',
    name: 'Bloemfontein',
    region: 'Free State',
    blurb:
      'Driving routes around Bloemfontein and the whole of Mangaung, covering the N1 western bypass, the N8 to Botshabelo and Thaba Nchu, the N6 and the R702 south-east.',
    intro:
      'Bloemfontein is the first Free State city on the map, and coverage is the whole of Mangaung rather than the old city limits: Bloemfontein itself, Botshabelo and Thaba Nchu out along the N8, and Dewetsdorp, Wepener and Van Stadensrus in the south-east. The N1 skirts the city to the west, and most trips between the suburbs, the city centre and the airport cross a handful of arterials: Nelson Mandela Drive, Curie Avenue and Alexandra Avenue.',
    context: [
      'The N1 western bypass and the N6 carry no risk penalty, and the ramps between them are mapped as well, so a trip that only needs to get round Bloemfontein can stay on them.',
      'The N8 east to Botshabelo, Thaba Nchu and the Lesotho border is rated a step above the other national roads here. Cash-in-transit heists on it near Botshabelo are on record, and it is the only road east, so the app plans it with caution rather than around it.',
      'Nelson Mandela Drive, Curie Avenue and the arterials through the city centre carry a raised rating all day, and Dr Belcher Road and Rudolf Greyling Road carry the highest. Every road is rated separately for day, evening and night, and most of the city steps up a band after dark.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover Botshabelo and Thaba Nchu?',
        a: 'Yes. Both are inside the mapped area, along with the N8 that links them to Bloemfontein and the villages around Thaba Nchu.',
      },
      {
        q: 'Does it cover the drive from the airport?',
        a: 'Yes. Bram Fischer International Airport sits inside the mapped area, so the trip from the terminal to the city or the suburbs is planned with risk data from the first turn.',
      },
    ],
  },
  {
    key: 'emalahleni',
    slug: 'emalahleni',
    name: 'eMalahleni & Middelburg',
    region: 'Mpumalanga',
    blurb:
      'Driving routes around eMalahleni (Witbank) and Middelburg, covering the N4 between them, the N12 towards Gauteng, the N11 north and south, and the roads to Ogies, Kriel and Hendrina.',
    intro:
      'eMalahleni and Middelburg are mapped as one region on the N4, added in October 2026 after a driver who works there asked for it. Coverage is three municipalities in full: eMalahleni with Witbank, KwaGuqa, Ogies and Kriel, Steve Tshwete with Middelburg, Mhluzi and Hendrina, and since November 2026 Victor Khanye with Delmas and Botleng. Most trips here run on the N4, the N12 or the N11, so those are rated stretch by stretch rather than as one road.',
    context: [
      'Most of the N4, N12 and N11 carries no risk penalty, so by day every route option stays on the national roads. The stretches that run through or beside the towns are rated a step up, and higher after dark.',
      'At night a lower-risk option may leave the national road to go round those stretches, and the route card shows how much time that adds, so the choice stays yours.',
      'The R544 between Kriel and eMalahleni is rated high after dark, so a night trip on it shows that on the route card. Every road and area is rated separately for day, evening and night.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover Middelburg as well as eMalahleni?',
        a: 'Yes. They are one region in the app, along with Mhluzi, KwaGuqa, Ogies, Kriel and Hendrina, and the N4, N11 and N12 between them.',
      },
      {
        q: 'Is the drive to Pretoria or Johannesburg covered?',
        a: `Yes. The Gauteng metros are mapped as well, and the stretches of the N4 and the N12 between them and eMalahleni carry ${ROUTE_RATING}.`,
      },
    ],
  },
  {
    key: 'pietermaritzburg',
    slug: 'pietermaritzburg',
    name: 'Pietermaritzburg',
    region: 'KwaZulu-Natal',
    blurb:
      'Driving routes around Pietermaritzburg and the whole of Msunduzi, covering the N3 from Town Hill to Lynnfield Park, the R33, the R56, the R103 and the R617.',
    intro:
      'Pietermaritzburg was added in October 2026, and coverage is the whole Msunduzi municipality rather than the old city limits: the city centre and the suburbs around it, Edendale and Imbali, and the Vulindlela villages to the west. Every area and main road is rated against SAPS figures for the police stations that serve it, and checked a second time.',
    context: [
      'The N3 through the city, from Town Hill to Lynnfield Park, is a checked road with no risk penalty, so a trip that only needs to get past Pietermaritzburg can stay on it.',
      'Some stretches of the R33 and the R56 are rated medium risk, and parts of the R103 and R617 are marked for caution. The route card names any rated stretch a route uses.',
      'Every road and area is rated separately for day, evening and night, so the same trip can grade differently after dark.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover Edendale and the Vulindlela villages?',
        a: 'Yes. Coverage is the whole Msunduzi municipality, including Edendale, Imbali and the Vulindlela villages to the west, as well as the city and its suburbs.',
      },
      {
        q: 'Is the N3 to Durban covered?',
        a: `Yes. The N3 is rated through Pietermaritzburg, Durban is mapped as its own metro, and the N3 between the two carries ${ROUTE_RATING}.`,
      },
    ],
  },
  {
    key: 'polokwane',
    slug: 'polokwane',
    name: 'Polokwane',
    region: 'Limpopo',
    blurb:
      'Driving routes around Polokwane and the whole municipality, covering the N1 round the city, the R71 to Mankweng, the R37, the R81 and the R101.',
    intro:
      'Polokwane was added in October 2026 and is the first Limpopo city on the map. Coverage is the whole municipality: the city centre and suburbs, Seshego, Mankweng and Turfloop, Sebayeng, and the Moletjie, Matlala and Aganang villages. Every area and main road is rated against SAPS figures for the police stations that serve it, and checked a second time.',
    context: [
      'The N1 round the city, the R37 and the N11 are checked roads with no risk penalty, so a trip through Polokwane on the N1 can stay on it.',
      'The R71 to Mankweng is rated stretch by stretch: some of it carries no penalty and some is rated medium risk. The route card shows which stretches a route uses.',
      'Parts of the R81 and the R101 are marked for caution. Every road and area is rated separately for day, evening and night.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover Seshego and Mankweng?',
        a: 'Yes. Coverage is the whole municipality, including Seshego, Mankweng and Turfloop, Sebayeng and the villages to the north-west, as well as the city and its suburbs.',
      },
      {
        q: 'Is the N1 to Gauteng covered?',
        a: `Yes. The N1 round Polokwane is mapped, and so are the Gauteng metros. The long stretch between them carries ${ROUTE_RATING}.`,
      },
    ],
  },
  {
    key: 'east_london',
    slug: 'east-london',
    name: 'East London',
    region: 'Eastern Cape',
    blurb:
      'Driving routes around East London and the whole of Buffalo City, covering the N2 from the Qonce side to beyond Gonubie, the N6, the R102, the R346, the R63 and the R72.',
    intro:
      'East London was added in October 2026, and coverage is the whole Buffalo City metro: the city centre, Quigney and Southernwood, the suburbs from Vincent and Berea out to Beacon Bay and Gonubie, Mdantsane, Qonce (King William\'s Town) with Bhisho, Zwelitsha and Dimbaza, Berlin, and the coast from Kidd\'s Beach to Gonubie. Every area and main road is rated against SAPS figures for the police stations that serve it, and checked a second time.',
    context: [
      'The N2 through the metro and the N6 are checked roads with no risk penalty, so a trip that only needs to get past East London can stay on them.',
      'Parts of the R102, the R346 and the R63, and city roads such as Settlers Way and the North East Expressway, are rated medium risk. The R72 along the coast is marked for caution. The route card names any rated stretch a route uses.',
      'Every road and area is rated separately for day, evening and night, so the same trip can grade differently after dark.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover Mdantsane and Qonce?',
        a: 'Yes. Coverage is the whole Buffalo City metro, including Mdantsane, Qonce (King William\'s Town), Bhisho, Zwelitsha, Dimbaza and Berlin, as well as East London and its suburbs.',
      },
      {
        q: 'Is the drive to Gqeberha covered?',
        a: `Yes. Buffalo City is mapped, and so is Gqeberha. The N2 and the R72 between them carry ${ROUTE_RATING}.`,
      },
    ],
  },
  {
    key: 'george',
    slug: 'george',
    name: 'George',
    region: 'Western Cape',
    blurb:
      'Driving routes around George, covering the N2 from the Maalgate River to Wilderness, the Outeniqua Pass, the R102 past the airport and the R404 to Herold\'s Bay.',
    intro:
      'George was added in November 2026, the second Garden Route town after Mossel Bay. Coverage is the George municipality south of the Outeniqua mountains: the town centre and its suburbs, Blanco, Pacaltsdorp, Thembalethu, Conville and Rosedale, the airport, Herold\'s Bay, Victoria Bay and Wilderness. Every area and main road is rated against SAPS figures for the police stations that serve it and against local news reports, and checked a second time.',
    context: [
      'The N2 through George and the Outeniqua Pass are checked roads with no risk penalty, so a trip along the Garden Route or over the mountain can stay on them.',
      'The R102 past the airport, the R404 to Herold\'s Bay and town roads such as York Street, Knysna Street, Courtenay Street and Montagu Street are marked for caution, mostly for theft from parked cars and grab-and-go theft at traffic lights. The route card names any rated stretch a route uses.',
      'The Montagu Pass has been closed since 2023 for flood repairs and is marked as closed, so routes over the mountains use the Outeniqua Pass until it reopens.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover Wilderness and Victoria Bay?',
        a: 'Yes. Wilderness, Hoekwil, Victoria Bay and Herold\'s Bay are inside the mapped area, as are Pacaltsdorp and Thembalethu.',
      },
      {
        q: 'Is the drive on to Knysna or Plettenberg Bay covered?',
        a: `The road is. The N2 east of Wilderness carries ${ROUTE_RATING}. The streets of Knysna and Plettenberg Bay have no ratings yet, and a blank map means no data, not no risk.`,
      },
    ],
  },
  {
    key: 'port_alfred',
    slug: 'port-alfred',
    name: 'Port Alfred',
    region: 'Eastern Cape',
    blurb:
      'Driving routes around Port Alfred and the Sunshine Coast, covering the R72 coast road from Alexandria to Kleinemonde, the R67 to Bathurst and the R343 to Salem.',
    intro:
      'Port Alfred was added in November 2026 as one of the festive-season towns. Coverage is the Ndlambe municipality: Port Alfred and East Bank, Bathurst, Kenton-on-Sea, Bushmans River, Alexandria and the seaside villages from Cannon Rocks and Boknes to Kasouga and Kleinemonde. Every area and main road is rated against SAPS figures for the police stations that serve it and against local news reports, and checked a second time.',
    context: [
      'The R72 coast road, the R67 to Bathurst and the R343 to Salem are marked for caution, mostly for theft from parked cars. The route card names any rated stretch a route uses.',
      'Crime against motorists is low on this coast: the police stations in the area recorded two carjackings in the year to June 2026.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover Kenton-on-Sea and Bushmans River?',
        a: 'Yes. Kenton-on-Sea, Bushmans River, Cannon Rocks, Boknes, Kasouga and Kleinemonde are inside the mapped area, as are Bathurst and Alexandria.',
      },
      {
        q: 'Is the drive to East London or Gqeberha covered?',
        a: `Yes. Port Alfred, East London and Gqeberha are mapped, and the R72 and the N2 between them carry ${ROUTE_RATING}.`,
      },
    ],
  },
  {
    key: 'mthatha',
    slug: 'mthatha',
    name: 'Mthatha',
    region: 'Eastern Cape',
    blurb:
      'Driving routes around Mthatha and the Wild Coast, covering the N2 through town, the R61 and the roads to Coffee Bay and Hole in the Wall.',
    intro:
      'Mthatha was added in November 2026 as one of the festive-season towns. Coverage is the King Sabata Dalindyebo municipality: Mthatha and its suburbs, the airport, Mqanduli and the villages, and the Wild Coast at Coffee Bay and Hole in the Wall. Every area and main road is rated against SAPS figures for the police stations that serve it and against local news reports, and checked a second time.',
    context: [
      'The N2 outside the town centre is a checked road with no risk penalty, so a trip along it can stay on it.',
      'The N2 and Nelson Mandela Drive through town, the R61 and the road to Coffee Bay and Hole in the Wall are marked for caution. The streets of the town centre around Sutherland Street are rated higher, mostly for robbery around the shops and taxi ranks. The route card names any rated stretch a route uses.',
      'Some of the drive to the coast runs past villages that are rated higher after dark, so a daytime drive to Coffee Bay or Hole in the Wall scores better than an evening one.',
    ],
    faqs: [
      {
        q: 'Does Tsamaya cover Coffee Bay and Hole in the Wall?',
        a: 'Yes. Coffee Bay, Hole in the Wall and the road to them from Mthatha through Mqanduli are inside the mapped area.',
      },
      {
        q: 'Is the drive to Port St Johns covered?',
        a: 'The Mthatha end is. Beyond the municipality the R61 carries Tsamaya\'s regional route rating, which rates the open road by the police precincts it crosses.',
      },
    ],
  },
  {
    key: 'beaufort_west',
    slug: 'beaufort-west',
    name: 'Beaufort West',
    region: 'Western Cape',
    blurb:
      'Driving routes through Beaufort West, covering Donkin Street and the N1 through town, the N12 and the roads out to Aberdeen and Loxton.',
    intro:
      'Beaufort West was added in November 2026 as one of the festive-season towns, the main stop on the N1 between Johannesburg and Cape Town. Coverage is the town and about 15 km round it, with the Karoo National Park. Every area and main road is rated against SAPS figures for the town\'s police station and against local news reports, and checked a second time.',
    context: [
      'The N1 and N12 on the way into town are checked roads with no risk penalty.',
      'Donkin Street, the N1 through town with its fuel stops, is marked for caution, mostly for theft from parked cars, as are the R61 to Aberdeen and the R381 to Loxton near town. The route card names any rated stretch a route uses.',
    ],
    faqs: [
      {
        q: 'Is the rest of the N1 through the Karoo covered?',
        a: 'Yes. The town has its own ratings, and the open N1 between the towns carries Tsamaya\'s national route rating, which rates the road by the police precincts it crosses.',
      },
      {
        q: 'Is the Karoo National Park covered?',
        a: 'Yes. The park and the road from the N1 to its gate are inside the mapped area.',
      },
    ],
  },
  {
    key: 'vaal',
    slug: 'vaal',
    name: 'The Vaal',
    region: 'Gauteng',
    blurb:
      'Driving routes through the Vaal: Vereeniging, Vanderbijlpark, Sebokeng, Evaton, Sharpeville, Meyerton and Heidelberg.',
    intro:
      'The Vaal was added in November 2026. It covers the whole of Sedibeng: Emfuleni (Vereeniging, Vanderbijlpark, Sebokeng, Evaton, Sharpeville, Boipatong and Bophelong), Midvaal (Meyerton and the farms along the river) and Lesedi (Heidelberg and Ratanda). Every area is rated on its own crime figures from SAPS and on local news reports, not just on the busiest police station nearby.',
    context: [
      'Three roads tie the Vaal to Johannesburg: the N1 on the western side, the R59 through Meyerton to Vereeniging, and the N3 past Heidelberg in the east. All three are rated.',
      'Areas and local roads here are rated separately for day, evening and night, so the same drive can grade differently late in the evening.',
    ],
    faqs: [
      {
        q: 'Is the drive from Johannesburg to the Vaal covered?',
        a: 'Yes. The roads south from Johannesburg are rated as part of the Johannesburg map, and the Vaal map takes over from there.',
      },
      {
        q: 'Are Heidelberg and Meyerton included?',
        a: 'Yes. Heidelberg and Ratanda (Lesedi) and Meyerton (Midvaal) are inside the Vaal map.',
      },
    ],
  },
  {
    key: 'paarl',
    slug: 'paarl',
    name: 'Paarl',
    region: 'Western Cape',
    blurb:
      'Driving routes through Paarl, Mbekweni and Wellington, and the N1 past the Huguenot Tunnel.',
    intro:
      'Paarl was added in November 2026. It covers the Drakenstein municipality: Paarl, Mbekweni, Wellington and the farmland and passes around them. Every area is rated on its own crime figures from SAPS and on local news reports.',
    context: [
      'The N1 past Paarl carries Tsamaya\'s national route rating, which rates the road by the police precincts it crosses. That rating is the same at every hour.',
      'Apart from the N1, the main roads in and out are the R45 to Franschhoek and Malmesbury, the R44 towards Stellenbosch and the R301 through Wellington.',
      'Areas and local roads here are rated separately for day, evening and night, so the same trip can grade differently after dark.',
    ],
    faqs: [
      {
        q: 'Is the drive from Cape Town to Paarl covered?',
        a: 'Yes. The N1 from Cape Town is rated by the Cape Town map and the national route rating, and the Paarl map covers the town itself.',
      },
      {
        q: 'Is Wellington included?',
        a: 'Yes. Wellington is part of Drakenstein and inside the Paarl map.',
      },
    ],
  },
  {
    key: 'madibeng',
    slug: 'brits-hartbeespoort',
    name: 'Brits & Hartbeespoort',
    region: 'North West',
    blurb:
      'Driving routes around Brits, Hartbeespoort, Mothutlung and Letlhabile, covering the N4 and the R511 and R512 towards Pretoria and Johannesburg.',
    intro:
      'Brits and Hartbeespoort were added in November 2026. Coverage is the whole Madibeng municipality: Brits with Oukasie and Mothutlung, Letlhabile, Mmakau, Hartbeespoort and the dam, and the farmland north towards Jericho. Every area is rated on its own crime figures from SAPS and on local news reports, not just on the busiest police station nearby.',
    context: [
      'The N4 is the main road east and west, and the R511 and R512 are the roads south past the dam towards Pretoria and Johannesburg.',
      'The dam is a day out for many drivers, and the drive home is often at dusk or later. Areas and local roads here are rated separately for day, evening and night, so the way back can grade differently from the way out.',
    ],
    faqs: [
      {
        q: 'Is the drive from Pretoria or Johannesburg to Hartbeespoort covered?',
        a: 'Yes. The roads out of Pretoria and Johannesburg are rated by those maps, and the Brits & Hartbeespoort map covers the rest of the way.',
      },
      {
        q: 'Is the N4 past Brits covered?',
        a: 'Yes. The N4 carries Tsamaya\'s national route rating, which rates the road by the police precincts it crosses.',
      },
    ],
  },
  {
    key: 'newcastle',
    slug: 'newcastle',
    name: 'Newcastle',
    region: 'KwaZulu-Natal',
    blurb:
      'Driving routes around Newcastle and the whole municipality, covering the N11 from the Dannhauser side to Volksrust, Allen Street, Memel Road and the R34.',
    intro:
      'Newcastle was added in December 2026. Coverage is the whole Newcastle municipality: the town and its suburbs, Madadeni, Osizweni and Blaauwbosch, Kilbarchan, Ingogo and Charlestown. Every area and main road is rated against SAPS figures for the police stations that serve it, and checked a second time.',
    context: [
      'The N11 is rated stretch by stretch. South of the town it carries a higher rating than it does through the town and north to Ingogo.',
      'The N11 between Ingogo and Volksrust, over the pass, is marked for caution. In 2023 trucks were burnt and cars were stoned there during protests.',
      'Memel Road is a checked road with no risk penalty. Every road and area is rated separately for day, evening and night, so the same trip can grade differently after dark.',
    ],
    faqs: [
      {
        q: 'Is the N11 to Volksrust covered?',
        a: `Yes. The Newcastle map covers the N11 as far as the municipality reaches near Volksrust, and beyond that it carries ${ROUTE_RATING}.`,
      },
      {
        q: 'Is the drive from Newcastle to the N3 covered?',
        a: `The N11 south carries ${ROUTE_RATING} outside the municipality, and so does the N3. Smaller roads between the two have no rating.`,
      },
    ],
  },
  {
    key: 'welkom',
    slug: 'welkom',
    name: 'Welkom',
    region: 'Free State',
    blurb:
      'Driving routes around Welkom, Virginia, Odendaalsrus, Allanridge, Hennenman and Ventersburg, covering the N1 past Ventersburg, the R30, the R70, the R73 and Stateway.',
    intro:
      'Welkom was added in December 2026. Coverage is the whole Matjhabeng municipality: Welkom, Thabong and Bronville, Odendaalsrus and Allanridge, Virginia, Hennenman, and Ventersburg on the N1. Every area and main road is rated against SAPS figures for the police stations that serve it, and checked a second time.',
    context: [
      'The N1 past Ventersburg is rated in stretches. The part around the town is marked for caution, and the open road towards Winburg carries no risk penalty.',
      'Stateway and Athea Road are rated higher after 17:30 than by day.',
      'Every road and area is rated separately for day, evening and night, so the same trip can grade differently after dark.',
    ],
    faqs: [
      {
        q: 'Is the N1 between Johannesburg and Bloemfontein covered?',
        a: `Yes. The Vaal, Welkom and Bloemfontein maps each cover part of it, and the open road between them carries ${ROUTE_RATING}.`,
      },
      {
        q: 'Does Tsamaya cover Virginia and Odendaalsrus?',
        a: 'Yes. Coverage is the whole municipality, so Virginia, Odendaalsrus, Allanridge, Hennenman and Ventersburg are all on the Welkom map.',
      },
    ],
  },
  {
    key: 'klerksdorp',
    slug: 'klerksdorp',
    name: 'Klerksdorp',
    region: 'North West',
    blurb:
      'Driving routes around Klerksdorp, Orkney, Stilfontein and Hartbeesfontein, covering the N12, the R30, the R502 and the R503.',
    intro:
      'Klerksdorp was added in December 2026. Coverage is the whole City of Matlosana: Klerksdorp and Jouberton, Orkney and Kanana, Stilfontein and Khuma, and Hartbeesfontein. Every area and main road is rated against SAPS figures for the police stations that serve it, and checked a second time.',
    context: [
      'The N12 west of Klerksdorp carries no risk penalty for most of its length. The part past Stilfontein is marked for caution.',
      'The R502 past the mines and the northern part of O.R. Tambo Street are rated higher after 17:30 than by day.',
      'Every road and area is rated separately for day, evening and night, so the same trip can grade differently after dark.',
    ],
    faqs: [
      {
        q: 'Is the N12 to Potchefstroom covered?',
        a: `Partly. The N12 is rated as far as the edge of the municipality, and beyond it carries ${ROUTE_RATING}. Potchefstroom itself is not mapped yet.`,
      },
      {
        q: 'Does Tsamaya cover Orkney and Stilfontein?',
        a: 'Yes. Both are on the Klerksdorp map, with the roads that join them.',
      },
    ],
  },
  {
    key: 'richards_bay',
    slug: 'richards-bay-empangeni',
    name: 'Richards Bay & Empangeni',
    region: 'KwaZulu-Natal',
    blurb:
      'Driving routes around Richards Bay and Empangeni, covering the N2, the John Ross Highway, the R34 and the R102.',
    intro:
      'Richards Bay and Empangeni were added in December 2026 as one map. Coverage is the whole City of uMhlathuze: the port and its suburbs, Empangeni, Esikhawini, Ngwelezane, Nseleni and Felixton. Every area and main road is rated against SAPS figures for the police stations that serve it, and checked a second time.',
    context: [
      'The N2 is rated in stretches. The part past Empangeni is marked for caution, and so are about 5 km near Mtunzini, where a truck was shot at in 2024.',
      'The John Ross Highway between the two towns is marked for caution at every hour. The R34 through the centre of Empangeni is a step higher.',
      'Every road and area is rated separately for day, evening and night, so the same trip can grade differently after dark.',
    ],
    faqs: [
      {
        q: 'Is the N2 from Durban to Richards Bay covered?',
        a: `Yes. Durban has its own map, the N2 in between carries ${ROUTE_RATING}, and the Richards Bay map takes over near Mtunzini.`,
      },
      {
        q: 'Is the road to Hluhluwe and St Lucia covered?',
        a: `The N2 north carries ${ROUTE_RATING}. The smaller roads to the coast and into the parks have no rating.`,
      },
    ],
  },
  {
    key: 'thohoyandou',
    slug: 'thohoyandou',
    name: 'Thohoyandou',
    region: 'Limpopo',
    blurb:
      'Driving routes around Thohoyandou and the villages of Thulamela, covering the R524 through the town and towards the Punda Maria gate of the Kruger National Park, and the R523.',
    intro:
      'Thohoyandou was added in December 2026 and is the second Limpopo town on the map, after Polokwane. Coverage is the Thulamela municipality: Thohoyandou itself, Sibasa, Shayandima and Makwarela, Tshilamba in the north, and the villages around them. Every area and main road is rated against SAPS figures for the police stations that serve it, and checked a second time.',
    context: [
      'The R524 is the main road east and west, and it is rated stretch by stretch. The part through Thohoyandou is rated higher at night than by day.',
      'The R523 over Thathe Vondo is a checked road with no risk penalty. The rest of the R523 is marked for caution.',
      'Every road and area is rated separately for day, evening and night, so the same trip can grade differently after dark.',
    ],
    faqs: [
      {
        q: 'Is the road to the Punda Maria gate covered?',
        a: 'Most of it. The R524 is rated through Thohoyandou and for about 23 km towards the park, and the Kruger map rates the last 27 km to the gate. About 11 km between the two has no rating yet.',
      },
      {
        q: 'Is the drive from Polokwane covered?',
        a: `Most of it. Polokwane has its own map, the N1 north to Makhado carries ${ROUTE_RATING}, and the R524 is rated from about 8 km before Thohoyandou. The rest of the R524 back to Makhado has no road rating yet.`,
      },
    ],
  },
];

// Look up the editorial entry for a metro key from stats.json.
export const metroByKey = (key) => metros.find((m) => m.key === key);
