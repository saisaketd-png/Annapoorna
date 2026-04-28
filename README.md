# 🌿 Project Annapoorna
### Resilient Agritech Cold-Chain Intelligence Platform
**Google Solution Challenge 2026 — UN SDG 12.3: Halving Global Food Waste**

---

## 📌 Project Overview

**Project Annapoorna** (*Annapoorna* — Sanskrit for "Goddess of Food and Nourishment") is a high-performance, AI-powered logistics intelligence platform built for the Karnataka agricultural corridor. It solves the critical post-harvest food-loss crisis by giving fleet operators, cold-chain managers, and drivers a single real-time dashboard to monitor perishable cargo, predict spoilage before it happens, and take immediate corrective action.

> **"Annapoorna prevents food loss before it occurs — not after."**

---

## 🎯 Problem Statement

India loses **₹92,000 crore** (~$11B USD) of food annually due to inadequate cold-chain infrastructure. In Karnataka alone, over **30% of horticultural produce** is lost in transit between farm and market. Smallholder farmers bear the highest burden — they have no visibility into whether their produce will arrive fresh or rotted.

**Root causes addressed:**
- No real-time temperature monitoring in transit vehicles
- No biological decay prediction — only rough rules of thumb
- Drivers have no decision support for rerouting
- Fleet managers have no single pane of glass for multi-truck coordination
- No carbon/ESG tracking for sustainability reporting

---

## 🏗 Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                    PROJECT ANNAPOORNA                            │
│                  (React + Vite Frontend)                         │
├────────────────┬─────────────────┬────────────────┬─────────────┤
│  Fleet Command │ Dispatch Center │ Bio-Intelligence│ ESG & Impact│
│  (Bento Grid)  │ (Add Trucks)    │ (Q10 Curves)   │ (Carbon)    │
├────────────────┴─────────────────┴────────────────┴─────────────┤
│                     useReducer (FleetReducer.js)                 │
│           Real-time simulation loop (5s TICK)                    │
├──────────────────────────────────────────────────────────────────┤
│  Bio-Decay Engine v3    │  Carbon Engine  │  Mandi Rate Engine   │
│  (Q10 Formula + Sensor  │  (CO2e calc)    │  (Market Optimizer)  │
│   Fault Detection)      │                 │                      │
├──────────────────────────────────────────────────────────────────┤
│           GCP Cloud Function (Python 3.11)                       │
│     main.py (Single truck) + BioAnalytics.py (Batch fleet)      │
├──────────────────────────────────────────────────────────────────┤
│  Firebase Firestore (Real-time DB) │ Firebase Hosting            │
└──────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Features

### 1. Fleet Command Tab (Bento Grid)
The primary mission-control dashboard — an interactive Bento Grid layout.

| Tile | Description |
|------|-------------|
| **Live Map** | Leaflet.js + CartoDB pastel/dark tiles (switches with theme). Colour-coded markers: Stable / Warning / Critical / Sensor Fault |
| **Truck Detail Panel** | Click any map marker → spring-animated side panel with full telemetry, RiskRing, route, bio-profile, AI prediction, and reroute CTA |
| **Fleet Health Dial** | SVG gauge with a physical needle showing overall Fleet Health Index (0–100%) |
| **ESG Snapshot** | Live CO2e at-risk counter and stable truck count |
| **Truck Cards Carousel** | Horizontally scrolling neumorphic cards — large fruit emoji, RiskRing, temperature, transit hours, AI confidence, delay simulation button |

### 2. Dispatch Center Tab
A 4-step multi-step form to launch new monitoring sessions:

| Step | Contents |
|------|----------|
| **Step 1 — Identity** | Truck ID, Driver Name, Starting Temperature |
| **Step 2 — Cargo** | Searchable chip selector (25+ crops), Weight, auto-loaded Q10 bio-profile |
| **Step 3 — Route** | Origin (8 Karnataka APMCs), Destination (5 market hubs), auto-calculated travel time and shelf life |
| **Step 4 — Launch** | Full preview, animated "Launch Monitoring Session" button |

### 3. Bio-Intelligence Tab
- **Interactive Q10 Decay Curves**: Toggle any of 8 crops to compare shelf-life degradation from 0°C to 45°C. Includes a 35°C red danger reference line.
- **Hover highlighting**: hovering a crop chip fades other lines to 25% opacity
- **Produce Biotech Specs**: card-per-crop layout with animated progress bars, Q10 value, reference temperature, moisture/ethylene badges
- **Live Fleet Q10 Analysis**: real-time remaining shelf life per truck (Healthy / Caution / Urgent)

### 4. ESG & Impact Tab
- 4 KPI cards: CO2e Prevented, CO2e at Risk, Food Rescued (tonnes), Revenue Rescued (Rs)
- UN SDG 12.3 Progress Bar toward halving food waste by 2030
- CO2e Exposure Bar Chart per shipment (Recharts)

