import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Bookmark,
  Check,
  Clock3,
  FastForward,
  Camera,
  FileText,
  ImageIcon,
  Trash2,
  Flag,
  Mic,
  Paperclip,
  SendHorizontal,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { defaultProfile, lessons, subjects, type Profile, type Result } from "./data";

import { Dialog } from "./dialog";

export function LessonView({
  index,
  done,
  finish,
  quiz,
  saved,
  save,
  ask,
}: {
  index: number;
  done: boolean;
  finish: () => void;
  quiz: () => void;
  saved: boolean;
  save: () => void;
  ask: () => void;
}) {
  const l = lessons[index];
  return (
    <>
      <small>
        {subjects[l.subject].name} · Chapter {l.chapter}
      </small>
      <h2>{l.title}</h2>
      {(index === 0 || index === 5) && (
        <video controls playsInline muted src={"/lesson-" + index + ".mp4"} aria-label={l.topic} />
      )}
      <h3>{l.topic}</h3>
      {l.notes.map((n) => (
        <p key={n}>{n}</p>
      ))}
      <div className="buttonRow">
        <button className="secondary" onClick={save}>
          <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
          {saved ? "Saved" : "Save"}
        </button>
        <button className="secondary" onClick={ask}>
          <Sparkles size={17} />
          Ask AI Tutor
        </button>
      </div>
      <div className="buttonRow sheetActions">
        <button className="secondary" disabled={done} onClick={finish}>
          <Check size={18} />
          {done ? "Completed" : "Mark complete"}
        </button>
        <button className="primary" onClick={quiz}>
          Practise <ArrowRight size={17} />
        </button>
      </div>
    </>
  );
}
function elapsed(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
}
export function Quiz({
  index,
  finish,
  review,
}: {
  index: number;
  finish: (result: Result) => void;
  review: () => void;
}) {
  const l = lessons[index];
  const [num, setNum] = useState(0);
  const [secs, setSecs] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flags, setFlags] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [question, choices] = l.questions[num];
  const questionTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const inner = questionTitle.current?.closest(".inner");
    inner?.scrollTo(0, 0);
    inner?.closest("dialog")?.scrollTo(0, 0);
  }, [submitted, num]);
  const score = l.questions.filter((q, i) => answers[i] === q[2]).length;
  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [submitted]);
  if (submitted)
    return (
      <>
        <h2 ref={questionTitle}>Test results</h2>
        <p>
          {l.title} · {elapsed(secs)} · +{score * 10} XP
        </p>
        <h2 className="blue">
          {score} / {l.questions.length} correct
        </h2>
        {l.questions.map(([q, options, answer, why], i) => (
          <div className="answer" key={i}>
            <strong>
              {i + 1}. {q}
            </strong>
            {answers[i] !== answer && <p>Your answer — {options[answers[i]]}</p>}
            <p className="correct">
              <Check size={18} />
              {options[answer]}
            </p>
            <p>{why}</p>
          </div>
        ))}
        <button className="primary sheetActions" onClick={review}>
          Review lesson
        </button>
      </>
    );
  return (
    <>
      <h2 ref={questionTitle}>{l.title}</h2>
      <div className="heading">
        <small>
          <Clock3 size={16} /> {elapsed(secs)}
        </small>
        <button
          className="link"
          onClick={() =>
            setFlags(flags.includes(num) ? flags.filter((f) => f !== num) : [...flags, num])
          }
        >
          <Flag fill={flags.includes(num) ? "currentColor" : "none"} />{" "}
          {flags.includes(num) ? "Flagged" : "Flag for review"}
        </button>
      </div>
      <div className="chips">
        {l.questions.map((q, i) => (
          <button key={i} aria-pressed={i === num} onClick={() => setNum(i)}>
            {i + 1}
            {flags.includes(i) ? <Flag size={14} /> : answers[i] != null ? <Check size={14} /> : null}
          </button>
        ))}
      </div>
      <h3>{question}</h3>
      {choices.map((c, i) => (
        <button
          className="choice"
          key={i}
          aria-pressed={answers[num] === i}
          onClick={() => setAnswers({ ...answers, [num]: i })}
        >
          {String.fromCharCode(65 + i)}. {c}
        </button>
      ))}
      {num === l.questions.length - 1 && Object.keys(answers).length !== l.questions.length && (
        <p>Answer every question to submit.</p>
      )}
      <div className="buttonRow sheetActions">
        <button className="secondary" disabled={!num} onClick={() => setNum(num - 1)}>
          Previous
        </button>
        {num < l.questions.length - 1 ? (
          <button className="primary" onClick={() => setNum(num + 1)}>
            Next <ArrowRight size={17} />
          </button>
        ) : (
          <button
            className="primary"
            disabled={Object.keys(answers).length !== l.questions.length}
            onClick={() => {
              setSubmitted(true);
              finish({ lesson: index, secs, score });
            }}
          >
            Submit test
          </button>
        )}
      </div>
    </>
  );
}

