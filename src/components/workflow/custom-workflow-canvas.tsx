"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import {
  Package,
  Trash2,
  Link2,
  Link2Off,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileText,
  Users,
  Sparkles,
  CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import {
  useWorkflowStore,
  WorkflowNode,
  WorkflowConnection,
  WorkflowChecklistItem,
} from "@/store/use-workflow-store"
import { useRouter } from "next/navigation"

interface CustomWorkflowCanvasProps {
  className?: string
}

const categoryColors: Record<string, string> = {
  "교무학적": "bg-blue-500",
  "인사": "bg-green-500",
  "연구": "bg-purple-500",
  "생활지도": "bg-amber-500",
}

const statusColors: Record<string, string> = {
  completed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  "in-progress": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  pending: "bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400",
  overdue: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
}

const statusLabels: Record<string, string> = {
  completed: "완료",
  "in-progress": "진행중",
  pending: "대기",
  overdue: "지연",
}

function DraggableNode({
  node,
  isSelected,
  isConnecting,
  connectingFromId,
  onSelect,
  onStartConnect,
  onDelete,
  onDrag,
}: {
  node: WorkflowNode
  isSelected: boolean
  isConnecting: boolean
  connectingFromId: string | null
  onSelect: () => void
  onStartConnect: (e: React.MouseEvent) => void
  onDelete: () => void
  onDrag: (x: number, y: number) => void
}) {
  const nodeRef = React.useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = React.useState(false)
  const [dragOffset, setDragOffset] = React.useState({ x: 0, y: 0 })

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    const rect = nodeRef.current?.getBoundingClientRect()
    if (rect) {
      setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top })
    }
    setIsDragging(true)
    onSelect()
  }

  React.useEffect(() => {
    if (!isDragging) return
    const handleMouseMove = (e: MouseEvent) => {
      const canvas = nodeRef.current?.parentElement
      if (!canvas) return
      const canvasRect = canvas.getBoundingClientRect()
      const x = e.clientX - canvasRect.left - dragOffset.x
      const y = e.clientY - canvasRect.top - dragOffset.y
      const boundedX = Math.max(0, Math.min(x, canvasRect.width - 200))
      const boundedY = Math.max(0, Math.min(y, canvasRect.height - 100))
      onDrag(boundedX, boundedY)
    }
    const handleMouseUp = () => setIsDragging(false)
    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("mouseup", handleMouseUp)
    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isDragging, dragOffset, onDrag])

  const isConnectingFrom = connectingFromId === node.id
  const isValidTarget = isConnecting && connectingFromId !== node.id

  return (
    <div
      ref={nodeRef}
      data-node-id={node.id}
      className={cn("absolute group", isDragging && "z-50")}
      style={{
        left: node.x,
        top: node.y,
        transform: isDragging ? "scale(1.05)" : "scale(1)",
        transition: isDragging ? "none" : "transform 0.15s ease",
      }}
    >
      <div
        onMouseDown={handleMouseDown}
        className={cn(
          "flex flex-col rounded-xl border-2 bg-card p-3 shadow-lg cursor-move",
          "min-w-[180px] max-w-[220px]",
          "transition-all duration-200",
          isSelected && "border-primary ring-2 ring-primary/30",
          !isSelected && "border-border hover:border-primary/50",
          isDragging && "shadow-2xl",
          isValidTarget && "ring-2 ring-green-500 border-green-500"
        )}
      >
        <div className="flex items-start gap-2">
          <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white", categoryColors[node.category] || "bg-slate-500")}>
            <Package className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm leading-tight truncate">{node.title}</h4>
            <div className="flex items-center gap-1 mt-1">
              <Badge variant="secondary" className="text-[10px]">{node.category}</Badge>
              <Badge className={cn("text-[10px]", statusColors[node.status])}>{statusLabels[node.status]}</Badge>
            </div>
          </div>
        </div>
        <div className="mt-2">
          <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
            <span>진행률</span>
            <span>{node.progress}%</span>
          </div>
          <Progress value={node.progress} className="h-1.5" />
        </div>
        <div className="flex items-center gap-1 mt-2">
          {node.checklistItems.length > 0 && (
            <div className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
              <CheckCircle2 className="h-3 w-3" />
              {node.checklistItems.filter(i => i.done).length}/{node.checklistItems.length}
            </div>
          )}
          {node.documents.length > 0 && (
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-white text-[10px]">
              <FileText className="h-3 w-3" />
            </div>
          )}
          {node.experts.length > 0 && (
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-purple-500 text-white text-[10px]">
              <Users className="h-3 w-3" />
            </div>
          )}
        </div>

        {/* Left connection handle (input) */}
        <div
          className={cn(
            "absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2",
            "h-4 w-4 rounded-full border-2 border-primary bg-background",
            "transition-all duration-200",
            "opacity-0 group-hover:opacity-100",
            isValidTarget && "opacity-100 scale-150 bg-green-500 border-green-500"
          )}
        />

        {/* Right connection handle (output) - draggable */}
        <div
          onMouseDown={(e) => {
            e.stopPropagation()
            onStartConnect(e)
          }}
          className={cn(
            "absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2",
            "h-4 w-4 rounded-full border-2 border-primary bg-background",
            "cursor-crosshair transition-all duration-200",
            "opacity-0 group-hover:opacity-100",
            isConnectingFrom && "opacity-100 scale-125 bg-primary animate-pulse"
          )}
        />

        <button
          onClick={(e) => { e.stopPropagation(); onDelete() }}
          className={cn(
            "absolute -top-2 -right-2",
            "h-6 w-6 rounded-full bg-destructive text-destructive-foreground",
            "flex items-center justify-center",
            "opacity-0 group-hover:opacity-100 transition-opacity",
            "hover:scale-110"
          )}
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  )
}

