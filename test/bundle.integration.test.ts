import { execFile } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

import { describe, expect, it } from "vitest";

import { message } from "../src/message";

// oxlint-disable-next-line typescript/strict-void-return -- Node types promisify(execFile) with its own overload.
const execFileAsync = promisify(execFile);
const bundlePath = path.resolve(
  import.meta.dirname,
  "..",
  "action",
  "index.mjs"
);

interface Scenario {
  issue: { body: string; number: number };
  label: string;
  template?: string;
}

/** Runs the committed bundle as a runner would, against a local GitHub API. */
async function runBundle({ issue, label, template }: Scenario) {
  const workspace = mkdtempSync(path.join(tmpdir(), "reproduire-bundle-"));
  const requests: unknown[] = [];

  await using server = createServer((req, res) => {
    let body = "";
    req.setEncoding("utf-8");
    req.on("data", (chunk: string) => {
      body += chunk;
    });
    req.on("end", () => {
      requests.push({
        authorization: req.headers.authorization,
        body,
        method: req.method,
        url: req.url,
      });
      res.writeHead(201, { "content-type": "application/json" });
      res.end(JSON.stringify({ id: 1 }));
    });
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (address === null || typeof address === "string") {
    throw new Error("The mock GitHub API has no TCP port");
  }

  try {
    if (template !== undefined) {
      const dir = path.join(workspace, ".github", "reproduire");
      mkdirSync(dir, { recursive: true });
      writeFileSync(path.join(dir, "needs-reproduction.md"), template);
    }
    const eventPath = path.join(workspace, "event.json");
    writeFileSync(eventPath, JSON.stringify({ issue, label: { name: label } }));

    const { stdout } = await execFileAsync(process.execPath, [bundlePath], {
      env: {
        ...process.env,
        GITHUB_API_URL: `http://127.0.0.1:${address.port}`,
        GITHUB_EVENT_PATH: eventPath,
        GITHUB_REPOSITORY: "Hebilicious/reproduire",
        GITHUB_WORKSPACE: workspace,
        INPUT_LABEL: label,
        "INPUT_REPO-TOKEN": "test-token",
      },
      timeout: 30_000,
    });
    return { requests, stdout };
  } finally {
    rmSync(workspace, { force: true, recursive: true });
  }
}

describe("bundled action/index.mjs", () => {
  it("posts the default comment when an issue receives the label", async () => {
    const { requests, stdout } = await runBundle({
      issue: { body: "No reproduction link", number: 12 },
      label: "needs-reproduction",
    });

    expect(stdout).toContain(
      "[reproduire]: Commented on issue 12 because it has the label `needs-reproduction`."
    );
    expect(requests).toStrictEqual([
      {
        authorization: "token test-token",
        body: JSON.stringify({ body: message }),
        method: "POST",
        url: "/repos/Hebilicious/reproduire/issues/12/comments",
      },
    ]);
  });

  it("posts the consumer's own template for a custom label", async () => {
    const { requests } = await runBundle({
      issue: { body: "Issue body", number: 5 },
      label: "custom-label",
      template: "Custom team message",
    });

    expect(requests).toMatchObject([
      { body: JSON.stringify({ body: "Custom team message" }) },
    ]);
  });
});
