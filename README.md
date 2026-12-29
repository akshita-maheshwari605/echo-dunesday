# ECHO — Intelligent Cyber Defense & Threat Intelligence Platform

**ECHO** is an interactive cyber defense platform designed to simulate, analyse and visualise cybersecurity threats across a virtual network. It brings together network intelligence, threat detection, attack prediction and coordinated defense mechanisms in a unified command centre.

The platform aims to demonstrate how intelligent security systems can identify suspicious activities, understand potential attack paths and coordinate defensive responses through an interactive environment.

---

## Project Overview

Traditional cybersecurity monitoring systems can make it difficult to understand how threats propagate across interconnected devices and how defensive actions affect an evolving attack.

ECHO addresses this challenge through an interactive cyber defense environment that combines network visualisation, threat intelligence, predictive analysis and defense coordination.

It allows users to explore simulated cyberattack scenarios, monitor network conditions, investigate security incidents and evaluate possible defensive strategies.

## Key Features

### 1. Command Centre
- Centralised dashboard for monitoring the virtual network.
- Interactive threat scenario initiation.
- Real-time visualisation of simulated network conditions.
- Monitoring of compromised devices, suspicious connections and network risk.
- Interactive defensive actions to contain simulated threats.

### 2. Network Intelligence
- Visual representation of interconnected network nodes.
- Identification of suspicious network connections.
- Network anomaly analysis.
- Monitoring of device relationships and network activity.
- Interactive network state visualisation.

### 3. Threat Intelligence
- Analysis of simulated security events and indicators.
- Evidence-based threat assessment.
- Bayesian probability-based threat confidence calculation.
- Evidence correlation using multiple independent sources.
- SHA-256 hash-based event trail integrity verification.
- Tamper-detection demonstration for sealed evidence records.

### 4. Attack Prediction
- Identification and ranking of potential attack paths.
- Dijkstra's algorithm for finding probable routes.
- Monte Carlo simulation with 500 deterministic trials.
- Estimation of potential threat propagation across network nodes.
- Interactive recalculation of attack paths based on network changes.

### 5. Defense Coordination
- Interactive defensive response mechanisms.
- Blocking of suspicious connections.
- Device isolation and threat containment.
- Simulation of adaptive attack behaviour.
- Visual feedback on defensive actions and network state changes.

### 6. Multiverse Simulator
- Exploration of alternative simulated network scenarios.
- Evaluation of different attack and defense possibilities.
- Comparison of network outcomes under different defensive decisions.

### 7. User Accounts & Authentication
- User registration and login functionality.
- Password hashing using Python's Scrypt.
- Session-based authentication.
- Secure HTTP-only session cookies.
- Logout functionality.

### 8. Incident Reports & WhatsApp Sharing
- Save investigation reports to the database.
- Retrieve previously saved reports.
- Share incident reports through WhatsApp.
- Supports WhatsApp click-to-chat functionality.
- Optional integration with the WhatsApp Cloud API for direct sending.

---

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Python, FastAPI |
| Database | SQLite |
| API | REST API |
| Authentication | Session-based authentication, Scrypt password hashing |
| Security & Integrity | SHA-256 |
| Algorithms | Dijkstra's Algorithm, Monte Carlo Simulation, Bayesian Analysis |
| Version Control | Git & GitHub |

---

## Project Structure

```text
ECHO/
│
├── backend/
│   ├── main.py
│   ├── account.js
│   └── ECHO-project-report.pdf
│
├── site/
│   ├── index.html
│   ├── command-centre.html
│   ├── network-intelligence.html
│   ├── threat-intelligence.html
│   ├── attack-prediction.html
│   ├── defense-coordination.html
│   ├── multiverse-simulator.html
│   ├── incident-timeline.html
│   ├── security-performance.html
│   │
│   ├── css/
│   ├── js/
│   └── assets/
│
├── requirements.txt
└── README.md
```

---

## Getting Started

Follow these steps to run ECHO locally.

### Prerequisites

Make sure you have installed:

- Python 3.10 or above
- pip (Python package manager)
- VS Code or any suitable code editor
- A modern web browser

### 1. Clone the Repository

```bash
git clone https://github.com/akshita-maheshwari605/echo-dunesday.git
```

### 2. Navigate to the Project Directory

```bash
cd echo-dunesday
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Start the Backend Server

```bash
python -m uvicorn main:app --app-dir backend --port 8000
```

### 5. Open ECHO

Visit the following URL in your browser:

```text
http://localhost:8000
```

**Important:** Run the application through the FastAPI server rather than opening the HTML files directly with VS Code Live Server. The backend is required for account functionality and report management.

### 6. Explore API Documentation

FastAPI automatically provides interactive API documentation.

Open:

```text
http://localhost:8000/docs
```

---

## Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/signup` | Register a new user |
| POST | `/api/login` | Authenticate a user |
| POST | `/api/logout` | End the current session |
| GET | `/api/me` | Retrieve current user information |
| POST | `/api/share` | Save and share an incident report |
| GET | `/api/reports` | Retrieve saved reports |

The backend uses SQLite to maintain user accounts, sessions and saved incident reports.

---

## What Makes ECHO Different?

- **Unified Cyber Defense Environment:** Combines multiple cybersecurity capabilities within one interactive platform.
- **Predictive Threat Analysis:** Uses graph algorithms and Monte Carlo simulation to explore potential attack propagation.
- **Evidence-Based Intelligence:** Correlates independent evidence sources to assess simulated threats.
- **Tamper-Evident Records:** Uses SHA-256 hashing to demonstrate the integrity of sealed event trails.
- **Adaptive Attack Simulation:** Demonstrates how simulated threats can adapt when defensive actions are taken.
- **Interactive Defense Coordination:** Allows users to experiment with blocking, isolation and containment strategies.

---

## Potential Applications

ECHO can serve as an interactive learning and demonstration platform for:

- Cybersecurity students and learners.
- Network security enthusiasts.
- Security operations and threat analysis education.
- Understanding attack propagation and defensive strategies.
- Demonstrating security monitoring and incident investigation workflows.

---

## Project Scope & Limitations

ECHO currently operates primarily in a controlled simulation environment.

- Network nodes, attack scenarios and threat propagation are simulated.
- The platform does not scan or interact with real-world networks.
- Threat intelligence and attack predictions use synthetic data and predefined simulation logic.
- SHA-256 hashing demonstrates tamper detection of sealed event records but does not independently establish the authenticity of the original evidence.
- WhatsApp direct sending requires optional Meta WhatsApp Cloud API credentials. Without them, the platform uses click-to-chat functionality.

---

## Future Scope

Potential improvements include:

- Integration with real-time network monitoring sources.
- Machine learning-based anomaly detection.
- Integration with external threat intelligence feeds.
- Advanced role-based access control.
- Persistent incident history and audit trails.
- Enhanced security analytics and reporting.
- Integration with additional security monitoring tools.

---

## Author & Project Information

**Project Name:** ECHO — Intelligent Cyber Defense & Threat Intelligence Platform

**Category:** Cybersecurity | Network Intelligence | Threat Analysis

**Project Type:** Full-Stack Web Application

---

*ECHO — Observe. Predict. Defend.*
