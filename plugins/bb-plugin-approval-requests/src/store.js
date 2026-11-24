import { randomUUID } from "node:crypto";

export const migrations = [
  `CREATE TABLE approval_requests (
    id TEXT PRIMARY KEY,
    thread_id TEXT NOT NULL,
    request TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'pending'
      CHECK (state IN ('pending', 'sending', 'unconfirmed', 'closed')),
    decision TEXT CHECK (decision IN ('approved', 'denied', 'dismissed'))
  )`,
  "CREATE INDEX approval_requests_by_thread ON approval_requests (thread_id, state)",
];

function readRecord(row) {
  return { ...row, request: JSON.parse(row.request) };
}

export function createApprovalStore(db) {
  const openRows = db.prepare(
    "SELECT id, request, state, decision FROM approval_requests WHERE thread_id = ? AND state != 'closed' ORDER BY rowid",
  );
  const openMatch = db.prepare(
    "SELECT id FROM approval_requests WHERE thread_id = ? AND request = ? AND state != 'closed' ORDER BY rowid LIMIT 1",
  );
  const insert = db.prepare(
    "INSERT INTO approval_requests (id, thread_id, request) VALUES (?, ?, ?)",
  );
  const claim = db.prepare(
    "UPDATE approval_requests SET state = 'sending', decision = ? WHERE thread_id = ? AND id = ? AND state = 'pending' RETURNING id, request, state, decision",
  );
  const dismiss = db.prepare(
    "UPDATE approval_requests SET state = 'closed', decision = COALESCE(decision, 'dismissed') WHERE thread_id = ? AND id = ? AND state IN ('pending', 'unconfirmed')",
  );
  const finish = db.prepare(
    "UPDATE approval_requests SET state = ? WHERE thread_id = ? AND id = ? AND state IN ('sending', 'unconfirmed')",
  );
  const removeThread = db.prepare("DELETE FROM approval_requests WHERE thread_id = ?");

  // A reload can interrupt delivery after the choice is saved. An uncertain
  // decision stays visible for dismissal and is never submitted a second time.
  db.prepare("UPDATE approval_requests SET state = 'unconfirmed' WHERE state = 'sending'").run();

  const open = db.transaction((threadId, request) => {
    const serialized = JSON.stringify(request);
    const existing = openMatch.get(threadId, serialized);
    if (existing) return existing.id;
    const id = randomUUID();
    insert.run(id, threadId, serialized);
    return id;
  });

  return {
    open,
    list: (threadId) => openRows.all(threadId).map(readRecord),
    claim(threadId, id, decision) {
      const row = claim.get(decision, threadId, id);
      return row ? readRecord(row) : null;
    },
    dismiss: (threadId, id) => dismiss.run(threadId, id).changes === 1,
    finish: (threadId, id, state) => finish.run(state, threadId, id),
    removeThread: (threadId) => removeThread.run(threadId),
  };
}
