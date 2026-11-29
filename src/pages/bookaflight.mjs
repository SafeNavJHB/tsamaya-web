import { pageHead, sec, linkQ } from '../kit.mjs';
import { FLIGHT_APPS, appIcon, appNode } from '../flight.mjs';

// The Book A Flight app's landing page. Every claim here was checked against the
// app (~/Projects/BookAFlight: docs/DECISIONS.md, app/src/app/(main)/more.tsx and
// the tab layout) on 29 November 2026, and matches bookaflight-privacy.md and
// bookaflight-terms.md. Change a feature here only after checking the app. Name
// no school on this page without the school's agreement.
const app = FLIGHT_APPS.find((a) => a.key === 'bookaflight');

const grid = (items) => `
    <dl class="feat-grid" data-reveal>
      ${items.map(([t, d]) => `<div><dt class="hud">${t}</dt><dd>${d}</dd></div>`).join('\n      ')}
    </dl>`;

const day = sec({
  id: 'day',
  kick: 'Your flying day',
  title: 'Everything the booking site shows, made for your phone',
  lead: 'Sign in with the bookaflight login your school already gave you. The app shows your school’s own site, in your school’s colours, and sends what you do straight back to it.',
  inner: grid([
    ['Mine', 'Your green tag and unread NOTAMs first, then the weather and your upcoming bookings.'],
    ['Schedule', 'The booking sheet for each aircraft, instructor and room, with who is free, busy or in maintenance. Pin the ones you fly.'],
    ['Book', 'Book, change and cancel your own bookings, and authorise and invoice flights on your school’s own pages. The school office can book for anyone.'],
    ['Log', 'Students see their flight log. Instructors see their instruction log, with a month-by-month table of briefing and flying time, and their own flights.'],
  ]),
});

const tell = sec({
  id: 'notify',
  kick: 'Notifications and calendar',
  title: 'Hear about changes before you drive out',
  lead: 'A booking site can’t tell you when a booking moves. Turn on notifications and the app checks your bookings about every 10 minutes, even while it is closed.',
  inner: grid([
    ['Booking changes', 'When a booking of yours is added, moved or cancelled.'],
    ['Reminders', 'Before each booking, from 30 minutes to a day ahead, and about flights still to invoice.'],
    ['Leave things out', 'Add words such as “Roster”, and bookings with those words stay off your calendar and send you no change notifications or reminders.'],
    ['Your calendar', 'Add a booking with one tap, or choose Automatic and the app keeps your phone’s calendar in step with your bookings.'],
  ]),
});

const more = sec({
  id: 'more',
  kick: 'For instructors and the office',
  title: 'Built for the whole school',
  inner: grid([
    ['Send to Logbook²', 'Send a flown booking to our Logbook² app on the same phone, with the times, Hobbs, route and people filled in for you to check.'],
    ['The school office', 'An Office tab for members and instructors. School office logins use the app free.'],
    ['More than one school', 'Stay signed in at several schools and switch between them.'],
    ['Every screen', 'iPhone, iPad and Android phones and tablets. On a wide screen such as an iPad held sideways, the schedule and a booking sit side by side.'],
  ]),
});

const price = sec({
  id: 'price',
  kick: 'Price',
  title: 'Free while we test',
  lead: 'The app is free while it is being tested. When subscriptions start, students and instructors pay R100 a month (R99.99 in the App Store and Google Play), after a free week.',
  inner: `
    <dl class="feat-grid feat-3" data-reveal>
      <div><dt class="hud">Free</dt><dd>School office logins and the demo school, always.</dd></div>
      <div><dt class="hud">One subscription</dt><dd>It covers your login at one school on every device, through the App Store, Google Play or a card.</dd></div>
      <div><dt class="hud">Cancel any time</dt><dd>In your App Store or Google Play subscriptions, or in the app for a card. The app keeps working to the end of the month you paid for.</dd></div>
    </dl>`,
});

const data = sec({
  id: 'data',
  kick: 'Your data',
  title: 'Your bookings stay on your school’s site',
  lead: 'The app shows what your school’s bookaflight site holds and sends what you do there. Our server keeps only what it needs for notifications and subscriptions, listed in the privacy policy. No ads, no analytics and no tracking.',
  inner: `<p class="more" data-reveal>${linkQ('Book A Flight app privacy policy', app.privacy)}</p>`,
});

const legal = sec({
  id: 'help',
  cls: 'tail',
  kick: 'Help and legal',
  title: 'Support, terms and privacy',
  lead: 'Tsamaya (Pty) Ltd makes the Book A Flight app with Book A Flight’s permission. Your school runs its own bookaflight site and decides who may use it and what they may do. Weather, NOTAMs and green tag checks in the app are not a substitute for your pre-flight planning or your instructor.',
  inner: `<p class="more" data-reveal>${linkQ('Book A Flight app support', app.support)}${linkQ('Terms of use', app.terms)}${linkQ('Privacy policy', app.privacy)}${linkQ('All flight apps', 'flight.html')}</p>`,
});

const FEATURES = [
  'Your flying school’s bookaflight.co.za bookings on iPhone, iPad and Android',
  'Booking sheet, green tag, NOTAMs and weather',
  'Notifications when a booking changes, and reminders before each booking',
  'Bookings added to your phone’s calendar',
  'Student flight log and instructor instruction log',
  'Send flown bookings to Logbook²',
];

export default {
  slug: 'bookaflight.html',
  title: 'Book A Flight app',
  headTitle: 'Book A Flight app: your flying school’s bookings on your phone',
  description:
    'The Book A Flight app puts your flying school’s bookaflight.co.za bookings on iPhone, iPad and Android: the booking sheet, your green tag, NOTAMs, notifications when a booking changes, calendar sync and your flight log.',
  heroClass: 'sn page-flight',
  hud: false,
  jsonLd: [
    appNode(app, {
      description: 'Flying-school bookings from bookaflight.co.za on your phone, for students, instructors and the school office, made with Book A Flight’s permission.',
      category: 'BusinessApplication',
      features: FEATURES,
    }),
  ],
  body: [
    pageHead({
      crumb: { href: 'flight.html', label: 'All flight apps' },
      meta: `${app.kind} · ${app.status}`,
      title: 'Book A Flight',
      lead: 'Your school’s bookaflight.co.za bookings and training flights on your phone, for students, instructors and the school office. Sign in with the login you already have.',
      after: `<p class="fl-soon-line">Coming to the App Store and Google Play. ${linkQ('Get help', app.support)}</p>`,
      fig: appIcon(app, 192),
    }),
    day,
    tell,
    more,
    price,
    data,
    legal,
  ].join('\n'),
};
