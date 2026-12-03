# SafePass | Client Guide

**Passenger safety companion for Clark International Airport**
**Document purpose:** Overview of the current prototype, its features, and a suggested walkthrough.

> **Prototype notice:** SafePass is a demonstration build. It is not connected to airport operations, emergency dispatch, fire alarms, live flight systems, indoor positioning, or a real alert-delivery service. Contact numbers, alert delivery statistics, SOS activity, user details, and fire-safety equipment locations are simulated. Do not rely on this prototype during an emergency. Follow airport announcements, signs, marshals, and uniformed personnel.

## 1. What SafePass does

SafePass brings passenger wayfinding and emergency information into a mobile-first interface. It provides terminal search and directions, floor-plan browsing, general evacuation guidance, a simulated assistance-request flow, emergency-service contact cards, notices, recovery guidance, and an offline chatbot.

The interface is configured around Clark International Airport and Terminal 1 prototype content. It is designed as a passenger companion—not as a replacement for airport staff, official procedures, or emergency services.

## 2. Getting around

The app uses a narrow, mobile-style layout with persistent bottom navigation:

- **Home** — primary dashboard and feature shortcuts.
- **Explore** — airport-area map and location pins.
- **Red emergency button** — opens the assistance-request flow from any screen.
- **Notifications** — notices, announcements, and links to the full alert list.
- **Profile** — sample passenger profile and assistance-request history.

The **settings gear** in the header opens display preferences and prototype controls. Other screens are linked from Home, the chatbot, alert details, or the feature cards.

On first visit, SafePass shows a short onboarding overlay. Its instructions are included in the app and work offline. Select **Skip tour** to dismiss it, or use **Replay app tour** in Settings to open it again.

## 3. Passenger features

### Home

Home provides quick access to the SafePass assistant, the current notice banner, the Emergency Map, Navigate, Evacuation, Services, and Recovery Plan. The status panel and banner use sample airport content; they are not live operational status.

### Explore

Explore presents a map of the area around the airport. Tap a pin to view its description and, where available, open related details. Prototype pins include:

- Clark International Airport Terminal 1
- Check-in hall
- Baggage claim
- Airport Rescue and Firefighting (ARFF) station
- Airport clinic
- Transport bay (taxi & bus)
- Car park and rental desks
- Assembly Area C

Explore also links to terminal navigation, floor plans, and evacuation information.

### Navigate

Navigate helps passengers find routine destinations. Search by name, landmark, level, or category, or filter the directory by:

- Gates
- Check-in & immigration
- Facilities
- Transport

The directory includes 12 gates and destinations such as the check-in hall, immigration counters, baggage claim, clinic, Lost & Found, eGovPH kiosk, prayer room, washrooms and baby care, information desk, transport bay, and car park/rental desks. Select a result to see landmark-based steps and, when a map point exists, open that point on the Emergency Map.

**Routine directions are not evacuation routes.** During an emergency, use official signs and follow airport personnel.

### Emergency Map

The map has two selectable plans: **Levels 1 & 2** and **Level 3**. These are illustrative schematics only. They do not represent the real airport layout or show a passenger's live location. Markers and routes are simulated, not official airport guidance. Passengers can zoom and pan the plan, show or hide marker groups, and tap pins for location details. The groups are:

- **Gates**
- **Fire & first aid** — fire extinguishers, hose reels, and AEDs
- **Exits** — exits and assembly markers

Map links can open a selected floor or highlight a destination. Equipment positions and the sample “you are here” information are simulated. The map does not read GPS or determine a passenger's indoor location.

### Evacuation

The Evacuation screen presents a six-step general guide:

1. Stop and listen to airport personnel and announcements.
2. Leave belongings behind.
3. Use signed emergency exits and stairs; do not use lifts or escalators.
4. Help others without blocking the route.
5. Proceed to the indicated assembly point.
6. Wait for the official all-clear before returning.

