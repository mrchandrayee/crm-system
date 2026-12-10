# Orbit CRM

A modern, responsive client relationship management workspace built with React, TypeScript and Material UI. Orbit CRM helps individuals and small teams keep client records organized, understand relationship health, and maintain a lightweight customer directory.

**Live application:** https://mrchandrayee.github.io/crm-system/  
**Source code:** https://github.com/mrchandrayee/crm-system

> The repository currently provides a frontend-first CRM experience. When no API URL is configured, it runs in local demo mode and stores records in the current browser. It does not currently include a bundled production backend, authentication, multi-user sync, or server-side database.

## Features

### Dashboard
- Client portfolio KPIs: total, active, potential, and newly added clients.
- Relationship health distribution across Active, Potential, and Inactive states.
- Six-month client acquisition chart based on record creation dates.
- Recent engagement and follow-up attention indicators.
- Unique company count and responsive summary cards.

### Client directory
- Browse client records in a responsive table.
- Search client name, email, phone, company, status and notes.
- Filter the dashboard directory by relationship status.
- Create, edit and delete client records.
- View company, contact information, relationship status and last interaction.

### Navigation and workspace
- Responsive dark sidebar for desktop.
- Mobile navigation drawer on smaller screens.
- Overview and Clients workspace views.
- Quick action to add a client from the top bar.
- Visible Demo Mode / API Connected indicator.

### Local demo mode
- No backend or local demo server is required.
- Demo records are seeded automatically on first load.
- Data is stored in the current browser's `localStorage`.
- Add, update and delete operations persist across reloads in that browser.
- Reset demo workspace to restore the original sample records.
- Import a JSON backup or CSV file.
- Download a JSON backup or Excel-compatible CSV export.

### Data portability
- JSON backup format: `{ "exportedAt": "...", "clients": [...] }`.
- CSV export can be opened in Microsoft Excel, Google Sheets and compatible spreadsheet applications.
- Import accepts JSON backup files and CSV files with the supported client columns.
- Import replaces the current local workspace dataset. Export a backup before importing important records.

## Screens and navigation

| Area | What it does |
|---|---|
| Overview | KPIs, relationship health, acquisition trend and engagement indicators |
| Clients | Search, status filtering, create, edit and delete client records |
| Import / Export | JSON backup and CSV spreadsheet portability |
| Demo reset | Restore the original sample client dataset in the current browser |

The navigation intentionally lists only screens that are implemented in this frontend. Leads, deals, tasks, invoicing, authentication and team administration are not represented as working modules in the current version.

## Tech stack

| Layer | Technology |
|---|---|
| UI framework | React 18 |
| Language | TypeScript |
| Component library | Material UI 5 |
| Icons | Material UI Icons |
| Styling | MUI `sx` styling and CSS |
| Browser storage | Web Storage API (`localStorage`) |
| Optional HTTP integration | Fetch API |
| Build tooling | Create React App / `react-scripts` 5 |
| Hosting | GitHub Pages |
| CI / deployment | GitHub Actions |

## Project structure

```text
crm-system/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml    # Build and deploy to GitHub Pages
├── public/
│   ├── index.html
│   ├── manifest.json
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── ClientForm.tsx      # Add / edit client form
│   │   └── ClientList.tsx      # Searchable client table and row actions
│   ├── services/
│   │   └── api.ts              # Local-first demo service and optional API adapter
│   ├── types/
│   │   └── client.ts           # Client and form TypeScript types
│   ├── App.tsx                 # Sidebar, navigation, dashboard and workspace shell
│   ├── index.css               # Global styles
│   └── index.tsx               # React application entry point
├── .env.example                # Safe environment variable template
├── .gitignore
├── package.json
├── package-lock.json
└── tsconfig.json
```

## Requirements

- Node.js 18 or newer (Node.js 22 is used by the GitHub Actions workflow).
- npm.
- A modern browser with JavaScript enabled.

No Python, database, Docker, local API process or backend server is required to use demo mode.

## Run locally

1. Clone the repository:

   ```bash
   git clone https://github.com/mrchandrayee/crm-system.git
   cd crm-system
   ```

2. Install dependencies:

   ```bash
   npm ci --legacy-peer-deps
   ```

3. Start the development server:

   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000).

The app starts in local demo mode when `REACT_APP_API_URL` is not set. The first browser visit seeds sample records; subsequent edits are stored in that browser's local storage.

## Build for production

```bash
npm run build
```

Create React App writes the production bundle to the `build/` directory.

## Environment configuration

