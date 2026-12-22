import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { run } from "../src/action";
import type { RunDeps } from "../src/action";
import { message } from "../src/message";
import { getMessage } from "../src/utils";

type Payload = NonNullable<RunDeps["context"]>["payload"];

async function runWith(payload: Payload, apiError?: Error) {
  const comments: unknown[] = [];
  const failures: string[] = [];
  const logs: string[] = [];

  await run({
    context: { payload, repo: { owner: "Hebilicious", repo: "reproduire" } },
    getClient: () => ({
      issues: {
        createComment: async (params) => {
          if (apiError) {
            throw apiError;
          }
          comments.push(params);
          await Promise.resolve();
        },
      },
    }),
    getMessage: () => "Please provide a minimal reproduction.",
    getReproductionLabel: () => "needs-reproduction",
    log: (text) => {
      logs.push(text);
    },
    setFailed: (text) => {
      failures.push(text);
    },
  });

  return { comments, failures, logs };
}

describe("reproduire action", () => {
  it("comments with the resolved message when an issue receives the target label", async () => {
    const result = await runWith({
      issue: { body: "Steps missing", number: 42 },
      label: { name: "needs-reproduction" },
    });

    expect(result).toStrictEqual({
      comments: [
        {
          body: "Please provide a minimal reproduction.",
          issue_number: 42,
          owner: "Hebilicious",
          repo: "reproduire",
        },
      ],
      failures: [],
      logs: [
        "Commented on issue 42 because it has the label `needs-reproduction`.",
      ],
    });
  });

  it.each<[string, Payload]>([
    [
      "pull requests",
      {
        issue: { body: "PR body", number: 1 },
        label: { name: "needs-reproduction" },
        pull_request: { url: "https://example.invalid/pr/1" },
      },
    ],
    [
      "issues with an empty body",
      {
        issue: { body: "", number: 2 },
        label: { name: "needs-reproduction" },
      },
    ],
    [
      "issues with a null body",
      {
        issue: { body: null, number: 3 },
        label: { name: "needs-reproduction" },
      },
    ],
  ])("skips %s", async (_name, payload) => {
    await expect(runWith(payload)).resolves.toStrictEqual({
      comments: [],
      failures: [],
      logs: ["Not an issue or has no body."],
    });
  });

  it("skips issues labeled with a different label", async () => {
    const result = await runWith({
      issue: { body: "Bug details", number: 7 },
      label: { name: "enhancement" },
    });

    expect(result).toStrictEqual({
      comments: [],
      failures: [],
      logs: ["Issue was labeled `enhancement`."],
    });
  });

  it("reports API failures via setFailed", async () => {
    const result = await runWith(
      {
        issue: { body: "Bug details", number: 9 },
        label: { name: "needs-reproduction" },
      },
      new Error("API rate limit exceeded")
    );

    expect(result).toStrictEqual({
      comments: [],
      failures: ["API rate limit exceeded"],
      logs: [],
    });
  });

  it("loads a custom message from .github/reproduire/needs-reproduction.md when present", () => {
    const workspace = mkdtempSync(path.join(tmpdir(), "reproduire-msg-"));
    try {
      expect(getMessage(workspace)).toBe(message);

      const dir = path.join(workspace, ".github", "reproduire");
      mkdirSync(dir, { recursive: true });
      writeFileSync(
        path.join(dir, "needs-reproduction.md"),
        "Custom reproduction guide"
      );

      expect(getMessage(workspace)).toBe("Custom reproduction guide");
    } finally {
      rmSync(workspace, { force: true, recursive: true });
    }
  });
});
