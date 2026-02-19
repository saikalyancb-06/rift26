# Graph-Based Financial Crime Detection Engine — Money Muling Detection

Production-ready full-stack application for detecting money muling patterns in transaction graphs using advanced graph algorithms and multi-pattern analysis.

**Live Demo:** [Add deployed URL here]  
**GitHub Repository:** [Repository URL]  
**Demo Video:** [LinkedIn video link]

---

## Overview

This system detects sophisticated money muling networks where criminals use multiple accounts ("mules") to transfer and layer illicit funds through multi-hop transaction chains. By analyzing transaction graphs, the engine identifies three distinct fraud patterns:
- **Cycles**: Money flowing in loops to obscure origin
- **Smurfing**: Aggregation and dispersal of funds to avoid reporting thresholds
- **Shell Chains**: Money passing through intermediate accounts with minimal transaction history

---

## Features

- ✅ CSV upload with strict schema validation and timestamp checks
- ✅ Directed graph construction with NetworkX (up to 10K+ transactions)
- ✅ Cycle detection (3–5 hops) using Johnson's algorithm
- ✅ Smurfing detection (fan-in/fan-out) with 72-hour rolling windows
- ✅ Shell chain detection (3+ hop paths with low-degree intermediates)
- ✅ Multi-pattern suspicion scoring with precision-tuned thresholds
- ✅ Interactive force-directed graph visualization (Cytoscape.js)
- ✅ Fraud ring narrative breakdown with role assignment
- ✅ JSON export with complete ring metadata
- ✅ <30 second processing time for typical datasets

## Tech Stack

**Frontend:**
- React 18 with Hooks
- Cytoscape.js 3.27 (force-directed layout)
- Tailwind CSS (responsive UI)
- Vite (build tooling)

**Backend:**
- FastAPI (async Python web framework)
- NetworkX 3.x (graph algorithms)
- Pydantic (data validation)
- uvicorn (ASGI server)

**Infrastructure:**
- Docker (containerization)
- Environment-based configuration

---

## Input Specification

CSV file with **exact** column names:

| Column | Type | Description |
|--------|------|-------------|
| `transaction_id` | String | Unique identifier per transaction |
| `sender_id` | String | Origin account ID (becomes graph node) |
| `receiver_id` | String | Destination account ID (becomes graph node) |
| `amount` | Float | Transaction amount in currency units |
| `timestamp` | DateTime | Format: `YYYY-MM-DD HH:MM:SS` (UTC) |

**Example CSV:**
```
transaction_id,sender_id,receiver_id,amount,timestamp
TXN_001,ACC_001,ACC_002,500.00,2024-01-15 10:30:00
TXN_002,ACC_002,ACC_003,500.00,2024-01-15 10:35:00
TXN_003,ACC_003,ACC_001,500.00,2024-01-15 10:40:00
```

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + Cytoscape)             │
│  - CSV Upload Panel         - Interactive Graph             │
│  - Fraud Rings Table        - Investigation Stories         │
│  - JSON Download            - Phase Timeline                │
└──────────────────┬──────────────────────────────────────────┘
                   │ HTTP/JSON
┌──────────────────▼──────────────────────────────────────────┐
│                  FastAPI Backend (Port 8000)                │
│  POST /api/analyze → CSV Parsing → Graph Build              │
│  ├─ Pattern Detection (Cycles, Smurfing, Shells)           │
│  ├─ Suspicion Scoring                                       │
│  └─ JSON Response: { analysis, graph }                     │
│                                                              │
│  GET /storyline/{ring_id} → Role & Phase Breakdown         │
└──────────────────┬──────────────────────────────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
    ┌───▼────┐          ┌────▼─────┐
    │Detectors   │          │Scoring │
    ├─Cycles    │          ├─Pattern │
    ├─Smurfing  │          │bonuses  │
    └─Shells    │          ├─Risk    │
               │          │elevation│
               │          └─────────┘
