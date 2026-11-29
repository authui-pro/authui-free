import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { formatDuration } from "../data-kit/format"
import type { CookieInfo } from "./consent"

// Copyright (c) 2026 AuthUI · shared file 6a1853fe · MIT License · https://authui.pro/license

/** A category's cookies: name, purpose, how long they are kept. */
export function CookieList({ cookies }: { cookies: readonly CookieInfo[] }) {
  return (
    <Table className="text-xs">
      <TableHeader>
        <TableRow>
          <TableHead>Cookie</TableHead>
          <TableHead>Purpose</TableHead>
          <TableHead className="text-right">Kept for</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {cookies.map((cookie) => (
          <TableRow key={cookie.name}>
            <TableCell className="font-mono">{cookie.name}</TableCell>
            <TableCell className="whitespace-normal">{cookie.purpose}</TableCell>
            <TableCell className="text-right whitespace-nowrap">
              {formatDuration(cookie.maxAge)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
