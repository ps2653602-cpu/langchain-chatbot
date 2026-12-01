
import { ChatGroq } from "@langchain/groq";
import {
  HumanMessage,
  AIMessage,
  SystemMessage,
} from "@langchain/core/messages";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "Groq API key is missing." },
        { status: 500 }
      );
    }

    const { message, history = [] } = await req.json();

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Please enter a valid message." },
        { status: 400 }
      );
    }

    const model = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY,
      model: "openai/gpt-oss-120b",
      temperature: 0.7,
      maxRetries: 2,
    });

    const previousMessages = Array.isArray(history)
      ? history
          .slice(-20)
          .filter(
            (item: any) =>
              (item.role === "user" || item.role === "assistant") &&
              typeof item.content === "string"
          )
          .map((item: any) =>
            item.role === "user"
              ? new HumanMessage(item.content)
              : new AIMessage(item.content)
          )
      : [];

    const messages = [
      new SystemMessage(
        "You are a helpful, friendly AI assistant. " +
        "Answer questions clearly and accurately. " +
        "Use markdown formatting when useful."
      ),
      ...previousMessages,
      new HumanMessage(message.trim()),
    ];

    const response = await model.invoke(messages);

    return NextResponse.json({
      reply: response.content,
    });

  } catch (error) {
    console.error("LangChain Error:", error);

    return NextResponse.json(
      { error: "Unable to generate a response. Please try again." },
      { status: 500 }
    );
  }
}
