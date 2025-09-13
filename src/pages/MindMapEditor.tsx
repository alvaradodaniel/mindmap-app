import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Node, Connection, MindMapData } from '../types';
import axios from 'axios';

const MindMapEditor: React.FC = () => {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState<Node[]>([
    {
      id: '1',
      x: 300,
      y: 200,
      text: 'Central Idea',
      color: '#3B82F6'
    },
    {
      id: '2',
      x: 200,
      y: 100,
      text: 'Branch 1',
      color: '#EF4444'
    },
    {
      id: '3',
      x: 400,
      y: 100,
      text: 'Branch 2',
      color: '#10B981'
    }
  ]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedTool, setSelectedTool] = useState<'node' | 'connector' | 'color'>('node');
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const colors = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (selectedTool === 'node') {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const newNode: Node = {
          id: Date.now().toString(),
          x,
          y,
          text: 'New Node',
          color: colors[Math.floor(Math.random() * colors.length)]
        };
        
        setNodes([...nodes, newNode]);
      }
    }
  };

  const handleNodeClick = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Don't handle clicks if we're dragging
    if (isDragging) return;
    
    if (selectedTool === 'connector') {
      if (selectedNode && selectedNode !== nodeId) {
        // Create connection between selectedNode and current node
        const newConnection: Connection = {
          from: selectedNode,
          to: nodeId
        };
        setConnections([...connections, newConnection]);
        setSelectedNode(null); // Reset selection after creating connection
        console.log('Connection created:', newConnection); // Debug log
      } else {
        // Select this node as the starting point for connection
        setSelectedNode(nodeId);
        console.log('Node selected for connection:', nodeId); // Debug log
      }
    } else {
      // For other tools, just select the node
      setSelectedNode(nodeId);
    }
  };

  const handleNodeDragStart = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Don't start dragging if we're in connector mode
    if (selectedTool === 'connector') {
      return;
    }
    
    setSelectedNode(nodeId);
    setIsDragging(true);
    
    const node = nodes.find(n => n.id === nodeId);
    if (node && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - rect.left - node.x,
        y: e.clientY - rect.top - node.y
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && selectedNode && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left - dragOffset.x;
      const y = e.clientY - rect.top - dragOffset.y;
      
      setNodes(nodes.map(node => 
        node.id === selectedNode ? { ...node, x, y } : node
      ));
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleNodeTextChange = (nodeId: string, text: string) => {
    setNodes(nodes.map(node => 
      node.id === nodeId ? { ...node, text } : node
    ));
  };

  const handleColorChange = (color: string) => {
    if (selectedNode) {
      setNodes(nodes.map(node => 
        node.id === selectedNode ? { ...node, color } : node
      ));
    }
  };

  const saveMindMap = async () => {
    const mindMapData: MindMapData = { nodes, connections };
    try {
      await axios.post('http://localhost:5000/api/mindmaps', {
        title: 'New Mind Map',
        data: mindMapData
      });
      navigate('/dashboard');
    } catch (error) {
      console.error('Error saving mind map:', error);
    }
  };

  const exportMindMap = () => {
    const dataStr = JSON.stringify({ nodes, connections }, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mindmap.json';
    link.click();
  };

  return (
    <div className="flex h-screen bg-gray-900">
      {/* Left Sidebar - Toolbox */}
      <div className="w-64 bg-gray-800 p-6">
        <h2 className="text-xl font-bold text-white mb-6">Toolbox</h2>
        
        <div className="space-y-4">
          <button
            onClick={() => setSelectedTool('node')}
            className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
              selectedTool === 'node' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
            }`}
          >
            <div className="w-6 h-6 bg-gray-300 rounded-full"></div>
            <span className="text-white">Node</span>
          </button>
          
          <button
            onClick={() => setSelectedTool('connector')}
            className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
              selectedTool === 'connector' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
            }`}
          >
            <div className="w-6 h-6 bg-gray-300 flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-gray-600"></div>
            </div>
            <span className="text-white">Connector</span>
          </button>
          
          {selectedTool === 'connector' && (
            <div className="mt-2 p-3 bg-blue-900 rounded-lg">
              <p className="text-blue-200 text-sm mb-2">
                {selectedNode 
                  ? `Click another node to connect to "${nodes.find(n => n.id === selectedNode)?.text || 'selected node'}"`
                  : "Click a node to start connecting"
                }
              </p>
              <p className="text-blue-300 text-xs mb-2">
                Connections: {connections.length}
              </p>
              {connections.length > 0 && (
                <div className="text-xs text-green-300 mb-2">
                  {connections.map((conn, i) => (
                    <div key={i}>
                      {i + 1}: {nodes.find(n => n.id === conn.from)?.text} → {nodes.find(n => n.id === conn.to)?.text}
                    </div>
                  ))}
                </div>
              )}
              <div className="space-y-2">
                {selectedNode && (
                  <button
                    onClick={() => setSelectedNode(null)}
                    className="w-full bg-yellow-600 text-white px-3 py-1 rounded text-xs hover:bg-yellow-700 transition-colors"
                  >
                    Cancel Selection
                  </button>
                )}
                <button
                  onClick={() => {
                    if (nodes.length >= 2) {
                      const testConnection: Connection = {
                        from: nodes[0].id,
                        to: nodes[1].id
                      };
                      setConnections([...connections, testConnection]);
                      console.log('Test connection added:', testConnection);
                      console.log('Current connections:', [...connections, testConnection]);
                    }
                  }}
                  className="w-full bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700 transition-colors"
                >
                  Test Connection (1→2)
                </button>
                <button
                  onClick={() => {
                    // Create a simple test line at fixed coordinates
                    const testConnection: Connection = {
                      from: 'test1',
                      to: 'test2'
                    };
                    setConnections([...connections, testConnection]);
                    console.log('Fixed test connection added');
                  }}
                  className="w-full bg-purple-600 text-white px-3 py-1 rounded text-xs hover:bg-purple-700 transition-colors"
                >
                  Fixed Test Line
                </button>
                {connections.length > 0 && (
                  <button
                    onClick={() => setConnections([])}
                    className="w-full bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700 transition-colors"
                  >
                    Clear All Connections
                  </button>
                )}
              </div>
            </div>
          )}
          
          <button
            onClick={() => setSelectedTool('color')}
            className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
              selectedTool === 'color' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
            }`}
          >
            <div className="w-6 h-6 bg-gradient-to-r from-red-500 to-blue-500 rounded"></div>
            <span className="text-white">Color</span>
          </button>
        </div>

        {selectedTool === 'color' && selectedNode && (
          <div className="mt-6">
            <h3 className="text-white mb-3">Choose Color</h3>
            <div className="grid grid-cols-3 gap-2">
              {colors.map(color => (
                <button
                  key={color}
                  onClick={() => handleColorChange(color)}
                  className="w-8 h-8 rounded border-2 border-gray-600"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Canvas */}
      <div className="flex-1 bg-gray-100 relative">
        <div
          ref={canvasRef}
          className="w-full h-full border-2 border-dashed border-gray-400 relative cursor-crosshair"
          onClick={handleCanvasClick}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
        >
          {nodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-gray-500 text-lg">
                Drag elements from the toolbox to start your mind map
              </p>
            </div>
          )}
          
          {/* Render connections */}
          {connections.length > 0 && (
            <svg
              className="absolute inset-0 pointer-events-none"
              style={{ zIndex: 1 }}
              width="100%"
              height="100%"
            >
              {connections.map((connection, index) => {
                const fromNode = nodes.find(n => n.id === connection.from);
                const toNode = nodes.find(n => n.id === connection.to);
                
                // Handle test connections with fixed coordinates
                if (connection.from === 'test1' && connection.to === 'test2') {
                  console.log('Rendering fixed test line');
                  return (
                    <line
                      key={index}
                      x1="100"
                      y1="100"
                      x2="300"
                      y2="200"
                      stroke="#FF0000"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  );
                }
                
                if (!fromNode || !toNode) return null;
                
                console.log(`Rendering connection ${index}:`, {
                  from: fromNode,
                  to: toNode,
                  x1: fromNode.x + 50,
                  y1: fromNode.y + 25,
                  x2: toNode.x + 50,
                  y2: toNode.y + 25
                });
                
                return (
                  <line
                    key={index}
                    x1={fromNode.x + 50}
                    y1={fromNode.y + 25}
                    x2={toNode.x + 50}
                    y2={toNode.y + 25}
                    stroke="#3B82F6"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          )}
          
          {/* Render nodes */}
          {nodes.map(node => (
            <div
              key={node.id}
              className={`absolute w-24 h-12 rounded-lg flex items-center justify-center select-none ${
                selectedTool === 'connector' 
                  ? 'cursor-pointer' 
                  : 'cursor-move'
              } ${
                selectedNode === node.id 
                  ? selectedTool === 'connector' 
                    ? 'ring-4 ring-green-500 shadow-lg' 
                    : 'ring-2 ring-blue-500'
                  : ''
              }`}
              style={{
                left: node.x,
                top: node.y,
                backgroundColor: node.color,
                zIndex: 2
              }}
              onClick={(e) => handleNodeClick(node.id, e)}
              onMouseDown={(e) => handleNodeDragStart(node.id, e)}
            >
              <input
                type="text"
                value={node.text}
                onChange={(e) => handleNodeTextChange(node.id, e.target.value)}
                className="bg-transparent text-white text-center text-sm font-medium border-none outline-none w-full"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Right Sidebar - Text Editor */}
      <div className="w-64 bg-gray-800 p-6">
        <h2 className="text-xl font-bold text-white mb-6">Text Editor</h2>
        
        <div className="space-y-4">
          <button className="w-full flex items-center space-x-3 p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors">
            <span className="text-2xl text-white">A</span>
            <span className="text-white">Font Size</span>
          </button>
          
          <button className="w-full flex items-center space-x-3 p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors">
            <span className="text-white">T↑↓</span>
            <span className="text-white">Font Style</span>
          </button>
          
          <button className="w-full flex items-center space-x-3 p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors">
            <span className="text-white">◆</span>
            <span className="text-white">Text Color</span>
          </button>
        </div>
      </div>

      {/* Footer with action buttons */}
      <div className="absolute bottom-0 left-0 right-0 bg-gray-800 p-4">
        <div className="max-w-7xl mx-auto flex justify-start space-x-4">
          <button
            onClick={saveMindMap}
            className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-900 transition-colors"
          >
            Save
          </button>
          <button
            onClick={exportMindMap}
            className="bg-white text-black px-6 py-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Export
          </button>
          <button className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-900 transition-colors">
            Print
          </button>
        </div>
      </div>
    </div>
  );
};

export default MindMapEditor;
