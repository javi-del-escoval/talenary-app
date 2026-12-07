# 1. Introduction
<!--What is the project? What inspired it? Who is it for?-->

Talenary is a free, offline-capable reading app that helps users learn foreign languages through digital books.

It brings book reading, vocabulary practice and dictionary lookup into a single environment, with no paid subscriptions or mandatory external services. The project follows a **$0 cost philosophy**.

It is aimed at self-directed, casual language learners who want to improve through reading to complement a structured academic course.

# 2. Features
<!--What can users do? What are its main capabilities?-->
<!-- https://shields.io/badges for making badges-->
<img alt="Early Development Static Badge" src="https://img.shields.io/badge/Early%20Development-gold?style=for-the-badge">

### **Available now**
- **Read** a text in your target language and **click any word** to see its translation and the sentence it appears in
- **Offline dictionary** lookups (English-Spanish and Spanish-English), with an online fallback when a word isn't found
- **Save words** to the vocabulary list
- **Install as a PWA** and use it offline
- **Landing page**, **Vocabulary** list, and **Reader** UI

### **Planned**
-  book **Explorer** UI
- **Browse books** by category and estimated level
- Upload your own books (`.txt` / `.epub`, e.g. from [Project Gutenberg](https://www.gutenberg.org))
- Upload your own dictionary dataset
- Review vocabulary with study cards
- Reading progress tracking

# 3. Screenshots / Demo
<!--What does the application look like? Can someone try it online?-->
I will probably host this on CloudFlare Pages
<!--
Live demo: [talenary-app.pages.dev](https://talenary-app.pages.dev/)

![screenshot 0]()
![screenshot 1]()
-->

# 4. Getting Started
<!--How can someone install and run it locally? What prerequisites are needed?-->

**Prerequisites:** [Node.js](https://nodejs.org/) (LTS) and npm.

    git clone https://github.com/javi-del-escoval/talenary-app.git
    cd talenary-app
    npm install
    npm run dev

Open the local URL Vite prints (usually `http://localhost:5173`).
Use `npm run build` for a production build and `npm run preview` to serve it.

# 5. Usage
<!--How does someone use the application? Are there any important workflows or limitations?-->
Open the **Reader** and click any word to see its translation and sentence context. Save words to your **Vocabulary** list. Settings and vocabulary are stored locally in your browser, so you don't need an account. Install the app from the browser to use it offline.

**Limitations**
- English to Spanish only
- The Reader loads a single bundled sample text; book upload is not available yet
- Words missing from the offline dictionary use the free MyMemory API (needs internet, rate-limited)
- The Explorer shows demo data
- Data lives in your browser (`localStorage`) and is not synced between devices

# 6. Tech Stack
<!--What technologies, frameworks, and services does it use?-->
- **Frontend:** [![React Static Badge](https://img.shields.io/badge/React%2019-grey?logo=react)](https://react.dev/),
[![React Router Static Badge](https://img.shields.io/badge/React%20Router-grey?logo=reactrouter)](https://reactrouter.com/),
[![React Bootstrap Static Badge](https://img.shields.io/badge/React%20Bootstrap-grey?logo=reactbootstrap)](https://react-bootstrap.github.io/),
[![Bootstrap Static Badge](https://img.shields.io/badge/Bootstrap%205-grey?logo=bootstrap)](https://getbootstrap.com/)
- **Tooling:** [![Vite Static Badge](https://img.shields.io/badge/Vite-grey?logo=vite)](https://vite.dev/),
[![ESLint Static Badge](https://img.shields.io/badge/ESLint-grey?logo=eslint)](https://eslint.org/)
- **Data:** Offline dictionaries built from Wiktionary data (see `scripts/`), browser `localStorage`
- **Services:** MyMemory translation API (fallback)<!--, Cloudflare Pages (hosting)-->
- **PWA:** Web app manifest and service worker

# 7. Project Status
<!--What is currently implemented? What's planned? Is development active?-->
**Implemented:** Word-click reader, offline dictionary with online fallback, saved vocabulary, language settings, PWA install support, landing page, and vocabulary and reader UI.

**Planned:** Book discovery, `.txt` / `.epub` upload, custom dictionaries, study cards, and progress tracking.

**Status:** Early development, actively maintained.

# 8. License & Credits
<!--What license applies? Are there external projects, datasets, or resources worth acknowledging?-->
**Code:** licensed under the [GNU GPL v3.0](LICENSE).

**Dictionary data:** `public/dict/` is derived from [Wiktionary](https://en.wiktionary.org) via [Kaikki.org](https://kaikki.org)([Wiktextract](https://github.com/tatuylonen/wiktextract) by Tatu Ylonen), and is available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Thanks to all Wiktionary contributors. Please cite: Ylonen, T. (2022). *Wiktextract: Wiktionary as Machine-Readable Structured Data*. LREC 2022, pp. 1317-1325.

**Sample text:** *The Camping Trip* from [Fabulang](https://www.fabulang.com/es/en/historias/a1-camping-trip). All rights belong to its authors; used for demonstration only.

**Services & assets**
- Translation fallback: [MyMemory](https://mymemory.translated.net) by Translated
- Flags: [Blade Flags](https://github.com/MohmmedAshraf/blade-flags) (MIT)
- Icons: [SVG Repo](https://www.svgrepo.com) (each icon under its own license)
- Libraries (MIT): Listed on [Tech Stack](#6-tech-stack) as frontend and tooling
