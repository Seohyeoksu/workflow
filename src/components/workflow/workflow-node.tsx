"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import {
  Package,
  FileText,
  Users,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronRight,
  Sparkles,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"

export type NodeType = "package" | "task" | "document" | "expert" | "ai" | "month"
export type NodeStatus = "completed" | "in-progress" | "pending" | "overdue"

export interface WorkflowNodeData {
  id: string
  type: NodeType
  title: string
  subtitle?: string
  status?: NodeStatus
  progress?: number
  count?: number
  items?: { label: string; done?: boolean }[]
  onClick?: () => void
}

const nodeIcons: Record<NodeType, React.ElementType> = {
  package: Package,
  task: Calendar,
  document: FileText,
  expert: Users,
  ai: Sparkles,
  month: Calendar,
}

const nodeColors: Record<NodeType, string> = {
  package: "bg-blue-500",
  task: "bg-green-500",
  document: "bg-amber-500",
  expert: "bg-purple-500",
  ai: "bg-pink-500",
  month: "bg-slate-500",
}

const statusIcons: Record<NodeStatus, React.ElementType> = {
  completed: CheckCircle2,
  "in-progress": Clock,
  pending: Clock,
  overdue: AlertCircle,
}

const statusColors: Record<NodeStatus, string> = {
  completed: "text-green-500",
  "in-progress": "text-blue-500",
  pending: "text-muted-foreground",
  overdue: "text-red-500",
}

interface WorkflowNodeProps {
  data: WorkflowNodeData
  selected?: boolean
  className?: string
}

export function WorkflowNode({ data, selected, className }: WorkflowNodeProps) {
  const Icon = nodeIcons[data.type]
  const StatusIcon = data.status ? statusIcons[data.status] : null

  return (
    <div
      onClick={data.onClick}
      className={cn(
        "group relative flex flex-col rounded-xl border-2 bg-card p-4 shadow-md transition-all duration-200",
        "hover:shadow-lg hover:border-primary/50 cursor-pointer",
        "min-w-[200px] max-w-[280px]",
        selected && "border-primary ring-2 ring-primary/20",
        !selected && "border-border",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white",
            nodeColors[data.type]
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-sm leading-tight truncate">
            {data.title}
          </h4>
          {data.subtitle && (
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              {data.subtitle}
            </p>
          )}
        </div>
        {StatusIcon && (
          <StatusIcon
            className={cn("h-5 w-5 shrink-0", statusColors[data.status!])}
          />
        )}
      </div>

      {/* Progress bar */}
      {data.progress !== undefined && (
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-muted-foreground">진행률</span>
            <span className="font-medium">{data.progress}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                data.progress === 100 ? "bg-green-500" : "bg-primary"
              )}
              style={{ width: `${data.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Count badge */}
      {data.count !== undefined && (
        <div className="mt-3 flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            {data.count}개 항목
          </Badge>
        </div>
      )}

      {/* Items list */}
      {data.items && data.items.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {data.items.slice(0, 3).map((item, idx) => (
            <div
              key={idx}
              className={cn(
                "flex items-center gap-2 text-xs",
                item.done && "text-muted-foreground line-through"
              )}
            >
              <CheckCircle2
                className={cn(
                  "h-3.5 w-3.5",
                  item.done ? "text-green-500" : "text-muted-foreground/50"
                )}
              />
              <span className="truncate">{item.label}</span>
            </div>
          ))}
          {data.items.length > 3 && (
            <p className="text-xs text-muted-foreground">
              +{data.items.length - 3}개 더보기
            </p>
          )}
        </div>
      )}

      {/* Connection handles */}
      <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-primary bg-background opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-primary bg-background opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Hover arrow */}
      <ChevronRight className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  )
}

// Mini node for compact view
export function WorkflowNodeMini({
  data,
  className,
}: {
  data: WorkflowNodeData
  className?: string
}) {
  const Icon = nodeIcons[data.type]

  return (
    <div
      onClick={data.onClick}
      className={cn(
        "flex items-center gap-2 rounded-lg border bg-card p-2 shadow-sm cursor-pointer",
        "hover:shadow-md hover:border-primary/50 transition-all",
        className
      )}
    >
      <div
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-white",
          nodeColors[data.type]
        )}
      >
        <Icon className="h-4 w-4" />
      </div>
      <span className="text-sm font-medium truncate">{data.title}</span>
      {data.count !== undefined && (
        <Badge variant="secondary" className="ml-auto text-xs">
          {data.count}
        </Badge>
      )}
    </div>
  )
}
