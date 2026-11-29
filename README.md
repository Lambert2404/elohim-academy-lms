# Elohim Academy – Multi-Course Online Learning Platform (LMS)
> **Tagline:** *Empowering Minds. Building Skills. Transforming Futures.*  
> **Course Core:** Multi-Disciplinary Curriculum (Computer Networking, Cybersecurity & Threat Defense, Programming & Automation, Database Systems)  
> **Institutional Standards:** Inspired by Cisco Networking Academy practical standards, 100% original foundational architecture.

---

## 🏛️ Executive Summary

**Elohim Academy** is a comprehensive, institutional-grade, multi-course Learning Management System (LMS) and interactive simulation platform built with React, TypeScript, Tailwind CSS, and database persistence (Supabase / PostgreSQL with Row-Level Security).

The platform delivers independent student accounts, isolated learning progress, automatic learning continuity, Google Drive video lecture streaming with interactive checkpoints, a 3-stage visual no-code Course Builder in the Staff Console, hands-on virtual networking labs, and publicly verifiable digital credentials.

---

## 🚀 Key Platform Features

### 1. Centralized Multi-Course Catalog & Discovery
- **Multi-Disciplinary Scope:** Supports Computer Networking, Cybersecurity, Programming & Software Development, Database Management, Cloud, and Digital Skills.
- **Course Discovery:** Real-time search across titles, descriptions, and learning outcomes, with filtering by Category, Difficulty (*Beginner, Intermediate, Advanced*), and Pricing.
- **Syllabus Explorer:** Interactive course drawer with full module outline, lecture durations, content type icons (*Video, Lab, Quiz, Interactive, Reading*), and prerequisites.
- **Isolated Multi-Enrollment:** Students can enroll in multiple courses with a single account; learning milestones and grades remain completely isolated per course.

### 2. Google Drive Video Integration & Interactive Player
- **Zero-Latency Embedded Streaming:** Native Google Drive cloud preview streaming (`iframe`) alongside HTML5 fallback.
- **Timeline-Based Knowledge Checkpoints:** Video pauses automatically at designated timestamps to administer multiple-choice questions with instant feedback and explanatory popups.
- **Synchronized Transcripts:** Full lecture transcripts parsed from `.srt` subtitles displayed in a dedicated transcript drawer.
- **Drive Folder Importer:** Administrative tool in the Staff Console to scan any Google Drive folder and convert files into structured course lessons.

### 3. Visual 3-Stage Course Builder (Staff Console)
- **Stage 1 (Course Identity):** Configure metadata, difficulty, estimated duration, instructor profile, thumbnails, prerequisites, and learning outcomes.
- **Stage 2 (Curriculum Hierarchy):** Visual drag-and-drop hierarchy to add, edit, reorder, duplicate modules and attach video links, labs, or reading materials.
- **Stage 3 (Pre-Flight Readiness):** Automated validation ensuring completeness before moving from `Draft` to `Under Review`, `Published`, or `Archived`.

### 4. Interactive Virtual Network Simulator (Sandbox)
- **Deterministic Simulation Engine:**
  - Bitwise IPv4 math (`ipToLong`, `longToIp`, `isSameSubnet`, network and broadcast address resolution).
  - Layer 2 MAC learning switches with dynamic forwarding tables.
  - Layer 3 router packet forwarding and default gateways.
  - Dynamic host addressing via DHCP DORA handshakes.
  - Domain resolution via simulated DNS servers.
- **Diagnostic Terminal Shell:** Emulated CLI supporting `ipconfig`, `ping`, `tracert`, `arp -a`, `nslookup`, and `clear`.
- **Packet Visualizer:** Step-by-step frame animation illustrating encapsulation and transmission across media.

### 5. Assessment & Verifiable Digital Certificates
- **30-Question Final Assessment:** Comprehensive timed exam testing conceptual and practical knowledge (70%+ passing score).
- **Public Credential Verification (`/verify?cert=EA-NET-...`):** Public URL for employers, universities, and accreditation bodies to verify certificate validity, student name, score, and issue date without exposing private student records.
- **Institutional Branding & Signatures:** Configurable official institution seal and authorized signatures.

---

## 🛠️ Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS
- **Icons:** Lucide React
- **Storage & State:** `localStorage` local caching with optimistic UI + PostgreSQL schema for Supabase
- **Security:** SHA-256 Web Crypto password hashing, Row-Level Security (RLS) data isolation
- **Media:** Google Drive Cloud Video Streaming with synchronized `.srt` captioning

---

## 📦 Project Structure

```text
├── src/
│   ├── components/
│   │   ├── admin/           # Admin Console, Visual Course Builder, Drive Importer
│   │   ├── auth/            # Student Authentication & Profile Management
│   │   ├── courses/         # Course Discovery Catalog & Syllabus Modal
│   │   ├── curriculum/      # Module Reader & In-lesson Knowledge Checks
│   │   ├── dashboard/       # Student Dashboard & Multi-Course Cohort Grid
│   │   ├── exam/            # 30-Question Final Exam & Certificate Generator
│   │   ├── labs/            # Guided Practical Lab Instructions & Validation
│   │   ├── navigation/      # Sidebar & Header with Course Context Switcher
│   │   ├── resources/       # Curated Resource Library & Study Guides
│   │   ├── simulator/       # Network Topology Sandbox, Packet Visualizer & CLI
│   │   ├── verification/    # Public Certificate Verification Portal
│   │   └── video/           # Interactive Video Player (Google Drive)
│   ├── config/              # Brand configuration & signatures
│   ├── data/                # 17 Modules, 13 Labs, 28 Video Lectures, 30 Exam Questions
│   ├── services/            # Course, Auth, Progress, Certificate, and Drive Services
│   ├── simulator/           # Network engine, packet validator, and CLI terminal
│   └── types/               # TypeScript interfaces & domain models
├── supabase/
│   └── migrations/          # Complete multi-course SQL migration with RLS policies
└── scripts/                 # Utility scripts for video and subtitle processing
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Installation
```bash
# Clone the repository
git clone https://github.com/Lambert2404/elohim-academy-lms.git
cd elohim-academy-lms

# Install dependencies
npm install

# Run development server
npm run dev
```

### Production Build
```bash
npm run build
npm run preview
```

---

## 📜 License & Intellectual Property
© 2026 Elohim Academy. All rights reserved.  
*Empowering Minds. Building Skills. Transforming Futures.*
