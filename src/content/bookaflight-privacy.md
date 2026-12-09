# Book A Flight App Privacy Policy

**Version 1.3. Effective date: 9 December 2026.**

**Responsible party (POPIA):** Tsamaya (Pty) Ltd, a private company registered in South Africa, registration number 2023/990736/07 ("we", "us")

**Address:** 10 Audocia Place, Hurlingham Manor, Sandton, 2196, South Africa

**Information Officer:** Kyle Kimble (director)

**Contact for anything in this policy:** info@tsamayaapp.co.za, 073 285 5752

The Book A Flight app puts your flying school's bookings on your phone, tablet and computer. It works with the bookaflight.co.za site your school already uses: you sign in with the same login, and the app shows and sends what you could do on that site. We make the app with Book A Flight's permission.

This policy explains what personal information the app processes, who receives it, and your rights under the Protection of Personal Information Act 4 of 2013 (POPIA). It is given in terms of section 18 of POPIA.

## 1. Summary

- Your bookings, flights, invoices and school records stay on your school's bookaflight site. That site, your school and Book A Flight look after them under their own policies. The app fetches what you ask to see and sends what you do, through our server.
- Our server passes your information on; it doesn't build a copy of your school's records. What it does keep is listed in section 4: an encrypted copy of your login if you choose "Keep me signed in" and turn on notifications, a short list of your own upcoming bookings so it can tell you when one changes, your notification settings and device address, your subscription status, a note that you have used the app (so we know when someone new starts), and short-lived security records.
- No advertising networks or advertising identifiers, no analytics service, no tracking and no crash reporting service. We only note when the app is opened, or someone signs in, for the first time (section 4). We don't sell or share your information.
- Your calendar and logbook stay on your device. When you add a booking to your calendar or send a flight to a compatible logbook app, the app hands it to that app on your phone and nothing comes to us.

## 2. Signing in

You choose your school and sign in with your bookaflight username and password. The app sends them to our server, which signs in to your school's bookaflight site for you, over HTTPS.

- **Without "Keep me signed in"**, our server doesn't keep your password. Your phone keeps a sign-in token: an encrypted record of your bookaflight session that only our server can open. When bookaflight ends the session (it does after about 30 minutes without use), you sign in again.
- **With "Keep me signed in"** (on unless you switch it off), the token also holds your username and password, encrypted with a key that only our server has. Your phone can't read them and neither can anyone who copies the token. Our server uses them only to sign you in again when bookaflight has ended your session. The token stops working 60 days after you sign in, and straight away when you sign out.
- On iPhone, iPad and Android the token is kept in the phone's secure storage (the iOS Keychain or the Android Keystore). In a web browser it's kept in a cookie the page's scripts can't read.

## 3. Using the app

Each time you open a screen, our server asks your school's bookaflight site for what that screen shows, puts it in the app's format and sends it to you. Depending on what your login may see on bookaflight, that includes your bookings and flights, the booking sheet with the names of other members, instructors and aircraft, weather reports, NOTAMs, your green tag, and, for instructors and the school office, students' and members' details such as names and phone numbers. Your school decides what your login may see.

Our server doesn't keep these answers. It passes them on and forgets them, except for what section 4 lists.

The app keeps a copy of the screens you last opened on your device, so they open quickly and work without a connection. Signing out of a school deletes that school's copy.

When you book, change or cancel a booking, authorise or invoice a flight, set your green tag or read a NOTAM, the app sends it to bookaflight through our server, and bookaflight records it as if you had done it on the site. The authorise and invoice pages are bookaflight's own pages, shown inside the app from a separate address of ours; what you enter on them goes to bookaflight.

## 4. What our server keeps