The screen describes Assembly Area C and links to the floor plan. These instructions and locations require review and approval by airport management before operational use.

### SOS assistance request

Tap the central red emergency button in the bottom navigation to open the request flow. The passenger can:

1. Choose a request category: medical emergency, fire or smoke, security or police, suspicious item, lost person, or something else.
2. Add a description and edit the displayed location.
3. Choose whether the sample emergency contact should be notified.
4. Review the request before submitting it.
5. View a generated reference and a simulated status progression; requests can also be cancelled.

The form also offers a one-tap “Call now” path. **Both request submission and the call/dispatch experience are simulations. No call is made, no request is sent, and no contact is notified.** The default location is sample text, not a device location.

### Services

Service cards describe the roles and sample availability of:

- Philippine National Police (PNP)
- Clark International Airport / terminal operations (CRK)
- Bureau of Fire Protection (BFP)
- Civil Aviation Authority (CAAP)
- Bureau of Immigration (BI)
- Department of Tourism (DOT)

The displayed phone numbers are fictional placeholders. A call link may open a device dialer, but the listed numbers do not connect to real agencies. Replace and verify every number before any pilot or public release.

### Notifications and alerts

**Notifications** combines sample airport notices, general announcements, and links to active alerts. Clicking a notice or opening its alert marks that item as read; read notices remain in the list, and the badge counts only unread items.

The **Alerts** list shows sample alerts with type, severity, source, affected area, instructions, and acknowledgement state. An alert detail page provides links to evacuation, the map, routine navigation, and the Recovery Plan. Passengers can acknowledge an alert in the interface.

Alerts, acknowledgement counts, delivery counts, timestamps, and notices are prototype data. Alerts published by the administrator, including test drills, sync to other open SafePass tabs in the same browser. They appear in the Notifications list and increase its unread badge until marked read; read and acknowledgement state also sync between open tabs. Alerts, notices, read status, acknowledgements, and the activity log are saved in this browser's local storage, so they remain after refreshes and closing/reopening tabs. They are not shared across browsers or devices and can be removed by clearing browser data or resetting the demo. The app does not receive messages from an airport system or send push notifications.

### Recovery Plan

The Recovery Plan offers scenario guides for **earthquake**, **fire**, and **medical emergency**. Each plan includes:

- Immediate actions (“Right now”)
- Expandable before, during, and after phases
- SafePass-related steps in that scenario
- Sample service updates and where to seek help after the incident

The page also links to Services and the simulated SOS flow. Recovery information is prototype content, not an approved airport response plan. Sample service-status updates are not live.

### Profile

Profile displays passenger and emergency-contact details, assistance requests, request references/status, and links to Alerts and the administrator console. A generic silhouette appears until a profile photo is uploaded. Select **Edit profile** to change the name, age, address, email, phone number, emergency contact name/relationship/phone, or upload a profile photo (image files up to 5 MB). The updated name and photo appear in the profile and header, and the name personalizes the chatbot greeting. Profile fields and photo are saved in IndexedDB in the current browser on this device, so they remain after refresh; they are not saved to an account or uploaded to a server. Select **Reset demo data** in Settings to restore the sample profile. It includes a sample sign-out flow. Profile verification and identity details are not connected to eGovPH or a real account service.

### Settings

Settings includes demonstration controls for:

- Emergency-alert preference
- Larger text
- Light/dark theme
- Passenger or alert-administrator view
- Replaying the onboarding tour
- Resetting prototype data

The Settings sheet also displays the current SafePass version and a **Data privacy** notice. Profile details and photos stay in IndexedDB on this device. Alerts, notices, and administrator activity are stored in this browser's local storage. SOS requests are session-only. SafePass does not read device location or upload personal data. Resetting demo data restores the sample profile and demo content.

The alert preference does not subscribe the device to a live notification service. Settings controls which role is active in that tab. Incoming SOS calls and assistance requests appear on the Alert Center dashboard when the administrator role is active. Open tabs of SafePass in the same browser sync these requests while at least one tab remains open. They do not sync across devices, place calls, or send messages, and they do not persist after all tabs are closed or the app is reset.

