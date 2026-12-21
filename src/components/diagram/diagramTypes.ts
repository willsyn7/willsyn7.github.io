export type DiagramNodeKind = 'actor' | 'application' | 'compute' | 'storage' | 'annotation'

export interface DiagramNode {
  title: string
  subtitle?: string
  kind: DiagramNodeKind
  description: string
  href?: string
}

interface DiagramStage {
  nodes: string[]
  group?: { id: string; title: string; subtitle?: string }
}

export interface DiagramFlow {
  title: string
  description?: string
  stages: DiagramStage[]
  connections: {
    from: string
    to: string
    label: string[]
    unconfirmed?: boolean
  }[]
}

export interface DiagramData {
  nodes: Record<string, DiagramNode>
  flows: DiagramFlow[]
}
