import { useState } from "react";
import { useParams, useSearchParams } from "react-router";
import { Button, ButtonLink, ConfirmDialog, LoadingLine, ShareIcon, SubScreen, Sunburst } from "../../design-system";
import { shareText } from "../../games/shared/share";
import { formatNumber, formatPlayerDate } from "../../lib/dates";
import { useLoad } from "../../lib/useLoad";
import { ANSWER_MAX, SEASON_PATH, seasonsApi, type Contest } from "./seasonsApi";

/**
 * A season contest (prototype SG5-SG8): how it works, answer the riddles in your own words,
 * submit once, then wait for the winners. People read the answers and pick winners.
 */
export function ContestScreen() {
  const { contestId = "" } = useParams();
  const contest = useLoad(() => seasonsApi.contest(contestId), contestId);
  return (
    <SubScreen title="Contest">
      {contest.state.status !== "ready" ? <LoadingLine failed={contest.state.status === "failed"} what="the contest" /> : <ContestBody c={contest.state.data} onChange={contest.replace} />}
    </SubScreen>
  );
}

function ContestBody({ c, onChange }: { c: Contest; onChange: (c: Contest) => void }) {
  const [step, setStep] = useState<number | null>(null);
  if (c.submittedOn !== null) return <Submitted c={c} />;
  if (step === null) return <ContestIntro c={c} onStart={() => setStep(0)} />;
  return <Answering c={c} step={step} setStep={setStep} onChange={onChange} />;
}

function ContestIntro({ c, onStart }: { c: Contest; onStart: () => void }) {
  const steps = [`Answer ${c.riddles.length} riddles in your own words.`, `Entries close on ${formatPlayerDate(c.closesOn)} at 11:59 PM.`, `Our team reads every answer and picks ${c.winnersCount} winners.`, `Winners are announced on ${formatPlayerDate(c.announceOn)}.`];
  return (
    <>
      <Sunburst>
        <div className="flex flex-col items-center gap-1 p-4 text-center">
          <span className="text-mini font-bold tracking-widest">{c.seasonName.toUpperCase()} CONTEST</span>
          <b className="text-heading">{c.title}</b>
          <span className="rounded-full bg-card px-3 py-1 text-xs font-bold ring-2 ring-ink">
            {c.winnersCount} winners receive {formatNumber(c.prizeLc)} LC each
          </span>
        </div>
      </Sunburst>
      <h2 className="m-0 text-title font-extrabold">How it works</h2>
      <ol className="m-0 flex flex-col gap-1.5 pl-5 text-sm">
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <p className="m-0 text-xs text-muted">One entry per player. Answers can't be changed after you submit.</p>
      <div className="mt-auto">
        <Button onClick={onStart}>Start</Button>
      </div>
    </>
  );
}

function Answering({ c, step, setStep, onChange }: { c: Contest; step: number; setStep: (n: number) => void; onChange: (c: Contest) => void }) {
  const [answers, setAnswers] = useState(() => c.riddles.map((_, i) => c.answers[i] ?? ""));
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState(false);
  const riddle = c.riddles[step];
  const last = step === c.riddles.length - 1;
  const save = async () => {
    const saved = await seasonsApi.saveAnswers(c.id, answers).catch(() => null);
    if (saved !== null) onChange(saved);
  };
  const submit = async () => {
    await save();
    const sent = await seasonsApi.submit(c.id).catch(() => null);
    setConfirming(false);
    if (sent === null) setProblem(true);
    else onChange(sent);
  };
  if (riddle === undefined) return null;
  return (
    <>
      <p className="m-0 text-sm font-bold">
        Riddle {step + 1} of {c.riddles.length}
      </p>
      <p className="m-0 rounded-card bg-card px-3.5 py-3 text-lead font-bold shadow-card">{riddle.text}</p>
      <label className="flex flex-col gap-1 text-sm font-bold">
        Your answer
        <textarea
          value={answers[step]}
          maxLength={ANSWER_MAX}
          onChange={(e) => setAnswers(answers.map((a, i) => (i === step ? e.target.value : a)))}
          onBlur={() => void save()}
          rows={3}
          className="rounded-tab bg-card px-3 py-2 font-normal ring-2 ring-ink"
        />
      </label>
      <p className="m-0 text-xs text-muted">Your answers save as you go. You can edit them until you submit.</p>
      {problem && <p className="m-0 text-sm text-kyn-red">Answer every riddle before you submit.</p>}
      <div className="mt-auto flex gap-2">
        <Button variant="secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </Button>
        {last ? (
          <Button onClick={() => setConfirming(true)}>Submit</Button>
        ) : (
          <Button
            onClick={() => {
              void save();
              setStep(step + 1);
            }}
          >
            Next
          </Button>
        )}
      </div>
      <ConfirmDialog open={confirming} title="Submit your answers? You won't be able to change them." confirmLabel="Submit" cancelLabel="Go back" onConfirm={() => void submit()} onCancel={() => setConfirming(false)} />
    </>
  );
}

