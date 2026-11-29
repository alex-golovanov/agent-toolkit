export const listMethod = "provider-usage.v1.listResources";
export const getMethod = "provider-usage.v1.getResource";

const string = { type: "string" };
const nullableString = { type: ["string", "null"] };
const object = (properties) => ({ type: "object", properties, required: Object.keys(properties) });

function schema(json, valid) {
  const convert = () => json;
  return {
    "~standard": {
      version: 1,
      vendor: "qwen-usage",
      validate: (value) =>
        valid(value) ? { value } : { issues: [{ message: "Invalid Qwen usage value." }] },
      jsonSchema: { input: convert, output: convert },
    },
  };
}

const empty = (value) =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  Object.keys(value).length === 0;
const accountFields = {
  accountEmail: nullableString,
  planLabel: nullableString,
  plan: { type: "null" },
};
const window = object({
  id: { const: "weekly" },
  kind: { const: "weekly" },
  label: string,
  usedPercent: { type: "number", minimum: 0, maximum: 100 },
  resetsAt: string,
  model: { type: "null" },
  cost: { type: "null" },
});
const measurement = object({
  accountKey: nullableString,
  observedAt: { type: ["integer", "null"] },
  usage: {
    oneOf: [
      object({
        ...accountFields,
        status: { const: "ok" },
        windows: { type: "array", items: window },
      }),
      object({ ...accountFields, status: { const: "expired" } }),
      object({ ...accountFields, status: { const: "unauthenticated" } }),
      object({ ...accountFields, status: { const: "error" }, message: string }),
    ],
  },
});
const resource = object({
  id: string,
  providerId: string,
  label: string,
  accountKey: nullableString,
  scope: object({ kind: { const: "host" }, hostId: string, hostName: string }),
});

export const contract = {
  [listMethod]: {
    input: schema({ type: "object", additionalProperties: false }, empty),
    output: schema(object({ resources: { type: "array", items: resource } }), (value) =>
      Array.isArray(value?.resources),
    ),
  },
  [getMethod]: {
    input: schema(
      object({ resourceId: string, refresh: { type: "boolean" } }),
      (value) => typeof value?.resourceId === "string" && typeof value.refresh === "boolean",
    ),
    output: schema(
      measurement,
      (value) =>
        (value?.accountKey === null || typeof value?.accountKey === "string") &&
        ["ok", "error", "expired", "unauthenticated"].includes(value?.usage?.status),
    ),
  },
};

export const appearanceContract = {
  getAppearance: {
    input: schema({ type: "object", additionalProperties: false }, empty),
    output: schema(
      object({
        showOnlySubscriptions: { type: "boolean" },
        layout: { enum: ["text", "bar", "minimal"] },
      }),
      (value) =>
        typeof value?.showOnlySubscriptions === "boolean" &&
        ["text", "bar", "minimal"].includes(value.layout),
    ),
  },
};
