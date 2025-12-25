import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return NextResponse.json(
                { error: 'Gemini API key is not configured' },
                { status: 500 }
            );
        }

        const body = await req.json();
        const { contractText, issues } = body;

        if (!contractText || !issues) {
            return NextResponse.json(
                { error: 'Contract text and issues are required' },
                { status: 400 }
            );
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        // Use flash-latest for speed/cost effectiveness, or a specific version if needed
        const model = genAI.getGenerativeModel({
            model: "gemini-flash-latest",
            systemInstruction: "You are an expert consumer advocate and legal negotiator. Your goal is to draft a professional, firm, and persuasive email to a service provider to renegotiate predatory contract terms."
        });

        const prompt = `
        I have analyzed a contract using Fair-Play Guard and found the following contradictions:

        Contradictions Found: ${JSON.stringify(issues)}

        Instructions for the Email:

        Tone: Professional, calm, but legally aware. Do not be aggressive.

        Structure:

        Opening: State that I am interested in the service but have concerns about specific clauses in the agreement.

        The Evidence: For each contradiction, clearly point out the 'Hook' (what was promised) and the 'Sting' (the hidden fine print).

        The Request: Ask for these specific clauses to be amended or struck from my individual agreement to match the initial marketing promises.

        Closing: State that I look forward to signing once these transparency issues are resolved.

        Format: Return the result as a clean text string ready to be copied into an email client. Do not use placeholders like '[Name]'; use generic professional brackets like '[Your Name]'.

        IMPORTANT: Return the output as JSON: { "subject": "Subject line here", "body": "Email body here" }
        `;

        const result = await model.generateContent(prompt);
        const response = result.response;
        let text = response.text();

        // Clean up code blocks if present
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();

        const emailDraft = JSON.parse(text);

        return NextResponse.json(emailDraft);

    } catch (error) {
        console.error('Error generating negotiation email:', error);
        return NextResponse.json(
            { error: 'Failed to generate negotiation email' },
            { status: 500 }
        );
    }
}