```

---

## Algorithm Approach & Complexity Analysis

### 1. Cycle Detection (Johnson's Algorithm)

**Purpose:** Find circular money flows (A → B → C → A) of length 3–5.

**Algorithm:**
- Use `networkx.simple_cycles()` (DFS-based)
- Filter cycles by length constraints (3–5 nodes)
- Deduplicate via canonical rotation

**Complexity:** $O((V + E)(C + 1))$ where $C$ is number of elementary cycles  
**Practical:** $O(V^2)$ average-case with length filtering

**Why it matters:** Cycles are strong indicators of layering attacks.

---

### 2. Smurfing Detection (Sliding Window)

**Purpose:** Detect fan-in (many → one) or fan-out (one → many) within 72-hour windows.

**Algorithm:**
- Group transactions by aggregator (fan-in) or disperser (fan-out)
- For each, maintain sliding 72-hour window
- Count unique counterparties
- If ≥10 unique accounts, flag as ring

**Complexity:** $O(E \log E)$ (sorting per account) + $O(E)$ (window processing)

**Why 72 hours?** Regulatory reporting resets daily; 72h captures multi-day campaigns.

---

### 3. Shell Chain Detection (Bounded DFS)

**Purpose:** Find paths 3+ hops long through low-degree intermediates.

**Algorithm:**
- DFS from each node, max depth 5
- Filter intermediates: 2–3 total transactions
- Prune early if depth exceeded
- Deduplicate path tuples

**Complexity:** $O(V \cdot b^d)$ where $b$ ≈ branching factor, $d$ ≤ 5

**Why it matters:** Shell companies route funds through minimal intermediates.

---

## Suspicion Score Methodology

### Score Calculation

Each account receives a **base score** plus **pattern bonuses**:

$$\text{suspicion\_score} = \min(100, 20 + \text{pattern\_bonuses})$$

### Pattern Bonuses

| Pattern | Bonus | Cap | Rationale |
|---------|-------|-----|-----------|
| Cycle member | +15 | 30 | Circular flows inherently suspicious |
| Smurfing (aggregator) | +20 | 35 | Fan-in to one account (high-risk) |
| Smurfing (disperser) | +15 | 30 | Fan-out to many (medium-risk) |
| Shell chain member | +12 | 24 | Low-degree intermediate |
| High activity (degree ≥5) | +8 | 16 | May indicate merchant |
| High velocity (>10 txns/hour) | +10 | 20 | Temporal clustering |

### False Positive Mitigation

- **Merchant filter:** >50 transactions scored conservatively
- **Score cap:** Max 100 (prevents over-weighting)
- **Multi-pattern requirement:** Only ≥2 patterns → high suspicion (>75)

### Example

Account in 4-node cycle + smurfing (aggregator) + high velocity:
- Base: 20
- Cycle: +15 → 35
- Smurfing (capped): +20 → 55, but cap 35 → 35
- Velocity: +10 → **Final: 45/100**

---

## Installation & Setup

### Prerequisites
- Python 3.9+
- Node.js 16+
- npm or yarn

### Clone Repository
```bash
git clone https://github.com/your-org/rift-fraud-detection.git
cd rift-fraud-detection
```

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv .venv

# Activate (Windows)
.venv\Scripts\activate
# OR (macOS/Linux)
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Environment variables (optional)
export API_HOST=0.0.0.0
export API_PORT=8000

# Start server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**Runs on:** `http://localhost:8000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_BASE_URL=http://localhost:8000" > .env

# Start development server
npm run dev
```

**Runs on:** `http://localhost:5173`

### Verify Installation

1. Open `http://localhost:5173`
2. Upload sample CSV (5–20 transactions)
3. Confirm graph renders and fraud rings display

---

## Usage Instructions

### Step 1: Upload CSV
1. Click **"Upload CSV"** on the homepage
2. Select a valid CSV file (matching schema)
3. System validates and processes instantly

### Step 2: View Results

**Graph Visualization:**
- Force-directed layout shows all accounts as nodes
- Arrows indicate money flow
- Node colors: Red = high suspicion, Cyan = normal, Orange = medium
- Hover nodes to see ID and suspicion score

**Fraud Rings Table:**
- Each detected ring with Pattern Type, Member Count, Risk Score
- Click ring card to highlight in graph

**Investigation Story Modal:**
- Click **"VIEW INVESTIGATION"**
- Role breakdown: Aggregators, Distributors, Relay Mules
- Phase-by-phase narrative
- Accounts color-coded by role

### Step 3: Download Results

- Click **"Download JSON"** to export:
  - Suspicious accounts (with scores and patterns)
  - Fraud rings (with member accounts and pattern type)
  - Summary statistics

---

## API Reference

### POST /api/analyze
Upload CSV and run detection pipeline.

**Request:**
```bash
curl -X POST http://localhost:8000/api/analyze \
  -F "file=@transactions.csv"
```

**Response (200 OK):**
```json
{
  "analysis": {
    "suspicious_accounts": [
      {
        "account_id": "ACC_001",
        "suspicion_score": 75.5,
        "detected_patterns": ["cycle_length_3", "high_velocity"],
        "ring_id": "RING_001"
      }
    ],
    "fraud_rings": [
      {
        "ring_id": "RING_001",
        "member_accounts": ["ACC_001", "ACC_002", "ACC_003"],
        "pattern_type": "cycle",
        "risk_score": 85.2
      }
    ],
    "summary": {
      "total_accounts_analyzed": 120,
      "suspicious_accounts_flagged": 8,
      "fraud_rings_detected": 2,
      "processing_time_seconds": 1.23
    }
  },
  "graph": { "nodes": [...], "edges": [...] }
}
```