The application selects its data mode based on `REACT_APP_API_URL`:

- Empty or unset: use the local browser demo service.
- Set to an API base URL: use the optional remote client API adapter.

Example:

```bash
cp .env.example .env
```

Then edit `.env`:

```env
REACT_APP_API_URL=
```

For remote mode, provide the base URL of an API that implements the client endpoints used by `src/services/api.ts`. The current adapter expects:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/clients` | List clients |
| GET | `/api/clients/:id` | Retrieve a client |
| POST | `/api/clients` | Create a client |
| PUT | `/api/clients/:id` | Update a client |
| DELETE | `/api/clients/:id` | Delete a client |
| POST | `/api/clients/:id/interaction` | Update interaction notes |

The remote API must return client objects matching the TypeScript contract in `src/types/client.ts`. Configure CORS on the API server for the frontend origin. This repository does not currently provide that backend implementation.

**Important:** React environment variables are embedded into the browser bundle at build time. Never put private API keys, database passwords, signing secrets or other server-side credentials in `REACT_APP_*` variables.

## Demo data and browser storage

The demo service uses the storage key:

```text
orbit-crm-demo-clients-v1
```

Each browser profile has its own local dataset. Local storage is not shared between different browsers, devices or users, and clearing site data may delete the records. Use JSON export regularly for backup and transfer.

Sample contacts are fictional and use `example.com` email addresses. They are for demonstration only and must not be treated as real customer records.

## GitHub Pages deployment

This repository includes a GitHub Actions workflow at `.github/workflows/deploy-pages.yml`.

On a push to `main`, the workflow:
1. Checks out the repository.
2. Sets up Node.js.
3. Installs the locked dependencies with `npm ci --legacy-peer-deps`.
4. Runs `npm run build`.
5. Uploads the `build/` directory as a Pages artifact.
6. Deploys the artifact to GitHub Pages.

To enable deployment:
1. Open **Repository Settings → Pages**.
2. Set the build and deployment source to **GitHub Actions**.
3. Confirm the workflow has the required Pages and ID-token permissions.
4. Push to `main` or run the workflow manually from the Actions tab.

The package homepage is configured for the project URL:

```text
https://mrchandrayee.github.io/crm-system
```

## Data and security considerations

- Demo mode stores data in browser local storage and is suitable for previews, prototypes and single-browser workflows.
- Browser storage is not a secure database and must not be used for sensitive personal, financial or regulated data.
- The current app does not authenticate users or isolate tenant data.
- For production multi-user use, implement a secured backend, authentication, authorization, server-side validation, audit logging, backups and a managed database.
- Configure HTTPS, CORS allowlists, rate limits and server-side secret management on any remote API.
- Do not commit `.env` files. Use `.env.example` for non-secret configuration documentation.
- If any credential was previously committed to Git history, rotate it at the issuing service. Removing the file from the latest commit does not erase older Git history.

## Troubleshooting

### The page is empty or does not load
- Check the browser console for runtime errors.
- Run `npm ci --legacy-peer-deps` and `npm start` again.
- Confirm JavaScript is enabled.

### Client records do not appear
- In demo mode, check that browser local storage is enabled.
- Refresh the page.
- Use **Reset demo data** only when you are comfortable replacing local sample and edited data.

### Import reports invalid client rows
- Ensure JSON contains a `clients` array or is itself an array.
- CSV headers should use the client field names: `firstName`, `lastName`, `email`, `phone`, `company`, `status`, `notes`, `lastInteraction`, `createdAt`, and `updatedAt`.
- Every imported client must include `firstName` and `email`.

### Remote API requests fail
- Confirm `REACT_APP_API_URL` is correct and was set before building.
- Verify the API routes and response contract.
- Check CORS and HTTPS settings on the API server.

## Current scope and roadmap

The current release focuses on client relationship tracking and browser-local demo workflows.

Potential next milestones:
- Lead and sales pipeline management.
- Tasks, reminders and follow-up calendar.
- Client detail pages, communication timeline and attachments.
- CSV column mapping and import preview.
- Backend authentication, role-based permissions and multi-tenant data.
- Server-side persistence, audit logs and scheduled backups.
- Automated unit and end-to-end tests.

These roadmap items are proposals and are not currently implemented features.

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Keep TypeScript types and service contracts consistent.
4. Run `npm run build` before submitting a pull request.
5. Include screenshots or test notes for UI changes.

## License

See the [LICENSE](./LICENSE) file in this repository.

---

Built with React and TypeScript.  
Maintainer: [@mrchandrayee](https://github.com/mrchandrayee)
