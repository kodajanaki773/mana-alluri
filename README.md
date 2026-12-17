# Mana Alluri

Mana Alluri is an independent public assistance platform. It is not a government website. This repository's frontend uses React, TypeScript, Vite, React Router, Tailwind CSS, Lucide, Framer Motion, and Leaflet/OpenStreetMap.

## Folder overview

```text
src/
  components/
    layout/
      Header.tsx
      SiteFooter.tsx
    shared/
    [feature pages]
  layouts/
    SiteLayout.tsx
  services/
  data/
  App.tsx
  i18n.ts
  index.css
  main.tsx
```

The app's route declarations are currently in `src/App.tsx`. Feature data is accessed through `src/services/` so data providers can be replaced without coupling pages to a backend.

## Live data status

Weather is connected through the backend to the Open-Meteo Geocoding and Forecast APIs. The page identifies Open-Meteo as its provider and explicitly states that it is not an IMD feed. Location searches are limited to results returned for India; browser geolocation is used only after the user activates it. The API caches geocoding results for 24 hours and forecasts for 15 minutes, and returns an explicit error when the provider is unavailable.

Open-Meteo's free API is for non-commercial use and is licensed under CC BY 4.0. This setup assumes a non-commercial deployment without ads or subscriptions; monetized deployments must use an appropriate paid Open-Meteo plan. No API key is required for the free endpoint.

Other public records are not populated with examples or inferred official information. The help-centre and skills pages use the internal API configured through `VITE_API_BASE_URL` and `VITE_SKILLS_EMPLOYMENT_API_URL`; when neither is set, the frontend requests the same-origin `/api` path. Tribal Support fetches approved centre records for Alluri Sitharama Raju on page load and refreshes the list every minute. Only admin-verified records with a source and verification date are shown; the API does not import data directly from government websites. The supplied Local Government Directory URL is a website, not a documented public API; the app does not scrape it or call undocumented endpoints. The My Village page is an exception: it runs without the backend and currently uses 16 explicitly fictional local demo entries (two per requested mandal). Demo codes and infrastructure details are not official records, and the entries have no real secretary phone numbers. The backend village-management API remains available for admin-entered and reviewer-approved records, but the public My Village page does not fetch it. Do not treat browser-only forms or local interface state as submissions to an authority.

The verified village selector requires a running API and approved village records in MongoDB. If the API is unavailable, the page shows a translated setup message and retry button; it does not substitute sample or unverified village names.

Government Schemes uses the MongoDB-backed `/api/schemes` endpoints. The seed command inserts or refreshes 12 scheme records with official source links and a review date; rerunning it is safe. Eligibility, documents, application steps and benefits can change, so users should confirm current conditions on each linked official portal. The seed command must be run against the intended database before the records appear.

## Local grievance intake

The My Village page stores complaints directly in this browser's local storage and assigns each one an `ASR-LOCAL-...` reference for local tracking. Submission and tracking do not call the backend. The form requests a name, mobile number, category, mandal, village, title, and description; image attachments can be previewed but are not saved. Reports and contact details remain on this device, are not sent to application administrators or government authorities, and may be removed by clearing browser storage. The page lists saved reports and makes each one immediately trackable. The home-page report count is a count of local submissions from the current browser, not a count of resolved cases.

The backend still exposes `POST /api/grievances`, `GET /api/grievances/:reference`, and `GET /api/grievances/:reference/history` for API clients; the My Village page does not use them. Authorized `admin` and `reviewer` accounts can list and filter server-submitted complaints through `GET /api/admin/grievances` and update status, department, assigned officer, and history through `PATCH /api/admin/grievances/:id`. The `/admin-dashboard` page uses the existing administrator sign-in API and also provides village record management to authorized roles. Configure MongoDB and an initial administrator with the private values in `.env`, then run `npm run server:admin:create`; never commit credentials or tokens. Production MongoDB should require authentication, use TLS, and restrict network access to the API server.

Village records for administrative workflows are served by `GET /api/villages`, `GET /api/villages/:id`, `GET /api/villages/:id/dashboard`, and `GET /api/villages/:id/services`; projects and verified reports use `GET /api/village-projects` and `GET /api/village-reports`. Admin/editor accounts can add and edit village, service, project, and report records through the existing `/api/admin/{resource}` endpoints. Editing invalidates prior verification. An admin/reviewer must approve the record's HTTPS source, and village coordinates require separate admin verification. The public My Village page currently uses clearly labeled local demo data instead of these endpoints.