export function Performance({
  results,
  completed,
  badges,
  show,
}: {
  results: Result[];
  completed: number[];
  badges: ReactNode;
  show: (i: number, quiz: boolean) => void;
}) {
  const history = [
    ...results,
    { lesson: 1, score: 3, secs: 126 },
    { lesson: 2, score: 2, secs: 149 },
    { lesson: 3, score: 3, secs: 92 },
  ];
  const scores = subjects.map((s, i) => {
    const tests = results.filter((r) => lessons[r.lesson].subject === i);
    return Math.round(
      (s.accuracy * 3 + tests.reduce((n, r) => n + (r.score * 100) / 3, 0)) / (3 + tests.length),
    );
  });
  const weak = scores.indexOf(Math.min(...scores));
  const minutes = 345 + completed.length * 10 + Math.round(results.reduce((n, r) => n + r.secs, 0) / 60);
  return (
    <div className="page">
      <div className="hello">
        <h1>Performance</h1>
        {badges}
      </div>
      <div className="metrics">
        <section className="panel">
          <small>Overall accuracy</small>
          <h2>{Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)}%</h2>
        </section>
        <section className="panel">
          <small>Study time</small>
          <h2>
            {Math.floor(minutes / 60)}h {minutes % 60}m
          </h2>
        </section>
        <section className="panel">
          <small>Tests taken</small>
          <h2>{history.length}</h2>
        </section>
      </div>
      <section className="panel">
        <h2>Subject accuracy</h2>
        {subjects.map((s, i) => (
          <div key={i} className={"score " + s.art}>
            <strong>{s.name}</strong>
            <div className="track">
              <div style={{ width: scores[i] + "%" }} />
            </div>
            {scores[i]}%
          </div>
        ))}
        <p>Focus on {subjects[weak].name} next to improve your accuracy.</p>
        <button
          className="link"
          onClick={() =>
            show(
              lessons.findIndex((l) => l.subject === weak),
              true,
            )
          }
        >
          Start practice <ArrowRight />
        </button>
      </section>
      <section className="panel">
        <h2>Test history</h2>
        {history.map((r, i) => (
          <button className="history" key={i} onClick={() => show(r.lesson, false)}>
            <strong>{lessons[r.lesson].title}</strong>
            <small>{elapsed(r.secs)}</small>
            {r.score}/3 <ArrowRight size={16} />
          </button>
        ))}
      </section>
    </div>
  );
}

const topics = [
  /gravit|moon|orbit|earth/i,
  /polynomial|zero/i,
  /tense|grammar|verb/i,
  /french|revolution|estates/i,
  /linear|equation/i,
  /atom|molecul|water/i,
];
function respond(text: string) {
  const id = topics.findIndex((t) => t.test(text));
  const lesson = lessons[id];
  const lines = lesson
    ? [lesson.topic, ...lesson.notes]
    : ["I can walk you through a sample lesson. Choose a topic below to get started."];
  let count = 0;
  const paragraphs = lines.map((line) => {
    const words = line.split(/\s+/);
    const start = count;
    count += words.length;
    return { start, words };
  });
  return { text, id, paragraphs, words: paragraphs.flatMap((p) => p.words) };
}

function TutorReply({
  message,
  visible,
  onPractice,
}: {
  message: ReturnType<typeof respond>;
  visible: number;
  onPractice: (i: number) => void;
}) {
  const { id, paragraphs, words } = message;
  const writing = visible < words.length;
  if (!visible)
    return (
      <div className="bubble thinking" role="status">
        <Sparkles size={18} fill="currentColor" /> Thinking
        <span aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </div>
    );
  return (
    <div className="bubble" aria-busy={writing}>
      {paragraphs.map(({ start, words }, j) => {
        if (start >= visible) return null;
        const line = words.slice(0, visible - start).join(" ");
        const cursor = writing && visible <= start + words.length && (
          <span className="typingCaret" aria-hidden="true" />
        );
        return j === 0 ? (
          <span key={j}>
            {id < 0 ? line : <strong>{line}</strong>}
            {cursor}
          </span>
        ) : (
          <p key={j}>
            {j}. {line}
            {cursor}
          </p>
        );
      })}
      {!writing && id >= 0 && (
        <button className="link" onClick={() => onPractice(id)}>
          Test yourself <ArrowRight />
        </button>
      )}
    </div>
  );
}

