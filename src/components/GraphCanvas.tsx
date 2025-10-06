'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, MessageCircle, Trash2, Link as LinkIcon } from 'lucide-react';
import { ChatNode, Connection, ProximityConnection, ChatMessage } from '@/types';
import { NODE_CONSTRAINTS, UI_TEXT, API_CONFIG, ANIMATION_CONFIG } from '@/constants';
import { calculateNodeDistance, generateNodeId, clamp } from '@/utils';

/**
 * Main graph canvas component for managing conversation nodes
 * Handles node creation, positioning, connections, and chat interface
 */
export function GraphCanvas() {
  // Core state for nodes and connections
  const [nodes, setNodes] = useState<ChatNode[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  
  // Drag and resize state management
  const [isDragging, setIsDragging] = useState(false);
  const [dragNode, setDragNode] = useState<string | null>(null);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeNode, setResizeNode] = useState<string | null>(null);
  const [resizeHandle, setResizeHandle] = useState<string | null>(null);
  
  // Chat panel state
  const [showChatPanel, setShowChatPanel] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [activeChatNode, setActiveChatNode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Connection animation and proximity detection
  const [animatingConnection, setAnimatingConnection] = useState<{from: string, to: string} | null>(null);
  const [proximityConnection, setProximityConnection] = useState<ProximityConnection | null>(null);
  const [showProximityButton, setShowProximityButton] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);

  /**
   * Generates AI-powered 3-word title for conversation nodes
   * @param text - Input message to generate title from
   * @returns Promise resolving to generated title string
   */
  const generateTitle = async (text: string): Promise<string> => {
    try {
      const response = await fetch(API_CONFIG.CHAT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Create a precise 3-word title that captures the main topic of this message. Use concrete nouns and action words, avoid articles (a, an, the), prepositions (of, for, about), and generic words (discussion, topic, question). Focus on the core subject matter. Message: "${text}"`,
          useCase: 'title'
        }),
      });

      if (!response.ok) throw new Error('Failed to generate title');
      
      const data = await response.json();
      
      // use the correct field name and clean the response
      let title = (data.reply || data.moderator || '')
        .replace(/^(summary|about|discussion|topic|regarding|concerning|of|the|a|an)\s*:?\s*/i, '')
        .replace(/[^\w\s]/g, '')
        .trim();
      
      const words = title.split(/\s+/).filter((word: string) => 
        word.length > 0 && 
        !['summary', 'about', 'discussion', 'topic', 'regarding', 'concerning', 'of', 'the', 'a', 'an', 'for', 'with', 'in', 'on', 'at'].includes(word.toLowerCase())
      );
      
      return words.slice(0, 3).join(' ') || 'New Chat';
    } catch (error) {
      console.error('Error generating title:', error);
      // smarter fallback - extract key nouns and verbs
      const words = text.split(' ')
        .filter(word => word.length > 3 && !['this', 'that', 'what', 'when', 'where', 'how'].includes(word.toLowerCase()))
        .slice(0, 3);
      return words.join(' ') || 'New Chat';
    }
  };

  /**
   * Creates new conversation node at random position
   * Initializes with default dimensions and timestamp
   */
  const addNode = async () => {
    const newNode: ChatNode = {
      id: generateNodeId(),
      x: Math.random() * 300 + 50,
      y: Math.random() * 200 + 50,
      width: NODE_CONSTRAINTS.DEFAULT_WIDTH,
      height: NODE_CONSTRAINTS.DEFAULT_HEIGHT,
      title: 'New Chat',
      content: '',
      messages: [],
      timestamp: new Date(),
      connections: []
    };
    setNodes([...nodes, newNode]);
  };

  /**
   * Removes node and all associated connections
   * @param nodeId - ID of node to delete
   */
  const deleteNode = (nodeId: string) => {
    setNodes(nodes.filter(n => n.id !== nodeId));
    setConnections(connections.filter(c => c.from !== nodeId && c.to !== nodeId));
    setSelectedNodes(selectedNodes.filter(id => id !== nodeId));
  };

  /**
   * Handles node selection with optional multi-select via shift key
   * @param nodeId - ID of node to select
   * @param shiftKey - Whether shift key is pressed for multi-select
   */
  const selectNode = (nodeId: string, shiftKey: boolean) => {
    if (shiftKey) {
      setSelectedNodes(prev => 
        prev.includes(nodeId) 
          ? prev.filter(id => id !== nodeId)
          : [...prev, nodeId]
      );
    } else {
      setSelectedNodes([nodeId]);
    }
  };

  /**
   * Creates connection between two nodes with animation
   * Prevents duplicate connections and self-connections
   * @param fromId - Source node ID
   * @param toId - Target node ID
   */
  const connectNodes = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    
    const connectionExists = connections.some(
      c => (c.from === fromId && c.to === toId) || (c.from === toId && c.to === fromId)
    );
    
    if (!connectionExists) {
      const newConnection = { from: fromId, to: toId };
      setConnections([...connections, newConnection]);
      setAnimatingConnection(newConnection);
      setTimeout(() => setAnimatingConnection(null), ANIMATION_CONFIG.CONNECTION_DURATION);
    }
  };

  /**
   * Opens floating chat panel for specified node
   * @param nodeId - ID of node to open chat for
   */
  const openChat = (nodeId: string) => {
    setActiveChatNode(nodeId);
    setShowChatPanel(true);
  };

  /**
   * Closes chat panel and resets chat state
   */
  const closeChat = () => {
    setShowChatPanel(false);
    setActiveChatNode(null);
    setChatMessage('');
  };

  /**
   * Handles message sending and AI response generation
   * Updates node with user message and AI-generated title if first message
   * Manages loading state and conversation history
   */
  const sendMessage = async () => {
    if (!chatMessage.trim() || !activeChatNode) return;

    const currentMessage = chatMessage.trim();
    const node = nodes.find(n => n.id === activeChatNode);
    if (!node) return;

    setIsLoading(true);

    const userMessage = {
      id: Date.now().toString(),
      content: currentMessage,
      isUser: true,
      timestamp: new Date()
    };

    let aiTitle = node.title;
    
    if (node.messages.length === 0) {
      try {
        aiTitle = await generateTitle(chatMessage.trim());
      } catch (error) {
        console.log('Using fallback title generation');
        aiTitle = chatMessage.trim().split(' ').slice(0, 3).join(' ');
      }
    }
      
    setNodes(prevNodes => prevNodes.map(n => 
      n.id === activeChatNode 
        ? { 
            ...n, 
            messages: [...n.messages, userMessage],
            title: n.messages.length === 0 ? aiTitle : n.title,
            content: chatMessage.trim()
          }
        : n
    ));

    setChatMessage('');
    
    try {
      const conversationHistory = node.messages
        .map(msg => `${msg.isUser ? 'User' : 'AI'}: ${msg.content}`)
        .join('\n');

      const contextMessage = conversationHistory 
        ? `Previous conversation:\n${conversationHistory}\n\nNew message: ${currentMessage}`
        : currentMessage;

      const response = await fetch(API_CONFIG.CHAT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: contextMessage }),
      });

      if (!response.ok) throw new Error('Failed to send message');

      const data = await response.json();
      
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        content: data.reply,
        isUser: false,
        timestamp: new Date()
      };

      setNodes(prevNodes => prevNodes.map(n => 
        n.id === activeChatNode 
          ? { ...n, messages: [...n.messages, aiMessage] }
          : n
      ));
    } catch (error) {
      console.error('Error sending message:', error);
    }

    setIsLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  /**
   * Initiates drag or resize operation
   * Prevents text selection during drag operations
   * @param e - Mouse event
   * @param nodeId - ID of target node
   * @param action - Type of action ('drag' or 'resize')
   * @param handle - Resize handle identifier for resize operations
   */
  const handleMouseDown = (e: React.MouseEvent, nodeId: string, action: 'drag' | 'resize', handle?: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    // prevent text selection during drag
    document.body.style.userSelect = 'none';
    document.body.style.webkitUserSelect = 'none';
    (document.body.style as any).mozUserSelect = 'none';
    (document.body.style as any).msUserSelect = 'none';
    
    // also prevent on document element
    document.documentElement.style.userSelect = 'none';
    document.documentElement.style.webkitUserSelect = 'none';
    
    if (action === 'drag') {
      setIsDragging(true);
      setDragNode(nodeId);
    } else if (action === 'resize') {
      setIsResizing(true);
      setResizeNode(nodeId);
      setResizeHandle(handle || '');
    }
  };

  /**
   * Calculates euclidean distance between centers of two nodes
   * @param node1 - First node
   * @param node2 - Second node
   * @returns Distance in pixels
   */
  const getDistance = (node1: ChatNode, node2: ChatNode): number => {
    return calculateNodeDistance(node1, node2);
  };

  /**
   * Handles mouse movement for drag, resize, and proximity detection
   * Updates node positions and checks for nearby nodes during drag
   * @param e - Mouse event with current cursor position
   */
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    if (isDragging && dragNode) {
      setNodes(prevNodes => prevNodes.map(node => {
        if (node.id === dragNode) {
          const newX = Math.max(0, mouseX - node.width / 2);
          const newY = Math.max(0, mouseY - node.height / 2);
          
          const updatedNode = { ...node, x: newX, y: newY };
          
          // Check proximity to other nodes for drag-to-connect
          const proximityThreshold = NODE_CONSTRAINTS.PROXIMITY_THRESHOLD;
          const proximityResult = prevNodes
            .filter((otherNode: ChatNode) => otherNode.id !== dragNode)
            .map((otherNode: ChatNode) => ({
              node: otherNode,
              distance: getDistance(updatedNode, otherNode)
            }))
            .filter(item => item.distance < proximityThreshold)
            .sort((a, b) => a.distance - b.distance);
          
          if (proximityResult.length > 0) {
            const closestItem = proximityResult[0];
            const connectionExists = connections.some(
              c => (c.from === dragNode && c.to === closestItem.node.id) || 
                   (c.from === closestItem.node.id && c.to === dragNode)
            );
            
            if (!connectionExists) {
              setProximityConnection({ from: dragNode, to: closestItem.node.id });
              setShowProximityButton(true);
            } else {
              setProximityConnection(null);
              setShowProximityButton(false);
            }
          } else {
            setProximityConnection(null);
            setShowProximityButton(false);
          }
          
          return updatedNode;
        }
        return node;
      }));
    }

    if (isResizing && resizeNode && resizeHandle) {
      setNodes(prevNodes => prevNodes.map(node => {
        if (node.id === resizeNode) {
          let newWidth = node.width;
          let newHeight = node.height;
          let newX = node.x;
          let newY = node.y;

          switch (resizeHandle) {
            case 'se':
              newWidth = clamp(mouseX - node.x, NODE_CONSTRAINTS.MIN_WIDTH);
              newHeight = clamp(mouseY - node.y, NODE_CONSTRAINTS.MIN_HEIGHT);
              break;
            case 'sw':
              newWidth = clamp(node.x + node.width - mouseX, NODE_CONSTRAINTS.MIN_WIDTH);
              newHeight = clamp(mouseY - node.y, NODE_CONSTRAINTS.MIN_HEIGHT);
              newX = Math.max(0, mouseX);
              break;
            case 'ne':
              newWidth = clamp(mouseX - node.x, NODE_CONSTRAINTS.MIN_WIDTH);
              newHeight = clamp(node.y + node.height - mouseY, NODE_CONSTRAINTS.MIN_HEIGHT);
              newY = Math.max(0, mouseY);
              break;
            case 'nw':
              newWidth = clamp(node.x + node.width - mouseX, NODE_CONSTRAINTS.MIN_WIDTH);
              newHeight = clamp(node.y + node.height - mouseY, NODE_CONSTRAINTS.MIN_HEIGHT);
              newX = Math.max(0, mouseX);
              newY = Math.max(0, mouseY);
              break;
          }
          
          return { ...node, width: newWidth, height: newHeight, x: newX, y: newY };
        }
        return node;
      }));
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragNode(null);
    setIsResizing(false);
    setResizeNode(null);
    setResizeHandle(null);
    
    // restore text selection
    document.body.style.userSelect = '';
    document.body.style.webkitUserSelect = '';
    (document.body.style as any).mozUserSelect = '';
    (document.body.style as any).msUserSelect = '';
    document.documentElement.style.userSelect = '';
    document.documentElement.style.webkitUserSelect = '';
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDragging(false);
      setDragNode(null);
      setIsResizing(false);
      setResizeNode(null);
      setResizeHandle(null);
      
      // restore text selection
      document.body.style.userSelect = '';
      document.body.style.webkitUserSelect = '';
      (document.body.style as any).mozUserSelect = '';
      (document.body.style as any).msUserSelect = '';
      document.documentElement.style.userSelect = '';
      document.documentElement.style.webkitUserSelect = '';
    };

    document.addEventListener('mouseup', handleGlobalMouseUp);
    return () => document.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  const renderConnections = () => {
    return connections.map((connection, index) => {
      const fromNode = nodes.find(n => n.id === connection.from);
      const toNode = nodes.find(n => n.id === connection.to);
      
      if (!fromNode || !toNode) return null;

      const fromCenterX = fromNode.x + fromNode.width / 2;
      const fromCenterY = fromNode.y + fromNode.height / 2;
      const toCenterX = toNode.x + toNode.width / 2;
      const toCenterY = toNode.y + toNode.height / 2;

      const isAnimating = animatingConnection?.from === connection.from && 
                         animatingConnection?.to === connection.to;

      return (
        <line
          key={index}
          x1={fromCenterX}
          y1={fromCenterY}
          x2={toCenterX}
          y2={toCenterY}
          stroke="#3b82f6"
          strokeWidth="2"
          strokeDasharray={isAnimating ? "5,5" : "none"}
          className={isAnimating ? "animate-pulse" : ""}
        />
      );
    });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-slate-200 p-4 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Weave - AI Conversation Graph</h2>
            <p className="text-xs text-slate-500 mt-1">
              Double-click to chat • Drag nodes close to connect • Multi-agent AI responses
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={addNode} size="sm" className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Node
            </Button>
          </div>
        </div>
      </div>

      <div 
        ref={canvasRef}
        className="flex-1 relative overflow-hidden bg-gradient-to-br from-slate-50 to-blue-50"
        style={{
          background: `
            radial-gradient(circle at 25px 25px, #cbd5e1 2px, transparent 2px),
            linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)
          `,
          backgroundSize: '50px 50px'
        }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {renderConnections()}
        </svg>

        {nodes.map((node) => {
          const isSelected = selectedNodes.includes(node.id);
          const isActive = activeChatNode === node.id;
          
          return (
            <div
              key={node.id}
              className={`absolute border-2 rounded-xl bg-white shadow-lg cursor-move transition-all duration-200 hover:shadow-xl select-none ${
                isSelected 
                  ? 'border-blue-400 shadow-blue-200 ring-2 ring-blue-100' 
                  : isActive
                  ? 'border-green-400 shadow-green-200 ring-2 ring-green-100'
                  : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
              }`}
              style={{
                left: node.x,
                top: node.y,
                width: node.width,
                height: node.height,
                minWidth: '160px',
                minHeight: '100px'
              }}
              onMouseDown={(e) => {
                if (e.target === e.currentTarget || (e.target as HTMLElement).className.includes('node-content')) {
                  handleMouseDown(e, node.id, 'drag');
                }
              }}
              onClick={(e) => {
                e.stopPropagation();
                selectNode(node.id, e.shiftKey);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                openChat(node.id);
              }}
            >
              <div className="node-content p-3 h-full flex flex-col select-none">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-sm text-slate-800 truncate flex-1 mr-2">
                    {node.title}
                  </h3>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0 hover:bg-blue-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        openChat(node.id);
                      }}
                    >
                      <MessageCircle className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0 hover:bg-red-100 text-red-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNode(node.id);
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                
                <div className="flex-1 text-xs text-slate-600 overflow-hidden">
                  {node.messages.length > 0 ? (
                    <div className="space-y-1">
                      {node.messages.slice(-2).map((message, idx) => (
                        <div key={idx} className="truncate">
                          <span className={message.isUser ? "text-blue-600" : "text-slate-700"}>
                            {message.isUser ? "You: " : "AI: "}
                          </span>
                          {message.content}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-slate-400 italic">{UI_TEXT.NO_MESSAGES}</div>
                  )}
                </div>
                
                <div className="text-xs text-slate-400 mt-2">
                  {node.timestamp.toLocaleTimeString()}
                </div>
              </div>

              <div
                className="absolute bottom-0 right-0 w-3 h-3 bg-slate-300 cursor-se-resize opacity-0 hover:opacity-100 transition-opacity"
                onMouseDown={(e) => handleMouseDown(e, node.id, 'resize', 'se')}
              />
              <div
                className="absolute bottom-0 left-0 w-3 h-3 bg-slate-300 cursor-sw-resize opacity-0 hover:opacity-100 transition-opacity"
                onMouseDown={(e) => handleMouseDown(e, node.id, 'resize', 'sw')}
              />
              <div
                className="absolute top-0 right-0 w-3 h-3 bg-slate-300 cursor-ne-resize opacity-0 hover:opacity-100 transition-opacity"
                onMouseDown={(e) => handleMouseDown(e, node.id, 'resize', 'ne')}
              />
              <div
                className="absolute top-0 left-0 w-3 h-3 bg-slate-300 cursor-nw-resize opacity-0 hover:opacity-100 transition-opacity"
                onMouseDown={(e) => handleMouseDown(e, node.id, 'resize', 'nw')}
              />
            </div>
          );
        })}

        {showProximityButton && proximityConnection && (() => {
          const fromNode = nodes.find(n => n.id === proximityConnection.from);
          const toNode = nodes.find(n => n.id === proximityConnection.to);
          
          if (!fromNode || !toNode) return null;
          
          const fromCenterX = fromNode.x + fromNode.width / 2;
          const fromCenterY = fromNode.y + fromNode.height / 2;
          const toCenterX = toNode.x + toNode.width / 2;
          const toCenterY = toNode.y + toNode.height / 2;
          const midX = (fromCenterX + toCenterX) / 2;
          const midY = (fromCenterY + toCenterY) / 2;
          
          return (
            <>
              {/* Pulsing connection line preview */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                <line
                  x1={fromCenterX}
                  y1={fromCenterY}
                  x2={toCenterX}
                  y2={toCenterY}
                  stroke="#f59e0b"
                  strokeWidth="3"
                  strokeDasharray="8,4"
                  className="animate-pulse"
                />
              </svg>
              <button
                className="absolute bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg animate-bounce z-20 transition-all duration-200 hover:scale-105"
                style={{
                  left: midX - 35,
                  top: midY - 45
                }}
                onClick={() => {
                  connectNodes(proximityConnection.from, proximityConnection.to);
                  setProximityConnection(null);
                  setShowProximityButton(false);
                }}
              >
                <LinkIcon className="w-4 h-4 mr-1 inline" />
                Connect
              </button>
            </>
          );
        })()}

        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-slate-500 max-w-md mx-auto">
              <MessageCircle className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <h3 className="text-lg font-medium mb-2">{UI_TEXT.WELCOME_TITLE}</h3>
              <p className="text-sm mb-4 text-slate-600">
                {UI_TEXT.WELCOME_SUBTITLE}
                <br />• Double-click nodes to chat with AI
                <br />• Drag nodes close together until you see the connect button
                <br />• Multi-agent AI provides thoughtful responses
              </p>
              <Button onClick={addNode} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Node
              </Button>
            </div>
          </div>
        )}
      </div>

      {showChatPanel && activeChatNode && (
        <div className="absolute bottom-4 right-4 w-80 bg-white border border-slate-200 rounded-lg shadow-xl z-30">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-blue-50 rounded-t-lg">
            <div>
              <h3 className="font-medium text-slate-800">
                {nodes.find(n => n.id === activeChatNode)?.title || 'Chat'}
              </h3>
              <p className="text-xs text-slate-500">Multi-agent AI conversation</p>
            </div>
            <Button 
              size="sm" 
              variant="ghost" 
              onClick={closeChat}
              className="h-6 w-6 p-0 hover:bg-blue-100"
            >
              ×
            </Button>
          </div>
          
          <div className="h-64 overflow-y-auto p-4 space-y-3">
            {nodes.find(n => n.id === activeChatNode)?.messages.map((message) => (
              <div key={message.id} className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs p-3 rounded-lg text-sm ${
                  message.isUser 
                    ? 'bg-blue-500 text-white rounded-br-sm' 
                    : 'bg-slate-100 text-slate-800 rounded-bl-sm'
                }`}>
                  {message.content}
                  <div className={`text-xs mt-1 ${message.isUser ? 'text-blue-100' : 'text-slate-500'}`}>
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-100 text-slate-800 max-w-xs p-3 rounded-lg text-sm">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{UI_TEXT.LOADING_TEXT}</div>
                </div>
              </div>
            )}
          </div>
          
          <div className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-lg">
            <div className="flex gap-2">
              <Input
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder={UI_TEXT.PLACEHOLDER_MESSAGE}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
                className="flex-1"
              />
              <Button 
                onClick={sendMessage}
                disabled={isLoading || !chatMessage.trim()}
                size="sm"
                className="bg-blue-600 hover:bg-blue-700"
              >
                Send
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}