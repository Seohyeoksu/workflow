"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { WorkflowNode, WorkflowNodeData } from "./workflow-node"
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Users,
  Sparkles,
  Package,
  Play,
  CheckCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { format, addMonths, subMonths } from "date-fns"
import { ko } from "date-fns/locale"

interface MonthlyTask {
  id: string
  title: string
  category: string
  status: "completed" | "in-progress" | "pending" | "overdue"
  progress: number
  documents: { id: string; title: string }[]
  experts: { id: string; name: string; field: string }[]
  checklistItems: { label: string; done: boolean }[]
}

interface MonthlyWorkflowProps {
  tasks: MonthlyTask[]
  selectedMonth: Date
  onMonthChange: (date: Date) => void
  onTaskClick?: (taskId: string) => void
  onDocumentClick?: (docId: string) => void
  onExpertClick?: (expertId: string) => void
  className?: string
}

// SVG Connection Line Component
function ConnectionLine({
  x1,
  y1,
  x2,
  y2,
  status,
  animated = false,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  status: "completed" | "in-progress" | "pending" | "overdue"
  animated?: boolean
}) {
  // Calculate control points for bezier curve
  const midX = (x1 + x2) / 2
  const controlOffset = Math.abs(x2 - x1) * 0.4

  const path = `M ${x1} ${y1} C ${x1 + controlOffset} ${y1}, ${x2 - controlOffset} ${y2}, ${x2} ${y2}`

  const strokeColor =
    status === "completed"
      ? "#22c55e"
      : status === "in-progress"
      ? "#3b82f6"
      : status === "overdue"
      ? "#ef4444"
      : "#94a3b8"

  return (
    <g>
      {/* Background line for glow effect */}
      <path
        d={path}
        fill="none"
        stroke={strokeColor}
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.2"
      />
      {/* Main connection line */}
      <path
        d={path}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={status === "pending" ? "8 4" : status === "in-progress" ? "12 4" : "none"}
        className={cn(
          animated && status === "in-progress" && "animate-dash"
        )}
      />
      {/* Arrow head */}
      <circle
        cx={x2}
        cy={y2}
        r="4"
        fill={strokeColor}
      />
      {/* Flow dots for animated connections */}
      {status === "in-progress" && (
        <circle r="3" fill={strokeColor}>
          <animateMotion dur="2s" repeatCount="indefinite" path={path} />
        </circle>
      )}
    </g>
  )
}