export function Tutor({ prompt, onPractice }: { prompt: string; onPractice: (i: number) => void }) {
  const [messages, setMessages] = useState(() => (prompt ? [respond(prompt)] : []));
  const [visible, setVisible] = useState(0);
  const latest = messages.at(-1);
  const total = latest?.words.length ?? 0;
  const busy = visible < total;
  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState("");
  const [adding, setAdding] = useState(false);
  const [recording, setRecording] = useState(false);
  const thread = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  useEffect(() => {
    const element = thread.current!;
    const observer = new ResizeObserver(() => {
      if (follow.current) element.scrollTop = element.scrollHeight;
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!latest || !busy) return;
    const previous = latest.words[visible - 1];
    const delay =
      visible === 0 ? 1300 : /[.!?]$/.test(previous) ? 270 : /[,;:]$/.test(previous) ? 155 : 88;
    const timer = window.setTimeout(() => setVisible(visible + 1), delay);
    return () => window.clearTimeout(timer);
  }, [latest, busy, visible]);
  useEffect(() => {
    if (thread.current && follow.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [messages, visible]);
  function send(text: string) {
    if (busy || !text.trim()) return;
    follow.current = true;
    setVisible(0);
    setMessages([...messages, respond(text.trim())]);
    setDraft("");
    setAttachment("");
    setRecording(false);
  }
  return (
    <section className={"tutorPage page" + (latest ? " chatting" : "")}>
      <Image src="/tutor.webp" width={118} height={118} alt="" />
      <h1>Ask AI Tutor</h1>
      <p className="tutorInfo">
        Try a sample topic. This demo uses prepared answers and keeps attachments on your device.
      </p>
      <div
        className="thread"
        ref={thread}
        onScroll={({ currentTarget: el }) => {
          follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 36;
        }}
      >
        {messages.map((message, i) => (
          <div key={i}>
            <div className="bubble mine">{message.text}</div>
            <TutorReply
              message={message}
              visible={message === latest ? visible : message.words.length}
              onPractice={onPractice}
            />
          </div>
        ))}
      </div>
      <div className="chips">
        {lessons.map((l, i) => (
          <button key={i} disabled={busy} onClick={() => send("Explain " + l.title)}>
            {l.title}
          </button>
        ))}
      </div>
      {attachment && (
        <button className="link attachment" onClick={() => setAttachment("")}>
          {attachment} <X size={16} />
        </button>
      )}
      <form
        className="compose"
        onMouseDown={(event) => {
          // Keep the keyboard and send control in place until the tap completes.
          if (
            event.currentTarget.contains(document.activeElement) &&
            event.target instanceof Element &&
            event.target.closest("button")
          )
            event.preventDefault();
        }}
        onSubmit={(e) => {
          e.preventDefault();
          send([attachment, draft].filter(Boolean).join(" — "));
        }}
      >
        <button
          type="button"
          className="icon mobileOnly"
          aria-label="Add attachment"
          onClick={() => setAdding(true)}
        >
          <Paperclip />
        </button>
        <label className="icon desktopAttach" title="Attach an image or document">
          <Paperclip />
          <input
            type="file"
            accept="image/*,.pdf,.doc,.docx"
            aria-label="Attach file"
            onChange={(e) => setAttachment(e.target.files?.[0]?.name ?? "")}
          />
        </label>
        <input
          placeholder={recording ? "Voice preview…" : "Ask a question…"}
          aria-label="Ask a question"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button
          type="button"
          className="icon"
          aria-label="Voice input demo"
          aria-pressed={recording}
          onClick={() => {
            setRecording(!recording);
            if (recording) setAttachment("Voice note (demo)");
          }}
        >
          <Mic />
        </button>
        {busy ? (
          <button
            type="button"
            className="primary"
            aria-label="Show full answer"
            title="Show full answer"
            onClick={() => setVisible(total)}
          >
            <FastForward />
          </button>
        ) : (
          <button
            type="submit"
            className="primary"
            aria-label="Send"
            disabled={!draft.trim() && !attachment}
          >
            <SendHorizontal />
          </button>
        )}
      </form>
      {recording && <p>Voice input preview. Tap the microphone again to attach a sample note.</p>}
      {messages.length > 0 && (
        <button
          className="link clearChat"
          aria-label="Clear chat"
          onClick={() => {
            setMessages([]);
            setVisible(0);
          }}
        >
          <Trash2 size={18} className="mobileOnly" />
          <span>Clear chat</span>
        </button>
      )}
      {adding && (
        <Dialog label="Add attachment" close={() => setAdding(false)}>
          <h2>Add attachment</h2>
          <p>Only the file name is used in this demo.</p>
          {[
            { label: "Take a photo", accept: "image/*", icon: Camera, tone: "math" },
            { label: "Photo library", accept: "image/*", icon: ImageIcon, tone: "science" },
            { label: "Choose document", accept: ".pdf,.doc,.docx", icon: FileText, tone: "social" },
          ].map(({ label, accept, icon: Icon, tone }, i) => (
            <label className="fileChoice" key={label}>
              <span className={"tile " + tone}>
                <Icon size={21} />
              </span>
              {label}
              <input
                type="file"
                aria-label={label}
                accept={accept}
                capture={i === 0 ? "environment" : undefined}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setAttachment(file.name);
                    setAdding(false);
                  }
                }}
              />
            </label>
          ))}
        </Dialog>
      )}
    </section>
  );
}

