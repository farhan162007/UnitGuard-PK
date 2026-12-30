
import { useState } from "react";
import { Bot, Send, BookOpen, User, Trash2 } from "lucide-react";
import { postAPI } from "./api";

const suggestions = [
  "How can I stay within my electricity target?",
  "How does UnitGuard protect essential appliances?",
  "How does the AC prediction model work?",
  "Which city had the highest average consumption?"
];

function AIAssistant() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function ask(text) {
    const cleanQuestion = text.trim();

    if (!cleanQuestion || loading) return;

    setQuestion("");
    setError("");
    setLoading(true);

    setMessages(old => [
      ...old,
      { role: "user", text: cleanQuestion }
    ]);

    try {
      const output = await postAPI("/rag/ask", {
        question: cleanQuestion
      });

      setMessages(old => [
        ...old,
        {
          role: "assistant",
          text: output.answer,
          sources: output.sources || []
        }
      ]);
    } catch (err) {
      setError(err.message);
      setQuestion(cleanQuestion);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <section className="page-intro">
        <span className="eyebrow">KNOWLEDGE-BASED AI</span>
        <h2>UnitGuard AI Assistant</h2>
        <p>
          Ask questions about electricity consumption,
          optimization and our project research.
        </p>
      </section>

      <section className="card assistant-card">
        <div className="assistant-header">
          <div className="stat-icon"><Bot size={26} /></div>

          <div>
            <h3>Energy Assistant</h3>
            <span className="description">Powered by RAG and LangChain</span>
          </div>

          <button
            className="secondary-button clear-button"
            disabled={loading}
            onClick={() => {
              setMessages([]);
              setError("");
              setQuestion("");
            }}
          >
            <Trash2 size={16} /> Clear
          </button>
        </div>

        {messages.length === 0 && (
          <div className="assistant-welcome">
            <Bot size={46} />
            <h3>How can I help you?</h3>
            <p>Try one of these questions to get started.</p>

            <div className="form-grid">
              {suggestions.map(text => (
                <button
                  key={text}
                  className="suggestion"
                  disabled={loading}
                  onClick={() => ask(text)}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="chat-messages" aria-live="polite">
          {messages.map((item, index) => (
            <div className={`chat-row ${item.role}`} key={index}>
              <div className="chat-icon">
                {item.role === "user"
                  ? <User size={19} />
                  : <Bot size={19} />}
              </div>

              <div className="chat-bubble">
                <div className="answer-text">{item.text}</div>

                {item.sources?.length > 0 && (
                  <div className="source-list">
                    <strong><BookOpen size={15} /> Retrieved sources</strong>

                    {item.sources.map(source => (
                      <span key={source}>{source}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <p className="description">
              Retrieving relevant information and generating an answer...
            </p>
          )}
        </div>

        {error && <p className="error" role="alert">{error}</p>}

        <form onSubmit={event => {
          event.preventDefault();
          ask(question);
        }}>
          <label>
            Your question
            <textarea
              rows="3"
              maxLength={500}
              placeholder="Ask an electricity-related question..."
              value={question}
              onChange={e => setQuestion(e.target.value)}
              required
            />
          </label>

          <div className="assistant-actions">
            <span className="description">{question.length}/500</span>

            <button disabled={loading || !question.trim()}>
              <Send size={17} />
              {loading ? "Generating..." : "Send Question"}
            </button>
          </div>
        </form>

        <p className="description">
          AI-generated answers may contain inaccuracies. Questions
          and retrieved context are sent to an external AI provider.
          Do not submit sensitive information. Each question is
          processed independently.
        </p>
      </section>
    </>
  );
}

export default AIAssistant;
