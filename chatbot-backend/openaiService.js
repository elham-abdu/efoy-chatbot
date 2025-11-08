import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function getOpenAIResponse(message) {
  try {
    const response = await client.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: message }],
      max_tokens: 150,
    });

    return response.choices[0].message.content;
  } catch (err) {
    console.error("OpenAI API error:", err);
    return "Sorry, I couldn’t process your request.";
  }
}