News, announcements, and notifications are managed as MongoDB `NewsEvent` records through `/api/admin/news-events`. Admin/editor accounts can create and edit records, and admin/reviewer accounts must approve the HTTPS source before publication. Updates invalidate prior approval. `GET /api/news-events` returns verified records only and supports type, category, mandal, village, search, and date filters. No external district news API or source credentials are configured; empty results are shown as unavailable.

Administrator authentication uses bcrypt password hashes, role checks, rate-limited login, and short-lived JWTs. `GET /api/auth/me` returns the authenticated administrator profile and `POST /api/auth/logout` revokes that account's current token generation. Public registration is explicitly disabled; administrators provision editor/reviewer/admin accounts through the protected account-management API. No public user-profile or self-service account system exists.

Alluri Mitra sends chat questions to OpenAI through the server-side `POST /api/assistant/chat` endpoint and returns replies in Telugu, English, or Hindi. Replies are read aloud in the selected language when the browser supports speech output; microphone input requires browser support and permission. Chat content is sent to OpenAI. Set `OPENAI_API_KEY` in the private server `.env`; the key is never sent to the frontend. The default model is `gpt-4o-mini`, configurable through `OPENAI_MODEL`. The assistant does not have live internet access and must not be used as a source for live alerts, current scheme rules, or official decisions.

Bus schedule links lead to the official APSRTC service; unverified route timetables are not displayed. WhatsApp sharing is available for scheme records, village directory entries, and verified news. Homepage announcements are loaded only from approved news records.

## Emergency assistance status