function ConnectionLines({
  nodes,
  connections,
  connectingFromId,
  mousePosition,
}: {
  nodes: WorkflowNode[]
  connections: WorkflowConnection[]
  connectingFromId: string | null
  mousePosition: { x: number; y: number } | null
}) {
  const getNodeCenter = (nodeId: string, side: "left" | "right") => {
    const node = nodes.find((n) => n.id === nodeId)
    if (!node) return null
    return { x: side === "right" ? node.x + 200 : node.x, y: node.y + 50 }
  }

  const createPath = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const controlOffset = Math.min(Math.abs(to.x - from.x) * 0.5, 80)
    return "M " + from.x + " " + from.y + " C " + (from.x + controlOffset) + " " + from.y + ", " + (to.x - controlOffset) + " " + to.y + ", " + to.x + " " + to.y
  }

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
      <defs>
        <marker id="arrowhead-custom" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" className="fill-primary" />
        </marker>
        <linearGradient id="connectionGradientCustom" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" className="[stop-color:hsl(var(--primary))]" stopOpacity={0.9} />
          <stop offset="100%" className="[stop-color:hsl(var(--primary))]" stopOpacity={0.5} />
        </linearGradient>
      </defs>
      {connections.map((conn) => {
        const from = getNodeCenter(conn.fromNodeId, "right")
        const to = getNodeCenter(conn.toNodeId, "left")
        if (!from || !to) return null
        return (
          <g key={conn.id}>
            <path d={createPath(from, to)} fill="none" stroke="url(#connectionGradientCustom)" strokeWidth="3" strokeLinecap="round" markerEnd="url(#arrowhead-custom)" className="drop-shadow-sm" />
            <circle cx={from.x} cy={from.y} r="4" className="fill-primary" />
          </g>
        )
      })}
      {connectingFromId && mousePosition && (() => {
        const from = getNodeCenter(connectingFromId, "right")
        if (!from) return null
        return (
          <g>
            <path d={createPath(from, mousePosition)} fill="none" stroke="hsl(var(--primary))" strokeWidth="2" strokeDasharray="8 4" strokeLinecap="round" />
            <circle cx={from.x} cy={from.y} r="5" className="fill-primary" />
            <circle cx={mousePosition.x} cy={mousePosition.y} r="6" fill="none" stroke="hsl(var(--primary))" strokeWidth="2" />
          </g>
        )
      })()}
    </svg>
  )
}

