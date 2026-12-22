import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { getInput, info } from "@actions/core";
import { getOctokit } from "@actions/github";

import { message } from "./message";

const actionName = "reproduire" as const;
const defaultLabel = "needs-reproduction";

export function coreLog(text: string): void {
  info(`[${actionName}]: ${text}`);
}

export function getReproductionLabel(): string {
  const configured = getInput("label");
  return configured.length > 0 ? configured : defaultLabel;
}

export function getClient() {
  const inputToken = getInput("repo-token");
  const token =
    inputToken.length > 0 ? inputToken : (process.env.GITHUB_TOKEN ?? "");
  return getOctokit(token).rest;
}

export function getMessage(
  workspace = process.env.GITHUB_WORKSPACE ?? ""
): string {
  if (workspace.length > 0) {
    const userPath = path.join(
      workspace,
      ".github",
      actionName,
      "needs-reproduction.md"
    );
    if (existsSync(userPath)) {
      return readFileSync(userPath, "utf-8");
    }
  }
  return message;
}