The emergency page currently includes only the national ERSS number 112, checked against the official [ERSS portal](https://112.gov.in/) and [Ministry of Home Affairs ERSS page](https://www.mha.gov.in/emergency-response-support-system-erss) on 2026-12-09. Other supplied helpline numbers and Andhra Pradesh facility contacts are withheld until their official details can be verified. Search and category filters operate on the verified record.

The SOS chooser can open a `tel:112` link. It does not notify authorities or saved contacts, and it does not send SMS. Browser location is requested only after the user activates **Show my location**; coordinates stay on the page unless the user separately chooses to copy the map link. Personal-contact storage, SMS delivery, facility maps, and authenticated administration are not implemented.

The `/district-finder` page now displays the 11 mandal names supplied for the Alluri Sitharama Raju district list. The [official district mandals page](https://allurisitharamaraju.ap.gov.in/mandals/) confirms the count of 11 but does not publish the names, so the names are marked **Not yet verified**. No mandal coordinates or service-centre records are inferred from this list.

The same shared mandal list is offered by the portal's health, education, agriculture, community, centre, news, sports/travel, and skills filters, including when a page has no matching records yet. The `/my-village` selectors also cover all 11 mandals, but their sample village and service details are fictional demo data, not official records.

The district filter always includes **Alluri Sitharama Raju**, even when no verified centre records are available. Choosing it does not imply that centre records exist.

The page also displays 320 Ananthagiri village rows from the user-provided pasted list, including repeated village names and the five rows marked `Unmapped` in that list. Search covers village names, categories and Grama Panchayat values. These entries are **not independently verified**; the official source and last-verified date are shown as **Not yet verified**. No coordinates, boundaries, or service details are inferred.

The same page displays 170 Araku Valley village/code rows from the user-provided list. The supplied `vlist.in` links are third-party references, not official sources; village names and codes remain **Not yet verified**. The links are retained as supplied, and duplicate village names remain separate records by code. No coordinates, boundaries, or service details are inferred.

The Gudem Kotha Veedhi section contains all 173 user-provided rows (1–173), including repeated names with distinct codes. The user-provided mandal LGD code is 04850. The Voice of Village reference is third-party, and the official LGD village search requires a CAPTCHA, so neither the mandal code nor village codes are marked verified. The official portal and third-party source are linked for manual checking.

The Hukumpeta section contains the 169 user-provided rows, including the repeated Gondirapa row as supplied. Names and LGD codes are not independently verified. The supplied text included only the prefix `584` for Ontipaka and Vukkurba; those are displayed as incomplete rather than completed by guesswork. The official LGD portal is linked for manual checking.

The Chinthapalli section contains the 248 village-name rows supplied by the user. Repeated names and the three `(Unmapped)` labels are preserved exactly. No LGD codes or location details were supplied, and the names are not independently verified.

The Paderu section contains the 211 village-name rows supplied by the user. Repeated names are preserved exactly. No LGD codes or location details were supplied, and the names are not independently verified.

Selecting a village name searches OpenStreetMap Nominatim on demand using its name and mandal context. Returned map points are candidate search results, not verified village coordinates; they may be nearby points of interest rather than village centres or boundaries. The dialog labels them accordingly and offers a retry or an OpenStreetMap search link when no result is returned. Successful responses are cached in the current page session, and requests are spaced at least one second apart. See the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/).

The Resume Builder, Career Guidance and Interview Preparation save user-entered drafts in the current browser only. Guidance and interview preparation open next-step views with matching practice flows. Users can edit or clear saved details; nothing is sent to an account or server, and the forms warn users not to enter sensitive personal information.

## Backend and weather setup

The backend requires a reachable MongoDB instance for its normal startup, even though weather results themselves are cached in memory. Configure it using a `.env` file:

```powershell
Copy-Item .env.example .env
```

Set `MONGODB_URI` to a reachable local or hosted MongoDB connection string, replace `JWT_SECRET` with a random secret of at least 32 characters, and set `OPENAI_API_KEY` to your OpenAI API key if you want to use Mitra AI. Keep `.env` private and never put provider keys in frontend `VITE_` variables. `OPENAI_MODEL` defaults to `gpt-4o-mini`. `PORT` defaults to `3001`, `CORS_ORIGIN` defaults to `http://localhost:5173`, and `VITE_API_BASE_URL` defaults to `http://localhost:3001/api`. If Vite selects a different origin, update `CORS_ORIGIN` to match it.

Start the API and frontend in separate VS Code terminals:

```powershell
npm run server:seed:schemes
npm run server
npm run dev
```

Run the seed command after configuring `.env` and confirming MongoDB is available. It is idempotent and only writes the 12 bundled scheme records to the database selected by `MONGODB_URI`. The public scheme API supports `GET /api/schemes?search=...&category=...` and `GET /api/schemes/:id`.

When `VITE_API_BASE_URL` is unset, Vite proxies `/api` to `http://localhost:3001` for local development. Weather endpoints are `GET /api/weather/locations?q=...`, `GET /api/weather/forecast?latitude=...&longitude=...`, and `GET /api/weather?villageId=...` for a verified village with independently verified coordinates. Forecasts are cached in MongoDB for 15 minutes when the database is connected. `VITE_API_BASE_URL` is a public API base URL, not a secret.

## Requirements

- Node.js 20.19+ or 22.12+
- npm (included with Node.js)
- Visual Studio Code

## Open and run in VS Code

1. Install the current Node.js LTS release if it is not already installed.
2. In VS Code, choose **File → Open Folder...** and open the project folder.
3. Open the integrated terminal with **Terminal → New Terminal**.
4. Confirm the terminal is at the project root (the folder containing `package.json`), then run:

   ```powershell
   npm install
   npm run dev
   ```

5. To use live weather, configure MongoDB and start `npm run server` in a separate terminal. Then run `npm run dev` and open the local URL printed by Vite, usually `http://localhost:5173`.

To check the production frontend build:

```powershell
npm run build
```

To run the TypeScript checks:

```powershell
npm run lint
```

`npm run dev` starts the Vite frontend only. `npm run server` starts the Express API and requires the configured MongoDB instance. Weather uses Open-Meteo through that API; village service/project data remains unavailable until authorized administrators enter and verify official records. The official [CPGRAMS portal](https://pgportal.gov.in/) is linked as an external complaint channel, but the application does not submit complaints to it.

## Troubleshooting

- **`npm` or `node` is not recognized:** install Node.js LTS, close and reopen VS Code, then verify with `node --version` and `npm --version`.
- **A package cannot be found:** run `npm install` from the project root, not from `src/`.
- **Port 5173 is busy:** use the alternate local URL printed by Vite, or stop the other development server.
- **A direct route fails after deployment:** configure the static host to send application routes to `index.html` so React Router can resolve them.
- **The development server shows a TypeScript error:** read the first diagnostic in the terminal, fix that source error, and rerun `npm run build`.
- **The browser shows a blank page:** inspect the VS Code terminal and browser developer console for the first error; confirm the Vite process is still running.
