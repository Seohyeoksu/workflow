"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface Position {
  x: number
  y: number
}

interface Connection {
  from: string
  to: string
  animated?: boolean
  color?: string
}

interface WorkflowCanvasProps {
  children: React.ReactNode
  connections?: Connection[]
  className?: string
  gridSize?: number
  showGrid?: boolean
}

export function WorkflowCanvas({
  children,
  connections = [],
  className,
  gridSize = 20,
  showGrid = true,
}: WorkflowCanvasProps) {
  const canvasRef = React.useRef<HTMLDivElement>(null)
  const [nodePositions, setNodePositions] = React.useState<
    Map<string, DOMRect>
  >(new Map())

  // Update node positions on mount and resize
  React.useEffect(() => {
    const updatePositions = () => {
      if (!canvasRef.current) return

      const positions = new Map<string, DOMRect>()
      const nodes = canvasRef.current.querySelectorAll("[data-node-id]")
      nodes.forEach((node) => {
        const id = node.getAttribute("data-node-id")
        if (id) {
          positions.set(id, node.getBoundingClientRect())
        }
      })
      setNodePositions(positions)
    }

    updatePositions()
    window.addEventListener("resize", updatePositions)

    // Use MutationObserver to detect DOM changes
    const observer = new MutationObserver(updatePositions)
    if (canvasRef.current) {
      observer.observe(canvasRef.current, { childList: true, subtree: true })
    }

    return () => {
      window.removeEventListener("resize", updatePositions)
      observer.disconnect()
    }
  }, [children])

  // Calculate SVG path for connection
  const getConnectionPath = (from: string, to: string): string | null => {
    if (!canvasRef.current) return null

    const fromNode = canvasRef.current.querySelector(`[data-node-id="${from}"]`)
    const toNode = canvasRef.current.querySelector(`[data-node-id="${to}"]`)

    if (!fromNode || !toNode) return null

    const canvasRect = canvasRef.current.getBoundingClientRect()
    const fromRect = fromNode.getBoundingClientRect()
    const toRect = toNode.getBoundingClientRect()

    // Calculate relative positions
    const fromX = fromRect.right - canvasRect.left
    const fromY = fromRect.top + fromRect.height / 2 - canvasRect.top
    const toX = toRect.left - canvasRect.left
    const toY = toRect.top + toRect.height / 2 - canvasRect.top

    // Create bezier curve
    const midX = (fromX + toX) / 2
    const controlOffset = Math.min(Math.abs(toX - fromX) * 0.5, 100)

    return `M ${fromX} ${fromY} C ${fromX + controlOffset} ${fromY}, ${toX - controlOffset} ${toY}, ${toX} ${toY}`
  }

  return (
    <div
      ref={canvasRef}
      className={cn(
        "relative w-full min-h-[600px] overflow-auto",
        showGrid && "workflow-grid",
        className
      )}
      style={
        showGrid
          ? {
              backgroundImage: `
                linear-gradient(to right, hsl(var(--border) / 0.3) 1px, transparent 1px),
                linear-gradient(to bottom, hsl(var(--border) / 0.3) 1px, transparent 1px)
              `,
              backgroundSize: `${gridSize}px ${gridSize}px`,
            }
          : undefined
      }
    >
      {/* SVG layer for connections */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon
              points="0 0, 10 3.5, 0 7"
              className="fill-muted-foreground/50"
            />
          </marker>
          <linearGradient id="connectionGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" className="[stop-color:hsl(var(--primary))]" stopOpacity="0.8" />
            <stop offset="100%" className="[stop-color:hsl(var(--primary))]" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        {connections.map((conn, idx) => {
          const path = getConnectionPath(conn.from, conn.to)
          if (!path) return null

          return (
            <g key={`${conn.from}-${conn.to}-${idx}`}>
              <path
                d={path}
                fill="none"
                stroke={conn.color || "url(#connectionGradient)"}
                strokeWidth="2"
                strokeLinecap="round"
                markerEnd="url(#arrowhead)"
                className={cn(
                  conn.animated && "animate-dash"
                )}
                style={
                  conn.animated
                    ? {
                        strokeDasharray: "8 4",
                        animation: "dash 1s linear infinite",
                      }
                    : undefined
                }
              />
            </g>
          )
        })}
      </svg>

      {/* Nodes layer */}
      <div className="relative z-10">{children}</div>

      <style jsx>{`
        @keyframes dash {
          to {
            stroke-dashoffset: -12;
          }
        }
      `}</style>
    </div>
  )
}

// Row layout for horizontal workflow
export function WorkflowRow({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-8 py-4",
        className
      )}
    >
      {children}
    </div>
  )
}

// Column layout for vertical grouping
export function WorkflowColumn({
  children,
  className,
  label,
}: {
  children: React.ReactNode
  className?: string
  label?: string
}) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {label && (
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-2">
          {label}
        </div>
      )}
      {children}
    </div>
  )
}

// Node wrapper with ID for connections
export function WorkflowNodeWrapper({
  id,
  children,
  className,
}: {
  id: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div data-node-id={id} className={cn("inline-block", className)}>
      {children}
    </div>
  )
}
