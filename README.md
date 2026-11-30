# Janavaani Civic Compass

Build a mobile-first web application called Janavaani — a Telugu- and English-first voice civic grievance and government scheme assistant built for citizens in Andhra Pradesh.
Core End-to-End Voice Flow:
 * Home Screen: Clean, high-contrast, accessible interface with a language toggle (Telugu (తెలుగు) / English) and one large central Microphone Button ("Tap & Speak Your Civic Problem or Scheme Query").
 * Voice Input (with Fallback): Use the browser's SpeechRecognition API (supporting te-IN and en-IN) plus a quick text box fallback so citizens can report daily civic issues or ask about government schemes naturally in Telugu or English—such as "Streetlight not working near Gandhi Road", "Overflowing drainage in our street", "Deep potholes on main road", "Water pipe leaking", or "How to check government welfare schemes?"
 * Smart Department Routing & Official Govt Portal Mapping: Automatically analyze the spoken input, extract the street/village/mandal location (defaulting to "Local Ward / Mandal" if not spoken), generate a realistic Grievance Tracking ID (e.g., #JV-2026-841), and map it to the exact official channel:
   * Streetlights / Power Cuts: Route to APSPDCL / Municipal Electrical Wing, show Toll-Free Helpline 1912, and link to https://www.apspdcl.in/ConsumerDashboard/CccLodgeComplaint.jsp.
   * Drainage / Sanitation / Roads / Potholes: Route to Municipal / Panchayat Engineering & Sanitation (CDMA), show Toll-Free Helpline 1902, and link to https://cdma.ap.gov.in/services/grievances/.
   * Drinking Water / Borewell / General Grievance: Route to AP PGRS (Meekosam / Spandana), show Toll-Free Helpline 1902, and link to https://meekosam.ap.gov.in.
   * Government Schemes & Certificates: Route to AP Seva / Grama Ward Sachivalayam, and link to https://apseva.ap.gov.in/ and https://bm-sgsw.ap.gov.in/ (plus National Schemes https://www.myscheme.gov.in/).
 * Spoken & Visual Action Card: Display a structured Official Action Card showing the Tracking ID, Department Name, Location, Issue Summary, Urgency Level, a prominent "Open Official Govt Portal" external link button, and a "Call Toll-Free Helpline" button (tel:1902 or tel:1912). Simultaneously use the browser's SpeechSynthesis API to speak a calm, clear confirmation message out loud in the selected language.
 * Direct Report & Schemes Directory Section: Include a clean, scannable bottom section with large one-tap cards for direct official reporting (Meekosam / Spandana 1902, APSPDCL Electricity 1912, Municipal CDMA Grievances) and official scheme portals (AP Seva, SGSW Welfare Schemes, myScheme India) so citizens can also jump straight to verified government links anytime.
 * One-Tap Demo Chips: Include 4 quick-test chips right below the mic button ("Broken Streetlight", "Overflowing Drainage", "Damaged Road & Potholes", "Government Schemes Portal") so anyone testing the prototype can trigger the full voice-to-ticket + official link flow in one click.
Make the UI bold, simple, and effortless for elderly users and non-English speakers to navigate with large buttons and minimal clutter.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f4400436-6dd4-4d30-94ae-57362af4a83b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
