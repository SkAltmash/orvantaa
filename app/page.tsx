"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Bookmark,
  BookOpen,
  ChartNoAxesColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CirclePlay,
  ClipboardCheck,
  FileText,
  House,
  NotebookPen,
  Play,
  SendHorizontal,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";
import { activities, defaultProfile, isTest, lessons, subjects, type Result } from "./data";
import { Dialog } from "./dialog";
import { Account, LessonView, Performance, Quiz, Tutor } from "./screens";

const nav = [
  { label: "Home", icon: House },
  { label: "Subjects", icon: BookOpen },
  { label: "Practice", icon: ClipboardCheck },
  { label: "Performance", icon: ChartNoAxesColumn },
  { label: "AI Tutor", icon: Sparkles },
];
const actions = [NotebookPen, CirclePlay, FileText, ClipboardCheck, NotebookPen, CirclePlay];
const panelTitles = {
  profile: "Profile and settings",
  alerts: "Notifications",
  saved: "Saved lessons",
  subject: "Chapters",
  lesson: "Lesson",
  quiz: "Practice test",
  stats: "Achievements",
  recommendations: "Recommended for you",
  filter: "Filter by subject",
};
type Panel = keyof typeof panelTitles;
const initial = {
  profile: defaultProfile,
  saved: [] as number[],
  results: [] as Result[],
  completed: [] as number[],
  checks: {} as Record<string, boolean>,
  seen: false,
};
const dateKey = (date: Date) => [date.getFullYear(), date.getMonth(), date.getDate()].join("-");
const plusDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
  date.toLocaleDateString("en-GB", options);