function NodeDetailPanel({
  node,
  onChecklistChange,
  onDocumentClick,
  onExpertClick,
}: {
  node: WorkflowNode
  onChecklistChange: (items: WorkflowChecklistItem[]) => void
  onDocumentClick: (docId: string) => void
  onExpertClick: (expertId: string) => void
}) {
  const handleToggleChecklist = (itemId: string) => {
    const newItems = node.checklistItems.map(item =>
      item.id === itemId ? { ...item, done: !item.done } : item
    )
    onChecklistChange(newItems)
  }

  return (
    <div className="absolute left-0 right-0 bottom-0 p-4 bg-gradient-to-t from-background via-background to-transparent">
      <div className="flex gap-3 justify-center flex-wrap animate-in fade-in slide-in-from-bottom-4 duration-300">
        {node.checklistItems.length > 0 && (
          <Card className="w-64 border-blue-300 bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/40 dark:to-blue-900/20 shadow-md">
            <CardHeader className="py-2 px-3">
              <CardTitle className="text-xs flex items-center gap-1.5 text-blue-700 dark:text-blue-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                체크리스트 ({node.checklistItems.filter(i => i.done).length}/{node.checklistItems.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="py-2 px-3 space-y-1.5 max-h-40 overflow-y-auto">
              {node.checklistItems.map((item) => (
                <div key={item.id} className="flex items-center gap-2 text-xs p-1.5 rounded-md bg-white/80 dark:bg-background/80 border border-blue-200 dark:border-blue-800">
                  <Checkbox checked={item.done} onCheckedChange={() => handleToggleChecklist(item.id)} className="h-4 w-4" />
                  <span className={cn(item.done && "line-through text-muted-foreground")}>{item.label}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
        {node.documents.length > 0 && (
          <Card className="w-52 border-amber-300 bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/40 dark:to-amber-900/20 shadow-md">
            <CardHeader className="py-2 px-3">
              <CardTitle className="text-xs flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                <FileText className="h-3.5 w-3.5" />
                관련 문서 ({node.documents.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="py-2 px-3 space-y-1.5">
              {node.documents.map((doc) => (
                <div key={doc.id} onClick={() => onDocumentClick(doc.id)} className="text-xs p-2 rounded-md bg-white/80 dark:bg-background/80 hover:bg-amber-200/50 dark:hover:bg-amber-800/30 cursor-pointer truncate border border-amber-200 dark:border-amber-800">
                  {doc.title}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
        {node.experts.length > 0 && (
          <Card className="w-52 border-purple-300 bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/40 dark:to-purple-900/20 shadow-md">
            <CardHeader className="py-2 px-3">
              <CardTitle className="text-xs flex items-center gap-1.5 text-purple-700 dark:text-purple-400">
                <Users className="h-3.5 w-3.5" />
                도움 전문가 ({node.experts.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="py-2 px-3 space-y-1.5">
              {node.experts.map((expert) => (
                <div key={expert.id} onClick={() => onExpertClick(expert.id)} className="text-xs p-2 rounded-md bg-white/80 dark:bg-background/80 hover:bg-purple-200/50 dark:hover:bg-purple-800/30 cursor-pointer border border-purple-200 dark:border-purple-800">
                  <div className="font-medium truncate">{expert.name}</div>
                  <div className="text-muted-foreground truncate text-[10px]">{expert.field}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
        <Card className="w-44 border-pink-300 bg-gradient-to-br from-pink-50 to-pink-100/50 dark:from-pink-950/40 dark:to-pink-900/20 shadow-md">
          <CardHeader className="py-2 px-3">
            <CardTitle className="text-xs flex items-center gap-1.5 text-pink-700 dark:text-pink-400">
              <Sparkles className="h-3.5 w-3.5" />
              AI웍스
            </CardTitle>
          </CardHeader>
          <CardContent className="py-2 px-3">
            <Button variant="ghost" size="sm" className="w-full h-9 text-xs text-pink-600 hover:text-pink-700 hover:bg-pink-200/50 dark:hover:bg-pink-800/30 border border-pink-200 dark:border-pink-800">
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              AI 도움 요청
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export function CustomWorkflowCanvas({ className }: CustomWorkflowCanvasProps) {
  const router = useRouter()
  const canvasRef = React.useRef<HTMLDivElement>(null)
  const [mousePosition, setMousePosition] = React.useState<{ x: number; y: number } | null>(null)
  const [isDragOver, setIsDragOver] = React.useState(false)
  const [zoom, setZoom] = React.useState(100)
  const [isDraggingConnection, setIsDraggingConnection] = React.useState(false)

  const {
    nodes, connections, selectedNodeId, connectingFromId,
    addNode, removeNode, updateNodePosition, updateNodeChecklist,
    setSelectedNode, startConnecting, finishConnecting, cancelConnecting, clearWorkflow,
  } = useWorkflowStore()

  const selectedNode = nodes.find(n => n.id === selectedNodeId)

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; setIsDragOver(true) }
  const handleDragLeave = () => setIsDragOver(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragOver(false)
    const data = e.dataTransfer.getData("application/json")
    if (!data) return
    try {
      const pkg = JSON.parse(data)
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      addNode({
        packageId: pkg.id, title: pkg.title, category: pkg.category,
        x: Math.max(0, (e.clientX - rect.left) * (100 / zoom) - 100),
        y: Math.max(0, (e.clientY - rect.top) * (100 / zoom) - 50),
        status: "pending", progress: 0,
        checklistItems: pkg.checklistItems || [],
        documents: pkg.documents || [],
        experts: pkg.experts || [],
      })
    } catch (error) { console.error("Failed to parse drop data:", error) }
  }

  const handleStartConnect = (nodeId: string) => (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation()
    startConnecting(nodeId); setIsDraggingConnection(true)
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect()
      setMousePosition({ x: (e.clientX - rect.left) * (100 / zoom), y: (e.clientY - rect.top) * (100 / zoom) })
    }
  }

  const handleCanvasClick = () => {
    if (isDraggingConnection) { cancelConnecting(); setIsDraggingConnection(false); setMousePosition(null) }
    else { setSelectedNode(null) }
  }

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (isDraggingConnection && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect()
      setMousePosition({ x: (e.clientX - rect.left) * (100 / zoom), y: (e.clientY - rect.top) * (100 / zoom) })
    }
  }

  const handleCanvasMouseUp = (e: React.MouseEvent) => {
    if (!isDraggingConnection || !connectingFromId) return
    const target = e.target as HTMLElement
    const nodeElement = target.closest("[data-node-id]")
    if (nodeElement) {
      const targetNodeId = nodeElement.getAttribute("data-node-id")
      if (targetNodeId && targetNodeId !== connectingFromId) finishConnecting(targetNodeId)
      else cancelConnecting()
    } else cancelConnecting()
    setIsDraggingConnection(false); setMousePosition(null)
  }

  const handleDocumentClick = (docId: string) => router.push("/documents?highlight=" + docId)
  const handleExpertClick = (expertId: string) => router.push("/experts/" + expertId)

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") { cancelConnecting(); setIsDraggingConnection(false); setMousePosition(null); setSelectedNode(null) }
      if (e.key === "Delete" && selectedNodeId) removeNode(selectedNodeId)
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [selectedNodeId, cancelConnecting, removeNode, setSelectedNode])

  const bgSize = (24 * zoom / 100) + "px " + (24 * zoom / 100) + "px"
  const scaleStyle = { transform: "scale(" + (zoom / 100) + ")" }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1"><Package className="h-3 w-3" />{nodes.length}개 노드</Badge>
          <Badge variant="outline" className="gap-1"><Link2 className="h-3 w-3" />{connections.length}개 연결</Badge>
        </div>
        <div className="flex items-center gap-2">
          {isDraggingConnection && (
            <Button variant="outline" size="sm" onClick={() => { cancelConnecting(); setIsDraggingConnection(false); setMousePosition(null) }} className="gap-1 text-destructive">
              <Link2Off className="h-3.5 w-3.5" />연결 취소
            </Button>
          )}
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setZoom(Math.max(50, zoom - 10))}><ZoomOut className="h-4 w-4" /></Button>
          <span className="text-sm text-muted-foreground w-12 text-center">{zoom}%</span>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setZoom(Math.min(150, zoom + 10))}><ZoomIn className="h-4 w-4" /></Button>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setZoom(100)}><Maximize2 className="h-4 w-4" /></Button>
          <Button variant="outline" size="sm" onClick={clearWorkflow} className="gap-1"><RotateCcw className="h-3.5 w-3.5" />초기화</Button>
        </div>
      </div>
      <div
        ref={canvasRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleCanvasClick}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        className={cn(
          "relative rounded-xl border-2 overflow-hidden min-h-[500px] w-full transition-all duration-200",
          isDragOver ? "border-primary border-dashed bg-primary/5" : "border-border bg-muted/20",
          isDraggingConnection && "cursor-crosshair"
        )}
        style={{ backgroundImage: "radial-gradient(circle, hsl(var(--border) / 0.4) 1px, transparent 1px)", backgroundSize: bgSize }}
      >
        <div className="absolute inset-0 origin-top-left" style={scaleStyle}>
          <ConnectionLines nodes={nodes} connections={connections} connectingFromId={connectingFromId} mousePosition={mousePosition} />
          {nodes.map((node) => (
            <DraggableNode
              key={node.id} node={node}
              isSelected={selectedNodeId === node.id}
              isConnecting={isDraggingConnection}
              connectingFromId={connectingFromId}
              onSelect={() => setSelectedNode(node.id)}
              onStartConnect={handleStartConnect(node.id)}
              onDelete={() => removeNode(node.id)}
              onDrag={(x, y) => updateNodePosition(node.id, x, y)}
            />
          ))}
          {nodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <Package className="h-16 w-16 mx-auto mb-4 opacity-20" />
                <p className="text-lg font-medium">워크플로우가 비어있습니다</p>
                <p className="text-sm mt-1">위의 업무 패키지를 드래그하여 여기에 놓으세요</p>
              </div>
            </div>
          )}
        </div>
        {selectedNode && (
          <NodeDetailPanel
            node={selectedNode}
            onChecklistChange={(items) => updateNodeChecklist(selectedNode.id, items)}
            onDocumentClick={handleDocumentClick}
            onExpertClick={handleExpertClick}
          />
        )}
      </div>
      <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground flex-wrap">
        <span>노드 클릭: 상세정보</span>
        <span>노드 드래그: 이동</span>
        <span>오른쪽 점 드래그: 연결</span>
        <span>Delete: 삭제</span>
      </div>
    </div>
  )
}