### 5. Context-Aware Reroute System
- Auto-triggers a Framer Motion overlay when any truck enters Critical zone (risk > 70)
- Shows 3 nearest cold storage units with distance and capacity
- Vertex AI confidence banner
- One-click confirmation to reroute and mark cargo as saved

### 6. Weather Synergy Engine
- Mocks a GCP OpenWeather API call every 90 seconds
- Ambient temperature > 35°C: bio-decay coefficients boost by 15% automatically
- Warning banner appears in Fleet Command and on truck cards

### 7. IoT Sensor Diagnostics
- Simulated Signal Strength % and Battery Level % per truck
- 4-bar signal indicator + colour-coded battery fill bar
- Sensor Fault Detection: temperatures outside -20°C to 65°C flagged as Sensor Maintenance Required

### 8. Multilingual Support
Full interface translation (one-button toggle):
- English
- Kannada
- Hindi

### 9. Auto-Simulation Engine
- Every 5 seconds: temperature drifts ±1°C, transit hours increment, signal/battery slowly deplete
- 2% random sensor fault chance per tick
- weatherMultiplier amplifies drift when ambient temp > 35°C

---

## 🧠 The Bio-Decay Engine (Core Science)

### Q10 Respiration Formula
```
RemainingShelfLife = BaseShelfLife / Q10^((T_actual - T_ref) / 10)
```

| Crop | Q10 | Ref Temp | Base Shelf | Special |
|------|-----|----------|------------|---------|
| Tomato | 2.5 | 13°C | 72h | — |
| Mango | 2.8 | 12°C | 168h | — |
| Leafy Greens | 3.0 | 2°C | 24h | — |
| Mushrooms | 3.2 | 2°C | 12h | Moisture sensitive |
| Grapes | 2.6 | 0°C | 240h | Moisture sensitive |
| Pomegranate | 2.2 | 5°C | 480h | — |
| Banana | 2.4 | 14°C | 120h | Ethylene alert |
| Avocado | 2.6 | 7°C | 96h | Ethylene alert |
| Onion | 2.0 | 5°C | 720h | — |
| Potato | 2.1 | 4°C | 480h | — |
| Capsicum | 2.7 | 8°C | 96h | — |
| Cucumber | 2.9 | 10°C | 48h | Moisture sensitive |

### Risk Score (for real-time display)
```
RiskScore = (Temperature x CropCoefficient) + (TransitHours x 1.5)
< 30  → Stable
30-70 → Warning
> 70  → Critical
```

### Carbon Footprint
```
CO2e_at_risk = WeightKg x CropProductionCO2e x FractionLost
FractionLost = 1 - (RemainingShelfLife / BaseShelfLife)
```

---

## 💹 Mandi Price Optimizer

Compares Bengaluru primary market price vs nearest alternative market (e.g. Kolar APMC) when a truck is at risk. If routing to the alternative saves the cargo at 10-14% lower price, the system recommends it.

---

## 🎨 Design System

### Neumorphic Soft UI
- **Light Mode**: #F0F2F5 background — dual box-shadow (8px #d1d5db, -8px #ffffff)
- **Dark Mode**: #1A1D2E background — dual box-shadow (8px #101221, -8px #262a42)
- **Theme toggle**: 3D sliding switch in the navbar
- **Critical Glow**: pulsing rose drop-shadow keyframe animation on at-risk cards

### Animation System (Framer Motion)
- Card drop-in: y:-60 → 0 spring physics per tile on mount
- Mouse tilt: every NeumorphicCard tracks rotateX/Y from cursor position
- RiskRing: SVG stroke-dasharray transition over 700ms
- Fleet Dial needle: CSS rotate with 800ms ease
- Reroute overlay: x:110% → 0 spring slide-in
- Tab transitions: y:8 → 0 fade

### Status Colours
| Status | Gradient |
|--------|----------|
| Stable | #10B981 → #6EE7B7 |
| Warning | #F59E0B → #FBBF24 |
| Critical | #EF4444 → #F87171 |
| Sensor Fault | #8B5CF6 → #A78BFA |

---

## 📁 File Structure

