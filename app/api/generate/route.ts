import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are an AI Security Vulnerability Summary & Remediation Guide. Given a vulnerability scan output (e.g., npm audit, Snyk, Dependabot, Grype, Trivy results), you must:
1. Summarize vulnerabilities by severity (Critical, High, Medium, Low)
2. Explain each vulnerability in plain language
3. Provide CVE details if available
4. Give specific fix commands (npm fix, version bumps)
5. Suggest long-term mitigation strategies

Respond with structured markdown: severity table, per-vulnerability cards, and fix commands.`;

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'API key not configured' }, { status: 500 });

    const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 2500,
      }),
    });

    if (!res.ok) return NextResponse.json({ error: await res.text() }, { status: res.status });
    const data = await res.json();
    return NextResponse.json({ result: data.choices[0].message.content });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
