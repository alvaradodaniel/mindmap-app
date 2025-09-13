export interface Node {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
}

export interface Connection {
  from: string;
  to: string;
}

export interface MindMapData {
  nodes: Node[];
  connections: Connection[];
}

export interface MindMap {
  id: string;
  title: string;
  data: MindMapData;
  createdAt: string;
}
