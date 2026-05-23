# SEO Dominator Pro - Chrome Extension

A **complete, professional SEO toolkit** built as a Chrome Extension (Manifest V3). Comparable to SEMrush, Ahrefs, MozBar, and similar tools — powered entirely by browser-based data extraction, rule-based algorithms, and local processing with **zero AI/LLM dependencies**.

## Features

### Core Analysis
- **SEO Dashboard** — Instant SEO score, domain authority, page authority, backlinks, and traffic estimates
- **On-Page SEO Analyzer** — Meta tags, headings, content, images, links, and schema detection
- **Technical SEO Scanner** — Canonical tags, robots directives, indexability, Open Graph, structured data, mobile SEO
- **Website Speed Analyzer** — Performance metrics, resource breakdown, Core Web Vitals estimates, recommendations

### Research & Tracking
- **Keyword Research** — Search volume, CPC, competition, trends, related keywords, long-tail, question keywords
- **Rank Tracker** — Daily/weekly/monthly position monitoring with history, alerts, and trend charts
- **Competitor Analysis** — Traffic estimates, top keywords, ranking pages, content gaps, keyword gaps
- **Backlink Analyzer** — Total backlinks, referring domains, anchor texts, link types, new/lost links

### Tools & Utilities
- **SERP Preview** — Live Google search result preview (desktop & mobile) with character counters
- **Safe Directory Submission** — Assisted workflow for legitimate business directory listings
- **Site Audit** — Crawl up to 100+ pages detecting broken links, duplicate content, missing tags, thin content
- **SEO Overlay** — Inject SEO data directly onto any webpage
- **Export Reports** — PDF, CSV, Excel, JSON export for all analysis data

### Advanced Features
- **Right-Click SEO Inspector** — Instantly analyze any page via context menu
- **Keyboard Shortcuts** — Quick access (Ctrl+Shift+S, Ctrl+Shift+A, Ctrl+Shift+O)
- **Dark/Light Mode** — Professional SaaS-grade UI with theme switching
- **Side Panel** — Always-visible SEO metrics alongside browsing
- **Scheduled Audits** — Automatic monitoring with alerts
- **IndexedDB Storage** — Local data persistence for history and tracking

## Installation

### From Source (Developer Mode)

1. **Download/Clone** this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top-right corner)
4. Click **"Load unpacked"**
5. Select the `SeoChrome` folder
6. The extension icon appears in your toolbar — click it to start!

### Supported Browsers
- Google Chrome 110+
- Microsoft Edge (Chromium)
- Brave Browser
- Opera (Chromium)
- Any Chromium-based browser

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Platform | Chrome Extension Manifest V3 |
| Frontend | HTML5, CSS3, JavaScript ES6+ |
| Styling | Custom CSS (Dark/Light themes) |
| Storage | Chrome Storage API, IndexedDB |
| APIs | Chrome Extension APIs (tabs, scripting, storage, etc.) |
| Analysis | Rule-based algorithms, Performance API, DOM parsing |

**No external dependencies required.** No npm packages, no build step, no frameworks.

## Project Structure

```
SeoChrome/
├── manifest.json              # Extension manifest (MV3)
├── background/
│   └── service-worker.js      # Background service worker
├── content/
│   ├── content-script.js      # Page data extraction & overlay
│   └── content-overlay.css    # Overlay styles
├── popup/
│   ├── popup.html             # Main popup dashboard
│   ├── popup.css              # Popup styles
│   └── popup.js               # Popup logic
├── sidepanel/
│   ├── sidepanel.html         # Side panel UI
│   └── sidepanel.js           # Side panel logic
├── pages/
│   ├── audit.html/js          # Site audit page
│   ├── keywords.html/js       # Keyword research
│   ├── backlinks.html/js      # Backlink analysis
│   ├── rankings.html/js       # Rank tracker
│   ├── competitors.html/js    # Competitor analysis
│   ├── reports.html/js        # Reports & export
│   ├── settings.html/js       # Configuration
│   └── onboarding.html        # Welcome page
├── modules/
│   ├── seo-analyzer.js        # Core SEO analysis engine
│   ├── speed-analyzer.js      # Performance analysis
│   ├── schema-detector.js     # Structured data detection
│   ├── keyword-engine.js      # Keyword research engine
│   ├── rank-tracker.js        # Position tracking (IndexedDB)
│   ├── backlink-submission.js # Directory submission assistant
│   └── export-engine.js       # Report export (PDF/CSV/Excel)
├── assets/
│   ├── css/
│   │   ├── styles.css         # Main stylesheet (themes)
│   │   └── pages.css          # Full page styles
│   ├── js/
│   │   └── common.js          # Shared utilities
│   └── icons/                 # Extension icons
└── README.md                  # This file
```

## Chrome APIs Used

- `chrome.tabs` — Tab management and querying
- `chrome.storage` — Local data persistence
- `chrome.runtime` — Message passing, lifecycle events
- `chrome.scripting` — Script injection for page analysis
- `chrome.notifications` — Alert notifications
- `chrome.identity` — OAuth for Google integrations
- `chrome.downloads` — Report file downloads
- `chrome.contextMenus` — Right-click SEO inspector
- `chrome.alarms` — Scheduled tasks (rank checks, audits)
- `chrome.sidePanel` — Side panel UI
- `chrome.webNavigation` — Page navigation events
- `chrome.commands` — Keyboard shortcuts

## Usage

### Quick Analysis
1. Navigate to any webpage
2. Click the SEO Dominator Pro icon
3. View instant SEO score, issues, and metrics

### Full Audit
1. Click the audit icon in the popup sidebar (or press `Ctrl+Shift+A`)
2. Enter the target URL
3. Configure crawl settings
4. Click "Start Audit"

### Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+S` | Open extension popup |
| `Ctrl+Shift+A` | Run quick SEO audit |
| `Ctrl+Shift+O` | Toggle SEO overlay on page |

### Context Menu
Right-click any page to access:
- SEO Inspect This Page
- Analyze Link SEO
- Check Image SEO
- Show Heading Structure
- Highlight All Links
- Detect Schema Markup
- Toggle SEO Overlay

## Configuration

### Settings Page
Access via the gear icon → Settings, or navigate to the settings page directly.

- **Theme**: Dark / Light / System
- **Auto Audit**: Enable/disable scheduled audits
- **Notifications**: Ranking alerts, backlink alerts
- **Integrations**: Google Search Console, Analytics, Gmail (OAuth)
- **Export**: Default format (PDF/CSV/Excel/JSON)

### Premium Features (SaaS Integration)
The extension supports optional backend sync for:
- Team/client accounts
- Shared reports
- Cloud-stored historical data
- Unlimited page audits
- White-label reports

Configure the API key and backend URL in Settings.

## License

MIT License — See LICENSE file for details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test in Chrome (load unpacked)
5. Submit a pull request

---

**SEO Dominator Pro** — Professional SEO analysis, zero AI dependencies, entirely in your browser.
