# Tsamaya: visitor ad, copy deck

Campaign line: **The fastest road isn't the only question.**
Sign-off: **Tsamaya. Go well.**

Audience: people landing in South Africa who will drive a hire car on roads they have never used.
Every claim below comes from the approved content brief and the live site (`airports.html`,
`driving-in-south-africa.html`, `stats.json`). No testimonials, ratings, download counts or
press logos are used or implied.

## The files

| File | Size | Use |
|---|---|---|
| `out/tsamaya-tourist-story-9x16.mp4` | 1080 x 1920, 16 s, silent | Instagram and Facebook Stories and Reels, TikTok, YouTube Shorts |
| `out/tsamaya-tourist-story-end-frame.png` | 1080 x 1920 | Story still, or the poster frame for the video |
| `out/tsamaya-tourist-feed-4x5.png` | 1080 x 1350 | Instagram and Facebook feed |
| `out/tsamaya-tourist-link-1200x628.png` | 1200 x 628 | Facebook link ad, LinkedIn, display |
| `ad.html` | | The source. Open it to preview and replay. Add `?raw=1&fmt=feed` to render a bare format. |

The video has no audio on purpose: most Story views start muted, and every line is on screen.

## Story script (16 s)

| Time | On screen |
|---|---|
| 0 to 3.5 | Arrivals, 19:40. "Just landed. Keys in hand." Then "Your maps app picked the fastest road." A dotted line runs up the screen. |
| 3.5 to 9.6 | "The fastest road isn't the only question." The dotted route crosses two rated areas. The clock runs from 14:00 to 19:40 and the areas grow. "Tsamaya checks what you are driving through." The emerald route bends around both. 16 min against 19 min. |
| 9.6 to 13.2 | "Made for the first drive." Airport run, planned. Family follows along. Works in any hire car. Free, no account, no ads. |
| 13.2 to 16 | App icon. "Tsamaya. Go well." tsa-MAH-ya, Sesotho for "go". Store buttons. tsamayaapp.co.za. "Lower risk is not no risk." |

The route in the map is labelled **Illustrative route** and uses the brief's approved illustrative
trade-off (16 min direct, 19 min lower-risk, 2 flagged areas avoided). The map is abstract and
names no suburb, township or neighbourhood.

## Headlines (pick one per placement)

1. The fastest road isn't the only question.
2. Hire car. Unfamiliar roads. One free app.
3. Landed at night? Check what you are driving through.
4. Tsamaya. Go well.

## Primary text

**Short (Stories, Reels)**
Just landed? Your maps app picks the fastest road. Tsamaya also checks what you would be driving through, for the hour you drive it. Free, no account.

**Feed**
Hire car, new city, and often after dark. Tsamaya is a free South African navigation app that plans your drive around the areas where vehicle crime happens, using ratings for day, evening and night. Turn-by-turn voice, Apple CarPlay and Android Auto, and a trip link your family can follow in any browser. No account. No ads. Lower risk is not no risk.

**Link ad description**
Free navigation for South Africa, rated for the hour you drive. No account. No ads.

## Calls to action

- Download free
- Get the app
- Learn more (to `tsamayaapp.co.za/driving-in-south-africa.html` for people who want detail first)

## Alt text

- Story: A dark map with a dotted direct route from Arrivals to a hotel running through a red and an amber area, and a green route bending around both. The direct route takes 16 minutes, the lower-risk route 19.
- Feed and link ad: As above, with the line "The fastest road isn't the only question" and the Tsamaya Go well sign-off.

## Rules this ad was checked against

- No "safe", "safest", "stay safe" or "guaranteed". The product word is "lower-risk", and "Lower risk is not no risk" is on the end frame and the feed fine print.
- No suburb, township or neighbourhood named. Hotel and Arrivals only.
- No em dashes, no emoji, no banned words, sentence case.
- Numbers: "25 places" is from `stats.json` (as of 2026-11-10).

## Before it goes live

1. **iPhone availability.** The App Store listing is South Africa only (see the comment in `site.config.mjs`). A visitor on a non-South African Apple ID may not be able to install it. Confirm with Apple's storefront settings before spending on iPhone placements. Google Play has no such note on the site.
2. **Store badges.** The buttons here are neutral stand-ins. Swap in the official App Store and Google Play badge artwork before publishing, as both stores require.
3. **Links.** Use the store links from `site.config.mjs` (`appStoreLink`, `androidPlayLink`) with your campaign tags.
4. **Coverage.** The ad says airport runs are planned for the hour you land. Five airports are covered (O.R. Tambo, Cape Town, King Shaka, Chief Dawid Stuurman, Kruger Mpumalanga). If you geo-target elsewhere, swap that row.
5. **Google Play** is open testing, not a finished release. Keep that wording on the landing page.
