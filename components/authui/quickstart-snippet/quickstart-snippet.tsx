"use client"

import { useId, useState } from "react"

import { BookIcon, KeyRoundIcon } from "lucide-react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

import { CodeBlock, LanguageTabs } from "../api-kit/code-block"
import { HttpStatus } from "../api-kit/status-badge"
import { StepMark } from "../api-kit/stepper"
import { FirstRequestBracesGlassArt } from "../illustrations/first-request-braces-glass-art"
import {
  QUICKSTART_LANGUAGES,
  QUICKSTART_RESPONSE,
  QUICKSTART_SAMPLES,
  type QuickstartLanguage,
  type QuickstartResponse,
  type QuickstartSample,
} from "./quickstart-samples"

// Copyright (c) 2026 AuthUI · quickstart-snippet 1.0.0 · MIT License · https://authui.pro/license

/** A numbered step of the quickstart. */
export type QuickstartStep = "install" | "env" | "run"

/** The steps this quickstart shows, in order (cURL skips Install: nothing to install). */
const STEPS: readonly QuickstartStep[] = [
  "install",
  "env",
  "run",
]

/** The rail's name for a step, and the heading over its code. */
const STEP_COPY: Record<QuickstartStep, { rail: string; heading: string }> = {
  install: { rail: "Install the SDK", heading: "Install" },
  env: { rail: "Add your test key", heading: "Add your key" },
  run: { rail: "Run your first request", heading: "Run" },
}

const COUNT = ["", "One step", "Two steps", "Three steps"]

/** The leading "$ " of a shell line is shown, never copied. */
const withoutPrompt = (code: string) => code.replace(/^\$ /gm, "")

export interface QuickstartSnippetProps {
  /** The API's host in the intro: "api.example.com". */
  host?: string
  /** The samples per language (default: `QUICKSTART_SAMPLES` in `./quickstart-samples`). */
  samples?: Record<QuickstartLanguage, QuickstartSample>
  /** The tab open first. */
  defaultLanguage?: QuickstartLanguage
  /** Called when the reader picks another language (remember it for next time). */
  onLanguageChange?: (language: QuickstartLanguage) => void
  /** Steps your app knows are done (an SDK call seen, a key made): ticked in the rail. */
  done?: readonly QuickstartStep[]
  /** "Create a test key": open your create-key flow, then show the new key once. */
  onCreateKey?: () => void
  /** "Full API reference". */
  referenceHref?: string
  /** The example response under the last step (default: `QUICKSTART_RESPONSE`). */
  response?: QuickstartResponse
}

/**
 * A guided quickstart: a rail with the steps, language tabs, and per step a numbered code block
 * with copy: install the SDK, put the key in `.env` (a placeholder, never a real key, with
 * "Create a test key"), run the first request — then the response it returns, collapsed.
 */
