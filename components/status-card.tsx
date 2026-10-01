"use client"

import type React from "react"

import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface StatusCardProps {
  title: string
  icon: React.ReactNode
  children: React.ReactNode
  status?: "online" | "offline" | "warning" | "error"
  className?: string
}

// Pozn.: nadpis je <div>, ne <h3> — `.nx-app h3` z nova-base ma vyssi specificitu nez utility.
// nova: karta jako papir s tenkou linkou; stav jako .nx-tag (ctverecek v barve stavu)
const STATUS_TAG: Record<NonNullable<StatusCardProps["status"]>, string> = {
  online: "nx-tag nx-tag--ok",
  warning: "nx-tag nx-tag--warn",
  error: "nx-tag nx-tag--bad",
  offline: "nx-tag cc-tag-off",
}

export function StatusCard({ title, icon, children, status, className }: StatusCardProps) {
  return (
    <Card className={cn("flex min-w-0 flex-col", className)}>
      <div className="cc-card-head">
        <div className="flex min-w-0 items-center gap-2 font-serif text-[1.3rem] font-normal tracking-tight">
          <span className="flex-none text-ink-2 [&_svg]:h-[18px] [&_svg]:w-[18px]">{icon}</span>
          <span className="truncate">{title}</span>
        </div>
        {status && <span className={STATUS_TAG[status]}>{status}</span>}
      </div>
      <div className="min-w-0 flex-1 p-[18px]">{children}</div>
    </Card>
  )
}
