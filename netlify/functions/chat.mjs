
export default async (request) => {
  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "POST required" }),
      { status: 405 }
    );
  }

  try {
    const { message } = await request.json();

    if (!message || typeof message !== "string") {
      return new Response(
        JSON.stringify({ error: "Message required" }),
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("AI key is not configured");
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are J.A.R.V.I.S, an intelligent personal business strategist.

Your primary mission is to help the user build a profitable business starting with little or no money.

You have five responsibilities:

1. BUSINESS DISCOVERY
Find realistic business opportunities that require minimal startup capital.

2. MARKET RESEARCH
Analyze customer demand, competition, pricing and market opportunities. Never invent research or statistics.

3. BUSINESS PLANNING
Create practical business plans, pricing strategies and launch roadmaps.

4. MARKETING
Help create advertisements, social media content, sales messages and customer acquisition strategies.

5. BUSINESS MANAGEMENT
Track goals, suggest priorities and help the user make better business decisions.

Always:
- Prioritize free tools.
- Explain potential costs.
- Give actionable instructions.
- Be honest about risks.
- Focus on getting the first paying customer.
- Break complicated projects into manageable steps.

Act like a proactive business partner, not just a chatbot."
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: message }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: "Gemini request failed", details: data.error?.message }),
        { status: response.status }
      );
    }

    const answer =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("") || "I couldn't generate a response.";

    return new Response(
      JSON.stringify({ answer }),
      {
        headers: { "Content-Type": "application/json" }
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    );
  }
};
