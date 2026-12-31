import { memo, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Send, BookOpen, Trash2, Square, RotateCcw } from "lucide-react";
import Markdown from "react-markdown";
import { streamAnswer } from "./api";

const suggestions = [
  "How can I stay within my electricity target?",
  "How does UnitGuard protect essential appliances?",
  "How does the AC prediction model work?",
  "Which city had the highest average consumption?",
];

const Answer = memo(function Answer({ item }) {
  return (
    <article>
      <p className="question">{item.question}</p>
      <b>UnitGuard PK</b>
      <Markdown skipHtml disallowedElements={["img", "a"]} unwrapDisallowed>
        {item.text}
      </Markdown>
      {item.sources.length > 0 && (
        <div className="sources">
          <BookOpen size={16} /> Retrieved from {item.sources.join(" · ")}
        </div>
      )}
      <small role="status" className={item.error ? "error" : ""}>
        {item.error || item.status}
      </small>
    </article>
  );
});

export default function AIAssistant() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const active = useRef(null);
  const log = useRef(null);
  const follow = useRef(true);
  const last = messages.at(-1);
  const loading = Boolean(last?.busy);

  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (follow.current && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

  async function ask(input) {
    const clean = input.trim();
    if (!clean || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    follow.current = true;
    if (input === question) setQuestion("");
    const item = {
      question: clean,
      text: "",
      sources: [],
      busy: true,
      status: "Looking up sources…",
    };
    const initial = { ...item };
    setMessages((old) => [...old, initial]);
    let timer;
    function publish() {
      timer = null;
      const snapshot = { ...item };
      setMessages((old) => [...old.slice(0, -1), snapshot]);
    }
    try {
      await streamAnswer(clean, controller.signal, (kind, payload) => {
        if (kind === "sources") item.sources = payload;
        else item.text += payload;
        item.status = "Writing…";
        timer ??= setTimeout(publish, 60);
      });
      item.status = "Complete";
    } catch (error) {
      item.error = controller.signal.aborted
        ? "Stopped by you."
        : error instanceof TypeError
          ? "Connection lost. Please retry."
          : error.message;
      if (item.text) item.error += " Answer is partial.";
    } finally {
      clearTimeout(timer);
      item.busy = false;
      active.current = null;
      publish();
    }
  }

  return (
    <>
      <section className="page-intro ask-title">
        <span className="eyebrow">Project knowledge base</span>
        <h2>
          AI <em>Assistant</em>
        </h2>
        <p>
          Ask about electricity use, savings or the research. Each question goes to Groq separately.
          Leave out personal details.
        </p>
      </section>
      <section className="card chat">
        {last ? (
          <>
            <button className="quiet" disabled={loading} onClick={() => setMessages([])}>
              <Trash2 size={16} /> Clear conversation
            </button>
            <div
              className="conversation"
              tabIndex={0}
              ref={log}
              onScroll={({ currentTarget: box }) => {
                follow.current = box.scrollHeight - box.clientHeight - box.scrollTop < 60;
              }}
            >
              {messages.map((item, i) => (
                <Answer key={i} item={item} />
              ))}
            </div>
            {last.error && (
              <button className="quiet" onClick={() => ask(last.question)}>
                <RotateCcw size={16} /> Retry
              </button>
            )}
          </>
        ) : (
          <>
            <h3>Start with a question</h3>
            <div className="form-grid">
              {suggestions.map((text) => (
                <button className="quiet" key={text} onClick={() => ask(text)}>
                  {text} <ArrowUpRight size={17} />
                </button>
              ))}
            </div>
          </>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(question);
          }}
        >
          <textarea
            aria-label="Question"
            placeholder="Ask UnitGuard…"
            rows={3}
            maxLength={500}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                ask(question);
              }
            }}
          />
          <div className="row">
            <small>{question.length}/500 · Check AI answers against sources.</small>
            {loading ? (
              <button key="stop" type="button" onClick={() => active.current?.abort()}>
                <Square size={15} /> Stop
              </button>
            ) : (
              <button key="send" disabled={!question.trim()}>
                <Send size={16} /> Send
              </button>
            )}
          </div>
        </form>
      </section>
    </>
  );
}
