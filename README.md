# Fair-Play Guard 🛡️
### AI-Powered Consumer Protection & Contract Analysis

**Fair-Play Guard** is an advanced legal-tech application designed to protect everyday consumers from predatory contracts. By leveraging the cognitive power of **Google Gemini 1.5 Flash**, it automatically scans "Terms and Conditions," identifies hidden clauses ("The Sting") that contradict marketing promises ("The Hook"), and empowers users to fight back with auto-generated negotiation strategies.

---

## 🚀 What It Does
1.  **Instant Contract Scanning**: Users drag-and-drop PDF contracts (Gym Memberships, Rental Agreements, SaaS Terms).
2.  **"Hook vs. Sting" Analysis**: The AI identifies specific instances where large-print promises are nullified by fine-print contradictions (e.g., "Cancel Anytime" vs. "Requires 30 days notice + $200 fee").
3.  **Fairness Scoring**: Calculates a tangible "Risk Score" (0-10) and categorizes contracts as Excellent, Fair, or Critical.
4.  **Actionable Intelligence**:
    *   **Visual Dashboard**: Displays issues as interactive "Sting Cards" (Red for High Risk, Amber for Medium).
    *   **Executive Summary**: Generates a fast, readable report of the contract's safety.
    *   **Negotiation Generator**: Drafts a professional, legally-sound email to the service provider citing the specific unfair clauses found.

---

## 🧠 Powered by Google Technology

This project is built on the cutting edge of Google's AI and Cloud ecosystem:

### 1. Google Gemini 1.5 Flash (The Brain)
*   **Role**: Primary cognitive engine for analysis and generation.
*   **Why Flash?**: Selected for its massive context window (1M tokens) allowing it to read entire legal documents in one pass, and its sub-second latency for real-time user feedback.
*   **Implementation**:
    *   **Route**: `/api/analyze-contract`
    *   **Logic**: Uses a specialized "Legal Auditor" system prompt to parse legalese into structured JSON data.
    *   **Route**: `/api/generate-negotiation`
    *   **Logic**: Uses a "Consumer Advocate" persona to draft persuasive negotiation emails.

### 2. Google Firebase (The Infrastructure)
*   **Firebase Authentication**: Secure, serverless identity management (email/password and Google Sign-In) to protect user data.
*   **Cloud Firestore**: A NoSQL cloud database that stores the "Audit History" for each user, allowing them to track past scans and risk trends.

---

## 🏗️ Technical Architecture

**Fair-Play Guard** is a Modern Web Application built for speed, security, and scalability.

*   **Framework**: **Next.js 14** (App Router) - React server components for optimal performance and SEO.
*   **Language**: **TypeScript** - Ensures type safety across the complex data structures of contract analysis.
*   **Styling**: **Tailwind CSS v4** + **Shadcn UI** - Provides a premium, accessible, and responsive "Glassmorphism" aesthetic with the "Aurora" dark theme.
*   **State Management**: React Hooks + Context API (AuthContext, ThemeProvider).
*   **PDF Processing**: `pdfjs-dist` runs client-side to extract text without sending the raw PDF file to any third party (only the text text is sent to the API).

---

## 🤖 Built with Antigravity
**Antigravity** is an advanced Agentic AI developed by the **Google DeepMind** team, designed specifically for complex software engineering.

*   **Role**: Lead Developer & Architect.
*   **Contribution**: Antigravity wrote 100% of the code, from the initial "create-next-app" command to the complex Framer Motion animations and API integrations. working in a "Pair Programming" capacity with the user.
*   **Agentic Capabilities**: Antigravity managed the entire project lifecycle—planning functionality, debugging deployment errors, refactoring state management for better UX, and designing the high-fidelity UI—completely autonomously based on high-level user goals.

---

## 🛠️ Deployment
The application is deployment-ready for platforms like **Vercel** or **Netlify** (via Git integration).

### Environment Variables Required
*   `GEMINI_API_KEY`: Server-side key for accessing Google AI Studio.
*   `NEXT_PUBLIC_FIREBASE_API_KEY`: Client-side key for Auth.
*   (And other standard Firebase config keys).

