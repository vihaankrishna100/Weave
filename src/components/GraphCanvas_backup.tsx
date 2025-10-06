'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, MessageCircle, Trash2, Link as LinkIcon } from 'lucide-react';

interface ChatNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  content: string;
  messages: Array<{id: string, content: string, isUser: boolean, timestamp: Date}>;
  timestamp: Date;
  connections: string[];
}

interface Connection {
  from: string;
  to: string;
}

export function GraphCanvas() {
  const [nodes, setNodes] = useState<ChatNode[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [dragNode, setDragNode] = useState<string | null>(null);
  const [showChatPanel, setShowChatPanel] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [activeChatNode, setActiveChatNode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [animatingConnection, setAnimatingConnection] = useState<{from: string, to: string} | null>(null);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeNode, setResizeNode] = useState<string | null>(null);
  const [resizeHandle, setResizeHandle] = useState<string | null>(null);
  const [proximityConnection, setProximityConnection] = useState<{from: string, to: string} | null>(null);
  const [showProximityButton, setShowProximityButton] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragOffsetRef = useRef<{x: number, y: number}>({x: 0, y: 0});
  const connectionAttemptRef = useRef<{firstNode: string | null, timestamp: number}>({firstNode: null, timestamp: 0});

  // Load saved data on mount
  useEffect(() => {
    const savedNodes = localStorage.getItem('weave-nodes');
    const savedConnections = localStorage.getItem('weave-connections');
    
    if (savedNodes) {
      try {
        const parsedNodes = JSON.parse(savedNodes).map((node: any) => ({
          ...node,
          timestamp: new Date(node.timestamp),
          messages: node.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }))
        }));
        setNodes(parsedNodes);
      } catch (error) {
        console.error('Failed to load nodes:', error);
      }
    }
    
    if (savedConnections) {
      try {
        setConnections(JSON.parse(savedConnections));
      } catch (error) {
        console.error('Failed to load connections:', error);
      }
    }
  }, []);

  // Save to localStorage whenever nodes or connections change
  useEffect(() => {
    localStorage.setItem('weave-nodes', JSON.stringify(nodes));
  }, [nodes]);

  useEffect(() => {
    localStorage.setItem('weave-connections', JSON.stringify(connections));
  }, [connections]);

  const addNode = () => {
    const newNode: ChatNode = {
      id: `node-${Date.now()}`,
      x: Math.random() * 400 + 100,
      y: Math.random() * 300 + 100,
      width: 128,
      height: 96,
      title: `Conversation ${nodes.length + 1}`,
      content: 'Start a new conversation...',
      messages: [],
      timestamp: new Date(),
      connections: []
    };
    setNodes([...nodes, newNode]);
  };

  const deleteNode = (nodeId: string) => {
    setNodes(nodes.filter(node => node.id !== nodeId));
    setSelectedNodes(selectedNodes.filter(id => id !== nodeId));
    // Remove any connections involving this node
    setConnections(connections.filter(c => c.from !== nodeId && c.to !== nodeId));
  };

  const checkProximity = (draggedNodeId: string) => {
    const draggedNode = nodes.find(n => n.id === draggedNodeId);
    if (!draggedNode) return;

    const PROXIMITY_THRESHOLD = 100; // pixels
    
    for (const node of nodes) {
      if (node.id === draggedNodeId) continue;
      
      // Check if already connected
      const alreadyConnected = connections.some(c => 
        (c.from === draggedNodeId && c.to === node.id) || 
        (c.from === node.id && c.to === draggedNodeId)
      );
      
      if (alreadyConnected) continue;
      
      // Calculate distance between node centers
      const distance = Math.sqrt(
        Math.pow((draggedNode.x + draggedNode.width/2) - (node.x + node.width/2), 2) +
        Math.pow((draggedNode.y + draggedNode.height/2) - (node.y + node.height/2), 2)
      );
      
      if (distance < PROXIMITY_THRESHOLD) {
        setProximityConnection({ from: draggedNodeId, to: node.id });
        setShowProximityButton(true);
        return;
      }
    }
    
    // No nodes in proximity
    setProximityConnection(null);
    setShowProximityButton(false);
  };  const connectNodes = (fromId: string, toId: string) => {
    if (fromId !== toId && !connections.some(c => 
      (c.from === fromId && c.to === toId) || (c.from === toId && c.to === fromId)
    )) {
      const newConnection = { from: fromId, to: toId };
      setAnimatingConnection(newConnection);
      
      setTimeout(() => {
        setConnections([...connections, newConnection]);
        setAnimatingConnection(null);
        
        // Create synthesis node
        createSynthesisNode(fromId, toId);
      }, 1000);
    }
  };

  const createSynthesisNode = async (node1Id: string, node2Id: string) => {
    const node1 = nodes.find(n => n.id === node1Id);
    const node2 = nodes.find(n => n.id === node2Id);
    
    if (!node1 || !node2) return;
    
    // Calculate position between the two nodes
    const midX = (node1.x + node2.x) / 2;
    const midY = (node1.y + node2.y) / 2 - 80;
    
    // Create synthesis content
    const synthesisTopic = `Synthesis: ${node1.title} + ${node2.title}`;
    const synthesisContent = `Exploring connections between "${node1.title}" and "${node2.title}". This node represents the synthesis of ideas from both connected conversations.`;
    
    const synthesisNode: ChatNode = {
      id: `synthesis-${Date.now()}`,
      x: Math.max(0, midX),
      y: Math.max(0, midY),
      width: 140,
      height: 100,
      title: synthesisTopic.length > 25 ? synthesisTopic.slice(0, 25) + '...' : synthesisTopic,
      content: synthesisContent,
      messages: [{
        id: `init-${Date.now()}`,
        content: `This synthesis node connects ideas from "${node1.title}" and "${node2.title}". What would you like to explore about their relationship?`,
        isUser: false,
        timestamp: new Date()
      }],
      timestamp: new Date(),
      connections: [node1Id, node2Id]
    };
    
    setNodes(prev => [...prev, synthesisNode]);
  };

  const handleNodeClick = (nodeId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    
    // Prevent click if we just finished dragging or resizing
    if (isDragging || isResizing) {
      return;
    }
    
    console.log('Node clicked:', nodeId, 'shiftKey:', event.shiftKey, 'selectedNodes:', selectedNodes);
    
    // Shift+click for multi-selection
    if (event.shiftKey) {
      event.preventDefault(); // Prevent any default behavior
      setSelectedNodes(prev => {
        if (prev.includes(nodeId)) {
          // Deselect if already selected
          console.log('Deselecting node:', nodeId);
          return prev.filter(id => id !== nodeId);
        } else {
          // Add to selection (limit to 2 nodes for connections)
          if (prev.length >= 2) {
            console.log('Replacing oldest selection with:', nodeId);
            return [prev[1], nodeId]; // Keep last selected + new one
          }
          console.log('Adding to selection:', nodeId);
          return [...prev, nodeId];
        }
      });
      return;
    }
    
    // Regular click - single selection only
    console.log('Single selecting:', nodeId);
    setSelectedNodes([nodeId]);
  };

  const handleNodeDoubleClick = (nodeId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    
    // Don't open conversation if shift key is pressed (user is selecting nodes)
    if (event.shiftKey) {
      return;
    }
    
    setActiveChatNode(nodeId);
    setShowChatPanel(true);
    setSelectedNodes([nodeId]);
  };

  const openNodeConversation = (node: ChatNode) => {
    setActiveChatNode(node.id);
    setSelectedNodes([node.id]);
    setChatMessage('');
    setShowChatPanel(true);
  };

  const handleMouseDown = (nodeId: string, event: React.MouseEvent) => {
    event.preventDefault();
    
    // Don't set up dragging if shift key is pressed (user is selecting nodes)
    if (event.shiftKey) {
      return;
    }
    
    // Only set up dragging if NOT resizing
    if (!isResizing) {
      const node = nodes.find(n => n.id === nodeId);
      if (node && canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        dragOffsetRef.current = {
          x: event.clientX - rect.left - node.x,
          y: event.clientY - rect.top - node.y
        };
        setIsDragging(true);
        setDragNode(nodeId);
        // Prevent text selection during drag
        document.body.style.userSelect = 'none';
      }
    }
  };

  const handleResizeStart = (nodeId: string, handle: string, event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsResizing(true);
    setResizeNode(nodeId);
    setResizeHandle(handle);
    document.body.style.userSelect = 'none';
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (isDragging && dragNode && canvasRef.current) {
      event.preventDefault();
      const rect = canvasRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left - dragOffsetRef.current.x;
      const y = event.clientY - rect.top - dragOffsetRef.current.y;
      
      // Use requestAnimationFrame for smooth dragging
      requestAnimationFrame(() => {
        setNodes(prevNodes => prevNodes.map(node => 
          node.id === dragNode 
            ? { ...node, x: Math.max(0, Math.min(x, rect.width - node.width)), y: Math.max(0, Math.min(y, rect.height - node.height)) }
            : node
        ));
        
        // Check proximity for connection suggestion
        checkProximity(dragNode);
      });
    } else if (isResizing && resizeNode && resizeHandle && canvasRef.current) {
      event.preventDefault();
      const rect = canvasRef.current.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      requestAnimationFrame(() => {
        setNodes(prevNodes => prevNodes.map(node => {
          if (node.id === resizeNode) {
            let newWidth = node.width;
            let newHeight = node.height;
            let newX = node.x;
            let newY = node.y;
            
            switch (resizeHandle) {
              case 'se': // Southeast corner
                newWidth = Math.max(80, mouseX - node.x);
                newHeight = Math.max(60, mouseY - node.y);
                break;
              case 'sw': // Southwest corner
                newWidth = Math.max(80, node.x + node.width - mouseX);
                newHeight = Math.max(60, mouseY - node.y);
                newX = Math.max(0, mouseX);
                break;
              case 'ne': // Northeast corner
                newWidth = Math.max(80, mouseX - node.x);
                newHeight = Math.max(60, node.y + node.height - mouseY);
                newY = Math.max(0, mouseY);
                break;
              case 'nw': // Northwest corner
                newWidth = Math.max(80, node.x + node.width - mouseX);
                newHeight = Math.max(60, node.y + node.height - mouseY);
                newX = Math.max(0, mouseX);
                newY = Math.max(0, mouseY);
                break;
            }
            
            return { ...node, width: newWidth, height: newHeight, x: newX, y: newY };
          }
          return node;
        }));
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragNode(null);
    setIsResizing(false);
    setResizeNode(null);
    setResizeHandle(null);
    
    // Clear proximity connection after a delay to allow clicking the connect button
    setTimeout(() => {
      setProximityConnection(null);
      setShowProximityButton(false);
    }, 3000);
    
    // Restore text selection
    document.body.style.userSelect = '';
  };

  const chatWithNode = async () => {
    if (!activeChatNode || !chatMessage.trim()) return;

    const node = nodes.find(n => n.id === activeChatNode);
    if (!node) return;

    setIsLoading(true);
    
    // Add user message to node
    const userMessage = {
      id: `msg-${Date.now()}`,
      content: chatMessage.trim(),
      isUser: true,
      timestamp: new Date()
    };

    // Generate AI-powered title for first message
    let aiTitle = node.title; // Keep existing title by default
    
    if (node.messages.length === 0) { // Only generate AI title for first message
      try {
        aiTitle = await generateTitle(chatMessage.trim());
      } catch (error) {
        console.log('Using fallback title generation');
        // Fallback to first 3 words
        aiTitle = chatMessage.trim().split(' ').slice(0, 3).join(' ');
      }
    }
      
    // Update node with user message and new title
    setNodes(prevNodes => prevNodes.map(n => 
      n.id === activeChatNode 
        ? { 
            ...n, 
            messages: [...n.messages, userMessage],
            title: node.messages.length === 0 ? aiTitle : n.title,
            content: chatMessage.trim()
          }
        : n
    ));
    
    const currentMessage = chatMessage.trim();
    setChatMessage('');
    
    try {
      // Include conversation history in context
      const conversationHistory = node.messages.map(m => 
        `${m.isUser ? 'User' : 'AI'}: ${m.content}`
      ).join('\n');
      
      const contextMessage = conversationHistory 
        ? `Previous conversation:\n${conversationHistory}\n\nNew message: ${currentMessage}`
        : currentMessage;

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: contextMessage }),
      });

      const data = await response.json();
      
      // Add AI response to node
      const aiMessage = {
        id: `msg-${Date.now() + 1}`,
        content: data.crisis ? data.message : data.moderator,
        isUser: false,
        timestamp: new Date()
      };

      setNodes(prevNodes => prevNodes.map(n => 
        n.id === activeChatNode 
          ? { 
              ...n, 
              messages: [...n.messages, aiMessage],
              content: aiMessage.content.slice(0, 100) + (aiMessage.content.length > 100 ? '...' : '')
            }
          : n
      ));
      
    } catch (error) {
      console.error('Chat error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateTitle = async (message: string): Promise<string> => {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: `Create a concise 3-word title for this topic: "${message}". Return only 3 words, no extra text, no punctuation, no 'summary' or 'about'.` 
        }),
      });
      
      const data = await response.json();
      const aiTitle = data.moderator || data.message || '';
      
      // Extract first 3 words from AI response, fallback to original method
      const words = aiTitle.trim().split(/\s+/).filter((word: string) => 
        word.toLowerCase() !== 'summary' && 
        word.toLowerCase() !== 'about' &&
        word.toLowerCase() !== 'topic'
      ).slice(0, 3);
      
      if (words.length >= 2) {
        return words.join(' ');
      }
    } catch (error) {
      console.log('AI title generation failed, using fallback');
    }
    
    // Fallback: use first 3 words of original message
    const words = message.split(' ').slice(0, 3).join(' ');
    return words.length > 20 ? words.slice(0, 20) + '...' : words;
  };

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="border-b border-slate-200 p-4 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button onClick={addNode} size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Add Node
            </Button>
            <Button 
              onClick={() => {
                if (selectedNodes.length === 2) {
                  // Connect the two selected nodes
                  console.log('Connecting nodes:', selectedNodes[0], 'to', selectedNodes[1]);
                  connectNodes(selectedNodes[0], selectedNodes[1]);
                  setSelectedNodes([]);
                }
              }} 
              variant={selectedNodes.length === 2 ? "default" : "outline"}
              size="sm"
              className={selectedNodes.length === 2 ? "bg-blue-600 hover:bg-blue-700" : ""}
              disabled={selectedNodes.length !== 2}
            >
              <LinkIcon className="w-4 h-4 mr-2" />
              {selectedNodes.length === 2 ? 'Connect Selected' : `Connect Nodes (${selectedNodes.length}/2)`}
            </Button>
            <Button 
              onClick={() => setShowChatPanel(!showChatPanel)}
              disabled={selectedNodes.length === 0}
              size="sm"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Chat ({selectedNodes.length})
            </Button>
          </div>
          <div className="text-sm text-slate-500">
            {selectedNodes.length === 0 && 'Shift+click nodes to select them, then connect'}
            {selectedNodes.length === 1 && 'Shift+click another node to select both for connection'}
            {selectedNodes.length === 2 && 'Two nodes selected - click "Connect Selected" to link them'}
            {selectedNodes.length > 2 && 'Too many nodes selected - shift+click to adjust selection'}
          </div>
        </div>
      </div>

      {/* Chat Panel - Bottom Right */}
      {showChatPanel && activeChatNode && (
        <div className="fixed bottom-4 right-4 w-80 h-96 bg-white border border-slate-200 rounded-lg shadow-lg flex flex-col z-50">
          <div className="flex items-center justify-between p-3 border-b border-slate-200">
            <h3 className="font-medium text-slate-900">
              {nodes.find(n => n.id === activeChatNode)?.title || 'Conversation'}
            </h3>
            <button
              onClick={() => setShowChatPanel(false)}
              className="text-slate-400 hover:text-slate-600"
            >
              ×
            </button>
          </div>
          
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {nodes.find(n => n.id === activeChatNode)?.messages.map((message) => (
              <div key={message.id} className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                  message.isUser 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-slate-100 text-slate-900'
                }`}>
                  {message.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-100 rounded-lg px-3 py-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Input */}
          <div className="p-3 border-t border-slate-200">
            <div className="flex space-x-2">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyPress={(e) => e.key === 'Enter' && !isLoading && chatWithNode()}
                disabled={isLoading}
              />
              <button
                onClick={chatWithNode}
                disabled={!chatMessage.trim() || isLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Canvas */}
      <div 
        ref={canvasRef}
        className={`flex-1 relative overflow-hidden ${
          isDragging ? 'select-none' : ''
        }`}
        style={{
          background: 'radial-gradient(circle at 1px 1px, rgba(156, 163, 175, 0.4) 1px, transparent 0)',
          backgroundSize: '20px 20px',
          backgroundPosition: '0 0',
          backgroundColor: '#f8fafc'
        }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onClick={(e) => {
          // Only clear selection if clicking on empty canvas (not on a node)
          if (!isDragging && e.target === canvasRef.current) {
            setSelectedNodes([]);
          }
        }}
      >
        {/* Render connections */}
        <svg className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }}>
          {connections.map((connection, index) => {
            const fromNode = nodes.find(n => n.id === connection.from);
            const toNode = nodes.find(n => n.id === connection.to);
            
            if (!fromNode || !toNode) return null;
            
            return (
              <line
                key={index}
                x1={fromNode.x + fromNode.width / 2}
                y1={fromNode.y + fromNode.height / 2}
                x2={toNode.x + toNode.width / 2}
                y2={toNode.y + toNode.height / 2}
                stroke="#3b82f6"
                strokeWidth="2"
                strokeDasharray="5,5"
                className="animate-pulse"
              />
            );
          })}
          
          {/* Proximity connection line */}
          {proximityConnection && (() => {
            const fromNode = nodes.find(n => n.id === proximityConnection.from);
            const toNode = nodes.find(n => n.id === proximityConnection.to);
            
            if (!fromNode || !toNode) return null;
            
            return (
              <line
                key="proximity-line"
                x1={fromNode.x + fromNode.width / 2}
                y1={fromNode.y + fromNode.height / 2}
                x2={toNode.x + toNode.width / 2}
                y2={toNode.y + toNode.height / 2}
                stroke="#f59e0b"
                strokeWidth="2"
                strokeDasharray="8,4"
                className="animate-pulse"
              />
            );
          })()}
          
          {/* Animated connection being created */}
          {animatingConnection && (() => {
            const fromNode = nodes.find(n => n.id === animatingConnection.from);
            const toNode = nodes.find(n => n.id === animatingConnection.to);
            
            if (!fromNode || !toNode) return null;
            
            return (
              <g key="animating-connection">
                <line
                  x1={fromNode.x + fromNode.width / 2}
                  y1={fromNode.y + fromNode.height / 2}
                  x2={toNode.x + toNode.width / 2}
                  y2={toNode.y + toNode.height / 2}
                  stroke="#10b981"
                  strokeWidth="3"
                  strokeDasharray="10,5"
                  className="animate-ping"
                />
                <circle
                  cx={(fromNode.x + toNode.x) / 2 + (fromNode.width + toNode.width) / 4}
                  cy={(fromNode.y + toNode.y) / 2 + (fromNode.height + toNode.height) / 4}
                  r="8"
                  fill="#10b981"
                  className="animate-pulse"
                />
              </g>
            );
          })()}
        </svg>

        {/* Render nodes */}
        {nodes.map((node) => {
          const isSelected = selectedNodes.includes(node.id);
          const isConnected = connections.some(c => c.from === node.id || c.to === node.id);
          const isSynthesis = node.id.startsWith('synthesis-');
          const isAnimating = animatingConnection && 
            (animatingConnection.from === node.id || animatingConnection.to === node.id);
          
          return (
            <div
              key={node.id}
              className={`absolute bg-white rounded-lg border-2 shadow-sm cursor-pointer transition-all select-none ${
                isSelected 
                  ? 'border-blue-500 shadow-lg ring-2 ring-blue-200' 
                  : isAnimating
                  ? 'border-green-500 shadow-lg animate-pulse'
                  : isSynthesis
                  ? 'border-purple-400 shadow-md bg-gradient-to-br from-purple-50 to-blue-50'
                  : isConnected
                  ? 'border-blue-300 hover:border-blue-400'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
              style={{ 
                left: node.x, 
                top: node.y,
                width: node.width,
                height: node.height,
                zIndex: isDragging && dragNode === node.id ? 10 : 2,
                userSelect: 'none'
              }}
              onMouseDown={(e) => handleMouseDown(node.id, e)}
              onClick={(e) => handleNodeClick(node.id, e)}
              onDoubleClick={(e) => handleNodeDoubleClick(node.id, e)}
              title={`${isSelected ? '✓ Selected - ' : ''}Double-click to open conversation, Shift+click to select`}
            >
              {/* Resize handles */}
              {isSelected && (
                <>
                  <div 
                    className="absolute w-2 h-2 bg-blue-500 border border-white rounded-sm cursor-se-resize"
                    style={{ bottom: -4, right: -4 }}
                    onMouseDown={(e) => handleResizeStart(node.id, 'se', e)}
                  />
                  <div 
                    className="absolute w-2 h-2 bg-blue-500 border border-white rounded-sm cursor-sw-resize"
                    style={{ bottom: -4, left: -4 }}
                    onMouseDown={(e) => handleResizeStart(node.id, 'sw', e)}
                  />
                  <div 
                    className="absolute w-2 h-2 bg-blue-500 border border-white rounded-sm cursor-ne-resize"
                    style={{ top: -4, right: -4 }}
                    onMouseDown={(e) => handleResizeStart(node.id, 'ne', e)}
                  />
                  <div 
                    className="absolute w-2 h-2 bg-blue-500 border border-white rounded-sm cursor-nw-resize"
                    style={{ top: -4, left: -4 }}
                    onMouseDown={(e) => handleResizeStart(node.id, 'nw', e)}
                  />
                </>
              )}
            <div className="p-2 h-full flex flex-col">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-xs font-medium text-slate-900 truncate">
                  {node.title}
                </h3>
                <div className="flex space-x-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openNodeConversation(node);
                    }}
                    className="text-slate-400 hover:text-blue-500"
                    title="Open conversation"
                  >
                    <MessageCircle className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNode(node.id);
                    }}
                    className="text-slate-400 hover:text-red-500"
                    title="Delete node"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="text-xs text-slate-600 line-clamp-3 flex-1 cursor-pointer" 
                   onClick={(e) => {
                     e.stopPropagation();
                     openNodeConversation(node);
                   }}>
                {node.content}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {node.timestamp.toLocaleTimeString()}
              </div>
            </div>
          </div>
          );
        })}

        {/* Proximity Connect Button */}
        {showProximityButton && proximityConnection && (() => {
          const fromNode = nodes.find(n => n.id === proximityConnection.from);
          const toNode = nodes.find(n => n.id === proximityConnection.to);
          
          if (!fromNode || !toNode) return null;
          
          const midX = (fromNode.x + toNode.x) / 2 + (fromNode.width + toNode.width) / 4;
          const midY = (fromNode.y + toNode.y) / 2 + (fromNode.height + toNode.height) / 4;
          
          return (
            <button
              className="absolute bg-amber-500 hover:bg-amber-600 text-white px-3 py-1 rounded-full text-xs font-medium shadow-lg animate-bounce z-20"
              style={{
                left: midX - 25,
                top: midY - 40
              }}
              onClick={() => {
                connectNodes(proximityConnection.from, proximityConnection.to);
                setProximityConnection(null);
                setShowProximityButton(false);
              }}
            >
              Connect
            </button>
          );
        })()}

        {/* Instructions */}
        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-slate-500">
              <MessageCircle className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <h3 className="text-lg font-medium mb-2">No conversations yet</h3>
              <p className="text-sm mb-4">Add nodes to represent your conversations and connect related ideas</p>
              <Button onClick={addNode}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Node
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}