function Submitted({ c }: { c: Contest }) {
  return (
    <>
      <span className="w-fit rounded-full bg-ink px-2.5 py-1 text-mini font-bold text-card">{formatPlayerDate(c.announceOn).toUpperCase()}</span>
      <h2 className="m-0 text-heading font-extrabold">Entry submitted</h2>
      <p className="m-0 text-sm">
        Winners of the {c.title} will be announced on {formatPlayerDate(c.announceOn)}. We'll tell you in the KYN app.
      </p>
      <details className="rounded-card bg-card px-3 py-2.5 text-sm shadow-card">
        <summary className="cursor-pointer font-bold">Your {c.answers.length} answers · locked</summary>
        <ol className="m-0 mt-1 pl-5">
          {c.answers.map((a, i) => (
            <li key={c.riddles[i]?.n ?? i}>{a}</li>
          ))}
        </ol>
      </details>
      <ButtonLink to={SEASON_PATH} variant="secondary">
        Back to {c.seasonName}
      </ButtonLink>
    </>
  );
}

/** Winners (prototype SG9 you won, SG10 not this time). The demo previews both with ?preview=won|lost. */
export function ContestResultsScreen() {
  const { contestId = "" } = useParams();
  const [params] = useSearchParams();
  const preview = params.get("preview");
  const results = useLoad(() => seasonsApi.results(contestId, preview), `${contestId}|${preview ?? ""}`);
  if (results.state.status !== "ready") return <SubScreen title="Results">{<LoadingLine failed={results.state.status === "failed"} what="the results" />}</SubScreen>;
  const r = results.state.data;
  if (!r.announced) return <SubScreen title="Results">Winners are announced on {formatPlayerDate(r.announceOn)}.</SubScreen>;
  return (
    <SubScreen title="Results">
      <span className="w-fit rounded-full bg-ink px-2.5 py-1 text-mini font-bold text-card">{r.title.toUpperCase()}</span>
      <h2 className="m-0 text-hero font-extrabold">{r.won ? "You won" : "Results are in"}</h2>
      <p className="m-0 text-sm">{r.won ? `${formatNumber(r.prizeLc)} Lit Coins have been added to your balance.` : `Thanks for entering the ${r.title}. You weren't picked this time.`}</p>
      <ul aria-label="Winners" className="m-0 flex list-none flex-col gap-1.5 p-0">
        {r.winners.map((w) => (
          <li key={w.name} className={`flex justify-between rounded-tab px-3 py-2.5 text-sm font-bold shadow-icon-button ${w.isMe ? "bg-cream ring-2 ring-ink" : "bg-card"}`}>
            <span>{w.isMe ? "You" : w.name}</span>
            <span>{formatNumber(r.prizeLc)} LC</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col gap-2">
        {r.won && (
          <Button variant="secondary" onClick={() => void shareText(`I won the ${r.title} on Lit Arcade.`)}>
            <ShareIcon /> Share
          </Button>
        )}
        <ButtonLink to="/">Back to Home</ButtonLink>
      </div>
    </SubScreen>
  );
}