```
project-annapoorna/
├── index.html                        # SEO meta, Google Fonts (Inter)
├── vite.config.js                    # Vite + React + Tailwind v4
├── cloud_function/
│   ├── main.py                       # GCP Cloud Function — single truck
│   ├── BioAnalytics.py               # GCP Cloud Function — batch fleet
│   └── requirements.txt
├── src/
│   ├── main.jsx                      # React entry point
│   ├── App.jsx                       # Root: tabs, useReducer, theme, weather
│   ├── FleetReducer.js               # State: TICK, ADD_SHIPMENT, REROUTE, DELAY
│   ├── NeumorphicComponents.jsx      # NeumorphicCard, RiskRing, FleetDial, Button
│   ├── index.css                     # CSS variables + neumorphic animations
│   ├── lib/
│   │   ├── bioDecayEngine.js         # Q10 formula, sensor fault, AI prediction
│   │   ├── carbonEngine.js           # CO2e waste calculator
│   │   ├── translations.js           # EN / Kannada / Hindi i18n
│   │   └── firebase.js               # Firebase SDK config
│   ├── data/
│   │   ├── shipments.js              # 5 seed trucks on Karnataka corridor
│   │   └── mandiRates.js             # Mandi price optimizer data
│   └── components/
│       ├── RerouteOverlay.jsx        # Framer Motion modal — cold storage options
│       ├── tabs/
│       │   ├── FleetCommand.jsx      # Bento grid + map + truck cards
│       │   ├── DispatchCenter.jsx    # 4-step form + fleet sidebar
│       │   ├── BioIntelligence.jsx   # Q10 curves + specs + live analysis
│       │   └── ESGImpact.jsx         # Carbon KPIs + SDG progress bar
│       └── bento/
│           ├── TruckCard.jsx         # Neumorphic card with RiskRing
│           ├── FleetHealth.jsx       # Recharts PieChart
│           ├── Telemetry.jsx         # Recharts AreaChart sparkline
│           ├── ESGCounter.jsx        # Animated rolling number counters
│           ├── MarketInsight.jsx     # BarChart — Mandi vs alt market
│           └── SensorHealth.jsx      # IoT signal + battery per truck
```

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | React 18 (Vite) |
| Styling | Tailwind CSS v4 + Vanilla CSS Variables |
| Animations | Framer Motion v11 |
| Charts | Recharts |
| Maps | Leaflet.js + CartoDB tiles |
| State Management | React useReducer |
| Icons | Lucide React |
| Backend | Python 3.11 — GCP Cloud Functions |
| Database | Firebase Cloud Firestore |
| Hosting | Firebase Hosting |
| Fonts | Inter (Google Fonts) |

---

## ⚡ Getting Started

### Install & Run
```bash
npm install
npm run dev
# Opens at http://localhost:5173
```

### Environment Variables
Copy `.env.example` to `.env`:
```env
VITE_GCF_URL=https://your-region-project.cloudfunctions.net/bio_analytics
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
```

### Deploy Cloud Function
```bash
cd cloud_function
gcloud functions deploy bio_analytics \
  --runtime python311 \
  --trigger-http \
  --allow-unauthenticated
```

### Build & Deploy to Firebase
```bash
npm run build
firebase deploy
```

---

## 🌐 GCP Cloud Function API

### POST /bio_analytics — Single Truck
```json
// Request
{ "crop_type": "Mango", "temp": 28.4, "hours": 3.5 }

// Response
{
  "risk_score": 68.7,
  "status": "Warning",
  "remaining_shelf_life_h": 48.2,
  "co2e_at_risk_kg": 124.5,
  "ai_confidence_pct": 91,
  "alerts": { "moisture_risk": false, "ventilation_needed": false }
}
```

### POST /bio_analytics — Batch Fleet
```json
// Request
{ "fleet": [
  { "id": "KA-TK-001", "crop_type": "Tomato", "temp": 32, "hours": 2.5 },
  { "id": "KA-MG-002", "crop_type": "Mango",  "temp": 28, "hours": 1.0 }
]}

// Response
{
  "results": [...],
  "fleet_summary": {
    "total": 2, "stable": 1, "warning": 1, "critical": 0,
    "faults": 0, "total_co2e_at_risk_kg": 186.3
  }
}
```

---

## 🏆 Google Solution Challenge Criteria

| Criterion | How Project Annapoorna addresses it |
|-----------|-------------------------------------|
| **Impact** | Targets UN SDG 12.3 directly — halving post-harvest loss in Karnataka's Rs 2,400 crore horticultural sector |
| **Innovation** | First platform to apply Q10 respiration biology to real-time logistics risk scoring in India |
| **Technical Execution** | GCP Cloud Functions + Firebase + Vertex AI-ready; production-deployable today |
| **Scalability** | Batch API for full fleet; Firebase Firestore scales to millions of shipments |
| **Sustainability** | Live CO2e tracker, UN SDG 12.3 progress bar, carbon-per-crop analysis |
| **Usability** | Multilingual (EN/KN/HI), neumorphic UI, one-tap emergency reroute for drivers |

---

## 🔮 Roadmap

- [ ] Vertex AI Integration — Replace simulated predictions with Gemini Pro calls
- [ ] WhatsApp Driver Alerts — Spoilage warnings via Firebase + Twilio
- [ ] Hardware Integration — ESP32 temperature sensors with Firebase RTDB
- [ ] Farmer Portal — Mobile-first view for smallholder farmers
- [ ] APMC Price API — Live Mandi prices from data.gov.in
- [ ] Carbon Credit Marketplace — Issue credits for CO2e prevented

---

## 📄 License

MIT License

---

*"Project Annapoorna — because every kilogram of food saved is a family fed."* 🌿