### Alert administrator console

The console is available at **Alert administrator** from the Profile or Settings area. The demo passcode shown in the interface is **SAFE-DEMO**. This is a demonstration gate only; it is not authentication or a security control.

The console lets a presenter compose an alert by selecting its type, severity, and notification category (Emergency, Advisory, or Notice), then entering the affected area, headline, instructions, and issuing authority. The Test alert switch marks the alert as a drill; one Publish alert button publishes either a test or a standard simulated alert. The console validates minimum headline and instruction lengths.

The dashboard also shows incoming mock SOS calls and assistance requests with their reference, location, routing, and simulated status. Open tabs in the same browser receive new requests and status changes. These requests are not real dispatches and do not persist after all tabs close or the app is reset.

Publishing updates the alert list, Notifications list, unread badge, category label, and activity log in open SafePass tabs in the same browser. Clicking or opening an alert marks only its associated notification read; the notification remains visible, and read state persists across refreshes. Alert, acknowledgement, and activity-log data are also stored in that browser's local storage. Delivery counts and acknowledgement figures are simulated. **Nothing is sent to passengers or airport systems.**

## 4. SafePass chatbot

### Open and use the assistant

Open the assistant from the **Ask SafePass** bar or robot button on supported screens. Ask in your own words about SafePass features, screens, maps, settings, or airport safety; choose a quick prompt; or type a slash command. The first screen offers SOS, evacuation, all gates, app features, app tutorial, nearest exit, medical help, and lost baggage. The **Commands** button opens a grouped command menu; typing `/` also shows command suggestions. Answers come from the built-in offline guide, not a live operator or general-purpose AI.

To see the six-step walkthrough in chat, tap **App tutorial**, type `tutorial`, or enter `/tutorial` (also `/tour`). This text walkthrough is separate from the first-visit visual onboarding tour.

Responses may include short topic cards, links to relevant screens, and suggested follow-up questions. The conversation stays available as you navigate between supported screens. **New chat** clears it. `/help` and `/commands` show the command list as tappable cards.

### Chatbot topics and tasks

The offline assistant can help with:

- **App help:** explain SafePass features and the Home, Explore, and Navigate screens, give a step-by-step tutorial, and direct users to settings or screens.
- **Gates and wayfinding:** list gates by level, answer supported gate-number questions, and link to Navigate or the map.
- **Exits:** ask which level the user is on, show marked exits for Levels 1 & 2 or Level 3, and link to that plan. It does not claim to know which exit is nearest without the user's location.
- **Fire equipment:** identify fire-extinguisher markers by floor, using “fire extinguisher,” “pamatay-sunog,” and “estintor,” and link to the relevant map.
- **Emergency guidance:** provide built-in responses for fire/smoke, earthquakes, evacuation, medical help, police/security, suspicious items, and lost people.
- **Passenger support:** answer common questions about lost baggage, facilities, accessibility, hotlines, flight disruption, and recovery.
- **Demo clarification and conversation:** explain limitations, respond to greetings and thanks, and offer follow-up suggestions.

Some common Filipino/Taglish phrases are recognized, and selected safety replies are localized. Say **speak Tagalog** or **speak English** to set the reply language for this chat; **New chat** resets it to English. This is limited language support, not a complete translation of every question or screen.

### Slash commands

Commands can be selected from the menu, tapped from `/help`, or typed into the message field. Aliases are shown in parentheses.

