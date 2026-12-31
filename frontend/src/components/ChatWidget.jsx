import { useEffect, useRef, useState } from "react";
import { trackEvent } from "../utils/analytics";

const CHAT_API_URL = "https://prayaan-v6yg.onrender.com/api/chat";
const HEALTH_URL = "https://prayaan-v6yg.onrender.com/api/health";
const waitMs = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const QUICK_PROMPTS = [
  "Goa 3-day budget tips",
  "Araku weekend plan cheppu",
  "Essential packing checklist",
];

const INITIAL_MESSAGE = {
  role: "assistant",
  content:
    "Hi! Nenu LOKHVIHAR AI Travel Assistant. Trip ideas, budget tips, routes, leda packing gurinchi English, Telugu, Tenglish, leda Hindi lo adagochu!",
};

function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isSending]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const sendMessage = async (textOverride) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || isSending) return;

    const historyToSend = messages.slice(-10).map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    const userMessage = { role: "user", content: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsSending(true);
    trackEvent("chat_message_sent", { length: trimmed.length });

    try {
      let replyText = "";
      for (let attempt = 1; attempt <= 2; attempt += 1) {
        try {
          const response = await fetch(CHAT_API_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              message: trimmed,
              history: historyToSend,
            }),
          });

          if ([502, 503, 504].includes(response.status) && attempt < 2) {
            fetch(HEALTH_URL, { method: "GET", mode: "cors" }).catch(() => {});
            await waitMs(3500);
            continue;
          }

          const data = await response.json();

          if (!response.ok || !data.reply) {
            throw new Error(data.detail || "Unable to get a reply right now.");
          }

          replyText = data.reply;
          break;
        } catch (err) {
          if (err instanceof TypeError && attempt < 2) {
            fetch(HEALTH_URL, { method: "GET", mode: "cors" }).catch(() => {});
            await waitMs(3500);
            continue;
          }
          throw err;
        }
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: replyText },
      ]);
    } catch (error) {
      console.error("LOKHVIHAR Chat Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Server tho connect avvalekapoyanu (free server wake-up avthundochu). Okka 10 seconds tarvata malli try cheyandi!",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage();
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
  };

  return (
    <div className="chat-widget-root no-print">
      {isOpen && (
        <section
          className="chat-widget-panel"
          role="dialog"
          aria-label="LOKHVIHAR AI Travel Assistant"
        >
          <header className="chat-widget-header">
            <div className="chat-widget-title">
              <span className="chat-widget-dot" aria-hidden="true" />
              <div>
                <strong>LOKHVIHAR AI</strong>
                <span>Travel Assistant · Multilingual</span>
              </div>
            </div>

            <div className="chat-widget-actions">
              <button
                type="button"
                className="chat-widget-icon-btn"
                onClick={handleReset}
                title="Clear chat"
                aria-label="Clear chat"
              >
                ↻
              </button>
              <button
                type="button"
                className="chat-widget-icon-btn"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                aria-label="Close chat"
              >
                ×
              </button>
            </div>
          </header>

          <div className="chat-widget-messages">
            {messages.map((msg, index) => (
              <div
                key={`${msg.role}-${index}`}
                className={`chat-bubble ${msg.role === "user" ? "user" : "assistant"}`}
              >
                {msg.content}
              </div>
            ))}

            {isSending && (
              <div className="chat-bubble assistant typing" aria-label="AI is typing">
                <span />
                <span />
                <span />
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 1 && (
            <div className="chat-quick-prompts">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form className="chat-widget-input-row" onSubmit={handleSubmit}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about your trip..."
              disabled={isSending}
              maxLength={1000}
            />
            <button type="submit" disabled={isSending || !input.trim()}>
              Send
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`chat-widget-fab ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close AI Travel Assistant" : "Open AI Travel Assistant"}
        title="Ask LOKHVIHAR AI"
      >
        {isOpen ? (
          "×"
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
      </button>
    </div>
  );
}

export default ChatWidget;
