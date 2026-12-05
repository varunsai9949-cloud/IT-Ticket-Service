# HelpDesk AI — IT Helpdesk Ticket Triage

## 1. Overview
HelpDesk AI is a browser-based IT Helpdesk ticket triage demonstration built with HTML5, CSS3 and plain JavaScript.
An employee can submit an issue and receive an automatically suggested category, priority, support team and first response.
The Tickets dashboard displays sample tickets and tickets submitted in the current browser.
No backend, database, API or login system is used.

## 2. How to open it
1. Unzip the project folder.
2. Open the `it-helpdesk-ticket-triage` folder.
3. Double-click `index.html` to open the website in a modern browser.
4. Internet is only needed for the optional Google Font import; the app logic itself runs locally.

## 3. Pages
- `index.html` — Home page explaining the tool and linking to all pages.
- `raise-ticket.html` — Employee ticket form, validation and triage result.
- `tickets.html` — Searchable and filterable ticket table, summary counts and category chart.
- `help.html` — FAQ, triage explanation and priority guide.

## 4. How the rules work
The `triageTicket()` function runs two independent rule checks against the ticket description (converted to lowercase).
- Category: `classifyTicket()` checks the category rules in the required order: Security, Login / Account, Hardware / Laptop, Software Access / Installation, Network / Internet / VPN, Email / Collaboration. The first matching rule wins. If nothing matches, the category is Other and the team is Service Desk (Level 1).
- Priority: `getPriority()` checks P1, P2, P3 and P4 keyword lists in that order. The first matching level wins and the result includes a one-line reason. If no priority keyword matches, the default is P3.
- Team and suggested response are returned by the matched category rule.
- Submitted tickets are stored in browser `localStorage`; sample tickets are generated from a JavaScript array.

## 5. Requirements covered
| Requirement | Status | Implementation |
|---|---|---|
| FR-1 Home page and navigation to every page | Built | Shared header navigation |
| FR-2 Raise Ticket form with name, email, description and submit | Built | `raise-ticket.html` |
| FR-3 Empty, invalid email and short description validation | Built | Inline validation messages in `app.js` |
| FR-4 Category classification using required keywords | Built | `classifyTicket()` |
| FR-5 P1–P4 priority and one-line reason | Built | `getPriority()` |
| FR-6 Support team assignment | Built | Category rules |
| FR-7 Suggested first response | Built | Category rule reply text |
| FR-8 At least 10 sample tickets and colour-coded badges | Built | `getSampleTickets()` and ticket table |
| FR-9 Responsive phone and laptop layout | Built | CSS media queries |
| FR-10 Search and filter by category or priority | Built | Search input and select filters |
| FR-11 Save submitted tickets with localStorage | Built | `saveTicket()` / `readSavedTickets()` |
| FR-12 Dashboard counts and category chart | Built | Ticket metrics and CSS bar chart |
| FR-13 Help / FAQ page and dark mode | Built | `help.html` and theme toggle |

## 6. Screenshots
Capture screenshots after opening the project in your browser and place them in the `screenshots/` folder:
- `home.png`
- `raise-ticket.png`
- `triage-result.png`
- `tickets-dashboard.png`

Screenshots are not pre-generated because they should show the project running in the browser on your own device.

## 7. Limitations
- This is a rule-based keyword demo, not a machine-learning model.
- There is no server, database, authentication, email notification or real support-team integration.
- Tickets are stored only in the browser/device where they were created. Clearing browser storage removes them.
- Keyword matching is simple substring matching. A word can match even when used in a different context.
- The Google Fonts stylesheet needs an internet connection; system sans-serif fonts are used as fallback.

## 8. Project structure
```text
it-helpdesk-ticket-triage/
├── index.html
├── raise-ticket.html
├── tickets.html
├── help.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── screenshots/
└── README.md
```
