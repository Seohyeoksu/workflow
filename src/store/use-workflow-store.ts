import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface WorkflowChecklistItem {
  id: string
  label: string
  done: boolean
}

export interface WorkflowDocument {
  id: string
  title: string
}

export interface WorkflowExpert {
  id: string
  name: string
  field: string
}

export interface WorkflowNode {
  id: string
  packageId: string
  title: string
  category: string
  x: number
  y: number
  status: 'completed' | 'in-progress' | 'pending' | 'overdue'
  progress: number
  checklistItems: WorkflowChecklistItem[]
  documents: WorkflowDocument[]
  experts: WorkflowExpert[]
}

export interface WorkflowConnection {
  id: string
  fromNodeId: string
  toNodeId: string
}

interface WorkflowState {
  nodes: WorkflowNode[]
  connections: WorkflowConnection[]
  selectedNodeId: string | null
  connectingFromId: string | null

  // Actions
  addNode: (node: Omit<WorkflowNode, 'id'>) => void
  removeNode: (nodeId: string) => void
  updateNodePosition: (nodeId: string, x: number, y: number) => void
  updateNodeChecklist: (nodeId: string, checklistItems: WorkflowChecklistItem[]) => void
  setSelectedNode: (nodeId: string | null) => void

  startConnecting: (nodeId: string) => void
  finishConnecting: (toNodeId: string) => void
  cancelConnecting: () => void
  removeConnection: (connectionId: string) => void

  clearWorkflow: () => void
}

export const useWorkflowStore = create<WorkflowState>()(
  persist(
    (set, get) => ({
      nodes: [],
      connections: [],
      selectedNodeId: null,
      connectingFromId: null,

      addNode: (nodeData) => {
        const id = 'node-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9)
        set((state) => ({
          nodes: [...state.nodes, { ...nodeData, id }],
        }))
      },

      removeNode: (nodeId) => {
        set((state) => ({
          nodes: state.nodes.filter((n) => n.id !== nodeId),
          connections: state.connections.filter(
            (c) => c.fromNodeId !== nodeId && c.toNodeId !== nodeId
          ),
          selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
        }))
      },

      updateNodePosition: (nodeId, x, y) => {
        set((state) => ({
          nodes: state.nodes.map((n) =>
            n.id === nodeId ? { ...n, x, y } : n
          ),
        }))
      },

      updateNodeChecklist: (nodeId, checklistItems) => {
        set((state) => {
          const completedCount = checklistItems.filter(item => item.done).length
          const progress = checklistItems.length > 0 
            ? Math.round((completedCount / checklistItems.length) * 100)
            : 0
          const status = progress === 100 ? 'completed' : progress > 0 ? 'in-progress' : 'pending'
          
          return {
            nodes: state.nodes.map((n) =>
              n.id === nodeId 
                ? { ...n, checklistItems, progress, status } 
                : n
            ),
          }
        })
      },

      setSelectedNode: (nodeId) => {
        set({ selectedNodeId: nodeId })
      },

      startConnecting: (nodeId) => {
        set({ connectingFromId: nodeId })
      },

      finishConnecting: (toNodeId) => {
        const { connectingFromId, connections } = get()
        if (!connectingFromId || connectingFromId === toNodeId) {
          set({ connectingFromId: null })
          return
        }

        const exists = connections.some(
          (c) =>
            (c.fromNodeId === connectingFromId && c.toNodeId === toNodeId) ||
            (c.fromNodeId === toNodeId && c.toNodeId === connectingFromId)
        )

        if (!exists) {
          const id = 'conn-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9)
          set((state) => ({
            connections: [
              ...state.connections,
              { id, fromNodeId: connectingFromId, toNodeId },
            ],
            connectingFromId: null,
          }))
        } else {
          set({ connectingFromId: null })
        }
      },

      cancelConnecting: () => {
        set({ connectingFromId: null })
      },

      removeConnection: (connectionId) => {
        set((state) => ({
          connections: state.connections.filter((c) => c.id !== connectionId),
        }))
      },

      clearWorkflow: () => {
        set({ nodes: [], connections: [], selectedNodeId: null, connectingFromId: null })
      },
    }),
    {
      name: 'user-workflow-storage',
    }
  )
)
