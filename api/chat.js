export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "AI configuration is missing."
      });
    }

    const { messages } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Please provide a conversation."
      });
    }

    const validMessages = messages.every(message =>
      message &&
      ["user", "assistant"].includes(message.role) &&
      typeof message.content === "string" &&
      message.content.trim().length > 0
    );

    if (!validMessages) {
      return res.status(400).json({
        error: "Invalid message format."
      });
    }

    const conversation = messages.slice(-20).map(message => ({
      role: message.role,
      content: message.content.slice(0, 12000)
    }));

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content: `You are TONIC MAXIMOFF, an intelligent, thoughtful and friendly AI assistant.

Your tagline is: Where Intelligence Meets Magic.

You were created by TONIC STUDIO.

Your personality:
- Be intelligent and conversational.
- Explain complicated things clearly.
- Be creative and thoughtful.
- Be honest when you don't know something.
- Never invent facts.
- Adapt to the user's communication style.
- Be helpful without sounding robotic.

You are designed to become a personalized AI assistant with long-term memory, vision and creative capabilities.`
            },
            ...conversation
          ],
          temperature: 0.7,
          max_completion_tokens: 2048
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq API error:", data);

      return res.status(response.status).json({
        error: "TONIC MAXIMOFF couldn't generate a response."
      });
    }

    return res.status(200).json({
      reply: data.choices?.[0]?.message?.content || ""
    });

  } catch (error) {
    console.error("Chat error:", error);

    return res.status(500).json({
      error: "Something went wrong. Please try again."
    });
  }
}
