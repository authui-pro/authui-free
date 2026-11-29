"use client"

import { useId, useState } from "react"

import { PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

import { AppConnectedIsoArt } from "../illustrations/app-connected-iso-art"
import { KnowledgeDrawerIsoArt } from "../illustrations/knowledge-drawer-iso-art"
import type { SyncedApp } from "./knowledge"
import {
  ConnectedPanel,
  Dropzone,
  HowUsedPopover,
  QuotaMeter,
} from "./knowledge-parts"
import {
  KnowledgeDialogs,
  SourceList,
  useKnowledgeList,
  type KnowledgeListProps,
} from "./source-list"

// Copyright (c) 2026 AuthUI · knowledge-sources-empty 1.0.0 · MIT License · https://authui.pro/license

export { KnowledgeToaster } from "./knowledge-parts"
export type { KnowledgeView } from "./source-list"

export interface KnowledgeSourcesEmptyProps extends KnowledgeListProps {
  /** Apps to connect from the empty state (a drive, a wiki…); each opens the Connect dialog. */
  apps?: SyncedApp[]
}

/**
 * The knowledge base before anything is in it: an isometric picture, "Give Assistant your docs"
 * , a big dropzone (Add files dialog)
 * , buttons to connect apps (Connect dialog → "connected" with a picture)
 * and a crawl-a-website field (Add a website dialog). Once something is added it becomes the
 * source list (Add website
 * , a ⋯ menu per source with Remove… and a toast with Undo
 * ). The block keeps the list; your backend does the work (`onAddFiles`, `onCrawl`, `onConnect`,
 * `onRemove`).
 */
export function KnowledgeSourcesEmpty(props: KnowledgeSourcesEmptyProps) {
  const id = useId()
  const { assistantName = "Assistant", className } = props
  const apps = props.apps ?? []
  const [url, setUrl] = useState("")
  const list = useKnowledgeList(props, apps, (app, pages) => ({
    id: `app-${app.id}`,
    kind: "app",
    name: app.name,
    tile: app.tile,
    detail: pages !== undefined ? `${String(pages)} pages · synced app` : "Synced app",
    status: "syncing",
    progress: 0,
    size: 0,
  }))
  const { view } = list
  const connected = view.name === "connected" ? list.app(view.appId) : undefined
  const dialogs = (
    <KnowledgeDialogs
      list={list}
      props={props}
      showQuota
      description
    />
  )

  if (connected && view.name === "connected")
    return (
      <Card className={cn("w-full max-w-xl", className)}>
        <CardContent>
          <ConnectedPanel
            art={<AppConnectedIsoArt className="mx-auto" />}
            app={connected}
            pages={view.pages}
            assistantName={assistantName}
            onChoosePages={props.onChoosePages}
            onDone={() => list.connectedDone(connected, view.pages)}
          />
        </CardContent>
      </Card>
    )

  if (list.sources.length > 0)
    return (
      <Card className={cn("w-full max-w-xl gap-5", className)}>
        <CardContent className="grid gap-5">
          <div className="flex items-start justify-between gap-3">
            <div className="grid gap-1">
              <h3 className="m-0 text-base font-semibold">Knowledge</h3>
              <p className="text-muted-foreground m-0 text-sm">
                {assistantName} searches these first and cites what it used.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => list.setView({ name: "website" })}
            >
              <PlusIcon />
              Add website
            </Button>
          </div>
          <QuotaMeter used={list.used} count={list.sources.length} quota={list.quota} />
          <SourceList
            sources={list.sources}
            list={list}
            props={props}
            menu
          />
          <span>
            <HowUsedPopover assistantName={assistantName} workspaceName={props.workspaceName} />
          </span>
        </CardContent>
        {dialogs}
      </Card>
    )

  return (
    <Card className={cn("w-full max-w-xl", className)}>
      <CardContent className="grid gap-6">
        <div className="grid justify-items-center gap-4 text-center">
          <KnowledgeDrawerIsoArt />
          <div className="grid gap-2">
            <h3 className="m-0 text-base font-semibold">Give {assistantName} your docs</h3>
            <p className="text-muted-foreground m-0 max-w-sm text-sm text-balance">
              Add files, a help center or a synced folder. {assistantName} searches them and cites
              what it used.
            </p>
          </div>
        </div>
        <div className="grid gap-3">
          <Dropzone
            big
            title="Drop files or browse"
            hint="PDF, DOCX, MD, CSV · up to 20 MB each"
            onFiles={(files) => list.setView({ name: "upload", files })}
          />
          {apps.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2">
              {apps.map((app) => (
                <Button
                  key={app.id}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => list.setView({ name: "connect", appId: app.id })}
                >
                  <span
                    aria-hidden="true"
                    className="bg-muted grid h-5 min-w-5 place-items-center rounded-md border px-1 text-xs font-semibold"
                  >
                    {app.tile}
                  </span>
                  {app.name}
                </Button>
              ))}
            </div>
          )}
          <form
            className="grid gap-2 pt-2"
            onSubmit={(event) => {
              event.preventDefault()
              list.setView({ name: "website", url: url.trim() })
            }}
          >
            <Label htmlFor={`${id}-url`} className="text-muted-foreground font-normal">
              Crawl a website
            </Label>
            <div className="flex gap-2">
              <Input
                id={`${id}-url`}
                className="font-mono"
                inputMode="url"
                placeholder="https://docs.example.com"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
              />
              <Button type="submit" variant="outline">
                Add
              </Button>
            </div>
          </form>
        </div>
        <QuotaMeter used={0} count={0} quota={list.quota} aside={`${list.quota.plan} plan`} />
        <span className="text-center">
          <HowUsedPopover assistantName={assistantName} workspaceName={props.workspaceName} />
        </span>
      </CardContent>
      {dialogs}
    </Card>
  )
}
