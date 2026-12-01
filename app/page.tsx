
"use client";

import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import {
  Send,
  Bot,
  User,
  Plus,
  MessageSquare,
  Trash2,
} from "lucide-react";

interface Chat {
  role: "user" | "assistant";
  content: string;
}

export default function Home() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [chats, setChats] = useState<Chat[]>([]);
  const [mounted, setMounted] = useState(false);

  // Load chat history
  useEffect(() => {
    const savedChats = localStorage.getItem("chat-history");

    if (savedChats) {
      try {
        setChats(JSON.parse(savedChats));
      } catch {
        localStorage.removeItem("chat-history");
      }
    }

    setMounted(true);
  }, []);

  // Save chat history
  useEffect(() => {
    if (mounted) {
      localStorage.setItem(
        "chat-history",
        JSON.stringify(chats)
      );
    }
  }, [chats, mounted]);

  // Send message to real AI
  const sendMessage = async () => {
    if (!message.trim() || loading) return;

    const userMessage = message.trim();
    const previousChats = chats;

    setMessage("");
    setLoading(true);

    setChats((prev) => [
      ...prev,
      { role: "user", content: userMessage },
    ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          history: previousChats,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      const aiReply =
        typeof data.reply === "string"
          ? data.reply
          : JSON.stringify(data.reply);

      setChats((prev) => [
        ...prev,
        {
          role: "assistant",
          content: aiReply,
        },
      ]);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Unable to connect to AI.";

      setChats((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ ${errorMessage}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Start new conversation
  const newChat = () => {
    setChats([]);
    setMessage("");
    localStorage.removeItem("chat-history");
  };

  // Clear all history
  const clearHistory = () => {
    if (window.confirm("Delete all chat history?")) {
      newChat();
    }
  };

  if (!mounted) {
    return (
      <main className="min-h-screen bg-[#0f172a]" />
    );
  }

  return (
    <main className="flex h-screen bg-[#0f172a] text-white">

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#111827] p-5 flex-col border-r border-gray-800">

        <h1 className="text-2xl font-bold mb-8 text-purple-400">
          LangChain AI
        </h1>

        <button
          onClick={newChat}
          className="flex items-center gap-3 p-3 rounded-xl bg-purple-600 hover:bg-purple-700 transition"
        >
          <Plus size={20} />
          New Chat
        </button>

        <p className="text-gray-500 text-xs mt-8 mb-4">
          YOUR CHATS
        </p>

        {chats.length > 0 ? (
          <div className="flex items-center gap-2 text-gray-300 text-sm">
            <MessageSquare size={17} />
            Current conversation
          </div>
        ) : (
          <p className="text-gray-500 text-sm">
            No conversations yet
          </p>
        )}

        <div className="mt-auto">

          <button
            onClick={clearHistory}
            className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm"
          >
            <Trash2 size={17} />
            Clear History
          </button>

          <p className="text-gray-600 text-xs mt-5">
            Powered by LangChain.js
          </p>

        </div>
      </aside>

      {/* Main Chat */}
      <section className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <header className="p-5 border-b border-gray-800 flex items-center gap-3">

          <Bot className="text-purple-400" size={28} />

          <div>
            <h2 className="font-semibold text-lg">
              AI Assistant
            </h2>

            <p className="text-xs text-green-400">
              Online • Groq AI
            </p>
          </div>

        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5">

          {chats.length === 0 ? (

            <div className="h-full flex flex-col justify-center items-center text-center">

              <div className="bg-purple-600/20 p-5 rounded-2xl mb-5">
                <Bot size={45} className="text-purple-400" />
              </div>

              <h2 className="text-3xl font-bold mb-3">
                How can I help you today?
              </h2>

              <p className="text-gray-400">
                Ask anything and get answers powered by AI.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8 max-w-lg w-full">

                <button
                  onClick={() =>
                    setMessage("Explain Artificial Intelligence")
                  }
                  className="p-4 rounded-xl border border-gray-700 hover:bg-slate-800 text-sm"
                >
                  Explain Artificial Intelligence
                </button>

                <button
                  onClick={() =>
                    setMessage("Give me Python learning tips")
                  }
                  className="p-4 rounded-xl border border-gray-700 hover:bg-slate-800 text-sm"
                >
                  Python Learning Tips
                </button>

              </div>

            </div>

          ) : (

            <div className="max-w-3xl mx-auto space-y-6">

              {chats.map((chat, index) => (

                <div
                  key={index}
                  className={`flex gap-3 ${
                    chat.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >

                  {chat.role === "assistant" && (
                    <Bot className="text-purple-400 shrink-0 mt-1" />
                  )}

                  <div
                    className={`p-4 rounded-2xl max-w-[85%] break-words ${
                      chat.role === "user"
                        ? "bg-purple-600 whitespace-pre-wrap"
                        : "bg-slate-800"
                    }`}
                  >
                    {chat.role === "assistant" ? (
                      <div className="text-sm leading-7 space-y-2 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-bold [&_strong]:font-bold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_pre]:bg-slate-950 [&_pre]:p-3 [&_pre]:rounded-lg [&_code]:text-purple-300">
                        <ReactMarkdown>
                          {chat.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      chat.content
                    )}
                  </div>

                  {chat.role === "user" && (
                    <User className="text-blue-400 shrink-0 mt-1" />
                  )}

                </div>

              ))}

              {loading && (
                <div className="flex items-center gap-3 text-purple-400">
                  <Bot size={20} />
                  <p className="animate-pulse">
                    AI is thinking...
                  </p>
                </div>
              )}

            </div>

          )}

        </div>

        {/* Input */}
        <footer className="p-5 border-t border-gray-800">

          <div className="max-w-3xl mx-auto flex gap-3 bg-slate-800 p-2 rounded-2xl border border-gray-700">

            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
              placeholder="Ask me anything..."
              disabled={loading}
              className="flex-1 min-w-0 bg-transparent px-3 outline-none text-white"
            />

            <button
              onClick={sendMessage}
              disabled={loading || !message.trim()}
              className="bg-purple-600 p-3 rounded-xl hover:bg-purple-700 disabled:opacity-40 transition"
            >
              <Send size={20} />
            </button>

          </div>

          <p className="text-center text-xs text-gray-500 mt-3">
            Powered by LangChain.js and Groq
          </p>

        </footer>

      </section>
    </main>
  );
}
