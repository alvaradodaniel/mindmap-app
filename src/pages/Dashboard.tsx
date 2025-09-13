import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MindMap } from '../types';
import axios from 'axios';

const Dashboard: React.FC = () => {
  const [mindMaps, setMindMaps] = useState<MindMap[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMindMaps();
  }, []);

  const fetchMindMaps = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/mindmaps');
      setMindMaps(response.data);
    } catch (error) {
      console.error('Error fetching mind maps:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteMindMap = async (id: string) => {
    try {
      await axios.delete(`http://localhost:5000/api/mindmaps/${id}`);
      setMindMaps(mindMaps.filter(map => map.id !== id));
    } catch (error) {
      console.error('Error deleting mind map:', error);
    }
  };

  const generateMindMapPreview = (data: any) => {
    // Create a simple SVG preview of the mind map
    const nodes = data.nodes || [];
    const connections = data.connections || [];
    
    if (nodes.length === 0) {
      return (
        <div className="w-full h-48 bg-gray-700 rounded-lg flex items-center justify-center">
          <span className="text-gray-400">Empty Mind Map</span>
        </div>
      );
    }

    return (
      <div className="w-full h-48 bg-gray-700 rounded-lg relative overflow-hidden">
        <svg className="w-full h-full">
          {/* Render connections */}
          {connections.map((connection: any, index: number) => {
            const fromNode = nodes.find((n: any) => n.id === connection.from);
            const toNode = nodes.find((n: any) => n.id === connection.to);
            
            if (!fromNode || !toNode) return null;
            
            // Scale coordinates to fit preview
            const scaleX = 200 / Math.max(...nodes.map((n: any) => n.x), 1);
            const scaleY = 150 / Math.max(...nodes.map((n: any) => n.y), 1);
            
            return (
              <line
                key={index}
                x1={fromNode.x * scaleX + 20}
                y1={fromNode.y * scaleY + 20}
                x2={toNode.x * scaleX + 20}
                y2={toNode.y * scaleY + 20}
                stroke="#6B7280"
                strokeWidth="1"
              />
            );
          })}
          
          {/* Render nodes */}
          {nodes.map((node: any) => {
            const scaleX = 200 / Math.max(...nodes.map((n: any) => n.x), 1);
            const scaleY = 150 / Math.max(...nodes.map((n: any) => n.y), 1);
            
            return (
              <circle
                key={node.id}
                cx={node.x * scaleX + 20}
                cy={node.y * scaleY + 20}
                r="8"
                fill={node.color}
                stroke="#374151"
                strokeWidth="1"
              />
            );
          })}
        </svg>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-white mb-12">Your Saved Mind Maps</h1>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {mindMaps.map((mindMap) => (
            <div key={mindMap.id} className="bg-gray-800 rounded-lg overflow-hidden">
              {generateMindMapPreview(mindMap.data)}
              
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-4">{mindMap.title}</h3>
                
                <div className="flex space-x-3">
                  <Link
                    to={`/create?edit=${mindMap.id}`}
                    className="flex-1 bg-black text-white px-4 py-2 rounded-lg text-center hover:bg-gray-900 transition-colors"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => deleteMindMap(mindMap.id)}
                    className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-500 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          
          {mindMaps.length === 0 && (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-400 text-xl mb-6">No mind maps found</p>
              <Link
                to="/create"
                className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Your First Mind Map
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-300 text-gray-800 py-8 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-bold mb-4">Contact Us</h3>
              <p className="text-sm">Email: support@mindmapper.com</p>
              <p className="text-sm">Phone: +123-456-7890</p>
              <Link to="/contact" className="text-sm text-blue-600 hover:underline mt-2 inline-block">
                View Full Contact Page
              </Link>
            </div>
            
            <div>
              <h3 className="text-lg font-bold mb-4">Follow Us</h3>
              <div className="flex space-x-4">
                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white text-sm font-bold">f</div>
                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white text-sm">🐦</div>
                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white text-sm font-bold">in</div>
                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white text-sm">📷</div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
