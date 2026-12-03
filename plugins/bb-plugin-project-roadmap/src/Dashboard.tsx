import {
  experimental_FileLink as FileLink,
  experimental_useRpcMutation,
  UrlLink,
  useBbNavigate,
  useSdk,
} from "@get-bb/plugin-sdk/app";
import { useEffect, useState, type FormEvent } from "react";
import { contract, panelPath, type Snapshot } from "./contract";
import {
  canAdvance,
  describeRoadmap,
  isProposed,
  milestones,
  nextTask,
  type Milestone,
  type Result,
  type Source,
  type Stage,
  type Task,
} from "./roadmap";
import type { Revision } from "./roadmapStore";
import { useRoadmaps, type RoadmapEntry } from "./useRoadmaps";

function SourceLinks({ items, environmentId }: { items: Source[]; environmentId: string }) {
  if (!items.length) return null;
  return (
    <ul className="roadmap-source-links" aria-label="Source documents">
      {items.map((item) => (
        <li key={`${item.path}:${item.ref ?? "working"}:${item.line ?? 0}:${item.label}`}>
          <FileLink
            target={{
              kind: "workspace",
              environmentId,
              path: item.path,
              ...(item.ref ? { experimental_ref: item.ref } : {}),
            }}
            {...(item.line ? { location: { line: item.line } } : {})}
          >
            {item.label}
            {item.ref && ` · ${item.ref.slice(0, 9)}`}
          </FileLink>
        </li>
      ))}
    </ul>
  );
}

function readableDate(value: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(value),
  );
}

function Evidence({ result, environment }: { result: Result; environment: string }) {
  const href = URL.canParse(result.evidence) ? new URL(result.evidence) : null;
  return (
    <div className="roadmap-evidence">
      <small>
        {environment} · {readableDate(result.at)}
      </small>
      <p>
        {href && (href.protocol === "https:" || href.protocol === "http:") ? (
          <UrlLink href={href.href}>View evidence</UrlLink>
        ) : (
          result.evidence
        )}
      </p>
    </div>
  );
}

function ResultForm({
  task,
  revision,
  refresh,
}: {
  task: Task;
  revision: Revision;
  refresh: () => Promise<unknown>;
}) {
  const record = experimental_useRpcMutation({ contract, method: "recordResult" });
  const [draftRevision, setDraftRevision] = useState<Revision | null>(null);
  const [outcome, setOutcome] = useState<Result["outcome"]>(task.result?.outcome ?? "passed");
  const [evidence, setEvidence] = useState("");
  const [message, setMessage] = useState("");
  const stale =
    draftRevision !== null &&
    (draftRevision.sha256 !== revision.sha256 ||
      draftRevision.projectId !== revision.projectId ||
      draftRevision.environmentId !== revision.environmentId ||
      draftRevision.documentPath !== revision.documentPath);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const note = evidence.trim();
    if (!note || record.isPending) return;
    setMessage("");
    try {
      await record.mutate({
        revision: stale ? revision : (draftRevision ?? revision),
        taskId: task.id,
        result: { outcome, evidence: note },
      });
      setEvidence("");
      setDraftRevision(null);
      setMessage("Result saved.");
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "conflict"
      ) {
        await refresh();
        setMessage("The roadmap changed. Review the latest result above before saving again.");
      } else {
        setMessage("Could not save the result. Your draft is still here.");
      }
    }
  }

  return (
    <details className="roadmap-record">
      <summary>{task.result ? "Update result" : "Record result"}</summary>
      <form onSubmit={(event) => void submit(event)}>
        <label>
          Outcome
          <select
            value={outcome}
            onChange={(event) => {
              setDraftRevision(draftRevision ?? revision);
              setOutcome(event.target.value === "blocked" ? "blocked" : "passed");
            }}
          >
            <option value="passed">Passed</option>
            <option value="blocked">Blocked</option>
          </select>
        </label>
        <label className="roadmap-note">
          Evidence link or note
          <textarea
            required
            rows={2}
            maxLength={2000}
            value={evidence}
            onChange={(event) => {
              setDraftRevision(draftRevision ?? revision);
              setEvidence(event.target.value);
            }}
          />
        </label>
        {stale && (
          <p role="status">A newer roadmap is displayed above. Your draft is ready to review.</p>
        )}
        <button
          className="roadmap-button"
          type="submit"
          disabled={record.isPending || !evidence.trim()}
        >
          {record.isPending ? "Saving…" : stale ? "Save against latest" : "Save result"}
        </button>
        {message && <p role="status">{message}</p>}
      </form>
    </details>
  );
}