| Group | Command | What it does |
|---|---|---|
| Emergency | `/sos` | Explains the simulated SOS flow |
| Emergency | `/fire` | Fire and smoke guidance |
| Emergency | `/extinguisher` (`/fire-extinguisher`) | Lists marked extinguisher locations by floor |
| Emergency | `/earthquake` | Earthquake safety steps |
| Emergency | `/evacuate` (`/evacuation`) | Evacuation guidance |
| Emergency | `/medical` | Medical and clinic help |
| Emergency | `/police` | Police and security guidance |
| Emergency | `/suspicious` (`/suspicious-item`) | Guidance for an unattended or suspicious item |
| Emergency | `/lost-person` | Help for a missing or separated person |
| Emergency | `/exit` | Starts the level-aware exit flow |
| Find your way | `/gates` (`/all-gates`) | Lists gates by level |
| Find your way | `/gate <number>` | Looks up a gate, for example `/gate 7` |
| Find your way | `/map` | Opens the Emergency Map |
| Find your way | `/explore` | Opens Explore |
| Find your way | `/navigate` | Opens Navigate |
| Find your way | `/facilities` | Gives facility guidance |
| Find your way | `/accessibility` | Gives accessibility and mobility guidance |
| Support | `/hotlines` | Shows contact categories and links to Services |
| Support | `/lost-baggage` (`/baggage`) | Lost & Found and baggage guidance |
| Support | `/flight` | Flight disruption guidance; the assistant has no live flight data |
| Support | `/recovery` | Opens recovery guidance |
| Support | `/alerts` | Opens the alert list |
| Support | `/services` | Opens the service directory |
| SafePass app | `/features` (`/app-features`) | Summarizes the app's features |
| SafePass app | `/tutorial` (`/tour`) | Gives a step-by-step app walkthrough |
| SafePass app | `/settings` | Explains how to open settings |
| SafePass app | `/profile` | Opens Profile |
| SafePass app | `/home` | Returns to Home |
| SafePass app | `/demo` | Explains prototype limitations |
| SafePass app | `/hello` (`/hi`) | Greeting |
| SafePass app | `/thanks` | Acknowledgement |
| SafePass app | `/bye` (`/goodbye`) | Ends the conversation |
| SafePass app | `/help` (`/commands`) | Shows all commands |

`/gate` is the only command that takes an argument; provide a valid gate number from 1 to 12. Other commands should be entered without extra text.

### Chatbot limitations

The assistant uses fixed, on-device matching and prepared responses; it is not a live operator or an open-ended AI service. It cannot see the user's location, read live flights or CCTV, contact airport staff, make a call, or send an SOS. Its maps, advice, contacts, and equipment locations are prototype content. If there is immediate danger, contact airport personnel and follow their instructions instead of relying on the chatbot.

## 5. Offline behavior

The prototype includes a service worker that precaches Home, the Emergency Map, Evacuation, Navigate, Alerts, and selected map artwork. Additional same-origin pages and assets may be cached after they are visited. Offline behavior should be tested on the intended devices and network conditions before any pilot; it is not a guarantee that every feature or page will be available offline.

## 6. Suggested client walkthrough

1. Start on Home and point out the assistant, notice banner, and persistent bottom navigation.
2. Open **Navigate**, filter the directory, and view a gate or facility's steps.
3. Open the **Emergency Map**, switch floors, toggle marker groups, and inspect an equipment pin. Call out that equipment markers are simulated.
4. Open the chatbot and try `/gates`, `/extinguisher`, and `/exit`. For `/exit`, choose a floor and show the corresponding map link.
5. Open **Evacuation** and **Recovery Plan** to compare immediate actions with after-incident guidance.
6. Demonstrate the SOS flow only as a simulation. Do not imply that it contacts a responder.
7. Open **Alerts** and, if relevant, show the Alert administrator console using the visible demo passcode. Explain that all delivery and acknowledgement data is simulated.

## 7. Items to validate before any real-world pilot

- Obtain airport approval for maps, exits, equipment locations, assembly points, and every safety instruction.
- Replace every placeholder phone number with verified, authorized contacts and test how each call link behaves.
- Connect alerts, acknowledgement, SOS routing, and administrator publishing to approved operational systems—or remove those actions if they will not be supported.
- Replace the visible demo passcode with secure authentication, authorization, and audit controls.
- Define approved source-of-truth ownership and update processes for maps, procedures, alerts, service contacts, and chatbot content.
- Review privacy notices, consent, data retention, profile claims, and any real emergency-contact or location handling.
- Validate accessibility, Filipino-language coverage, device support, and offline behavior with airport staff and passengers.

