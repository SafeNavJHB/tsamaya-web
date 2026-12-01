import { site } from '../../site.config.mjs';
import { pageHead, sec, faqSec, linkQ } from '../kit.mjs';

// Book A Flight app support: the site's usual question-and-answer format (every
// answer is open in the HTML; site.js folds them). Facts match the app's legal
// pages (bookaflight-privacy.md and bookaflight-terms.md) and the app's own
// labels (~/Projects/BookAFlight: app/src/app/(main)/more.tsx, schools.tsx and
// sign-in.tsx), checked on 29 November 2026. Name no school here.
const mail = `<a href="mailto:${site.contactEmail}">${site.contactEmail}</a>`;

const start = faqSec({
  id: 'start',
  kick: 'Getting started',
  title: 'Signing in',
  faqs: [
    {
      q: 'Which login do I use?',
      a: 'The username and password you use on your school’s bookaflight site. Choose your school from the list, then sign in. If your school is not in the list, tap My school isn’t listed and type the address you use to book on a computer, such as yourschool.bookaflight.co.za. We have no separate account for you, so to change or reset your password, use your school’s bookaflight site or ask your school office.',
      open: true,
    },
    {
      q: 'Can I try the app without a login?',
      a: 'Yes. Choose Demo Flying School in the school list and sign in as a student, an instructor or the school office. The demo is made-up bookings and flights, it never contacts a real school, and it is free.',
    },
    {
      q: 'What does “Keep me signed in” do?',
      a: 'Your school’s site signs you out after about 30 minutes without use. With Keep me signed in on, our server signs you in again for you, and it can check your bookings for notifications while the app is closed. Your login is encrypted with a key only our server has, and it is deleted when you sign out. The ' + `<a href="bookaflight-privacy.html">privacy policy</a> explains it in full.`,
    },
    {
      q: 'I fly at more than one school.',
      a: 'Go to More and tap Add another school. You stay signed in at each one, and More lists the others so you can switch between them.',
    },
  ],
});

const book = faqSec({
  id: 'book',
  kick: 'Bookings',
  title: 'Booking and the schedule',
  faqs: [
    {
      q: 'Why can’t I book from the app yet?',
      a: 'Booking from the app is switched on for each school once it has been tested with that school. Until then you can see your bookings and the schedule in the app, and book, change or cancel on your school’s bookaflight site.',
    },
    {
      q: 'The app and the website show something different.',
      a: 'Your school’s site is the record. Pull down on Mine to refresh; the app also refreshes anything older than five minutes when you come back to it. A booking, change or cancellation counts only once the site has accepted it, and your school’s booking rules apply.',
    },
    {
      q: 'Who sees the Office tab?',
      a: 'Logins your school has told us are the school office. Instructors and members do not see it, even if the website lets them view members.',
    },
  ],
});

const notify = faqSec({
  id: 'notify',
  kick: 'Notifications and calendar',
  title: 'Staying up to date',
  faqs: [
    {
      q: 'How do I turn on notifications?',
      a: 'Go to More, Notifications and turn on Booking notifications, then allow notifications when your phone asks. Choose whether you also want reminders before each booking (from 30 minutes to a day ahead) and about flights still to invoice, and tap Send a test notification to check. Notifications need Keep me signed in; if More says so, sign out and in again with it on.',
    },
    {
      q: 'My roster blocks fill my calendar and notifications.',
      a: 'Go to More, Bookings to leave out and add a word, such as Roster. Any booking whose name includes that word stays off your calendar and sends no change notifications or reminders to that device. More suggests words from your own bookings.',
    },
    {
      q: 'A notification didn’t arrive.',
      a: 'Check that notifications are allowed for Book A Flight in your phone’s settings, then send a test from More, Notifications. Our server checks your bookings about every 10 minutes, and delivery depends on Apple, Google and your phone, so notifications can be late. Always check the schedule rather than rely on a notification.',
    },
    {
      q: 'How do bookings get into my calendar?',
      a: 'Go to More, Calendar. With Ask me, the app offers to add a booking after you book, and each booking has Add to calendar. With Automatic, the app asks for calendar access and keeps your bookings in step, including changes and cancellations, whenever it refreshes. On the web, Add to calendar downloads a file for Outlook, Google or Apple Calendar.',
    },
  ],
});

const log = faqSec({
  id: 'log',
  kick: 'Logbook',
  title: 'Sending flights to your logbook',
  faqs: [
    {
      q: 'Can I send a flight to my logbook app?',
      a: 'Yes, if you use a logbook app that links with Book A Flight. In versions with More, Logbook link, turn that on first. Then use the send button on a flown booking or beside a flight in the Log tab. The logbook app opens on the same phone with the date, aircraft, route, times and people filled in for you to check before you save. If you completed the invoice in the Book A Flight app, its block times and Hobbs readings are used. The logbook app needs to be installed on that phone.',
    },
  ],
});

const money = faqSec({
  id: 'money',
  kick: 'Subscription',
  title: 'What it costs',
  faqs: [
    {
      q: 'Do I have to pay?',
      a: 'Not while the app is being tested. When subscriptions start, students and instructors pay R100 a month (R99.99 in the App Store and Google Play), with one free week per login. School office logins and the demo school are free. One subscription covers your login at one school on every device.',
    },
    {
      q: 'How will I cancel?',
      a: 'In your App Store or Google Play subscriptions, at least 24 hours before it renews. For a card subscription, go to More, Manage subscription. The app keeps working until the end of the month you paid for. Store refunds are handled by Apple or Google; for card subscriptions, write to us.',
    },
  ],
});

const data = faqSec({
  id: 'data',
  kick: 'Your data',
  title: 'Privacy',
  faqs: [
    {
      q: 'How do I delete what you keep about me?',
      a: 'Sign out of the school in More on each device. That deletes your saved login, your upcoming-booking list and your devices’ notification addresses from our server. Your bookings and flights are your school’s records on its bookaflight site: ask your school to change or remove those.',
    },
    {
      q: 'Is this Book A Flight’s own app?',
      a: 'Tsamaya (Pty) Ltd makes it with Book A Flight’s permission. For questions about your bookings, charges or your login, ask your school. For anything about the app, write to us.',
    },
  ],
});

const contact = sec({
  id: 'contact',
  cls: 'tail',
  kick: 'Still stuck?',
  title: 'Write to us',
  lead: `Email ${mail}. We usually reply within two working days. Please tell us your school, your phone model and the app version shown at the bottom of More, and what you were doing when it went wrong. Never send us your password.`,
  inner: `<p class="more" data-reveal>${linkQ('Book A Flight app privacy policy', 'bookaflight-privacy.html')}${linkQ('Book A Flight app terms of use', 'bookaflight-terms.html')}</p>`,
});

export default {
  slug: 'bookaflight-support.html',
  title: 'Book A Flight app support',
  headTitle: 'Book A Flight app support and contact · Tsamaya',
  description:
    'Help for the Book A Flight app for flying schools: signing in with your bookaflight login, booking, notifications, adding bookings to your calendar, sending flights to your logbook app and the subscription.',
  heroClass: 'sn page-faq',
  hud: false,
  body: [
    pageHead({ crumb: { href: 'bookaflight.html', label: 'Book A Flight' }, meta: 'Support', title: 'Book A Flight app support', lead: 'Signing in, bookings, notifications, your calendar, your logbook and the subscription. Version 1.1. Effective date: 1 December 2026.' }),
    start,
    book,
    notify,
    log,
    money,
    data,
    contact,
  ].join('\n'),
};
