# REF-OS — Referee Operating System

**REF-OS by Maharshi Patel**

[Open REF-OS](https://www.ref-os.fyi/) · [User Guide](https://www.ref-os.fyi/?page=guide) · [Event Instruction Guide (PDF)](https://www.ref-os.fyi/Ref-OS-Event-Instruction-Guide.pdf)

REF-OS is a shared workspace for the volunteers who keep VEX events moving. Referees, Division Managers, inspectors, Judge Advisors, emcees and event Admins can coordinate from phones, tablets and computers.

It supports **V5RC, VEX U, VEX IQ and VEX AIR**, with independent event workspaces, divisions and League sessions.

## Featured event tools

- **[Skills Queue](#skills-queue):** referees mark fields ready, line managers call the next team manually or enable automatic calls at an event-wide interval (**8 seconds** by default), and a separate display shows field calls, a chime and the line-closing countdown.
- **[16+ divisions per event](#event-setup-and-divisions):** add and name divisions, customize their fields and switch between division workspaces without creating separate events.
- **[Event sign-in QR codes](#event-sign-in-qr-code):** event leadership can view, download and print a reusable QR that opens REF-OS directly to their event for easier volunteer onboarding. It works across all divisions; volunteers still use their role code to sign in.
- **[Staff submission QR codes](#staff-submission-qr-code):** event staff can submit Sportsmanship and Energy nominations or Field Notes to Judges without creating a profile. One reusable QR covers every division and can be viewed or downloaded as a PDF.

> REF-OS is an independent project. It is not an official product of VEX Robotics, Innovation First International, or the Robotics Education & Competition Foundation.

## Get started

1. Open [ref-os.fyi](https://www.ref-os.fyi/).
2. Select **Events** in the main sidebar, expand the competition program and state or region, and choose your event. Marked events also appear under **Signature Events**.
3. Choose **Login** and enter the role code supplied by event leadership.
4. Enter your first and last name. Use the checkboxes to optionally add a nickname or phone number. Referee sign-ins must choose **Skills Referee**, **Match Referee**, or **Both**.
5. Confirm the event, division, League session and connection status before recording anything.

Linked VEX events show their official date or date range and a **View on VEX Events** link. The main sidebar also provides **User Guide**, **Try the demo**, **Create event**, **Venue Server**, and **About & Contact**.

## Audience and team access

When enabled by the event Admin, choose **Access Schedule** to view available schedules, scores and rankings without a volunteer login code. Search by team and select the available division or session. When no schedule has been uploaded, the page shows a waiting message.

**Access Schedule is experimental** and may not work or show current results. Tournament Manager and official event information take priority.

## Roles

| Role | Main tools |
|---|---|
| **Referee** | Matches, team history, violations, field operations, robot references, rules and nominations. |
| **Division Manager** | Referee tools, including violations, nominations and field notes to judges. |
| **Inspection** | Robot pictures, picture completion, Rules, nominations and field notes to judges. |
| **Judge Advisor** | Award nominations, finalists, nomination exports and available alliance information. |
| **Emcee** | Team, match and alliance information for announcing, nominations and field notes to judges. Cached season statistics are available for elimination teams. Disciplinary views and referee editing are omitted. |
| **Skills Display** | Skills queue display only. No nominations, field notes or event editing. |
| **Admin** | Event Command Center, configuration, volunteer access, imports, sync, reports and event management. |

Event login determines access. Reading a User Guide article does not grant permissions.

### Simple and Advanced views

Open **Settings → View mode** to choose **Simple** or **Advanced**. Simple is the default for volunteers and shows Matches, Teams, Robots, Rules, Nominations, Lost & Found and Skills Queue, within the signed-in role's permissions. Admins start in Advanced. Advanced shows all tools permitted for the role; changing the view does not grant extra access.

A Skills-only referee starts new violations in **Skills**, with the other activity choices still available. Edit your profile to change your assignment.


## Event setup and divisions

Admins use **Settings → Event Command Center → Event Setup & Management → Event Setup & Settings** to:

- Set the competition program, event name, short name, country, state or region, and timezone.
- Upload a logo or provide its image address, choose an accent color, and review the preview.
- Select or add divisions, name each division, and configure its competition fields. Events support **16 or more divisions**; 16 is not a fixed limit.
- Choose required robot picture views. Selecting no required views makes every picture optional.
- Review the program's match-count and elimination options, then **Save Settings**.

Use the division selector to move between divisions within the event. Each division can have its own name and competition-field labels. The skills queue and staff submission QR are shared across the event.

Custom division and field display names remain saved across app updates and VEX or TM sync. Synced schedules determine the available match fields and counts. Renaming a display label does not move match or incident records.

Each event keeps its own roster, records, settings, pictures and role codes. Archiving retains event data for later restoration through the permitted workflow.

## VEX Events sync

A linked event code can populate official event details and the team roster. With Admin access, a saved code can also start background sync for published schedules, qualification rankings, Skills and match scores.

Open the VEX sync controls in Event Command Center, confirm the code, load divisions, and choose **Start all syncs**. Rankings, Skills and scores have independent management and stop controls. Multi-division events can sync divisions sequentially; Skills covers the whole event.

Checks run every **15 seconds** while the app is open, visible and online. Published schedule changes are reconciled with the imported schedule. When regeneration is detected, REF-OS asks you to check for mistakes. VEX publication can lag the event; verify results against TM. This experimental integration does not replace official scoring or referee decisions.

## Tournament Manager sync and imports

**TM Sync Center** imports teams, schedules, qualification rankings, Skills rankings, alliances and match results. Check the event, division and League session, and review the change preview before applying an import.

For live local TM access, use a supported connector on a device that reaches both the TM server and REF-OS Cloud. Other volunteers can use the website without access to the TM network.

1. Ask the TM operator to enable the Local TM API and provide the server address, port and event API key.
2. Open the connector's TM setup and choose **Connect to TM**.
3. Select and map the division, choose **Review TM data**, check the preview, then **Start TM syncing**.
4. For two divisions on one server, use **Sync both TM divisions**, map each to a different REF-OS division and review both before starting.
5. Keep the connector running and check its status on another volunteer device.

The connector remembers the TM address and API details after a successful connection. When TM regenerates a schedule, review the regeneration warning and confirm the new match assignments.

Live field activity can identify current and upcoming matches. **Jump to current match** is manual so officials can finish recording the previous match. Always verify the match before logging an incident.

## Referee and field operations

- **Matches:** search by match or team, filter by field, review results and open details.
- **Teams:** search the roster, review history and add watch notes.
- **Violations:** use **+ Log**, select one or more rules, choose Minor or Major for each rule, and add rule-specific notes and photos on the same screen before saving. Correct an existing record rather than creating a duplicate.
- **Skills incidents:** choose Driving Skills, Autonomous/Coding Skills or Skills (unspecified), with an optional run number. No imported schedule is required.
- **By rule:** review rule descriptions, affected teams, counts and match references; use **Export PDF** for its report.
- **Field Log:** record timeouts, field faults, replay reasons and other operational incidents separately from violations.
- **Rules:** search quick references and open [official VEX manuals](https://manuals.vex.com/) and Official Q&A.

Use **View team history** from a match card to review records and return to that same match. Match readiness is kept in a dropdown. Program-specific AWP and field checks are available where appropriate. Back controls in Teams, Matches and Robots return to the remembered list position and filters.

## Robot pictures and configuration reminders

Open **Robots**, find the team and use **Take pictures in order** or an individual capture/upload control. Required and optional labels follow the event settings. Photo completion does not certify an inspection pass.

The **Elimination Inspection** subtab provides a separate set of robot pictures for confirmed alliance-selection teams. Original robot pictures are retained, and elimination pictures are labeled when reviewing evidence.

Team records support **Starts with zip tie touching wall** and **Multiple configurations or add-ons**, with optional reference pictures. Pictures are not required to enable either flag.

A saved flag or matching picture can trigger an opened match's **Robot configuration reminders** panel. Each affected team appears once with its applicable reminders together. Physically check the robot before play; reminders are not automatic violations.

Check upload status before expecting another device to see a picture. Use Retry for loading problems and preserve pending work before clearing storage or changing devices.

## VEX IQ teamwork and finals

IQ uses two-partner teamwork matches and one shared score, without V5 AWP or opposing-alliance timeout controls.

- In **Matches**, choose **Qualifications**, **Practice** or **Finals**.
- Import the official IQ schedule/results and review partner teams before applying changes.
- Admins can preview finals from qualification ranks. The default is ten matches for twenty teams; confirm the preview against the official TM schedule.
- Record tiebreaker rounds and Match Stop Time in the Finals controls. Higher stop time is used when tiebreaker scores tie; verify the official result in TM.
- Use the IQ Rules quick references and full manual on manuals.vex.com.

Previewed partnerships are provisional until confirmed by event leadership. Official rules and TM govern eligibility, no-shows, score exclusions and final rulings.

## Nominations and judging

Use **Nominations** to recognize teams for **Sportsmanship** and **Energy**. Select the team and award, then describe what you personally observed. Include a match, field or approximate time when helpful.

Specific examples of fair play, respect, helping others, positive enthusiasm and encouragement are more useful than a general compliment. Nomination counts do not determine award winners.

All volunteer roles except Skills Display can submit nominations and **Field Notes to Judges**. Field notes include the team, submitter, volunteer position, activity, positive or negative observation, and notes. Team name and organization autofill; leadership sign-off is optional. Authorized judging leadership can review these private notes in the Nominations tab and export them as a PDF.

Emcee season statistics load for elimination teams and remain cached until an explicit refresh. They are announcing references, not official rulings.

The separate **REF-OS Judging Portal** supports judge groups, conflicts, interview planning, published schedules and private notes. Event leadership supplies the appropriate judging access.

## Skills Queue

Open **Skills Queue** and choose the tab for your task:

| Tab | What to do |
|---|---|
| **Field controls** | Admins create or remove fields and optionally assign referees. Referees mark a field available when ready for the next team. |
| **Manage skills line** | Call the next team to the longest-available field, choose another ready field, or turn **Automatic calling** on or off with the toggle. No team number is required. |
| **Queue display** | Open a public display with the current field call, an optional chime and the skills-line closing countdown. The display can open in its own tab. |

Event leadership can set **Seconds between calls** from **3 to 300 seconds** and select **Save interval**. The default is **8 seconds**. The saved interval applies across all divisions and can be changed while calling is running.

Automatic calling calls one ready field at the saved interval, marks it busy, and waits when no fields are ready. Calling runs on the server and continues when the app is minimized or you switch tabs. Referees mark fields available again after each run. The queue is shared across divisions and League sessions and requires REF-OS Cloud.

Field controls keep fields in numerical order. A **Skills Display** login opens only the queue display, making it suitable for a dedicated screen.

Admins set the closing time in the collapsed **Skills closing notice** section. The display countdown turns red below five minutes and fills the waiting display in the final minute. Closing entry to the line does not prevent teams already waiting from being called.

## Event sign-in QR code

Open **Event Command Center → Volunteer Access → Event sign-in QR / PDF** to view or download a printable QR for volunteer onboarding. Scanning opens REF-OS directly to that event, across all divisions. Volunteers still sign in with their event role code and complete their profile if needed. The event link stays the same; it contains no login code and grants no additional access. Use **Open PDF to print** from the preview to print copies.

### Simplified Inspection

The regular **Robots** tab now uses the simplified inspection layout directly, reusing the signed-in volunteer profile and existing photo permissions. Team cards include a small, lazy-loaded front-picture preview. The existing event sign-in QR also offers **Inspection** without a passcode. Inspectors first create a profile with only their first and last name, then see **Robots only**. They can find a team, view its robot pictures and take or upload more pictures. Each upload records the inspector's real name and nickname; event leadership can review **QR inspection upload history** on the team's robot page. This does not grant regular event membership, nominations, matches or administrative access. The QR-only page has a Light/Dark mode option and moves teams with any saved robot picture to **Completed**, where more pictures can still be added. When elimination matches exist, QR Inspection offers **Elimination Inspection** with separate division-specific pictures for the scheduled elimination teams. Passcode-based inspection keeps its normal view. Existing printed event QR codes continue to work.

## Staff submission QR code

In Cloud mode, open **Event Command Center → Volunteer Access → Staff submission QR / PDF**. The tool loads the current event-wide QR automatically. Use **View QR code PDF** or **Save QR code PDF** to reprint it without replacing it. One QR covers **all divisions** and remains valid until an Admin explicitly requests a replacement or disables it.

Staff without normal event access can scan it with a phone camera to submit:

- Sportsmanship Award nominations.
- Energy Award nominations.
- Field Notes to Judges.

No volunteer profile is required. Each form requires the submitter's name and volunteer position. Entries appear in the event's Nominations tab with that attribution; field notes remain private to authorized judging leadership. Staff submission sessions have **no automatic time limit**. Staff can sign out when finished. Existing printed QR codes continue to work; replacing or disabling a code still blocks further submissions through it.

## League events

A League holds multiple sessions under one event. The roster, volunteer access and shared configuration stay with the League. Matches, incidents, nominations, pictures and imported results use the working session as supported by each feature.

Confirm the session before importing or logging data: Session 1 Q1 and Session 2 Q1 are separate records. Admins manage sessions through League Overview or Event Command Center. With no active session, volunteers see the overview instead of opening an arbitrary session.

## Reports and backups

Event Command Center brings together configuration, volunteer access, sync, readiness checks, operational status and reports.

- **Export Violations:** the current event's Match Anomaly Log with a summary by rule.
- **Export nominations:** supported award nomination forms.
- **Field notes to judges → Export PDF:** private notes using the REF-OS form, including submitter and volunteer position.
- **Export Event Report:** a summary of available operational records.
- **Backup All JSON:** a supported event snapshot.
- **Export Venue Data:** a separate export for records collected in local venue mode.

Verify the event, division and League scope before sharing reports. Keep disciplinary records and private event information with authorized staff. A backup is not an automatic restore or Cloud reconciliation workflow.

## Lost & Found and crew coordination

Staff can record found items, optional pictures and pickup locations in **Lost & Found**. Search or filter the board; Admins can mark items returned or reopen them.

Crew tools include the contact directory, volunteer assignments, announcements, countdowns and **Request Help**, where available. Contact event leadership directly for urgent operational issues rather than relying solely on notifications.

## Offline use and installation

REF-OS works in a supported browser and can be added to a device's Home Screen. Load the event online before a shift and review the offline-readiness checks.

Cached data and supported queued writes can help during connection loss, but not every feature works offline. Sign-in, administration, imports and online resources need service access. Previously unseen pictures may be unavailable.

Watch pending and failed states. Reconnect the same device and confirm uploads before signing out, clearing storage or submitting an entry again.

A prepared **Local Venue Server** can share supported operations over the venue network. When internet returns, an Admin can use **Sync & Venue Server → Upload Venue Data to Cloud** to copy venue records and violation photos. Retries avoid duplicate records; Cloud conflicts are reported for review. Have all devices finish syncing to the venue server first, upload each event separately, and check the results before switching staff to Cloud. Switching modes alone does not upload data.

## Windows apps

Open **Event Command Center → Event Setup & Management → Microsoft Store** in Admin mode.

- [REF-OS Connect](https://apps.microsoft.com/detail/9PBVDZJLG8SP): Tournament Manager sync and local Venue Server hosting. Keep it running during live TM sync.
- [REF-OS Judging Portal](https://apps.microsoft.com/detail/9PNQ758JLCCJ): judging groups, interviews, private notes and live nominations. It uses REF-OS Cloud and does not require Connect.

Windows Connect includes an **Event workspace** with 2, 4, 6, 8, 12 or 16 panels. Choose an event in each panel and start its TM sync independently. Each panel has its own event session, connection and sync indicator; one Venue Server can host multiple events. Closing the split window keeps active syncs and hosting running. Reopen it from the system tray. Use **Quit and stop syncing** to shut down.

## Help and contact

Open **Features & Help → User Guide** inside an event, or **User Guide** in the main sidebar before signing in. Browse by role or category, or search for a task.

Use **Send Feedback** for bugs and suggestions. Include the event, device, screen, expected result and what happened. Up to three optional screenshots can be attached; review them for private information before sending.

Use **Settings → LOGOUT** when leaving a shared device. Check pending work first.

- Email: [refos.app@gmail.com](mailto:refos.app@gmail.com)
- Discord: **mpatel_ref**
- Instagram: [@refos.fyi](https://www.instagram.com/refos.fyi/)

## Attribution and reuse

REF-OS was created by **Maharshi Patel**. If substantial portions of its code, architecture, interface or workflows are reused, please credit **REF-OS by Maharshi Patel** and link to this repository where practical.

Copyright (C) 2026 Maharshi Patel. Licensed under the GNU Affero General Public License v3.0. See [LICENSE](LICENSE).

VEX, VEX Robotics and related names and marks belong to their respective owners. Public availability does not imply endorsement or maintenance by those organizations.