export function MonthlyWorkflow({
  tasks,
  selectedMonth,
  onMonthChange,
  onTaskClick,
  onDocumentClick,
  onExpertClick,
  className,
}: MonthlyWorkflowProps) {
  const [selectedTask, setSelectedTask] = React.useState<string | null>(null)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [connections, setConnections] = React.useState<
    Array<{ x1: number; y1: number; x2: number; y2: number; status: MonthlyTask["status"] }>
  >([])

  const handleTaskSelect = (taskId: string) => {
    setSelectedTask(taskId === selectedTask ? null : taskId)
  }

  // Calculate connection positions after render
  React.useEffect(() => {
    const updateConnections = () => {
      if (!containerRef.current) return

      const container = containerRef.current
      const containerRect = container.getBoundingClientRect()
      const nodeElements = container.querySelectorAll("[data-node-id]")
      const newConnections: typeof connections = []

      const nodes = Array.from(nodeElements)

      for (let i = 0; i < nodes.length - 1; i++) {
        const currentNode = nodes[i]
        const nextNode = nodes[i + 1]

        const currentRect = currentNode.getBoundingClientRect()
        const nextRect = nextNode.getBoundingClientRect()

        // Get the task status for this connection
        const currentNodeId = currentNode.getAttribute("data-node-id")
        const task = tasks.find((t) => t.id === currentNodeId)

        newConnections.push({
          x1: currentRect.right - containerRect.left,
          y1: currentRect.top + currentRect.height / 2 - containerRect.top,
          x2: nextRect.left - containerRect.left,
          y2: nextRect.top + nextRect.height / 2 - containerRect.top,
          status: task?.status || "pending",
        })
      }

      setConnections(newConnections)
    }

    // Initial calculation
    const timer = setTimeout(updateConnections, 100)

    // Recalculate on resize
    window.addEventListener("resize", updateConnections)

    return () => {
      clearTimeout(timer)
      window.removeEventListener("resize", updateConnections)
    }
  }, [tasks, selectedTask])

  return (
    <div className={cn("space-y-6", className)}>
      {/* Month Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => onMonthChange(subMonths(selectedMonth, 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-xl font-bold min-w-[140px] text-center">
            {format(selectedMonth, "yyyy년 M월", { locale: ko })}
          </h2>
          <Button
            variant="outline"
            size="icon"
            onClick={() => onMonthChange(addMonths(selectedMonth, 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <Package className="h-3 w-3" />
            {tasks.length}개 업무
          </Badge>
          <Badge variant="outline" className="gap-1 text-green-600">
            완료 {tasks.filter((t) => t.status === "completed").length}
          </Badge>
          <Badge variant="outline" className="gap-1 text-blue-600">
            진행중 {tasks.filter((t) => t.status === "in-progress").length}
          </Badge>
        </div>
      </div>

      {/* Workflow Canvas */}
      <div
        ref={containerRef}
        className="relative overflow-x-auto"
        style={{
          backgroundImage: `
            radial-gradient(circle, hsl(var(--border) / 0.3) 1px, transparent 1px)
          `,
          backgroundSize: "24px 24px",
        }}
      >
        {/* SVG Layer for connections */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-0"
          style={{ minWidth: "100%", minHeight: "400px" }}
        >
          <defs>
            <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.4" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Connection lines */}
          {connections.map((conn, idx) => (
            <ConnectionLine
              key={idx}
              x1={conn.x1}
              y1={conn.y1}
              x2={conn.x2}
              y2={conn.y2}
              status={conn.status}
              animated={conn.status === "in-progress"}
            />
          ))}
        </svg>

        {/* Nodes Layer */}
        <div className="relative z-10 flex items-start gap-8 p-8 min-w-max">
          {/* Start node */}
          <div className="flex flex-col items-center gap-2 pt-8" data-node-id="start">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-slate-500 to-slate-700 text-white shadow-lg ring-4 ring-slate-200 dark:ring-slate-800">
              <Play className="h-6 w-6 ml-1" />
            </div>
            <div className="text-center">
              <span className="text-sm font-semibold">
                {format(selectedMonth, "M월", { locale: ko })}
              </span>
              <p className="text-xs text-muted-foreground">시작</p>
            </div>
          </div>

          {/* Task nodes */}
          {tasks.map((task, index) => (
            <div key={task.id} className="flex flex-col items-center gap-4">
              {/* Main task node */}
              <div
                data-node-id={task.id}
                onClick={() => handleTaskSelect(task.id)}
                className={cn(
                  "relative cursor-pointer transition-all duration-300 hover:scale-105",
                  selectedTask === task.id && "scale-105"
                )}
              >
                <WorkflowNode
                  data={{
                    id: task.id,
                    type: "package",
                    title: task.title,
                    subtitle: task.category,
                    status: task.status,
                    progress: task.progress,
                    items: task.checklistItems.slice(0, 3),
                  }}
                  selected={selectedTask === task.id}
                />

                {/* Connected resources badges */}
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                  {task.documents.length > 0 && (
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white text-xs shadow-md ring-2 ring-white dark:ring-background">
                      <FileText className="h-3.5 w-3.5" />
                    </div>
                  )}
                  {task.experts.length > 0 && (
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-500 text-white text-xs shadow-md ring-2 ring-white dark:ring-background">
                      <Users className="h-3.5 w-3.5" />
                    </div>
                  )}
                </div>
              </div>

              {/* Expanded details when selected */}
              {selectedTask === task.id && (
                <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-top-2 duration-300 mt-2">
                  {/* Vertical connection line to details */}
                  <div className="w-0.5 h-4 bg-gradient-to-b from-primary to-primary/30 mx-auto" />

                  <div className="flex gap-3">
                    {/* Documents */}
                    {task.documents.length > 0 && (
                      <Card className="w-52 border-amber-300 bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/40 dark:to-amber-900/20 shadow-md">
                        <CardHeader className="py-2 px-3">
                          <CardTitle className="text-xs flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                            <FileText className="h-3.5 w-3.5" />
                            관련 문서 ({task.documents.length})
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="py-2 px-3 space-y-1.5">
                          {task.documents.map((doc) => (
                            <div
                              key={doc.id}
                              onClick={(e) => {
                                e.stopPropagation()
                                onDocumentClick?.(doc.id)
                              }}
                              className="text-xs p-2 rounded-md bg-white/80 dark:bg-background/80 hover:bg-amber-200/50 dark:hover:bg-amber-800/30 cursor-pointer truncate border border-amber-200 dark:border-amber-800"
                            >
                              {doc.title}
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    )}

                    {/* Experts */}
                    {task.experts.length > 0 && (
                      <Card className="w-52 border-purple-300 bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/40 dark:to-purple-900/20 shadow-md">
                        <CardHeader className="py-2 px-3">
                          <CardTitle className="text-xs flex items-center gap-1.5 text-purple-700 dark:text-purple-400">
                            <Users className="h-3.5 w-3.5" />
                            도움 전문가 ({task.experts.length})
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="py-2 px-3 space-y-1.5">
                          {task.experts.map((expert) => (
                            <div
                              key={expert.id}
                              onClick={(e) => {
                                e.stopPropagation()
                                onExpertClick?.(expert.id)
                              }}
                              className="text-xs p-2 rounded-md bg-white/80 dark:bg-background/80 hover:bg-purple-200/50 dark:hover:bg-purple-800/30 cursor-pointer border border-purple-200 dark:border-purple-800"
                            >
                              <div className="font-medium truncate">
                                {expert.name}
                              </div>
                              <div className="text-muted-foreground truncate text-[10px]">
                                {expert.field}
                              </div>
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    )}

                    {/* AI Help placeholder */}
                    <Card className="w-44 border-pink-300 bg-gradient-to-br from-pink-50 to-pink-100/50 dark:from-pink-950/40 dark:to-pink-900/20 shadow-md">
                      <CardHeader className="py-2 px-3">
                        <CardTitle className="text-xs flex items-center gap-1.5 text-pink-700 dark:text-pink-400">
                          <Sparkles className="h-3.5 w-3.5" />
                          AI 도움
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="py-2 px-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full h-9 text-xs text-pink-600 hover:text-pink-700 hover:bg-pink-200/50 dark:hover:bg-pink-800/30 border border-pink-200 dark:border-pink-800"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                          AI웍스 연결
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* End node */}
          <div className="flex flex-col items-center gap-2 pt-8" data-node-id="end">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-green-700 text-white shadow-lg ring-4 ring-green-200 dark:ring-green-800">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div className="text-center">
              <span className="text-sm font-semibold">완료</span>
              <p className="text-xs text-muted-foreground">목표</p>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground flex-wrap">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-blue-500" />
          <span>업무패키지</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-amber-500" />
          <span>문서</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-purple-500" />
          <span>전문가</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-pink-500" />
          <span>AI 도움</span>
        </div>
        <div className="flex items-center gap-2">
          <svg width="24" height="12" className="overflow-visible">
            <line x1="0" y1="6" x2="20" y2="6" stroke="#22c55e" strokeWidth="2" />
            <circle cx="20" cy="6" r="3" fill="#22c55e" />
          </svg>
          <span>완료</span>
        </div>
        <div className="flex items-center gap-2">
          <svg width="24" height="12" className="overflow-visible">
            <line x1="0" y1="6" x2="20" y2="6" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4 2" />
            <circle cx="20" cy="6" r="3" fill="#3b82f6" />
          </svg>
          <span>진행중</span>
        </div>
        <div className="flex items-center gap-2">
          <svg width="24" height="12" className="overflow-visible">
            <line x1="0" y1="6" x2="20" y2="6" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="20" cy="6" r="3" fill="#94a3b8" />
          </svg>
          <span>대기</span>
        </div>
      </div>

      <style jsx>{`
        @keyframes dash {
          to {
            stroke-dashoffset: -24;
          }
        }
        .animate-dash {
          animation: dash 1s linear infinite;
        }
      `}</style>
    </div>
  )
}
