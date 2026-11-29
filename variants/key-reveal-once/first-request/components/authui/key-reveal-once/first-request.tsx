"use client"

import { CodeTabs, type CodeSample } from "../api-kit/code-block"
import { formatMs } from "../api-kit/format"
import { JsonView } from "../api-kit/json-view"
import { HttpStatus } from "../api-kit/status-badge"

// Copyright (c) 2026 AuthUI · key-reveal-once 1.0.0 · MIT License · https://authui.pro/license

/** What your backend got back when it tried the new key (shown under the request). */
export interface FirstResponse {
  status: number
  /** "OK". */
  reason?: string
  durationMs?: number
  /** The request id: "req_8KdV4n". */
  id?: string
  body: unknown
}

/** The first request in cURL, Node.js and Python, with the new key filled in. */
export function firstRequestSamples(secret: string, url: string, version?: string): CodeSample[] {
  const versionCurl = version ? ` \\\n  -H "Example-Version: ${version}"` : ""
  const versionJs = version ? `,\n    "Example-Version": "${version}"` : ""
  const versionPy = version ? `,\n             "Example-Version": "${version}"` : ""
  return [
    {
      value: "curl",
      label: "cURL",
      language: "shell",
      code: `$ curl ${url} \\\n  -H "Authorization: Bearer ${secret}"${versionCurl}`,
    },
    {
      value: "node",
      label: "Node.js",
      language: "js",
      code: `const res = await fetch("${url}", {\n  headers: {\n    Authorization: "Bearer ${secret}"${versionJs},\n  },\n})\nconsole.log(await res.json())`,
    },
    {
      value: "python",
      label: "Python",
      language: "python",
      code: `import requests\n\nres = requests.get("${url}",\n    headers={"Authorization": "Bearer ${secret}"${versionPy}})\nprint(res.json())`,
    },
  ]
}

/**
 * The one place the full key is filled in: a first request to copy and run, and, when your
 * backend tried it, the response.
 */
export function FirstRequest({
  secret,
  url = "https://api.example.com/v1/projects",
  version,
  response,
  locale = "en-US",
}: {
  secret: string
  url?: string
  /** Sent as `Example-Version`. */
  version?: string
  response?: FirstResponse
  locale?: string
}) {
  return (
    <div className="grid min-w-0 gap-2">
      <CodeTabs samples={firstRequestSamples(secret, url, version)} wrap label="First request" />
      {response && (
        <JsonView
          value={response.body}
          header={
            <HttpStatus
              code={response.status}
              reason={[
                response.reason,
                response.durationMs && formatMs(response.durationMs, locale),
              ]
                .filter(Boolean)
                .join(" · ")}
            />
          }
          title={response.id}
          copy={false}
          label="Response"
        />
      )}
    </div>
  )
}