export default function Home() {
  const [tab, setTab] = useState(0);
  const [panels, setPanels] = useState<Panel[]>([]);
  const panel = panels.at(-1);
  function open(next: Panel | null) {
    setPanels((stack) => {
      if (!next) return [];
      const index = stack.indexOf(next);
      return index < 0 ? [...stack, next] : stack.slice(0, index + 1);
    });
  }
  const [selected, select] = useState(0);
  const [subject, setSubject] = useState(0);
  const [data, setData] = useState(initial);
  const [today, setToday] = useState<Date>();
  const [offset, setOffset] = useState(0);
  const [filter, setFilter] = useState(-1);
  const [prompt, setPrompt] = useState("");

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    // Some mobile browsers pan the visual viewport above the software keyboard.
    function syncViewport() {
      if (!viewport || viewport.scale !== 1) return;
      const root = document.documentElement;
      root.style.setProperty("--visible-height", viewport.height + "px");
      root.style.setProperty("--visible-top", viewport.offsetTop + "px");
    }
    syncViewport();
    viewport.addEventListener("resize", syncViewport);
    viewport.addEventListener("scroll", syncViewport);
    return () => {
      viewport.removeEventListener("resize", syncViewport);
      viewport.removeEventListener("scroll", syncViewport);
    };
  }, []);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem("orvantaa-demo-v1");
        if (raw) setData({ ...initial, ...JSON.parse(raw) });
      } catch {
        /* Storage may be disabled. */
      }
      setToday(new Date());
    });
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    if (today)
      try {
        localStorage.setItem("orvantaa-demo-v1", JSON.stringify(data));
      } catch {}
  }, [today, data]);
  const { profile, saved, results, completed, checks } = data;
  function update(change: Partial<typeof data>) {
    setData((prev) => ({ ...prev, ...change }));
  }
  function go(i: number) {
    open(null);
    if (i !== 4) setPrompt("");
    setTab(i);
    setFilter(-1);
    window.scrollTo({ top: 0 });
  }
  function show(i: number, quiz = false) {
    select(i);
    open(quiz ? "quiz" : "lesson");
  }
  function bookmark(i: number) {
    update({ saved: saved.includes(i) ? saved.filter((j) => j !== i) : [...saved, i] });
  }
  const date = today && plusDays(today, offset);
  const key = date ? dateKey(date) : "";
  const dayTasks = Array.from({ length: 4 }, (_, i) => (i + (offset % 6) + 6) % 6);
  const checked = (i: number) => checks[key + "-" + i] ?? (offset < 0 || (offset === 0 && i === 0));
  const count = dayTasks.filter(checked).length;
  const weekStart = offset - (((date?.getDay() ?? 1) + 6) % 7);
  const xp = 1250 + completed.length * 20 + results.reduce((sum, r) => sum + r.score * 10, 0);
  function finish(result?: Result) {
    const task = activities.findIndex((a, i) => a.lesson === selected && isTest(i) === !!result);
    const change = result
      ? { results: [result, ...results] }
      : { completed: [...new Set([...completed, selected])] };
    update({ ...change, checks: task < 0 ? checks : { ...checks, [key + "-" + task]: true } });
  }
  function subjectCards() {
    return (
      <div className="subjects">
        {subjects.map(({ name, art, progress, total }, i) => {
          const pct = Math.min(
            100,
            progress +
              completed.filter((id) => lessons[id].subject === i).length * Math.round(100 / total),
          );
          return (
            <button
              key={name}
              className={"subject " + art}
              onClick={() => {
                setSubject(i);
                open("subject");
              }}
            >
              <Image width="90" height="90" src={"/" + art + ".webp"} alt="" />
              <ArrowUpRight size={19} />
              <strong>{name}</strong>
              <div className="progressRow">
                <div className="track">
                  <div style={{ width: pct + "%" }} />
                </div>
                {pct}%
              </div>
            </button>
          );
        })}
      </div>
    );
  }
  function resource(i: number, test = false) {
    const l = lessons[i],
      s = subjects[l.subject],
      Icon = test ? ClipboardCheck : i === 0 || i === 5 ? CirclePlay : FileText;
    return (
      <div className="resource" key={i}>
        <button onClick={() => show(i, test)}>
          <span className={"tile " + s.art}>
            <Icon size={25} />
          </span>
          <span>
            <strong>{l.title}</strong>
            <small>
              {test
                ? "Quick test · 3 questions"
                : (completed.includes(i)
                    ? "Completed"
                    : i === 0 || i === 5
                      ? "Video lesson"
                      : "Study notes") +
                  " · " +
                  s.name}
            </small>
          </span>
        </button>
        <button
          className={"icon " + (saved.includes(i) ? "blue" : "")}
          aria-label={(saved.includes(i) ? "Unsave " : "Save ") + l.title}
          onClick={() => bookmark(i)}
        >
          <Bookmark size={19} fill={saved.includes(i) ? "currentColor" : "none"} />
        </button>
      </div>
    );
  }
  const badges = (
    <div className="badges">
      <button onClick={() => open("stats")}>
        <Image src="/fire.webp" alt="" width={25} height={25} />7<span> day streak</span>
      </button>
      <button onClick={() => open("stats")}>
        <Image src="/cup.webp" alt="" width={26} height={26} />
        {xp.toLocaleString("en-US")} XP
      </button>
    </div>
  );
  const plan = (
    <section className="plan panel">
      <div className="heading">
        <h2>
          {offset === 0
            ? "Today’s plan"
            : date
              ? format(date, { day: "numeric", month: "short" }) + " plan"
              : "Study plan"}
        </h2>
        <div className="weekToggle">
          <button aria-label="Previous week" onClick={() => setOffset(offset - 7)}>
            <ChevronLeft />
          </button>
          <button onClick={() => setOffset(0)} title="Back to today">
            {date ? format(date, { month: "short", year: "numeric" }) : "Calendar"}
          </button>
          <button aria-label="Next week" onClick={() => setOffset(offset + 7)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="week">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => {
          const day = today && plusDays(today, weekStart + i);
          return (
            <button
              key={i}
              className={weekStart + i === offset ? "selected" : weekStart + i === 0 ? "blue" : ""}
              aria-label={day ? format(day, { dateStyle: "full" }) : d}
              aria-pressed={weekStart + i === offset}
              onClick={() => setOffset(weekStart + i)}
            >
              {d}
              <b>{day?.getDate() ?? "–"}</b>
            </button>
          );
        })}
      </div>
      <div className="tasks">
        {dayTasks.map((i) => {
          const { lesson, kind, duration } = activities[i],
            l = lessons[lesson],
            Icon = actions[i];
          return (
            <div className={"task " + (checked(i) ? "done" : "")} key={i}>
              <button onClick={() => show(lesson, isTest(i))}>
                <span className={"tile " + subjects[l.subject].art}>
                  <Icon size={22} />
                </span>
                <span>
                  <strong>{l.title}</strong>
                  <small>
                    {kind} <i /> {duration} min
                  </small>
                </span>
              </button>
              <button
                className="tick"
                aria-label={"Mark " + l.title + (checked(i) ? " incomplete" : " complete")}
                aria-pressed={checked(i)}
                onClick={() => update({ checks: { ...checks, [key + "-" + i]: !checked(i) } })}
              >
                <span>{checked(i) && <Check size={14} strokeWidth={3.3} />}</span>
              </button>
            </div>
          );
        })}
      </div>
      <div className="planProgress">
        <div className="track">
          <div style={{ width: 25 * count + "%" }} />
        </div>
        <span>{count === 4 ? "All done!" : count + " of 4 done"}</span>
      </div>
    </section>
  );

  return (
    <>
      <header>
        <div className="wrap bar">
          <button onClick={() => go(0)} aria-label="Orvantaa home">
            <Image
              className="logo"
              src="/logo.png"
              width={170}
              height={31}
              alt="Orvantaa"
              priority
              unoptimized
            />
          </button>
          <nav>
            {nav.map(({ label, icon: Icon }, i) => (
              <button key={label} aria-current={tab === i ? "page" : undefined} onClick={() => go(i)}>
                <Icon size={20} fill={i === 4 ? "currentColor" : "none"} />
                {label}
              </button>
            ))}
          </nav>
          <div className="tools">
            <button className="icon" aria-label="Saved lessons" onClick={() => open("saved")}>
              <Bookmark />
            </button>
            <button
              className={"icon " + (!data.seen && profile.reminders ? "unread" : "")}
              aria-label="Notifications"
              onClick={() => {
                open("alerts");
                update({ seen: true });
              }}
            >
              <Bell />
            </button>
            <button className="avatar" aria-label="Profile and settings" onClick={() => open("profile")}>
              <Image src="/student.webp" width={44} height={44} alt="" />
              <ChevronDown size={17} />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {tab === 0 && (
          <>
            <div className="hello">
              <div>
                <h1>
                  Welcome back, {profile.name.split(" ")[0]}! <span>👋</span>
                </h1>
                <p>Ready to pick up where you left off?</p>
              </div>
              {badges}
            </div>
            <div className="dashboard">
              <section className="hero">
                <svg
                  className="orbits"
                  viewBox="0 0 800 260"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <g fill="none" stroke="white" opacity=".32">
                    <ellipse
                      cx="610"
                      cy="145"
                      rx="290"
                      ry="81"
                      transform="rotate(-26 610 145)"
                      strokeDasharray="6 7"
                    />
                    <circle cx="707" cy="222" r="230" opacity=".35" />
                    <circle cx="707" cy="222" r="202" opacity=".35" />
                  </g>
                  {[
                    [382, 41],
                    [312, 110],
                    [722, 42],
                    [756, 191],
                    [365, 198],
                    [486, 22],
                    [683, 237],
                    [435, 125],
                    [782, 70],
                    [346, 83],
                    [300, 205],
                    [401, 152],
                    [561, 46],
                  ].map(([x, y], i) => (
                    <path
                      key={i}
                      transform={`translate(${x} ${y}) scale(${i % 3 === 0 ? 1 : 0.38})`}
                      fill="white"
                      opacity=".8"
                      d="M0-8Q1 0 7 0Q1 0 0 8Q-1 0-7 0Q-1 0 0-8"
                    />
                  ))}
                </svg>
                <Image
                  className="rocket"
                  src="/rocket.webp"
                  width={480}
                  height={320}
                  alt=""
                  priority
                  unoptimized
                />
                <div className="heroCopy">
                  <div className="eyebrow">
                    <BookOpen size={17} /> Continue learning
                  </div>
                  <h2>Gravitation</h2>
                  <div className="meta">
                    Science <i /> Chapter 9
                  </div>
                  <div className="progressRow">
                    <div className="track">
                      <div style={{ width: completed.includes(0) ? "100%" : "65%" }} />
                    </div>
                    {completed.includes(0) ? "100" : "65"}% complete
                  </div>
                  <button onClick={() => show(0)}>
                    <Play size={17} fill="currentColor" />
                    {completed.includes(0) ? "Review lesson" : "Resume lesson"}
                  </button>
                </div>
              </section>
              <section className="mySubjects">
                <div className="heading">
                  <h2>My subjects</h2>
                  <button className="link" onClick={() => go(1)}>
                    View all <ChevronRight />
                  </button>
                </div>
                {subjectCards()}
              </section>
              <section className="recommend">
                <div className="heading">
                  <h2>Recommended for you</h2>
                  <button className="link" onClick={() => open("recommendations")}>
                    View all <ChevronRight />
                  </button>
                </div>
                <div className="resources">
                  {resource(4, true)}
                  {resource(5)}
                </div>
              </section>
              {plan}
              <section className="ask">
                <Image src="/tutor.webp" width={130} height={130} alt="" />
                <h2>
                  <Sparkles fill="currentColor" size={23} /> Ask AI Tutor
                </h2>
                <p>
                  Stuck on a question?
                  <br />
                  Get step-by-step help.
                </p>
                <button
                  onClick={() => {
                    setPrompt("");
                    go(4);
                  }}
                >
                  Ask a question…{" "}
                  <span>
                    <SendHorizontal size={18} />
                  </span>
                </button>
              </section>
            </div>
          </>
        )}
        {(tab === 1 || tab === 2) && (
          <section className="page">
            <h1>{tab === 1 ? "My subjects" : "Practice"}</h1>
            <p>
              Class {profile.grade} · {profile.board} · Sample lessons
            </p>
            {tab === 1 ? (
              <>
                {subjectCards()}
                <h2>All lessons</h2>
              </>
            ) : (
              <>
                <button className="mobileOnly filterTrigger" onClick={() => open("filter")}>
                  <SlidersHorizontal size={19} />
                  {subjects[filter]?.name ?? "All subjects"}
                  <ChevronDown size={18} />
                </button>
                <div className="chips desktopFilter">
                  {["All subjects", ...subjects.map((s) => s.name)].map((s, i) => (
                    <button key={s} aria-pressed={filter === i - 1} onClick={() => setFilter(i - 1)}>
                      {s}
                    </button>
                  ))}
                </div>
              </>
            )}
            <div className="resources">
              {lessons.map((l, i) => (filter === -1 || filter === l.subject) && resource(i, tab === 2))}
            </div>
          </section>
        )}
        {tab === 3 && (
          <Performance results={results} completed={completed} badges={badges} show={show} />
        )}
        {tab === 4 && <Tutor prompt={prompt} onPractice={(i) => show(i, true)} />}
      </main>
      {panel && (
        <Dialog
          key={panel}
          label={panelTitles[panel]}
          close={() => open(null)}
          back={panels.length > 1 ? () => setPanels((stack) => stack.slice(0, -1)) : undefined}
        >
          {panel === "filter" && (
            <>
              <h2>Filter by subject</h2>
              {["All subjects", ...subjects.map((s) => s.name)].map((name, i) => (
                <button
                  key={name}
                  className="filterChoice"
                  aria-pressed={filter === i - 1}
                  onClick={() => {
                    setFilter(i - 1);
                    open(null);
                  }}
                >
                  {i === 0 ? (
                    <span className="tile social">
                      <BookOpen size={21} />
                    </span>
                  ) : (
                    <Image src={"/" + subjects[i - 1].art + ".webp"} width={40} height={40} alt="" />
                  )}
                  {name}
                  {filter === i - 1 && <Check size={20} />}
                </button>
              ))}
            </>
          )}

          {panel === "subject" && (
            <>
              <div className={"sheetSubject " + subjects[subject].art}>
                <Image
                  className="mobileOnly"
                  src={"/" + subjects[subject].art + ".webp"}
                  width={64}
                  height={64}
                  alt=""
                />
                <div>
                  <h2>{subjects[subject].name}</h2>
                  <p>Class {profile.grade} · Sample chapters</p>
                </div>
              </div>
              {lessons.map(
                (l, i) =>
                  l.subject === subject && (
                    <div key={i}>
                      <h3>Chapter {l.chapter}</h3>
                      {resource(i)}
                    </div>
                  ),
              )}
            </>
          )}
          {panel === "lesson" && (
            <LessonView
              index={selected}
              done={completed.includes(selected)}
              finish={() => finish()}
              quiz={() => open("quiz")}
              saved={saved.includes(selected)}
              save={() => bookmark(selected)}
              ask={() => {
                setPrompt("Explain " + lessons[selected].title);
                go(4);
              }}
            />
          )}
          {panel === "quiz" && (
            <Quiz
              index={selected}
              finish={finish}
              review={() =>
                setPanels((stack) => [...stack.filter((p) => p !== "quiz" && p !== "lesson"), "lesson"])
              }
            />
          )}
          {panel === "saved" && (
            <>
              <h2>Saved lessons</h2>
              {saved.length ? (
                saved.map((i) => resource(i))
              ) : (
                <>
                  <Image
                    className="mobileOnly welcome"
                    src="/notes.webp"
                    width={105}
                    height={105}
                    alt=""
                  />
                  <p>Tap the bookmark on any lesson to save it here.</p>
                  <button className="primary mobileOnly" onClick={() => go(1)}>
                    Browse subjects <ArrowRight size={18} />
                  </button>
                </>
              )}
            </>
          )}
          {panel === "recommendations" && (
            <>
              <h2>Recommended for you</h2>
              <p>Based on your recent subjects</p>
              {[4, 5, 2, 3].map((i) => resource(i, i === 4))}
            </>
          )}
          {panel === "alerts" && (
            <>
              <h2>Notifications</h2>
              {profile.reminders ? (
                <>
                  <p>You’ve reached a 7 day streak! Keep it going with today’s lesson.</p>
                  {resource(0)}
                </>
              ) : (
                <p>Study reminders are off. Enable them in your profile.</p>
              )}
            </>
          )}
          {panel === "stats" && (
            <>
              <h2>Achievements</h2>
              <div className="award">
                <Image src="/fire.webp" width={62} height={62} alt="" />
                <div>
                  <h3>7 day streak</h3>
                  <p>One full week of learning!</p>
                </div>
              </div>
              <div className="award">
                <Image src="/cup.webp" width={62} height={62} alt="" />
                <div>
                  <h3>{xp.toLocaleString("en-US")} XP</h3>
                  <p>Earn 20 XP per new lesson and 10 XP per correct practice answer.</p>
                </div>
              </div>
              <button className="primary" onClick={() => go(3)}>
                See performance <ArrowRight />
              </button>
            </>
          )}
          {panel === "profile" && (
            <Account
              profile={profile}
              save={(profile) => update({ profile })}
              close={() => open(null)}
              stats={() => open("stats")}
            />
          )}
        </Dialog>
      )}
    </>
  );
}