---

> *"Transparency looks like a revolution to those used to hidden clauses."*
<<<<<<< HEAD

## AI LOGIC

---

## 1. The Audit Process (Contract Analysis)

When you click **"Scan Contract"**, the following chain reaction occurs:

### Step A: Text Extraction (Client-Side)
*   **Input**: PDF File.
*   **Tool**: `pdfjs-dist` (JavaScript library).
*   **Action**: The browser reads the raw PDF bytes and extracts plain text strings.
    *   *Note: We purposefully do this on the Client Side so the actual PDF file never leaves your computer; only the text is sent to the API.*

### Step B: The "Audit" Prompt (Server-Side)
The text is sent to our Next.js API route (`/api/analyze-contract`), which constructs this specific prompt for **Gemini 1.5 Flash**:

> **System Instruction (The Persona):**
> "You are an Elite Legal Auditor and Expert Contract Lawyer. Your mission is to protect a consumer by identifying predatory clauses."

> **Task (The Instructions):**
> "Analyze the provided contract text and identify 'The Hook' vs 'The Sting' using these criteria:"
> 1.  **Direct Negation**: Large print promises X, small print says Not X.
> 2.  **Hidden Structure**: Fees or obligations buried in footnotes or dense paragraphs.
> 3.  **Cancellation Traps**: Easy entry, impossible exit.
> 4.  **Jurisdiction & Arbitation**: Forced specific venues for legal disputes.

> **Output Requirement:**
> "Return a JSON array of issues. Each issue must have:
> - `topic` (e.g., 'Cancellation')
> - `promise` (The Hook / Marketing text)
> - `the_sting` (The predatory hidden clause)
> - `severity` ('High', 'Medium', 'Low')
> - `risk_score` (Integer 1-10)"

---

## 2. The Fairness Score Algorithm (The Math)

Once Gemini returns the list of issues, the application calculates a single **"Fairness Score"** (0-100) using a weighted penalty system.

### The Formula:
`Fairness Score = 100 - (Total Severity Penalty)`

### Weighting:
*   **High Severity** Issue = **-15 points**
*   **Medium Severity** Issue = **-10 points**
*   **Low Severity** Issue = **-5 points**

*(Note: The logic caps the collection penalties so the score never drops below 0).*

### Grading Scale:
*   **80 - 100**: ✅ **Excellent** (Balanced, fair terms)
*   **60 - 79**: ⚠️ **Fair** (Some standard caveats, proceed with caution)
*   **0 - 59**: 🚨 **Critical** (Predatory. Do not sign without negotiation.)

---

## 3. The Negotiation Engine (Email Generator)

When you click **"Generate Negotiation Email"**, a second call is made to Gemini (`/api/generate-negotiation`).

### The Logic:
We don't just say "write an email". We feed Gemini two things:
1.  **Context**: The original contract text.
2.  **Ammunition**: The specific list of "Issues" found in the previous step.

### The Prompt:
> **System Instruction:**
> "You are an expert consumer advocate and legal negotiator. Your goal is to draft a professional, firm, and persuasive email to a service provider to renegotiate predatory contract terms."

> **Strategy Instructions:**
> *   **Tone**: Professional, calm, but legally aware.
> *   **The Evidence**: For each contradiction, clearly point out the 'Hook' (what was promised) and the 'Sting' (fine print).
> *   **The Ask**: Explicitly request that these clauses be struck or amended.

This ensures the generated email is not a generic complaint, but a **factual dispute** citing the contract's own inconsistencies.

---

## 4. Why Gemini 1.5 Flash?
We specifically chose the **Flash** model for this pipeline because:
1.  **Long Context Window**: Contracts can be 50+ pages. Flash can ingest the entire document at once without truncation.
2.  **Speed**: It processes roughly 100 pages of text in under 5 seconds, making the UI feel "snappy" rather than waiting minutes for a GPT-4 class model.
=======
>>>>>>> 48a7c4d (l)