| What | Why | How long |
|---|---|---|
| Your login (username and password), encrypted, and your bookaflight session, encrypted | Only if you chose "Keep me signed in" and turned on notifications: to check your bookings while the app is closed | Until you turn notifications off on all your devices, sign out, or bookaflight refuses the saved login (we then delete it and tell you) |
| Your upcoming bookings for notifications: date and time, a one-line description (the lesson, aircraft, and instructor or student name) and bookaflight's status letter | To tell you when a booking is added, moved or cancelled, and to remind you before a booking or about a flight still to invoice | Replaced at every check, about every 10 minutes; deleted with the saved login |
| Your device's notification address, its platform (iPhone, Android or web) and your notification choices, including any words you add under "Bookings to leave out" | To send you notifications, and none about the bookings you chose to leave out | Until you turn notifications off on that device or sign out. At most 10 devices per login |
| Your subscription: where you subscribed (App Store, Google Play or card), its status, when the current period ends, and whether you've had the free week | So the app knows you have a subscription, on every device | While you subscribe, and as long afterwards as we need it for questions about a payment and our tax records (section 8) |
| For card payments on the web: the email address you give for receipts, and Paystack's customer reference | To link your card subscription to your login, and so one email can't pay for someone else's login | As above |
| A random number the app makes the first time it is opened. It isn't linked to your login, your device's own identifiers or your phone number | So we are told once when the app has been installed and opened. The notification we receive says the platform (iPhone, Android or web), the app version and the country your connection comes from; we don't keep these | 2 years from the first opening |
| That you have signed in to the app: your school and bookaflight member number | So we are told once when someone starts using the app. The notification we receive gives your name as bookaflight shows it, your school and the platform; we don't keep these | 2 years from your first sign-in |
| Sign-in attempt counts: the school and username, and your internet (IP) address or, for IPv6, its network part | To stop someone guessing passwords | 15 minutes, deleted within a day |
| First-opening counts: your internet (IP) address or, for IPv6, its network part | To stop someone sending us made-up first openings | 1 hour, deleted within a day |
| The id of a token you signed out with | So a token can't be used after you sign out | Until the token would have expired, at most 60 days |
| Demo school progress (made-up bookings and flights) | So the demo remembers what you did in it | 7 days. The demo holds no personal information |

The data is stored by Cloudflare, which runs our server. The database is in Cloudflare's Western Europe region.

## 5. Notifications

Notifications are off until you turn them on in More. To deliver them:

- **iPhone, iPad and Android:** our server sends each notification to Expo's push service (650 Industries, Inc., USA), which hands it to Apple (Apple Push Notification service) or Google (Firebase Cloud Messaging). The notification holds what you see on screen, for example the booking's time, aircraft and instructor, and which booking to open.
- **Web:** our server sends it to your browser's push service (for example Apple's, Google's or Mozilla's), encrypted so that the push service can't read it.

## 6. Subscriptions and payment

While the app is being tested it is free. When subscriptions start:

- **In the iPhone and Android apps,** you pay through the App Store or Google Play, under their own terms. We use RevenueCat (RevenueCat, Inc., USA) to read your subscription status from the store. RevenueCat receives a reference made from your school and your bookaflight member number, and the store's record of your purchase. We never see your card or store account.
- **On the web,** you pay by card through Paystack, under Paystack's terms and privacy policy. You give Paystack your email address and card details; we receive the email address, Paystack's customer reference and whether the payment went through, never your card details.
- Apple, Google and Paystack send us sales reports for our accounting.

School office logins and the demo school are free and need no subscription.

## 7. On your device only

The app keeps these on your device. We never receive them:

- **Your calendar.** "Add to calendar" opens your phone's own new-event screen, filled in with the booking. On the web it downloads a calendar file. If you choose "Automatic" in More, Calendar, the app asks for calendar access and keeps your bookings in step in a calendar of its own, called Book A Flight. Where your phone doesn't let apps add a calendar to any of its accounts, it uses your default calendar instead. Either way it only changes the bookings it added. Turning Automatic off removes them, and the Book A Flight calendar if it made one. Bookings that match a word under "Bookings to leave out" stay off it.
- **Your logbook app.** Sending a flight to a compatible logbook app opens that app on the same phone with the flight's date, aircraft, route, hours, instructor and student filled in. The logbook app handles what you save under its own privacy policy.
- **Invoice details for your logbook.** When you complete an invoice in the app, it keeps the flight's block times, Hobbs readings, pilot and student, so they can be filled in if you send the flight to a logbook app. These stay on the device unless you send the flight.
- Which flights you have sent to a logbook app, whether the logbook link is on, your calendar choice, your "Bookings to leave out" words, your appearance and colour theme, and the copy of the screens you last opened (section 3).

## 8. Permissions the app asks for

- **Notifications,** when you turn them on.
- **Calendar,** only if you choose Automatic in More, Calendar. On iPhone and iPad with iOS 17 or later, adding a single booking doesn't need it.

The app never asks for your location, contacts, camera, microphone or photos.

## 9. What we do not do