## 8. Comparison with the SafePass research outline

The comparison below uses `safepass research.pdf`, which describes five proposed application functions and outlines research, testing, privacy, and safety requirements. Its five-function summary appears on pages 1–3, its functional requirements and methods on page 5, testing and ethical considerations on pages 7–8, and sample recovery plans on pages 9–16. The PDF is a research outline with sample recovery-plan material; it is not evidence that the prototype has passed evaluation or received airport approval. Statuses below describe the current prototype, not operational readiness.

| Research function | What the prototype demonstrates | Alignment and remaining gap |
|---|---|---|
| **Emergency alert and alarm system** | An administrator can compose a typed, severity-labelled alert, mark it as a test, and view simulated delivery figures, acknowledgements, and an activity log. Passenger screens show alerts and allow acknowledgement. Alert and notification state persists locally in the same browser. | **Demonstration flow present; operational requirement not met.** The administrator passcode is public demo access, and alerts are only saved in browser-local prototype storage. There is no secure authorization, live delivery, or connection to airport systems. |
| **Evacuation map and route guidance** | Two schematic floor plans (Levels 1 & 2 and Level 3) show gates, exits, equipment, and assembly markers. Users can change floors, filter markers, zoom, pan, and open linked map views. | **Map interface present; accuracy and approval not established.** Equipment and position data are simulated. The app has no indoor positioning, and the maps/routes have not been verified as airport-approved plans. |
| **Recovery and post-emergency information** | The Recovery Plan includes earthquake, fire, and medical scenarios, phased guidance, assistance points, and sample service updates. | **Partially aligned.** The research outline's sample recovery material covers earthquake, bomb threat, and serious injury/medical emergency. The prototype has no dedicated bomb-threat recovery plan; its fire plan is an additional scenario. All guidance and updates need review and approval. |
| **SOS assistance requests** | Passengers can select a category, enter a description, edit a sample location, choose a contact-notification option, review the request, and see a reference and simulated status. | **Form and confirmation flow present; actual assistance routing not implemented.** No SOS is transmitted, no call is placed, no contact is notified, and the location is not collected from the device. |
| **Tourist and terminal navigation** | Users can search/filter 12 gates and selected terminal destinations, view landmark-based directions, and open map links. The interface distinguishes routine navigation from evacuation guidance. | **Prototype flow present.** Destination data and directions are sample content and have not been verified against current terminal conditions or approved maps. Routine directions must not be used as evacuation routes. |

### Research and evaluation requirements

The research outline also expects requirements-to-test traceability, functional and controlled-scenario testing, software-quality and usability evaluation, and review by relevant stakeholders. It specifically calls for tests involving connectivity interruptions, invalid input, duplicate submissions, denied location permission, expired information, unauthorized access, and application errors. It also calls for privacy safeguards, informed consent, data-retention rules, site permission, approved maps, and airport coordination.

The current guide lists these as work to complete before a pilot; it does not claim that the tests, user studies, security review, privacy approval, or airport validation have been completed. A TypeScript check or lint run is not a substitute for the research evaluation described in the PDF.

### Features added beyond the five proposed functions

The current prototype adds a local chatbot with slash commands and limited Filipino/Taglish recognition, an Explore vicinity map, a Services directory, Profile and Settings screens, and limited offline caching. These features support discovery and demonstration, but the research outline's five functions remain the main traceability baseline. The chatbot, added screens, and offline behavior also require usability, accessibility, content, and device testing before any pilot.

---

This guide describes the current demonstration interface and its alignment with the research outline. It should not be distributed as an approved airport emergency procedure or as confirmation that the prototype's simulated services are operational.
