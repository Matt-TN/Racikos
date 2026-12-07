# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

A mobile-first web app: one Next.js project (App Router, TypeScript) on Vercel Hobby holds the pages and the API routes. Matthew chose a web app on 6 Dec 2026 because the final project ends with a live demo, and anyone can open a link on Android or iPhone without installing anything; there is no manifest or install step. Accounts use Supabase Auth (email and password), and profile, cooking history, ratings and test logs live in Supabase Postgres with Row Level Security, so history follows the account across phones. The API holds the Gemini key, reads the user's profile and history with the user's session, and runs the safety rules. Styling is CSS Modules with CSS variables. Everything stays on free plans. Full details: `PRD.md` sections A7 and A10.

## Users

- **Primary:** BINUS students who live alone in a kos or kontrakan near campus (Kemanggisan, Syahdan, Anggrek) and cook for themselves, typically 1 to 3 times a week, on their own phones (Android or iPhone). Their cooking tools are limited (rice cooker, electric or portable stove, teflon, air fryer); one interviewee has only a rice cooker, and only 2 of 8 kos respondents have a fridge. They open Racikos in their phone's browser in their room, often tired after class, with ingredients scattered across a fridge, a shelf and the room.
- **Prototype testers:** 3 to 5 of the group's interview respondents, each with their own account, using the ingredients in their own kos.
- **Audience at the presentation:** the lecturer and other groups, who see a live demo (phone mirrored to the projector, or the same link in a laptop browser) and the landing page.

## Product Purpose

Racikos turns a photo of the ingredients a student already has into three one-portion recipes they can cook right now with their own tools, without breaking their allergies or dietary restrictions. It exists because students waste time scrolling recipes that need ingredients or tools they do not have, give up and buy food, and let ingredients rot.

Success, measured in the prototype test: the time from wanting to cook to choosing a menu drops well below the 15 minutes or more that 6 of 16 questionnaire respondents reported; ingredients are recognised correctly in a 20-photo test; testers judge the top three recipes as cookable with what they have; testers cancel cooking and throw away ingredients less often.

## Positioning

A general AI chatbot can also suggest recipes from a photo. Racikos differs in three ways that a chatbot cannot claim: the student's tools and dietary restrictions are stored once and every AI recipe is checked against them by fixed rules (not by the AI); cooking history is stored, so menus rotate and preferences are learned; ingredients close to spoiling are used first. None of the 11 interviewed students named an AI chatbot as a place they look for recipes.

## Operating Context

- One phone (Android or iPhone), one hand, a mobile browser, in a small room. Photos are taken of ingredients spread across a fridge, a shelf and the room, so more than one photo per session is normal (up to 5).
- Ingredients are often bought spontaneously (only 4 of 10 kos and kontrakan respondents always shop with a menu list), so the stock is unplanned.
- The prototype runs on free quotas. Data sent through the Gemini free quota may be used by Google to improve its products and read by human reviewers, so testers photograph ingredients only, not their room.
- The demo happens live in class on a phone or a laptop browser, over campus internet, with a recorded video as backup.

## Capabilities and Constraints