export function Account({
  profile,
  save,
  close,
  stats,
}: {
  profile: Profile;
  save: (p: Profile) => void;
  close: () => void;
  stats: () => void;
}) {
  const [p, set] = useState(profile);
  const [mode, setMode] = useState<"profile" | "welcome" | "login" | "setup" | "plans">("profile");
  const [school, setSchool] = useState(false);
  if (mode === "welcome")
    return (
      <>
        <Image src="/logo.png" width={155} height={28} unoptimized alt="Orvantaa" />
        <Image className="welcome" src="/notes.webp" width={130} height={130} alt="" />
        <h2>Ready to learn?</h2>
        <p>Build your study plan and practise at your pace. This is a local demo.</p>
        <div className="buttonRow">
          <button className="secondary" onClick={() => setMode("login")}>
            Log in
          </button>
          <button
            className="primary"
            onClick={() => {
              set({ ...defaultProfile, name: "" });
              setMode("setup");
            }}
          >
            Get started
          </button>
        </div>
      </>
    );
  if (mode === "login")
    return (
      <>
        <h2>Welcome back!</h2>
        <p>Choose an account to preview sign-in.</p>
        <div className="chips">
          {["Individual", "School"].map((s, i) => (
            <button key={s} aria-pressed={school === !!i} onClick={() => setSchool(!!i)}>
              {s}
            </button>
          ))}
        </div>
        <button
          className="primary"
          onClick={() => {
            set(profile);
            setMode("profile");
          }}
        >
          Continue as {profile.name} {school ? "· Student" : ""}
        </button>
      </>
    );
  if (mode === "plans")
    return (
      <>
        <h2>Choose your plan</h2>
        <p>Preview pricing · No payments are taken.</p>
        {["Free · ₹0", "Plus · ₹299 / month"].map((plan, i) => (
          <button
            key={plan}
            className="choice"
            aria-pressed={p.plus === !!i}
            onClick={() => set({ ...p, plus: !!i })}
          >
            <strong>{plan}</strong>
            <small>{i ? "Unlimited practice and AI tutoring" : "Core lessons and daily practice"}</small>
          </button>
        ))}
        <button className="primary" onClick={() => setMode("profile")}>
          Continue
        </button>
      </>
    );
  return (
    <>
      <div className="accountTitle">
        <Image className="mobileOnly" alt="" width={54} height={54} src="/student.webp" />
        <div>
          <h2>{mode === "profile" ? "My profile" : "Personalise your learning"}</h2>
          <p>Demo profile · Progress stays on this device.</p>
        </div>
      </div>
      {mode === "setup" && (
        <div className="chips">
          {["Individual", "School"].map((s, i) => (
            <button key={s} aria-pressed={school === !!i} onClick={() => setSchool(!!i)}>
              {s}
            </button>
          ))}
        </div>
      )}
      <form
        className="settings"
        onSubmit={(e) => {
          e.preventDefault();
          save({ ...p, name: p.name.trim() });
          close();
        }}
      >
        <label>
          Student name
          <input
            required
            maxLength={28}
            value={p.name}
            onChange={(e) => set({ ...p, name: e.target.value })}
          />
        </label>
        <label>
          Class
          <select value={p.grade} onChange={(e) => set({ ...p, grade: e.target.value })}>
            {[6, 7, 8, 9, 10, 11, 12].map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <label>
          Curriculum
          <select value={p.board} onChange={(e) => set({ ...p, board: e.target.value })}>
            {["CBSE", "ICSE", "State board"].map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
        <label>
          Study reminders
          <input
            type="checkbox"
            checked={p.reminders}
            onChange={(e) => set({ ...p, reminders: e.target.checked })}
          />
        </label>
        <button type="button" className="link" onClick={() => setMode("plans")}>
          Plan · {p.plus ? "Plus" : "Free"} <ArrowRight />
        </button>
        <button className="primary" disabled={!p.name.trim()}>
          Save profile
        </button>
      </form>
      {mode === "profile" && (
        <>
          <button className="link" onClick={stats}>
            <Trophy />
            Achievements
          </button>
          <details>
            <summary>Help & support</summary>
            <p>
              Choose a chapter in Subjects to read notes or start a test. Select the bookmark to find it
              again in Saved lessons. All classes use the same sample content.
            </p>
          </details>
          <button className="link" onClick={() => setMode("welcome")}>
            Preview welcome & sign-in
          </button>
        </>
      )}
    </>
  );
}
