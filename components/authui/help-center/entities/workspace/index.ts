/** The public API of the `workspace` entity slice: import from here, not from its files. */
// Copyright (c) 2026 AuthUI · shared file 47cdcab2 · MIT License · https://authui.pro/license

export {
  HelpCenterSession,
  useHelpCenterWorkspace,
  type HelpCenterWorkspace,
} from "./model/session"
export { planPromise, supportHours } from "./model/support-plan"
export { WorkspaceReply } from "./ui/workspace-reply"
export { WorkspaceTile } from "./ui/workspace-tile"
