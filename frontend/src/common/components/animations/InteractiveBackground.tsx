import React, { useEffect, useRef, useState } from 'react';
import styles from './InteractiveBackground.module.css';
import { useTheme } from '../../../context/ThemeContext';

interface GridNode {
  x: number;
  y: number;
  type: 'restaurant' | 'nonprofit';
  id: string;
}

interface PathSegment {
  start: GridNode;
  end: GridNode;
  progress: number;
  id: string;
}

interface GridConnection {
  start: GridNode;
  end: GridNode;
  id: string;
}

const InteractiveBackground: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [activeConnections, setActiveConnections] = useState<string[]>([]);
  const { isDarkMode } = useTheme();

  // Create grid of nodes
  const createGrid = () => {
    const nodes: GridNode[] = [];
    const spacing = {
      x: 200,
      y: 100
    };
    
    for (let y = 0; y < 6; y++) {
      for (let x = 0; x < 5; x++) {
        nodes.push({
          x: x * spacing.x + 100,
          y: y * spacing.y + 50,
          type: (x + y) % 2 === 0 ? 'restaurant' : 'nonprofit',
          id: `node-${x}-${y}`
        });
      }
    }
    return nodes;
  };

  const gridNodes = createGrid();

  // Create all possible grid connections including diagonals
  const createConnections = () => {
    const connections: GridConnection[] = [];
    
    gridNodes.forEach((node) => {
      // Find neighboring nodes (right, bottom, and diagonal connections)
      const neighbors = gridNodes.filter(neighbor => {
        const dx = neighbor.x - node.x;
        const dy = neighbor.y - node.y;
        // Connect to right, bottom, and diagonal neighbors
        return (
          // Right neighbor
          (dx === 200 && dy === 0) ||
          // Bottom neighbor
          (dx === 0 && dy === 100) ||
          // Diagonal bottom-right
          (dx === 200 && dy === 100) ||
          // Diagonal bottom-left
          (dx === -200 && dy === 100)
        );
      });

      neighbors.forEach(neighbor => {
        // Avoid duplicate connections (only create connection in one direction)
        const connectionExists = connections.some(conn => 
          (conn.start === neighbor && conn.end === node) ||
          (conn.start === node && conn.end === neighbor)
        );
        
        if (!connectionExists) {
          connections.push({
            start: node,
            end: neighbor,
            id: `connection-${node.id}-${neighbor.id}`
          });
        }
      });
    });

    return connections;
  };

  const gridConnections = createConnections();

  // Randomly activate connections
  useEffect(() => {
    const activateRandomConnections = () => {
      const newActiveConnections = new Set<string>();
      
      // Find multiple starting points - increased to 4 starting points
      for (let j = 0; j < 4; j++) { // Increased from 2 to 4 starting points
        const startConnection = gridConnections[Math.floor(Math.random() * gridConnections.length)];
        newActiveConnections.add(startConnection.id);

        // Add more connected paths from each starting point
        for (let i = 1; i < 3; i++) { // Increased from 1 to 2 additional connections per start
          const lastConnection = gridConnections.find(conn => conn.id === Array.from(newActiveConnections).pop());
          const connectedPaths = gridConnections.filter(conn => 
            (conn.start === lastConnection?.end || conn.end === lastConnection?.end) &&
            !newActiveConnections.has(conn.id)
          );
          
          if (connectedPaths.length > 0) {
            const nextPath = connectedPaths[Math.floor(Math.random() * connectedPaths.length)];
            newActiveConnections.add(nextPath.id);
          }
        }
      }

      setActiveConnections(Array.from(newActiveConnections));
    };

    const interval = setInterval(() => {
      activateRandomConnections();
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <svg
      ref={svgRef}
      className={styles.interactiveSvg}
      viewBox="0 0 1000 650"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="mapGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#2ecc71" stopOpacity="0.05" />
        </linearGradient>
        
        {/* Glowing effect for connection paths */}
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>

        {/* Marker ping animation */}
        <radialGradient id="pingGradient">
          <stop offset="0%" stopColor={isDarkMode ? "#2ecc71" : "#3b82f6"} stopOpacity="0.4"/>
          <stop offset="100%" stopColor={isDarkMode ? "#2ecc71" : "#3b82f6"} stopOpacity="0"/>
        </radialGradient>

        {/* Add map texture */}
        <pattern id="mapTexture" x="0" y="0" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M1,1 L3,3" stroke={isDarkMode ? "#2ecc71" : "#3b82f6"} strokeWidth="0.5" strokeOpacity="0.1"/>
        </pattern>
      </defs>

      {/* Grid Connections */}
      <g className="interactive-element">
        {gridConnections.map((connection) => (
          <path
            key={connection.id}
            d={`M${connection.start.x},${connection.start.y} L${connection.end.x},${connection.end.y}`}
            stroke={connection.start.type === 'restaurant' || connection.end.type === 'restaurant' ? "#2ecc71" : "#3b82f6"}
            strokeWidth="2"
            strokeOpacity="0.1"
          />
        ))}
      </g>

      {/* Active Connections */}
      <g className="interactive-element" filter="url(#glow)">
        {gridConnections
          .filter(conn => activeConnections.includes(conn.id))
          .map((connection) => (
            <path
              key={`active-${connection.id}`}
              className={styles.connectionPath}
              d={`M${connection.start.x},${connection.start.y} L${connection.end.x},${connection.end.y}`}
              stroke={connection.start.type === 'restaurant' || connection.end.type === 'restaurant' ? "#2ecc71" : "#3b82f6"}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="20 100"
            >
              <animate
                attributeName="stroke-dashoffset"
                values="120;0"
                dur="1s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="stroke-opacity"
                values="0;0.8;0.8;0"
                dur="1s"
                repeatCount="indefinite"
              />
            </path>
          ))}
      </g>

      {/* Grid Nodes */}
      <g className="interactive-element">
        {gridNodes.map((node) => (
          <g key={node.id}>
            {/* Node base */}
            <circle
              cx={node.x}
              cy={node.y}
              r="40"
              fill="var(--page-background)"
              stroke={node.type === 'restaurant' ? "#1e8449" : "#3b82f6"}
              strokeWidth="2"
            />
            
            {/* Node icon */}
            {node.type === 'restaurant' ? (
              // Restaurant icon
              <g transform={`translate(${node.x - 30}, ${node.y - 30})`}>
                <circle 
                  cx="30" 
                  cy="30" 
                  r="25"
                  fill="#94a3b8"
                />
                {/* Fork and knife */}
                <path
                  d="M19,15 L19,45 M15,15 L15,30 M23,15 L23,30"
                  stroke={isDarkMode ? "var(--page-background)" : "#000000"}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <path
                  d="M41,15 L41,45 M34,15 C34,15 41,15 41,30"
                  stroke={isDarkMode ? "var(--page-background)" : "#000000"}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </g>
            ) : (
              // Nonprofit icon
              <g transform={`translate(${node.x - 30}, ${node.y - 30})`}>
                <path
                  d="M30,49 L15,34 C4,23 8,11 19,11 C23,11 26,15 30,19 C34,15 37,11 41,11 C52,11 56,23 45,34 L30,49"
                  fill="#e11d48"
                />
              </g>
            )}
          </g>
        ))}
      </g>
    </svg>
  );
};

export default InteractiveBackground; 