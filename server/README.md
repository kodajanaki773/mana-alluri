# Skills & Employment API

This API stores only admin-entered records. It has no seed data and does not
scrape websites or call undocumented APIs. Public responses include only
verified, non-expired records. An empty public response means there is no
verified information to publish; the frontend should show:

> Information currently unavailable. Please visit the official website.

## Local setup

1. Copy `.env.example` to `.env` and set `MONGODB_URI` and a random
   `JWT_SECRET` of at least 32 characters.
2. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` temporarily in the environment, then
   run `npm run server:admin:create`. Use a password with at least 12
   characters. Remove those temporary values after account creation.
3. Run `npm run server`.

The API exits with an explicit error if required configuration or MongoDB is
unavailable. No default administrator or password is created. Keep `.env`
outside source control and use HTTPS in deployment.

## Public endpoints

- `GET /api/weather/locations?q={place}` — Open-Meteo location search, filtered to India.
- `GET /api/weather/forecast?latitude={lat}&longitude={lon}` — current weather and a seven-day forecast.
- `GET /api/weather?villageId={id}` — forecast for an approved village with verified coordinates.
- `GET /api/weather?latitude={lat}&longitude={lon}` — forecast for a user-confirmed location.
- `GET /api/villages`, `GET /api/villages/{id}`
- `GET /api/villages/{id}/dashboard`, `GET /api/villages/{id}/services`
- `GET /api/village-projects`, `GET /api/village-reports`
- `GET /api/news-events?kind=events|notifications&category=...&date=YYYY-MM-DD`
- `POST /api/grievances` — JSON or multipart; multipart accepts up to three JPEG, PNG, or WebP images, up to 2 MB each.
- `GET /api/grievances/{reference}` and `GET /api/grievances/{reference}/history`
- `GET /api/courses`
- `GET /api/centres`
- `GET /api/government-programmes`
- `GET /api/jobs`
- `GET /api/apprenticeships`
- `GET /api/{resource}/{id}`

List endpoints accept `search`, `category`, `mandal`, `page`, and `limit`.
Pagination is capped at 100 records. Lists return `data`, `pagination`, and
`lastUpdated`.

Weather responses identify Open-Meteo and include provider links and the last
successful fetch time. Geocoding responses are cached for 24 hours and weather
forecasts for 15 minutes in process memory and, when MongoDB is connected, in
the `WeatherCache` collection. Network failures, invalid upstream
responses, and invalid coordinates return explicit errors; no fallback or
sample weather data is generated. The free Open-Meteo API is restricted to
non-commercial use and is licensed under CC BY 4.0. Commercial deployments
must use an appropriate paid plan.

Village, service, project, and report endpoints return only admin-entered,
reviewer-approved records with source links. No example village or project data
is seeded. The Local Government Directory is linked for reference, but it does
not expose a documented public API through this application. Open-Meteo
geocoding is a weather-location lookup, not an official village registry.
Village coordinates must be independently verified by an admin before they can
be used by `/api/weather?villageId=...`.

News events and announcements are stored in the `NewsEvent` collection.
`GET /api/news-events` returns only verified records and supports `kind`
(`events` or `notifications`), `search`, `category`, `date`, `mandal`, and
`village` filters. Admin/editor accounts create and edit `/api/admin/news-events`
records; editing clears their verification. Admin/reviewer approval checks the
HTTPS source before a record becomes public. No government news API or source
credentials are configured, and no news records are seeded.

Grievance records are stored in the application's MongoDB only. The API does
not forward complaints to government authorities. Optional contact details are
excluded from public tracking responses; status history is an embedded
subdocument on `Grievance` to preserve the existing record format. Uploaded
images are available only to authenticated admins/reviewers through the
attachment download endpoint.

## Admin endpoints

- `POST /api/auth/login` — rate-limited login; returns a short-lived bearer token.
- `GET /api/auth/me` — authenticated administrator profile.
- `POST /api/auth/logout` — authenticated; revokes all current tokens for that account.
- `POST /api/auth/register` — returns 403; public registration is disabled.
- `GET /api/admin/dashboard` — counts from MongoDB records only.
- `GET /api/admin/{resource}` — list records; supports `status`, `page`, `limit`.
- `POST /api/admin/{resource}` — create an unverified record.
- `PATCH /api/admin/{resource}/{id}` — update record fields.
- `POST /api/admin/{resource}/{id}/approve` or `/reject` — reviewer/admin action.
- `POST /api/admin/centres/{id}/verify-coordinates` and
  `POST /api/admin/villages/{id}/verify-coordinates` — admin-only coordinate
  verification. Editing coordinates clears their verification state.
- `POST /api/admin/{resource}/{id}/verify-link` — check one public HTTPS source.
- `POST /api/admin/{resource}/import` — multipart CSV import (`file`, up to 2 MB
  and 500 rows); imported records remain unverified.
- `DELETE /api/admin/{resource}/{id}` — remove a record with an audit entry.
- `GET /api/admin/audit` — paginated change history.
- `POST /api/admin/accounts` — admin-only account creation.

Resources are `courses`, `centres`, `government-programmes`, `jobs`,
`apprenticeships`, `villages`, `village-services`, `village-projects`,
`village-reports`, `news-events`, and `sources`. Create/edit roles are `admin` and `editor`;
verification and link review are restricted to `admin` and `reviewer`.
Account management is restricted to `admin`.
Centre coordinates are omitted from public responses unless an admin has
explicitly verified their valid latitude and longitude. Verified centres
without verified coordinates remain publicly listed without map coordinates.
Village coordinates follow the same separate verification rule. Editing a
village/service/project/report/news record returns it to `Unverified` until its
source is approved again.

Authentication is administrator-only. Passwords are bcrypt-hashed, administrator
accounts require passwords of at least 12 characters, and login is rate-limited
with account lockout after repeated failures. Public user registration, profiles,
and password recovery are not available. The AI assistant has no configured
provider or credentials; do not put provider keys in frontend variables.

CSV headers must match the model field names. Every opportunity record requires
a source URL; approval accepts HTTPS URLs only and refuses DNS results pointing
to private or local addresses. Automated expiry and link checks run daily only
when `ENABLE_LINK_CHECKS=true`. Link checks use HTTPS HEAD requests, do not
follow redirects, and record results for admin review without changing a
record's verification status.

## Frontend connection

Set `VITE_SKILLS_EMPLOYMENT_API_URL` to the API origin plus `/api`, for example
`http://localhost:3001/api` for local development. Set `CORS_ORIGIN` to the
frontend origin. Do not configure this to a wildcard in production.
