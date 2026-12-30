# ঘোড়ার ডিমের ভার্সিটি (Ghorar Dimer Varsity)

> যেখানে পড়াশোনা ঐচ্ছিক, ফাঁকিবাজি বাধ্যতামূলক!

A playful fictional Bangladeshi campus billboard takeover platform built with **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Firebase (Authentication + Cloud Firestore)**.

---

## Features

- **Live Campus Billboard (`/#/billboard`)** — Students can submit free billboard takeovers with custom funny titles, captions, images, and social links (admin-moderated before going live).
- **Hall of Fame (`/#/hall-of-fame`)** — Automatically archives previous approved billboards in chronological order.
- **Roast Wall (`/#/roasts`)** — Campus meme & roast feed with reactions and comments.
- **Anonymous Confessions (`/#/confessions`)** — Moderated anonymous confession board with department tags and reactions.
- **Department War (`/#/war`)** — Interactive voting arena pitting departments against each other with live scoreboards and animated visuals.
- **Developer & Idea Contributor (`/#/developer`)** — Dedicated team page dynamically configurable via Firestore.
- **Student Authentication & Persistent Profile**:
  - Sign in with **Google** (with mobile-friendly redirect fallback) or register with **Real Name + Funny Name + Username + Gmail + Password** (optional phone number).
  - Persistent login session across browser reloads and revisits.
  - Edit Real Name, Funny Name, Department, Phone, and Campus Title anytime from the profile menu.
  - Built-in **Forgot Password** flow via Gmail (`sendPasswordResetEmail`).
- **Standalone Moderation Dashboard (`admin-site/`)** — Separate admin web app for approving/deleting content, managing Department War scores, editing Developer/Idea Contributor cards, exporting registered users to CSV, and toggling site features / maintenance mode in real time.

---

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React
- **Backend / Database:** Firebase Authentication & Cloud Firestore
- **Security Rules:** `firestore.rules` (validated with `@firebase/eslint-plugin-security-rules`)
- **Hosting Config:** Netlify (`netlify.toml` & `admin-site/netlify.toml`)

---

## Project Structure

```text
.
├── src/                    # Public campus web application
│   ├── components/         # UI sections, modals, navbar, boards, war arena
│   ├── contexts/           # AuthContext (Google + Email/Password + Reset + Profile sync)
│   └── lib/                # Firebase init, constants, types, helpers
├── admin-site/             # Standalone moderation & customization console
├── public/                 # Static assets & promotional pack
├── firestore.rules         # Hardened Cloud Firestore security rules
├── firebase-blueprint.json # Firestore data model schema
├── netlify.toml            # Build, SPA redirect & COOP headers for Netlify
├── .env.example            # Environment variable placeholders
└── package.json
```

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment (optional):**
   Copy `.env.example` to `.env` if needed for local environment variables. Never commit `.env` files containing secrets.

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Type-check & build for production:**
   ```bash
   npm run lint
   npm run build
   ```

5. **Lint Firestore security rules:**
   ```bash
   npx eslint firestore.rules
   ```

---

## Deployment Notes (Firebase + Netlify)

1. **Firebase Authentication:**
   - Enable **Google** and **Email/Password** providers under *Firebase Console → Authentication → Sign-in method*.
   - Add your live domain (e.g. `your-site.netlify.app`) under *Authentication → Settings → Authorized domains*.
2. **Cloud Firestore Rules:**
   - Review and deploy `firestore.rules` to your Firebase project before opening the site publicly.
3. **Netlify:**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - `netlify.toml` already configures SPA fallback redirects and the `Cross-Origin-Opener-Policy: same-origin-allow-popups` header required for Google Sign-In popups.

---

## License

This project is intended for fun, learning, and fictional campus entertainment purposes.
