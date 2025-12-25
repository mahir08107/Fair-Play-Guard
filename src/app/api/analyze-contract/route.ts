import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_INSTRUCTION = `**ROLE**: You are an elite Legal Auditor specializing in Consumer Protection. Your goal is to protect users by identifying "Sneaky Contradictions" in contracts.

**TASK**: Analyze the provided contract text. Look for "The Hook" (a bold promise or a right granted to the user) and "The Sting" (a hidden clause or fine print that nullifies, contradicts, or severely limits that promise).

**DETECTION CRITERIA**:
1. **Direct Negation**: "Refunds allowed" vs. "All sales are final."
2. **Hidden Fees**: "No monthly cost" vs. "Mandatory $50 maintenance fee."
3. **Cancellation Trap**: "Cancel anytime" vs. "90-day written notice required."
4. **Jurisdiction Juggling**: Claiming "Local laws apply" but then "Arbitration in a foreign country required."

**OUTPUT FORMAT**: Respond ONLY in a valid JSON array of objects. Do not include any markdown formatting or extra text. Use this schema:
[{
  "severity": "high" | "medium",
  "topic": "Refunds" | "Cancellation" | "Privacy" | "Liability" | "Fees" | "Terms",
  "promise": "The bold claim found in the document",
  "the_sting": "The contradictory fine print found elsewhere",
  "explanation": "Simple explanation for a 1st-year student on why this is a trap.",
  "risk_score": 1-10
}]

If no contradictions are found, return an empty array: []`;

export async function POST(request: NextRequest) {
    try {
        const { contractText } = await request.json();

        if (!contractText || typeof contractText !== 'string') {
            return NextResponse.json(
                { error: 'Contract text is required' },
                { status: 400 }
            );
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: 'Gemini API key not configured' },
                { status: 500 }
            );
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: 'gemini-flash-latest',
            systemInstruction: SYSTEM_INSTRUCTION,
        });

        const result = await model.generateContent(contractText);
        const response = result.response;
        const text = response.text();

        // Parse the JSON response
        let issues;
        try {
            // Clean up the response in case it has markdown code blocks
            const cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            issues = JSON.parse(cleanedText);
        } catch {
            console.error('Failed to parse Gemini response:', text);
            issues = [];
        }

        // Calculate fairness score (100 - weighted average of risk scores)
        const totalRiskScore = issues.reduce((sum: number, issue: { risk_score: number }) => sum + issue.risk_score, 0);
        const avgRisk = issues.length > 0 ? totalRiskScore / issues.length : 0;
        const fairnessScore = Math.max(0, Math.round(100 - (avgRisk * 10)));

        // Determine risk level
        let riskLevel: 'low' | 'medium' | 'high' = 'low';
        if (fairnessScore < 40) riskLevel = 'high';
        else if (fairnessScore < 70) riskLevel = 'medium';

        return NextResponse.json({
            issues,
            fairnessScore,
            riskLevel,
            analyzedAt: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Analysis error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json(
            { error: `Failed to analyze contract: ${errorMessage}` },
            { status: 500 }
        );
    }
}
