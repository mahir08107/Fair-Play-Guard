# 🧠 The Brain of Fair-Play Guard: Logic & AI Breakdown

This document explains exactly **how** the application thinks, what instructions it gives to Google Gemini, and the math behind the scoring.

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