function TaskRow({
  task,
  milestone,
  revision,
  next,
  stageKind,
  refresh,
}: {
  task: Task;
  milestone: Milestone;
  revision: Revision;
  next: boolean;
  stageKind: Stage["kind"];
  refresh: () => Promise<unknown>;
}) {
  const navigate = useBbNavigate();
  const sdk = useSdk();
  const [error, setError] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(next);
  const status =
    task.result?.outcome === "passed"
      ? "Passed"
      : task.result?.outcome === "blocked"
        ? "Blocked"
        : "Open";

  useEffect(() => {
    if (next) setDetailsOpen(true);
  }, [next]);

  async function openWork() {
    setError("");
    if (task.threadId) {
      try {
        const thread = await sdk.threads.get({ threadId: task.threadId });
        if (thread.projectId !== revision.projectId) {
          setError("The linked thread belongs to a different project.");
          return;
        }
        navigate.toThread(task.threadId);
      } catch {
        setError("The linked BB thread is unavailable.");
      }
      return;
    }
    const sourceText = task.sources
      .map(
        (source) =>
          `- ${source.label} (${source.ref ? `${source.ref}:` : ""}${source.path}${source.line ? `, line ${source.line}` : ""})`,
      )
      .join("\n");
    navigate.toCompose({
      projectId: revision.projectId,
      environmentId: revision.environmentId,
      focusPrompt: true,
      initialPrompt: `Work on ${milestone.id} ${milestone.title}.\n\n${task.title}\n\nAcceptance criteria\n${task.acceptance}\n\nVerification environment\n${task.environment}\n\nSources\n${sourceText || revision.documentPath}`,
    });
  }

  return (
    <article className="roadmap-task" data-next={next || undefined}>
      <div className="roadmap-task-header">
        <div>
          {next && (
            <div className="roadmap-next-label">
              {stageKind === "decision" ? "Open decision" : "Next task"}
            </div>
          )}
          <h3>{task.title}</h3>
          <small data-task-status={status}>
            {status} · {task.environment}
          </small>
        </div>
        {!stageKind && (
          <button
            type="button"
            className="roadmap-button"
            onClick={() => void openWork()}
            aria-label={`Open work for ${task.title}`}
          >
            Open work
          </button>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      <details
        className="roadmap-task-details"
        open={detailsOpen}
        onToggle={(event) => setDetailsOpen(event.currentTarget.open)}
      >
        <summary>Acceptance and evidence</summary>
        <p>{task.acceptance}</p>
        <SourceLinks items={task.sources} environmentId={revision.environmentId} />
        {task.result && <Evidence result={task.result} environment={task.environment} />}
        {stageKind !== "proposal" && (
          <ResultForm task={task} revision={revision} refresh={refresh} />
        )}
      </details>
    </article>
  );
}

function Advance({
  roadmap,
  revision,
  refresh,
}: Extract<Snapshot, { kind: "ready" }> & { refresh: () => Promise<unknown> }) {
  const mutation = experimental_useRpcMutation({ contract, method: "advanceMilestone" });
  const [error, setError] = useState("");
  const all = milestones(roadmap);
  const index = all.findIndex((item) => item.id === roadmap.current);
  const active = all[index];
  if (!active || !canAdvance(active)) return null;
  const next = all[index + 1];
  if (next && isProposed(roadmap, next.id)) {
    return (
      <p>Approve and order the proposed milestone in the roadmap document before advancing.</p>
    );
  }

  async function advance() {
    setError("");
    try {
      await mutation.mutate(revision);
    } catch {
      await refresh();
      setError("Could not advance. Review the latest milestone and task results.");
    }
  }

  return (
    <div className="roadmap-advance">
      <button
        type="button"
        className="roadmap-button"
        disabled={mutation.isPending}
        onClick={() => void advance()}
      >
        {mutation.isPending ? "Saving…" : next ? `Advance to ${next.id}` : "Complete roadmap"}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export function Dashboard({
  subPath,
  path = panelPath,
}: {
  subPath: string;
  path?: RoadmapEntry["path"];
}) {
  const entries = useRoadmaps();
  const { query } = entries.find((entry) => entry.path === path) ?? entries[0];
  const switchable = entries.filter(
    (entry) => entry.path === panelPath || entry.path === path || entry.projectId,
  );
  const navigate = useBbNavigate();
  const data = query.data;
  const navigation = switchable.length > 1 && (
    <nav className="roadmap-switcher" aria-label="Roadmaps">
      {switchable.map((entry) => (
        <button
          key={entry.path}
          className="roadmap-button"
          type="button"
          aria-pressed={entry.path === path}
          onClick={() => {
            if (entry.path !== path) navigate.toPluginPanel(entry.path);
          }}
        >
          {entry.title}
        </button>
      ))}
    </nav>
  );
  if (!data || data.kind !== "ready") {
    const loading = !data && !query.error;
    return (
      <main className="roadmap-dashboard">
        {navigation}
        <h1>{loading ? "Loading roadmap…" : "Status unavailable"}</h1>
        {data?.kind === "unavailable" && <p>{data.message}</p>}
        {!loading && (
          <button className="roadmap-button" type="button" onClick={() => void query.refetch()}>
            Retry
          </button>
        )}
      </main>
    );
  }

  const { roadmap, revision } = data;
  const { active, status, stages } = describeRoadmap(roadmap);
  const selected =
    stages.find(({ stage }) => encodeURIComponent(stage.id) === subPath) ??
    stages.find(({ state }) => state === "Current") ??
    stages[stages.length - 1];
  const stage = selected.stage;
  const primary = stage.milestones.find((item) => item.id === active?.id) ?? stage.milestones[0];
  const task = primary.id === active?.id ? nextTask(primary) : undefined;
  const rest = primary.tasks.filter((item) => item.id !== task?.id);
  const tasks = [
    ...(task ? [task] : []),
    ...rest.filter((item) => item.result?.outcome !== "passed"),
    ...rest.filter((item) => item.result?.outcome === "passed"),
  ];

  return (
    <main className="roadmap-dashboard">
      {navigation}
      <div className="roadmap-heading">
        <div>
          <h1>{roadmap.title}</h1>
          <p>{active ? `${active.id} ${active.title} · ${status}` : "Complete"}</p>
        </div>
        <button
          className="roadmap-button"
          type="button"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          {query.isFetching ? "Refreshing…" : "Refresh"}
        </button>
      </div>
      {query.error && <p role="status">Could not refresh. Showing the last loaded roadmap.</p>}
      {roadmap.overview && (
        <section className="roadmap-overview" aria-label={roadmap.overview.title}>
          <h2>{roadmap.overview.title}</h2>
          <p>{roadmap.overview.summary}</p>
          <SourceLinks items={roadmap.overview.sources} environmentId={revision.environmentId} />
        </section>
      )}
      <nav className="roadmap-stages" aria-label="Roadmap stages">
        {stages.map(({ stage: item, state }) => (
          <button
            key={item.id}
            type="button"
            data-progress={state}
            aria-pressed={item.id === stage.id}
            onClick={() => navigate.toPluginPanel(path, { subPath: item.id })}
          >
            <span>
              {state !== "Proposed" && (
                <>
                  <b>{item.id}</b>{" "}
                </>
              )}
              {item.title}
            </span>
            <small>
              {state === "Done" ? "✓" : state === "Current" ? "●" : "○"}{" "}
              {state === "Current" && item.kind === "decision" ? "Decision" : state}
            </small>
          </button>
        ))}
      </nav>
      <section className="roadmap-milestone" aria-label={`${primary.id} ${primary.title}`}>
        <h2>
          {selected.state !== "Proposed" && `${primary.id} `}
          {primary.title}
        </h2>
        <p>{primary.summary}</p>
        {primary.id === active?.id && <Advance {...data} refresh={query.refetch} />}
        {tasks.map((item) => (
          <TaskRow
            key={item.id}
            task={item}
            milestone={primary}
            revision={revision}
            next={item.id === task?.id}
            stageKind={stage.kind}
            refresh={query.refetch}
          />
        ))}
        <SourceLinks items={primary.sources} environmentId={revision.environmentId} />
      </section>
      {stage.milestones
        .filter((item) => item.id !== primary.id)
        .map((item) => (
          <details className="roadmap-other" key={item.id}>
            <summary>
              {item.id} {item.title}
            </summary>
            <p>{item.summary}</p>
            <SourceLinks items={item.sources} environmentId={revision.environmentId} />
            {item.tasks.map((other) => (
              <TaskRow
                key={other.id}
                task={other}
                milestone={item}
                revision={revision}
                next={false}
                stageKind={stage.kind}
                refresh={query.refetch}
              />
            ))}
          </details>
        ))}
      <footer className="roadmap-footer">
        <span>Updated {readableDate(roadmap.updatedAt)}</span>
        <FileLink
          target={{
            kind: "workspace",
            environmentId: revision.environmentId,
            path: revision.documentPath,
          }}
        >
          Open roadmap document
        </FileLink>
      </footer>
    </main>
  );
}
