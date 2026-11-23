export const rendererId = "approval-request";

const textLimits = {
  action: 140,
  details: 1200,
  service: 120,
  model: 120,
  sourceAsset: 260,
  retryPolicy: 240,
  maximumCost: 100,
};

const textField = (field, description) => ({
  type: "string",
  minLength: 1,
  maxLength: textLimits[field],
  description,
});

export const parameters = {
  type: "object",
  additionalProperties: false,
  properties: {
    action: textField("action", "A short description of the exact action and purpose."),
    details: textField(
      "details",
      "The precise scope and effects of the action. Required for unpaid requests.",
    ),
    paid: {
      type: "object",
      additionalProperties: false,
      description: "Required for any billable model or service request.",
      properties: {
        service: textField("service", "Exact service or provider."),
        model: textField("model", "Exact model or service operation."),
        sourceAssets: {
          type: "array",
          maxItems: 20,
          items: textField("sourceAsset", "A source asset name or reference."),
          description:
            "Every source asset for this request. Pass an empty list when there are none.",
        },
        submissions: {
          type: "integer",
          minimum: 1,
          maximum: 1000,
          description: "Number of initial submissions.",
        },
        retryPolicy: textField(
          "retryPolicy",
          "The exact retry conditions and limit, or No retries.",
        ),
        maximumCost: textField(
          "maximumCost",
          "Maximum total cost with currency, including any retries.",
        ),
      },
      required: ["service", "model", "sourceAssets", "submissions", "retryPolicy", "maximumCost"],
    },
  },
  required: ["action"],
};

function readText(value, field) {
  if (typeof value !== "string" || !value.trim() || value.length > textLimits[field]) {
    throw new Error("Provide a valid " + field + ".");
  }
  return value.trim();
}

function readPaid(value) {
  if (
    !value ||
    typeof value !== "object" ||
    !Array.isArray(value.sourceAssets) ||
    value.sourceAssets.length > 20 ||
    !Number.isInteger(value.submissions) ||
    value.submissions < 1 ||
    value.submissions > 1000
  ) {
    throw new Error("Provide the paid request's source assets and number of submissions.");
  }
  return {
    service: readText(value.service, "service"),
    model: readText(value.model, "model"),
    sourceAssets: value.sourceAssets.map((asset) => readText(asset, "sourceAsset")),
    submissions: value.submissions,
    retryPolicy: readText(value.retryPolicy, "retryPolicy"),
    maximumCost: readText(value.maximumCost, "maximumCost"),
  };
}

export function readRequest(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Provide an approval request.");
  }
  const action = readText(value.action, "action");
  const paid = value.paid == null ? null : readPaid(value.paid);
  const details = value.details == null && paid ? null : readText(value.details, "details");
  return { action, details, paid };
}

export function requestLines({ details, paid }) {
  const lines = details ? [{ text: details }] : [];
  if (paid) {
    const submissions =
      paid.submissions + (paid.submissions === 1 ? " submission" : " submissions");
    lines.push(
      { text: paid.service + " · " + paid.model },
      paid.sourceAssets.length
        ? { text: "Source ", assets: paid.sourceAssets }
        : { text: "Source assets: None" },
      { text: [submissions, paid.retryPolicy, paid.maximumCost + " maximum"].join(" · ") },
    );
  }
  return lines;
}

export function readDecision(value) {
  return value === "approved" || value === "denied" ? value : "unresolved";
}