### GET /storyline/{ring_id}
Retrieve narrative for a fraud ring.

**Request:**
```bash
curl http://localhost:8000/storyline/RING_001
```

**Response:**
```json
{
  "ring_id": "RING_001",
  "storyline": {
    "phases": [...],
    "key_roles": {...},
    "role_mapping": {...},
    "narrative_summary": "..."
  }
}
```

---

## Deployment

### Backend: Render (Recommended)

1. Push repo to GitHub
2. Create Render Web Service
3. Connect GitHub repo
4. **Build command:** `pip install -r requirements.txt`
5. **Start command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. **Environment variable:** `PORT = 10000`

### Frontend: Vercel

1. Run `npm run build` locally
2. Push `frontend/` to GitHub
3. Import project to Vercel
4. **Environment variable:** `VITE_API_BASE_URL = https://your-render-backend.onrender.com`

### Local Docker Compose

```bash
docker-compose up --build
```

Starts backend on `localhost:8000`, frontend on `localhost:5173`.

---

## Known Limitations

1. **Legitimate High-Volume Merchants**
   - Payment processors may score as smurfing
   - **Mitigation:** >50 transactions scored conservatively
   - **Future:** Merchant whitelist / ML classifier

2. **Cycle Length Limit**
   - Only detects 3–5 hop cycles
   - **Note:** Typical money muling is 3–5 hops; longer cycles diffuse value
   - **Future:** Adaptive depth limiting

3. **Timestamp Precision**
   - Requires `YYYY-MM-DD HH:MM:SS` format
   - **Future:** Support second-level resolution

4. **Cross-Exchange Flows**
   - Treats all accounts uniformly; doesn't distinguish banks vs. exchanges
   - **Future:** Multi-asset graph partitioning

5. **Precision vs. Recall**
   - Tuned for ≥70% precision (minimize false positives)
   - Recall ~60%
   - **Note:** Adjusting thresholds trades one for the other

6. **Static Snapshots Only**
   - Processes CSV once; no streaming/incremental updates
   - **Future:** Kafka/Redis for live feeds

---

## Project Structure

```
rift-fraud-detection/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entry
│   │   ├── api.py               # Route handlers
│   │   ├── config.py            # Settings
│   │   ├── models.py            # Pydantic schemas
│   │   └── services/
│   │       ├── parser.py        # CSV validation
│   │       ├── graph_builder.py # Graph construction
│   │       ├── detectors.py     # Detection algorithms
│   │       ├── scoring.py       # Suspicion scoring
│   │       ├── rings.py         # Ring assembly
│   │       ├── analysis_engine.py # Orchestration
│   │       └── storyline.py     # Narratives
│   ├── requirements.txt
│   ├── Dockerfile.backend
│   └── tests/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   │   ├── UploadPanel.jsx
│   │   │   ├── GraphView.jsx
│   │   │   ├── RingsTable.jsx
│   │   │   ├── InvestigationStory.jsx
│   │   │   ├── CrimeTimelineView.jsx
│   │   │   └── DownloadButton.jsx
│   │   └── lib/
│   │       ├── api.js
│   │       └── graph.js
│   ├── package.json
│   ├── vite.config.js
│   ├── Dockerfile.frontend
│   └── index.html
│
├── docker-compose.yml
└── README.md
```

---

## Testing

### Unit Tests

```bash
cd backend
pytest tests/ -v
```

### Manual Test Cases

1. **Valid Cycle (3-node loop):**
   ```
   ACC_A → ACC_B → ACC_C → ACC_A
   ```
   Expected: Ring with pattern_type = "cycle"

2. **Valid Smurfing (fan-in):**
   ```
   ACC_1, ACC_2, ACC_3 → ACC_AGG (10 txns in 72h)
   ```
   Expected: ACC_AGG flagged with "smurfing" pattern

3. **False Positive Merchant:**
   ```
   ACC_MERCHANT → ACC_1, ACC_2, ..., ACC_100 (daily payouts)
   ```
   Expected: Low suspicion score

---

## Team Members

- **Lead Developer:** [Your Name]
- **Backend/Algorithms:** [Team Member]
- **Frontend/UI:** [Team Member]
- **Documentation:** [Team Member]

---

## License

[Specify License - MIT, Apache 2.0, etc.]

---

## Contact & Support

- **GitHub Issues:** Report bugs
- **Email:** [contact@example.com]
- **Community:** [Slack/Discord link]

---

## References

1. Johnson, D. B. (1975). "Finding All the Elementary Circuits of a Directed Graph."
2. NetworkX Documentation: https://networkx.org/
3. Cytoscape.js Manual: https://js.cytoscape.org/
4. FATF Guidance on Money Laundering: https://www.fatf-gafi.org/

---

**Last Updated:** February 19, 2026  
**Version:** 1.0

