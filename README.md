# 1. Introduction
<!--What is the project? What inspired it? Who is it for?-->

Talenary is a free, offline-capable reading application designed to help users learn foreign languages through digital books.

The application will integrate book reading, vocabulary practice and dictionary lookup into a single environment, eliminating the need for paid subscriptions or mandatory external services.

This is an independent project inspired by an existing concept (Eppika app), but cuts some features to keep it free. because I aim to make it free there is a **$0 cost philosophy**.

Aimed at self-directed, casual language learners who want to improve through reading to complement a structured academic course.

# 2. Features
<!--What can users do? What are its main capabilities?-->

<!-- https://shields.io/badges for making badges-->
![Static Badge](https://img.shields.io/badge/Disclaimer-gold?style=for-the-badge)
This are the planned features for the first version almost none of them are implemented yet.

#### V0
- **Browse books** by category and estimated level
- **Read digital books** in your target language
- **Lookup a words meaning** in the same reading interface, with dictionary datasets for offline capabilities, with connection 
- **Save words** to review later
- **Review vocabulary** with study cards
- **Upload books** as `.txt` or `.epub` you can download from <a href="https://www.gutenberg.org" target="_blank" rel="noopener noreferrer">Project Gutenberg</a>
- **Upload dictionary** dataset

# 3. Screenshots / Demo
<!--What does the application look like? Can someone try it online?-->
I will probably host this on CloudFlare Pages
<!--
![screenshot 0]()
![screenshot 1]()
![screenshot 2]()
![screenshot 3]()

currently hosted on CloudFlare Pages at https://talenary-app.pages.dev/-->

# 4. Getting Started
<!--How can someone install and run it locally? What prerequisites are needed?-->

**Prerequisites:** <a href="https://nodejs.org/" target="_blank" rel="noopener noreferrer">Node.js</a> (LTS) and npm.

    git clone https://github.com/javi-del-escoval/talenary-app.git
    cd talenary-app
    npm install
    npm run dev

Open the local URL Vite prints (usually `http://localhost:5173`).
Use `npm run build` for a production build.

# 5. Usage
<!--How does someone use the application? Are there any important workflows or limitations?-->
Open the **Reader**, then click any word to see its translation and the sentence it appears in. Save words to your **Vocabulary** list, and browse books in the **Explorer**. Books and vocabulary are stored locally in your browser. The app can be installed as a PWA for offline access.

### **Limitations:**
Translations are placeholders for now. Explorer content is demo data, and the Reader loads a single bundled sample text.

# 6. Tech Stack
<!--What technologies, frameworks, and services does it use?-->
- **Frontend:** ![Static Badge](https://img.shields.io/badge/React%2019-grey?logo=react),
![Static Badge](https://img.shields.io/badge/React%20Router-grey?logo=reactrouter),
![Static Badge](https://img.shields.io/badge/React%20Bootstrap-grey?logo=reactbootstrap)
 / ![Static Badge](https://img.shields.io/badge/Bootstrap%205-grey?logo=bootstrap)

- **Tooling:** ![Static Badge](https://img.shields.io/badge/Vite-grey?logo=vite),
![Static Badge](https://img.shields.io/badge/ESLint-grey?logo=eslint)
- **Storage:** Browser `localStorage`
- **PWA:** Web app manifest and service worker
# 7. Project Status
<!--What is currently implemented? What's planned? Is development active?-->
**Implemented:** Word-click reader, translation panel, saved vocabulary, local book storage, PWA install support, and Explorer UI.

**Planned:** Real dictionary and translation integration, `.txt` and `.epub` book upload, book discovery, and reading progress tracking.

**Status:** Early development.
# 8. License & Credits
<!--What license applies? Are there external projects, datasets, or resources worth acknowledging?-->
Licensed under the [GNU GPL v3.0](LICENSE).

Built with <a href="https://react.dev/" target="_blank" rel="noopener noreferrer">React</a>, <a href="https://vite.dev/" target="_blank" rel="noopener noreferrer">Vite</a>, and <a href="https://getbootstrap.com/" target="_blank" rel="noopener noreferrer">Bootstrap</a>.

Sample text (*The Camping Trip*) from <a href="https://www.fabulang.com/es/en/historias/a1-camping-trip" target="_blank" rel="noopener noreferrer">Fabulang</a>

dictionary from <a href="https://kaikki.org" target="_blank" rel="noopener noreferrer">Kaikki</a>