- No advertising networks and no advertising identifiers.
- No analytics service, usage tracking or crash reporting service. The only record of use is the note in section 4 that an install was opened, or a person signed in, for the first time.
- No tracking across other companies' apps or websites.
- No selling, renting or trading of personal information.
- No direct marketing. Notifications are only about your bookings.
- No automated decisions about you in the sense of section 71 of POPIA.

## 10. Who receives information, and transfers outside South Africa

| Recipient | What | Where |
|---|---|---|
| Your school's bookaflight site (Book A Flight) | Your login when you sign in, and everything you ask to see or do in the app | Book A Flight's own servers |
| Cloudflare, Inc. | Runs our server and stores what section 4 lists; your IP address as part of each request | Western Europe (database) and Cloudflare's network worldwide |
| Expo (650 Industries, Inc.) | Notifications to the iPhone and Android apps, with your device's notification address; and our own notifications that an install was opened, or a person signed in, for the first time (section 4) | USA |
| Apple and Google | Delivery of notifications; App Store and Google Play subscriptions, under their own terms | Their own locations |
| RevenueCat, Inc. | Subscription status for store subscriptions | USA |
| Paystack | Card payments on the web | Paystack's own locations |
| Apple (iCloud Mail) | Hosts our email, if you email us | Apple's own locations |

Section 72 of POPIA allows personal information to go outside South Africa where the recipient is bound by law or an agreement giving protection substantially similar to POPIA, or where the transfer is needed to give you the service you asked for. Cloudflare runs our server as our service provider under its customer agreement and data processing addendum. Expo, Apple and Google deliver notifications you asked for, and Apple, Google, RevenueCat and Paystack handle payments you choose to make, each under its own terms and privacy policy.

We may also disclose information to our professional advisers, or to authorities where the law requires it.

## 11. How long we keep information

Section 4 says how long our server keeps each item, as section 14 of POPIA requires. Subscription and sales records are kept for five years from the date on which the tax return they relate to is submitted, as section 29 of the Tax Administration Act 28 of 2011 requires. Your school's records on bookaflight are kept by your school and Book A Flight under their own policies.

## 12. Children

Student pilots can be under 18. The app doesn't ask for anything beyond your bookaflight login, and shows what your school's site already holds. If you are under 18, please involve a parent or guardian before you subscribe.

## 13. Security

Every connection the app makes uses HTTPS. Saved logins and sessions are encrypted (AES-256-GCM) with a key that only our server holds. Sign-in tokens expire after 60 days and stop working when you sign out, and repeated wrong passwords are blocked for 15 minutes. bookaflight's own pages are shown from a separate address, so they can't reach the app's sign-in. Please protect your device with a passcode. If we have reasonable grounds to believe someone has gained unauthorised access to personal information we hold, we will tell the Information Regulator and, where we can identify and reach them, the people affected, as section 22 of POPIA requires.

## 14. Your rights (POPIA)

Under POPIA you may ask whether we hold personal information about you and see it, ask us to correct or delete it, object to how we process it, and complain to the Information Regulator.

- To delete what our server keeps about you, sign out of the school in More, on each device. That deletes your saved login, your upcoming-booking list and your devices' notification addresses. Your subscription record stays as section 11 says, and so does the note that you have used the app (section 4) until it expires; email us to have it deleted sooner.
- To correct your bookings or details, use your school's bookaflight site or ask your school: those records are theirs.
- For anything else, email info@tsamayaapp.co.za with your school and bookaflight username. There is no charge, and our Information Officer replies within 30 days.

If you are not satisfied with our answer, you may contact the Information Regulator:

- Physical address: Woodmead North Office Park, 54 Maxwell Drive, Woodmead, Johannesburg, 2191
- Telephone: 010 023 5200; toll-free: 0800 017 160
- General enquiries: enquiries@inforegulator.org.za
- Complaints about personal information (POPIA): the eServices portal at https://eservices.inforegulator.org.za
- Complaints about access to information (PAIA): PAIAComplaints@inforegulator.org.za
- Website: https://inforegulator.org.za

## 15. Changes to this policy

When the app starts doing something new with personal information, we update this policy first and change the version and effective date at the top. When a change matters, the app asks you to read and agree to it again. The current version is always at https://tsamayaapp.co.za/bookaflight-privacy.html.

## 16. Contact

Tsamaya (Pty) Ltd, 10 Audocia Place, Hurlingham Manor, Sandton, 2196, South Africa. Information Officer: Kyle Kimble (director). Email: info@tsamayaapp.co.za. Telephone: 073 285 5752.
