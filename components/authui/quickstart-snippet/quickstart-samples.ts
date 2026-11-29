import type { CodeLanguage } from "../api-kit/highlight"

// Copyright (c) 2026 AuthUI · quickstart-snippet 1.0.0 · MIT License · https://authui.pro/license

/** The languages this quickstart offers, in tab order. */
export type QuickstartLanguage =
  "curl" | "node" | "python"

export const QUICKSTART_LANGUAGES: readonly QuickstartLanguage[] = ["curl", "node", "python"]

/** One language's quickstart: install the SDK, put the key in the environment, run a request. */
export interface QuickstartSample {
  /** The tab label: "cURL", "Node.js", "Python", "Go", "PHP". */
  label: string
  /** The install command, prompt included ("$ pip install example-sdk"); none for cURL. */
  install?: string
  /** Where the key goes: a file name and its line, with a placeholder (never a real key). */
  env: { file: string; code: string; language: CodeLanguage }
  /** The first request: its file name, code and language. */
  run: { file: string; code: string; language: CodeLanguage }
}

/** The example response the last step shows (what `run` prints in full). */
export interface QuickstartResponse {
  status: number
  /** "Created". */
  reason: string
  durationMs: number
  /** The JSON body, formatted. */
  body: string
}

const ENV_FILE = {
  file: ".env",
  code: "EXAMPLE_API_KEY=<paste your test key>",
  language: "shell",
} as const

/**
 * Your API's quickstart in each language. Edit these to your SDK names, host and first call: the
 * block only lays them out. Keys are read from `EXAMPLE_API_KEY`; the samples never hold a key.
 */
export const QUICKSTART_SAMPLES: Record<QuickstartLanguage, QuickstartSample> = {
  curl: {
    label: "cURL",
    env: {
      file: "Terminal",
      code: "$ export EXAMPLE_API_KEY=<paste your test key>",
      language: "shell",
    },
    run: {
      file: "Terminal",
      language: "shell",
      code: `$ curl https://api.example.com/v1/users \\
  -H "Authorization: Bearer $EXAMPLE_API_KEY" \\
  -H "Example-Version: 2026-10-01" \\
  -d email=you@example.com`,
    },
  },
  node: {
    label: "Node.js",
    install: "$ npm install example-sdk",
    env: ENV_FILE,
    run: {
      file: "quickstart.mjs",
      language: "js",
      code: `import Example from "example-sdk"

const client = new Example({ apiKey: process.env.EXAMPLE_API_KEY })

const user = await client.users.create({ email: "you@example.com" })
console.log(user.id) // usr_test_8Fq2Lm`,
    },
  },
  python: {
    label: "Python",
    install: "$ pip install example-sdk",
    env: ENV_FILE,
    run: {
      file: "quickstart.py",
      language: "python",
      code: `import os
from example import Example

client = Example(api_key=os.environ["EXAMPLE_API_KEY"])

user = client.users.create(email="you@example.com")
print(user.id)  # usr_test_8Fq2Lm`,
    },
  },
}

/** What the first request answers. */
export const QUICKSTART_RESPONSE: QuickstartResponse = {
  status: 201,
  reason: "Created",
  durationMs: 182,
  body: `{
  "id": "usr_test_8Fq2Lm",
  "object": "user",
  "email": "you@example.com",
  "created": 1795795331
}`,
}
