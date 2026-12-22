import { setFailed } from "@actions/core";
import { context } from "@actions/github";

import { coreLog, getClient, getMessage, getReproductionLabel } from "./utils";

interface IssuePayload {
  body?: string | null;
  number: number;
}

interface LabelPayload {
  name?: string;
}

interface ActionContext {
  payload: {
    issue?: IssuePayload;
    label?: LabelPayload;
    pull_request?: unknown;
  };
  repo: {
    owner: string;
    repo: string;
  };
}

interface CommentClient {
  issues: {
    createComment: (params: {
      body: string;
      issue_number: number;
      owner: string;
      repo: string;
    }) => Promise<unknown>;
  };
}

export interface RunDeps {
  context?: ActionContext;
  getClient?: () => CommentClient;
  getMessage?: () => string;
  getReproductionLabel?: () => string;
  log?: (text: string) => void;
  setFailed?: (message: string) => void;
}

function hasText(body: string | null | undefined): boolean {
  return typeof body === "string" && body.length > 0;
}

export async function run(deps: RunDeps = {}): Promise<void> {
  const fail = deps.setFailed ?? setFailed;
  const log = deps.log ?? coreLog;
  const resolveLabel = deps.getReproductionLabel ?? getReproductionLabel;
  const resolveClient = deps.getClient ?? getClient;
  const resolveMessage = deps.getMessage ?? getMessage;
  const actionContext: ActionContext = deps.context ?? context;

  try {
    const {
      repo,
      payload: { issue, pull_request: pullRequest, label },
    } = actionContext;

    if (
      pullRequest !== undefined ||
      issue === undefined ||
      !hasText(issue.body)
    ) {
      log("Not an issue or has no body.");
      return;
    }

    const newLabel = label?.name;
    const reproductionLabel = resolveLabel();
    if (newLabel !== reproductionLabel) {
      log(`Issue was labeled \`${newLabel ?? ""}\`.`);
      return;
    }

    const client = resolveClient();
    const issueCommon = { ...repo, issue_number: issue.number };
    await client.issues.createComment({
      ...issueCommon,
      body: resolveMessage(),
    });
    log(
      `Commented on issue ${issue.number} because it has the label \`${reproductionLabel}\`.`
    );
  } catch (error) {
    fail(error instanceof Error ? error.message : "Unknown error");
  }
}
