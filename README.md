<p align="center">
  <img src="public/img/safepass-readme-header.svg" alt="SafePass, a passenger safety companion for Clark International Airport" width="100%">
</p>

<h1 align="center">SafePass</h1>

<p align="center">
  A mobile-first airport safety and wayfinding prototype for Clark International Airport.
</p>

<p align="center">
  <strong>Version 1.0.0</strong> · Next.js · React · TypeScript
</p>

> [!WARNING]
> SafePass is a demonstration prototype. It is not connected to airport operations, emergency dispatch, alarms, live flight data, or a real notification service. Do not rely on it during an emergency. Follow airport announcements, signs, marshals, and uniformed personnel.

## About

SafePass brings sample airport guidance into one mobile-style interface. It helps passengers explore terminal maps, find gates and facilities, review general evacuation steps, and access post-incident guidance.

The app also includes a simulated SOS request flow, service contacts, notifications, and an offline chatbot. These features demonstrate possible user flows. They do not contact airport staff or emergency services.

## Features

- Search terminal destinations and view landmark-based directions.
- Browse floor plans with sample gates, exits, equipment, and assembly markers.
- Review general evacuation steps and scenario-based recovery guidance.
- Explore airport-area pins and sample service information.
- Submit mock SOS requests and view their simulated status.
- Publish test alerts from the administrator console.
- Read notifications and acknowledge alerts.
- Ask the offline assistant questions about supported SafePass features.
- Use larger text, a dark theme, and selected offline-cached content.

All airport maps, contacts, locations, alert statistics, and operational details are sample content. They need airport review before any real-world use.

## Run locally

You need Node.js and npm installed.

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available commands

```powershell
npm run dev          # Start the development server
npm run lint         # Run ESLint
npx tsc --noEmit     # Check TypeScript types
npm run build        # Create a production build
npm start            # Serve the production build
```

## Try the administrator console

Open **Alert administrator** from Settings or Profile. The demo passcode is `SAFE-DEMO`. The console lets you choose an alert category and publish a standard simulated alert or a test drill.

Alerts sync across open SafePass tabs in the same browser. They do not reach passengers on other devices or connect to airport systems.

## Data and privacy

Profile details and photos are stored in IndexedDB in the current browser. Alert, notice, and administrator activity records are stored in that browser's local storage. SOS requests are session-only. SafePass does not read device location or upload personal data. Use **Reset demo data** in Settings to restore the sample content.

## Project layout

| Path | Purpose |
| --- | --- |
| `app/` | Next.js routes and screens |
| `components/` | Shared interface components |
| `lib/` | App state, sample content, and browser storage |
| `public/img/` | Logo, maps, and other local images |
| `SAFEPASS_CLIENT_GUIDE.md` | Feature walkthrough and prototype limitations |

## Project status

SafePass is a client-side prototype for demonstration and evaluation. It has no production backend, real dispatch, live airport data, or approved emergency procedures. Confirm all content, routes, privacy controls, and operational requirements with airport stakeholders before considering a pilot.
