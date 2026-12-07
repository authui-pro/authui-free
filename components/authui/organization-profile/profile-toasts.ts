import { showTeamsToast } from "../teams-kit/teams-toast"

// Copyright (c) 2026 AuthUI · shared file 4c112db2 · MIT License · https://authui.pro/license

/*
 * The profile's toasts (sonner): mount `TeamsToaster` once in your layout (each block file
 * re-exports it).
 */

/** "Organization profile saved". */
export function showProfileSavedToast() {
  return showTeamsToast({ title: "Organization profile saved" })
}

/** "Couldn't save changes. Try again." with Retry. */
export function showSaveFailedToast(onRetry?: () => void) {
  return showTeamsToast({
    title: "Couldn’t save changes. Try again.",
    tone: "error",
    ...(onRetry && { action: { label: "Retry", onClick: onRetry } }),
  })
}

/** "Changes discarded" with Undo. */
export function showDiscardedToast(onUndo: () => void) {
  return showTeamsToast({
    title: "Changes discarded",
    tone: "info",
    action: { label: "Undo", onClick: onUndo },
  })
}

/** "Logo updated · Everyone sees it on next load." */
export function showLogoUpdatedToast() {
  return showTeamsToast({ title: "Logo updated", description: "Everyone sees it on next load." })
}

/** "Logo removed · Example Inc. shows the letter E." with Undo (when given). */
export function showLogoRemovedToast(name: string, onUndo?: () => void) {
  return showTeamsToast({
    title: "Logo removed",
    description: `${name} shows the letter ${name.trim().charAt(0).toUpperCase()}.`,
    ...(onUndo && { action: { label: "Undo", onClick: onUndo } }),
  })
}

/** "URL changed to app.example.com/example-hq · Old links redirect until Dec 29, 2026." */
export function showUrlChangedToast(address: string, redirectUntil?: string, duration?: number) {
  return showTeamsToast({
    title: `URL changed to ${address}`,
    ...(redirectUntil && { description: `Old links redirect until ${redirectUntil}.` }),
    ...(duration !== undefined && { duration }),
  })
}
