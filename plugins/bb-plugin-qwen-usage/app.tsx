import { definePluginApp, useRpc } from "@get-bb/plugin-sdk/app";
import { useCallback, useEffect, useRef, useState } from "react";
import { panelContract } from "./contract.js";
import * as codex from "./codex-mark.js";
import * as qwen from "./mark.js";
import "./panel.css";

type Account = {
  provider: "Codex" | "Qwen";
  used: number | null;
  resetAt: string | null;
  windowLabel: string | null;
};

const marks = { Codex: codex, Qwen: qwen };
const placeholders: Account[] = [
  { provider: "Codex", used: null, resetAt: null, windowLabel: null },
  { provider: "Qwen", used: null, resetAt: null, windowLabel: null },
];

function ProviderMark({
  provider,
  className,
}: {
  provider: Account["provider"];
  className?: string;
}) {
  const { paths, viewBox } = marks[provider];
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox={viewBox}
      fill="currentColor"
      fillRule="evenodd"
    >
      {paths.map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}

function QwenMark({ className }: { className?: string }) {
  return <ProviderMark provider="Qwen" className={className} />;
}

function countdown(resetAt: string | null) {
  if (!resetAt) return null;
  const date = new Date(resetAt);
  if (!Number.isFinite(date.getTime())) return null;
  const remaining = date.getTime() - Date.now();
  const hours = Math.floor(remaining / 3_600_000);
  const minutes = Math.ceil(remaining / 60_000);
  const text =
    hours >= 24
      ? Math.floor(hours / 24) + "d"
      : hours >= 1
        ? hours + "h"
        : minutes > 0
          ? minutes + "m"
          : "Now";
  const title =
    "Resets " +
    date.toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    });
  return { text, title };
}

function AccountTile({ account, reading }: { account: Account; reading: boolean }) {
  const { provider, used, windowLabel } = account;
  const scope = windowLabel?.toLowerCase() ?? "limit";
  const reset = countdown(account.resetAt);
  return (
    <section className="bb-subscription-account" aria-label={provider}>
      <div className="bb-subscription-heading">
        <ProviderMark provider={provider} className="bb-subscription-mark" />
        <h3 className="bb-subscription-name">{provider}</h3>
        {used !== null && (
          <span className="bb-subscription-balance" title={used + "% of " + scope + " used"}>
            {used}%
          </span>
        )}
      </div>
      <div className="bb-subscription-meter">
        {used === null ? (
          <span className="bb-subscription-unavailable">
            {reading ? "Loading…" : "Unavailable"}
          </span>
        ) : (
          <progress
            className="bb-subscription-progress"
            value={Math.min(used, 100)}
            max={100}
            aria-label={provider + " " + scope + " used"}
            title={reset?.title}
          />
        )}
        {used !== null && reset && (
          <span className="bb-subscription-reset" title={reset.title} aria-label={reset.title}>
            {reset.text}
          </span>
        )}
      </div>
    </section>
  );
}

function SubscriptionRow({ accounts, reading }: { accounts: Account[]; reading: boolean }) {
  return (
    <div className="bb-subscription-viewport">
      <div
        className="bb-subscription-strip"
        tabIndex={0}
        role="region"
        aria-label="Weekly provider usage"
      >
        {accounts.map((account, index) => (
          <AccountTile key={account.provider + ":" + index} account={account} reading={reading} />
        ))}
      </div>
    </div>
  );
}

function useAccounts() {
  const rpc = useRpc<typeof panelContract>();
  const [accounts, setAccounts] = useState<Account[]>(placeholders);
  const [reading, setReading] = useState(true);
  const request = useRef(0);
  const busy = useRef(false);
  const load = useCallback(
    async (refresh: boolean) => {
      if (busy.current) return;
      const id = ++request.current;
      busy.current = true;
      setReading(true);
      try {
        const result = await rpc.call("getPanelUsage", { refresh });
        if (id === request.current) setAccounts(result);
      } finally {
        if (id === request.current) {
          busy.current = false;
          setReading(false);
        }
      }
    },
    [rpc],
  );

  useEffect(() => {
    const passive = () => {
      if (document.visibilityState === "visible") void load(false).catch(() => undefined);
    };
    passive();
    const timer = window.setInterval(passive, 60_000);
    window.addEventListener("focus", passive);
    return () => {
      request.current += 1;
      busy.current = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", passive);
    };
  }, [load]);

  return { accounts, reading, load };
}

function UsageFooter() {
  const { accounts, reading } = useAccounts();
  return <SubscriptionRow accounts={accounts} reading={reading} />;
}

function UsageSettings() {
  const { accounts, reading, load } = useAccounts();
  return (
    <section className="bb-subscription-settings">
      <div className="bb-subscription-settings-head">
        <h2>Subscription usage</h2>
        <button
          type="button"
          disabled={reading}
          onClick={() => {
            void load(true).catch(() => undefined);
          }}
        >
          {reading ? "Refreshing…" : "Refresh usage"}
        </button>
      </div>
      <SubscriptionRow accounts={accounts} reading={reading} />
    </section>
  );
}

export default definePluginApp((app) => {
  app.slots.experimental_providerIcon({
    providerKind: "agent",
    providerId: "Qwen",
    icon: QwenMark,
  });
  app.slots.settingsSection({ id: "subscription-usage", component: UsageSettings });
  app.experimental_sidebarFooter.register({
    kind: "disclosure",
    id: "usage",
    label: "Subscription usage",
    icon: "ChartColumn",
    component: UsageFooter,
  });
});
