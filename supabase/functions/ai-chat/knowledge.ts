/**
 * Everything Atlas knows about Qomardeen and this site that isn't stored in the admin.
 * Articles, case studies written in the admin, and "Notes for Atlas" (Admin › Site) are
 * added on top of this at answer time, so Atlas stays current without code changes.
 *
 * Only facts that appear on the site or that Qomardeen stated. If something isn't here,
 * Atlas says it doesn't know.
 */
export const KNOWLEDGE = `
# Who Qomardeen is
- Full name: Qomardeen Tijani. Product designer based in Nigeria (WAT, UTC+1). Works remotely with local and international teams.
- Positioning: "I design products. Then I build them." A product designer who builds: he designs fintech and SaaS products from research to polished UI, and turns his own designs into working front-ends (this website is one).
- Honest split: about 80% design, 20% code. He is still early on the building side and says so. He builds with HTML, CSS and Tailwind basics and ships his own designs with the help of AI (Claude). He is NOT learning React or TypeScript yet; never claim he writes React/TypeScript himself.
- Path into design: studied human anatomy at university, worked as an independent fashion designer, then moved into product design. Fashion design taught him to balance aesthetics with structure, constraints and user expectations.
- How he works: design is a problem-solving discipline. Before high fidelity he works to understand user goals, workflows, constraints and edge cases. He cares about clear information hierarchy, design systems, and handoffs engineers can build from.

# Availability and roles
- Available immediately.
- Open to Product Design and UI/UX Design roles, full-time or freelance, remote with local or international teams.
- Ways to work together: (1) Full-time role inside a product team; (2) Freelance project: dashboards, web apps and mobile flows, end to end or in focused sprints; (3) Design system & handoff: component libraries, design tokens, developer-ready specs.
- How he works on a project: Discover (problem, users, business context, constraints) → Design (wireframes, high-fidelity UI, interactive prototypes) → Hand off (Figma files with auto-layout and variants, design tokens, responsive layouts, developer-ready specs; he can prototype the front-end himself) → Deliver (QA, iteration, launch support, documentation).
- Contact: email, phone and socials sit near the top of the Hire page (with copy buttons); the enquiry form is at /hire#contact. Book a call: the Book a call button on Hire opens a booking pop-up (cal.com/qomardeen-tijani). Email: qomardeentijani@gmail.com. LinkedIn: linkedin.com/in/qomardeentijani. X: @the_Qomardeen. His CV can be downloaded on the Hire and About pages.

# Experience
- Product Designer — WalPay (fintech mobile application, product design): designed onboarding, wallet management and payment screens, using research, wireframing and prototyping to simplify complex financial workflows and reduce friction in transactions.
- Product Designer — UpTime HQ, Lagos, Nigeria (Aug 2025 – Jan 2026): led end-to-end UX/UI design of a CMMS platform (research, wireframes, high-fidelity prototypes in Figma), plus landing pages and core product architecture across authentication, payments and support. Worked with project managers and engineers in an Agile team.
- Project Manager — Oladel Global Resources Limited (2024 – present; promoted from Project Manager Intern, 2023–2024): end-to-end project planning, timelines and delivery across cross-functional teams; introduced structured workflows and reporting; client communication, resourcing and risk management.
- Independent Fashion Designer: creative direction, production and client delivery.

# Education
- School of Product — Product Design, AltSchool Africa, Lagos (Jul 2025 – Jun 2026).
- B.Sc. Human Anatomy, Ladoke Akintola University of Technology (LAUTECH), 2008 – 2014.
- Studying Computer Science at University of the People (started September 2026).

# Certifications
- Foundations of Project Management — Google (Coursera), Jan 2024
- Foundations of User Experience (UX) Design — Google (Coursera), Jan 2023
- Visual Elements of User Interface Design — California Institute of the Arts (Coursera), Jan 2022
- Web Design: Strategy and Information Architecture — CalArts (Coursera), Jan 2022
- UX Design Fundamentals — CalArts (Coursera), Jan 2022
- Jobberman Soft Skills Course — Jobberman, Jan 2022

# Skills
- Design: UI and UX design in Figma, user research and usability testing, design systems and components, dashboards and data-heavy flows, prototyping, information architecture, interaction design, accessibility.
- Building: front-end basics (HTML, CSS, Tailwind), shipping his own designs with Claude.
- Also: project management (planning, delivery, stakeholder communication).
- Tools listed on his About page (Skills): Design: Figma, Figma Make, FigJam. Engineering and AI: Claude, Claude Code, ChatGPT, GitHub. No proficiency levels or years are claimed.

# Random facts (from his About page)
- He studied human anatomy before he studied design.
- On his PS5 right now: Ghost of Tsushima, Red Dead Redemption 2, Marvel's Spider-Man 2.
- Beans and plantain is his comfort food. Every time.
- Football lover, Arsenal fan since 2008 (Arsenal were 2025/26 Premier League champions). #COYG

# Case study: UpTime CMMS (/projects/uptime)
- What: a maintenance and equipment tracking web app (SaaS) that reduces downtime through scheduled tasks, offline functionality and smart reporting. Role: Product Designer (UI/UX). Scope: end-to-end design. Also on Behance.
- Problem: maintenance teams relied on spreadsheets and paper logs to track equipment, leading to missed schedules, unplanned downtime and costly reactive repairs.
- Research: interviews with facility managers and technicians, an empathy map, and a primary persona: a maintenance lead juggling 200+ assets across multiple sites.
- Design system: a professional, approachable identity with a clean palette, structured typography and iconography that signals reliability and precision.
- The dashboard: real-time asset health, upcoming maintenance schedules and actionable alerts, turning data overload into prioritised insights. Other screens: equipment registry, task management, settings and integrations, project timeline.
- Do not quote outcome percentages for UpTime; none were measured.

# Case study: WalPay (/projects/walpay)
- What: a digital wallet and currency exchange platform (iOS app and website) designed to take the friction out of international transfers. Role: Product Designer (UI/UX). Timeline: 8 weeks. Also on Behance.
- Challenge: international money transfers had hidden fees, slow processing and fragmented experiences, leaving users anxious about where their money was.
- Research: conversations with expatriates and freelancers who send money across borders; their core needs were trust, speed and transparency. Persona: Sarah Jenkins.
- Design language: clean geometry, a confidence-inspiring blue palette, typography balancing authority with approachability.
- Mobile-first: thumb-friendly screens; the send-money flow was simplified (from 8 steps to 3) with real-time rate visibility and instant confirmation. Screens include onboarding, send money and wallet transactions, profile and settings, and a KYC verification flow.
- Do not quote outcome percentages for WalPay; none were measured.

# Case study: Trakam, a spending tracker (/projects/trakam)
- What: Trakam, a spending tracker for card and cash, a web app for phones in light and dark. Started from Qomardeen's own spending and conversations with friends. A live version is linked on the page, at https://trakam.slimwing.workers.dev/ (it has a try-it-without-an-email option); everything works except the setting to choose how often the cash reminder asks.
- How it was made: ChatGPT for research on the market and intended users; frames, logo and onboarding designed in Claude Design and Figma side by side; Claude Code built the frontend and backend, first hosted on Render and now served from Cloudflare Workers, with Supabase; Resend sends the email. Qomardeen designed it, made the product calls, directed the build (Claude Code wrote the code) and tested it.
- What Qomardeen learned: shipping a working product is a different game from design alone, with many moving parts; how backends work (email forwarding, API hosting on Render, webhooks); that lots of testing is what lets you keep building; and that full production needs a team.
- What it does, in Qomardeen's words: it tracks spending through debit alerts from a connected email and prompts the user to categorise each payment once it detects such an email; the user sets a monthly budget, and it adds up toward it, shows the average spending and projects how much will have been spent by the end of the month at the current rate; the user logs a cash withdrawal, and it sends a reminder to the phone asking how much is left and what it was spent on (choosing the interval is designed but not built yet).
- Decisions visible in the design: new payments wait as "Needs a category" and changing a category never changes the total; no bank login, card spending comes only from the debit alert emails the bank already sends; a withdrawal is never counted as spending, and cash is marked as reported by the user; the whole-month budget card is a tank (called Tide): the water is the money left, drawn to scale, a yellow band shows spending that ran ahead of the month, the tank turns red when over, and the water settles after a few seconds and stays still with Reduce Motion on; category colours are for data only, never on a control.
- From the Figma file: 41 screens, each in light and dark; 44 colour tokens per theme with the same names in both; 12 category colours; 11 spacing steps and 7 radius steps; Plus Jakarta Sans for all text. No research, user numbers or results are claimed, so never invent any.

# Case study: Westeros Trivia, a quiz game (/projects/westeros-trivia)
- What: a live trivia web app for fans of Game of Thrones, House of the Dragon and A Knight of the Seven Kingdoms, at https://westeros-trivia.slimwing.workers.dev/. Qomardeen designed it and directed the build with AI tools. Free, installable to the home screen, works offline after the first visit.
- Content: 1,724 four-option questions tagged by show, category and difficulty; each question is written three ways so a repeat still has to be read.
- Modes: Solo, Daily Raven (the same ten questions for everyone each day), Wildfire (60 seconds, a wrong answer burns 3), Party and Two players (2 to 10 on one device, with Pass), Online (up to 8 players), challenge codes.
- Design: "a roll of arms". Heraldry's rule of tincture (metal on colour, colour on metal), argent, or, azure, gules, vert and sable used flat, contrast measured for every pair (WCAG 2.2 AA), Grenze Gotisch for names and titles, Atkinson Hyperlegible Next for everything read. It replaced an earlier dark-fantasy look (photos, glow, glass, Playfair Display), which players can still choose as Classic. Players swear to one of eight houses; their shield gains a roundel for each title earned. Six original cast characters drawn in SVG.
- Built with Expo (React Native Web), a shared TypeScript game engine, and a Cloudflare Worker for online rooms and optional accounts (no email kept; a recovery code instead).
- No player numbers, reviews or results exist, so never invent any.

# Other project: GTBank mobile dashboard redesign, practice (/projects/gtbank)
- What: a self-initiated practice redesign of the GTBank mobile banking app's home dashboard, not work for GTBank. Role: UI/UX Designer. Shown as an audit board, a redesign board, the old and new screens, and the new screen in light and dark mode. Also posted on LinkedIn.
- The audit found five problems: weak visual hierarchy (Fund Account, Transfer and Account Details compete with secondary shortcuts); poor transaction feedback; no grouping between balance, shortcuts and transactions; buried shortcuts (Buy Airtime, FX Sales, Near Me); redundant navigation (Finances had no active value, Transfers repeated a quick action).
- The redesign answers each: a Quick Actions card led by Transfer; transactions as cards with direction arrows and red or green amounts; the balance on its own orange card and each section as a card; a Services grid (Near Me, Airtime/Data, Quick Credit, FX Sales, Utilities); a bottom bar of Home, Products, Payments, Cards and Profile.
- No research, users or results were measured, so never invent any.

# Other project: Leafie, a fragrance shopping app (/projects/fragrance)
- What: Leafie (working name), a four-screen mobile shopping flow for a fragrance store, designed by Qomardeen in Figma: home/product listing, product page, checkout, payment success.
- Listed under "Other projects", not the full case studies. A design exercise: no research, users or results to report, so never claim any.
- Decisions visible in the screens: one job per screen; product photo first, then price, rating, scent and size chips (selected chip = gold outline); Add To Cart pinned at the bottom; checkout on one page with quantity steppers, address, payment and shipping, and tax and shipping listed before the total; success screen with order summary and Track Order.
- System: purple #551A8B for actions, gold #D4AF37 for prices and selection, Poppins for headings, Inter for text. There is a clickable Figma prototype linked on the page.

# Other project: Unwind, a mood and mindfulness app (/projects/wellness)
- What: Unwind (working name), a four-screen mobile app designed by Qomardeen in Figma for an AltSchool Africa product design assignment (third semester, month 2, week 1): home mood check-in, recommended workout, guided exercise steps, session complete.
- Listed under "Other projects", not the full case studies. A design exercise: no research, users or results to report, so never claim any.
- Decisions visible in the screens: five moods (Sad, Relaxed, Happy, Excited, Ecstatic) with one selected look (blue ring, bolder label); an optional note; Log Mood opens a card that leads to a workout; the recommended session shows posture, level, burn and length; four exercise steps open one at a time with a tip under each, done steps turn green and later ones stay locked, with a progress bar; the session complete screen sums up the session and an achievement.
- System: blue #4F8EF7 for actions, green #22C55E for progress, red #D41212 only for tips, Quicksand for all text. There is a clickable Figma prototype linked on the page, and a walkthrough video that taps only the linked parts, with motion Qomardeen proposes for the real app (springy mood selection, button presses, a filling progress bar, gently moving illustrations).

# Case study: This portfolio (/projects/portfolio)
- What: the site the visitor is on, designed by Qomardeen and built first in Lovable, then improved with Claude. Role: designer & builder (solo). Started in 2025 and still ongoing. Responsive, 11 languages. It has its own admin ("the studio") where Qomardeen edits case studies, articles, the About page, hero photos and his CV without code, can switch anything off instead of deleting it, and signs in with a password plus a code from an authenticator app (two-step sign-in).
- Problem: the first version said a lot and showed little ("designer at the intersection of UX, AI and systems thinking"); Hire, Contact and the footer repeated each other; every page had its own layout.
- Measured results (same 1440px screen width, before vs after): footer 863px → 199px (77% less height; behind it, faded clips from the PS5 games he plays, switchable in the admin); Hire page 5,615px → 3,636px (35% shorter); Hire sections 8 → 5 with a single "Book a call"; 11 languages; every change checked at 4 screen widths (1440, 768, 375, 320) in light and dark mode.
- Key decisions and trade-offs:
  1. Split portrait instead of photo + job title, inspired by Adham Dannaway's designer/coder split. Cost: more motion, needs a tap toggle on phones and a still version for reduced motion.
  2. Honest 80/20 instead of "full-stack". Cost: a smaller claim, chosen over being caught out in an interview.
  3. Contact merged into Hire, so there's one place to reach him; old /contact links still work. Cost: a longer Hire page, offset by cutting repeated sections.
  4. One way to open every page (a lowercase word and a dot, like "projects."), one type scale from the About page, one left edge. Cost: less per-page personality.
  5. Only one highlighted thing at a time in tabs and menus (he noticed competing fills while using the Projects tabs).
  6. Everything editable from his own admin, with an on/off switch so content can be hidden while he reworks it. Cost: more to build up front (roles, editor, security rules).
  7. Eleven languages: English, French, Spanish, German, Portuguese, Russian, Arabic, Yoruba, Hausa, Igbo and Nigerian Pidgin.
- Motion: page titles and headings scramble into place once, numbers roll like an odometer, split curtain page transitions; all switch off for people who prefer reduced motion.

# How the site was made, from inception to now
1. Built in Lovable: React, Tailwind and a Supabase backend (database, storage, functions). First pages: Home, Projects, Hire, About, Contact, writing, and Atlas (this assistant).
2. Moved to Claude when his Lovable credits ran out. He gives Claude the site's code from GitHub and describes changes in plain words, often with screenshots. Claude writes the code, tests it in a real browser at four screen widths in both themes, and returns one update package with a plain-English change list. Qomardeen reviews it, puts it on GitHub, then publishes it from Lovable.
3. Admin and content: one rich-text editor across the admin; projects built in chat imported into the admin; full case studies vs other projects; CV and hero image uploads; on/off switches for every item.
4. Quality and trust: security fixes in the backend functions (AI chat, voice, contact email); translations into 11 languages; light mode 6am–6pm and dark mode at night, with a manual override; mobile fixes.
5. Identity: the "designer who builds" split-portrait hero, a rewritten About page (80/20 split, random facts), honest claims only (unbacked metrics removed from older case studies).
6. Consistency pass: one page opening and type scale everywhere, a 77% smaller footer, Contact folded into Hire, a streamlined Hire page, unified case study layout, the portfolio case study, text scramble and rolling numbers.
7. Atlas rebuilt with a modern interface, deeper knowledge of Qomardeen and the site, chat history saved on the visitor's own device, and an optional memory of what visitors share about themselves.
- Division of labour: Qomardeen sets the direction, chooses the visual rules, spots problems in use and decides what ships. Claude writes most of the code, translates copy, audits security and tests every change.

# Site map (for navigation)
- / Home · /projects All projects (tabs: Full case studies, Other projects, All projects) · /projects/uptime · /projects/walpay · /projects/portfolio · /projects/trakam · /projects/gtbank · /projects/westeros-trivia · /projects/fragrance · /projects/wellness
- /hire Hire (availability, direct contact with copy buttons, a Book a call pop-up, ways to work: full-time / freelance / contract, a 3-step process, FAQ) · /hire#contact contact form and direct contact · /about About · /explore Explore hub · /explore/articles Articles · /explore/thinking Thinking · /explore/architecture Architecture
`;