- **Flow:** landing page that doubles as the welcome screen, sign-up (email, password, privacy consent) or log-in, profile stored in the account (cooking tools, dietary restrictions from a fixed list, basic ingredients), photos from camera or gallery or typed ingredients, ingredient check by the student, three AI recipes, recipe detail, "Selesai masak" saves the dish to the account's history with a 1 to 5 rating. Bottom navigation: Riwayat, Racik (a large camera button in the middle), Profil.
- **Intelligent Automation capabilities, as named in the report:** Vision recognises ingredients and suggests "hampir busuk?"; the student confirms (human in the loop); Language writes three recipes in a fixed JSON format; Execution checks tools, ingredient availability, allergens (dictionary, including recipe steps and menu name) and doneness cues, and ranks recipes with a fixed score; Thinking and Learning updates preference weights from history and ratings.
- **Safety rule:** tools, dietary restrictions and doneness are checked by fixed rules on the server, never trusted to the AI. A recipe that fails is regenerated, at most twice.
- **Labels:** every recipe card carries "dibuat AI". This disclosure is a safety control required by the report and must stay.
- **Privacy:** photos are never stored, in the browser, on the server or in the database. Accounts hold an email and password only, with no names or phone numbers. Each user can read only their own rows (Row Level Security); the group reads test logs through the Supabase dashboard and reports testers as P01, P02 and so on, never by email. The privacy notice at sign-up says all of this.
- **Zero cost:** free plans only (Gemini free quota with billing off, Vercel Hobby, Supabase Free, public GitHub repo).
- **Indonesian only** for all app text.
- **Out of scope (future work):** nutrition information, checking product composition when buying, shopping links, weekly meal plans, expiry reminders, smart-fridge camera, recipe community, recommendations from other users, installable app (manifest, home-screen icon, app stores), Google or phone login, email verification and automatic password reset, in-app account deletion, notifications.
- **Undecided:** the Gemini models (main and backup), target numbers for the test measures, the final fixed lists of tools, restrictions and basic ingredients, the allergen dictionary content, the session 12 date, whether testers sign up themselves or receive accounts from the group, and when test data is deleted. See `PRD.md` D6. Who builds which part is settled at setup, not in these files; accounts belong to whoever builds the part that needs them (`PRD.md` D2).

## Brand Commitments

- Name: Racikos, from "racik" (to mix ingredients) and "kos". The report calls the idea "Recipe Recommendation"; the app is Racikos.
- Visual references made binding by Matthew: `referensi/taste/` (`terra.jpg`, `nepalora.jpg`, `gazu.jpg`, `notosan.png`) for the look, led by `terra.jpg`, plus five phone app screenshots (GoPay, Spotify, Gojek, Tokopedia, Instagram; 7 Dec 2026) for how screens work. Results from the first four alone read as AI slop to him. Chosen direction: works like GoPay and Spotify, looks like the warm paper and food of `terra.jpg` (`PRD.md` C6.3). They stay on Matthew's laptop and out of the public repo; `PRD.md` C6.1 describes them in words.
- Gradients and pill shapes are allowed only when used well, within the limits in `PRD.md` C6.4 (Matthew, 7 Dec 2026; replaces the full ban of 3 Dec). Glow effects and the usual AI look stay banned. Emoji and AI-generated images are allowed, but never an AI image presented as the photo of a recipe's result.
- One light theme for the prototype.
- No em dashes in app text.

## Evidence on Hand

- The group's report (Google Doc, Indonesian). The link is not written here because the repo is public; ask Matthew.
- The report's figures: `referensi/laporan/` (existing process, proposed process, architecture, 4-screen wireframe). The architecture figure still shows the old Android version; `PRD.md` A7 has the current one.
- Research data: 11 interviews with kos students (26 Nov 2026) and a 16-person questionnaire (28 to 29 Nov 2026). Key numbers are quoted in `PRD.md` A2 with their source.
- No real recipes, dish photos, testimonials, ratings or usage figures exist. Do not invent any. The example JSON in `PRD.md` Lampiran 1 is test data, not research data.

## Product Principles

1. The student's tools and restrictions are facts; the AI's output is checked against them, never the other way round.
2. Use what is already in the room. Substitutes come from what the student owns; buying is never the answer the app gives.
3. Faster than scrolling. Every screen must shorten the path from "I want to cook" to "I know what to cook".
4. Only true things on screen: no invented numbers, reviews or claims.
5. Nothing that costs money.

## Accessibility & Inclusion

Body text at least 16 px set in `rem`, and touch targets at least 48 × 48 px. Browser zoom is never disabled, and every screen is checked at 360 px wide and with large browser text, in Chrome on Android and Safari on iPhone. Status ("Benar?", "hampir busuk?", "dibuat AI", allergy check) is never shown by colour alone; each has a word.