export function QuickstartSnippet({
  host = "api.example.com",
  samples = QUICKSTART_SAMPLES,
  defaultLanguage,
  onLanguageChange,
  done = [],
  onCreateKey,
  referenceHref,
  response = QUICKSTART_RESPONSE,
}: QuickstartSnippetProps) {
  const id = useId()
  const [language, setLanguage] = useState<QuickstartLanguage>(
    defaultLanguage ?? QUICKSTART_LANGUAGES[0] ?? "curl",
  )
  const sample = samples[language]
  const steps = STEPS.filter((step) => step !== "install" || Boolean(sample.install))
  const current = steps.find((step) => !done.includes(step))

  return (
    <section className="bg-card text-card-foreground @container w-full overflow-hidden rounded-xl border text-sm shadow-xs">
      <div className="grid @2xl:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="bg-muted/50 grid content-start gap-6 border-b p-6 @2xl:border-r @2xl:border-b-0">
          <FirstRequestBracesGlassArt className="justify-self-center" />
          <div className="grid gap-1.5">
            <h2 className="text-lg font-semibold tracking-tight">Quickstart</h2>
            <p className="text-muted-foreground">
              {COUNT[steps.length] ?? `${String(steps.length)} steps`} to a first response from{" "}
              <span className="font-mono text-xs">{host}</span>.
            </p>
          </div>
          <ol className="grid gap-1">
            {steps.map((step, index) => {
              const state = done.includes(step) ? "done" : step === current ? "current" : "todo"
              return (
                <li key={step}>
                  <a
                    href={`#${id}-${step}`}
                    aria-current={state === "current" ? "step" : undefined}
                    className={cn(
                      "focus-visible:ring-ring/50 flex h-9 items-center gap-2 rounded-lg px-2 outline-none focus-visible:ring-[3px]",
                      state === "todo" ? "text-muted-foreground" : "text-foreground",
                      state === "current" && "bg-card ring-border font-medium shadow-xs ring-1",
                    )}
                  >
                    <StepMark state={state} number={index + 1} />
                    {STEP_COPY[step].rail}
                  </a>
                </li>
              )
            })}
          </ol>
          {referenceHref && (
            <a
              href={referenceHref}
              className="hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring/50 inline-flex h-8 items-center gap-2 justify-self-start rounded-md px-2.5 font-medium outline-none focus-visible:ring-[3px]"
            >
              <BookIcon className="size-4" />
              Full API reference
            </a>
          )}
        </aside>

        <div className="grid min-w-0 content-start gap-3 p-6">
          {QUICKSTART_LANGUAGES.length > 1 && (
            <LanguageTabs
              label="Language"
              options={QUICKSTART_LANGUAGES.map((value) => ({
                value,
                label: samples[value].label,
              }))}
              value={language}
              onValueChange={(next) => {
                setLanguage(next as QuickstartLanguage)
                onLanguageChange?.(next as QuickstartLanguage)
              }}
              className="mb-1 justify-self-start"
            />
          )}
          {steps.map((step, index) => (
            <div key={step} id={`${id}-${step}`} className="grid min-w-0 scroll-mt-4 gap-3">
              <h3 className="text-muted-foreground mt-1 flex items-center gap-2 text-xs font-semibold tracking-wide uppercase">
                <StepMark state="todo" number={index + 1} />
                {STEP_COPY[step].heading}
              </h3>
              {step === "install" && sample.install && (
                <CodeBlock
                  code={sample.install}
                  copyValue={withoutPrompt(sample.install)}
                  language="shell"
                  label="Install command"
                />
              )}
              {step === "env" && (
                <>
                  <CodeBlock
                    code={sample.env.code}
                    copyValue={withoutPrompt(sample.env.code)}
                    language={sample.env.language}
                    title={sample.env.file}
                    label="Environment"
                  />
                  {onCreateKey && (
                    <p className="text-muted-foreground flex flex-wrap items-center gap-1.5 text-[13px]">
                      <KeyRoundIcon className="size-4" />
                      No test key yet?
                      <Button
                        type="button"
                        variant="link"
                        onClick={onCreateKey}
                        className="text-foreground h-auto p-0 text-[13px] underline underline-offset-4"
                      >
                        Create a test key
                      </Button>
                    </p>
                  )}
                </>
              )}
              {step === "run" && (
                <CodeBlock
                  code={sample.run.code}
                  copyValue={withoutPrompt(sample.run.code)}
                  language={sample.run.language}
                  title={sample.run.file}
                  label="First request"
                />
              )}
            </div>
          ))}
          <Accordion {...MULTIPLE} className="mt-1 rounded-lg border">
            <AccordionItem value="response">
              <AccordionTrigger className="h-9 items-center gap-2 px-3 py-0 text-[13px] hover:no-underline">
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  Example response
                  <span className="flex-1" />
                  <HttpStatus
                    code={response.status}
                    reason={`${response.reason} · ${String(response.durationMs)} ms`}
                  />
                </span>
              </AccordionTrigger>
              <AccordionContent className="px-3 pt-1 pb-3">
                <CodeBlock code={response.body} language="json" label="Response body" />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </section>
  )
}

/** Accordion in the mode both bases share (several items may be open). */
const MULTIPLE = { type: "multiple", multiple: true } as const
