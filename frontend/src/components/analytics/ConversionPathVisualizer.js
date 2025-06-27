/**
 * ConversionPathVisualizer.js
 * Component for visualizing user conversion paths through the funnel
 */

import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import './ConversionPathVisualizer.css';

const ConversionPathVisualizer = ({ data, nodes }) => {
  const { t } = useTranslation();
  const canvasRef = useRef(null);
  
  useEffect(() => {
    if (!data || !nodes || nodes.length === 0 || !canvasRef.current) {
      return;
    }
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    
    // Set canvas dimensions accounting for device pixel ratio
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    // Reset canvas
    ctx.clearRect(0, 0, rect.width, rect.height);
    
    // Draw conversion path visualization
    drawConversionPath(ctx, rect.width, rect.height, data, nodes);
  }, [data, nodes]);
  
  // Draw the conversion path visualization
  const drawConversionPath = (ctx, width, height, pathData, nodes) => {
    if (!pathData || !pathData.length) {
      return;
    }
    
    // Create a map of node IDs to their positions in the flow
    const nodePositions = {};
    nodes.forEach((node, index) => {
      nodePositions[node.id] = index;
    });
    
    // Calculate node dimensions
    const nodeWidth = 80;
    const nodeHeight = 40;
    const nodeGap = 40;
    const verticalPadding = 30;
    
    // Calculate total width needed
    const totalNodesWidth = nodes.length * nodeWidth + (nodes.length - 1) * nodeGap;
    const startX = (width - totalNodesWidth) / 2;
    
    // Draw nodes
    nodes.forEach((node, index) => {
      const x = startX + index * (nodeWidth + nodeGap);
      const y = verticalPadding;
      
      // Find conversion data for this node
      const nodeData = pathData.find(item => item.nodeId === node.id) || {
        views: 0,
        conversions: 0,
        dropOffs: 0,
        conversionRate: 0
      };
      
      // Calculate fill percentage based on conversion rate
      const fillPercentage = Math.min(100, Math.max(0, nodeData.conversionRate || 0));
      
      // Draw node background
      ctx.fillStyle = '#f0f4ff';
      ctx.strokeStyle = '#4a6cf7';
      ctx.lineWidth = 1;
      roundRect(ctx, x, y, nodeWidth, nodeHeight, 6, true, true);
      
      // Draw conversion fill
      if (fillPercentage > 0) {
        ctx.fillStyle = 'rgba(74, 108, 247, 0.2)';
        roundRect(
          ctx, 
          x, 
          y, 
          nodeWidth * (fillPercentage / 100), 
          nodeHeight, 
          6, 
          true, 
          false
        );
      }
      
      // Draw node label
      ctx.fillStyle = '#333';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(
        truncateText(node.data?.label || `Node ${index + 1}`, 12), 
        x + nodeWidth / 2, 
        y + 16
      );
      
      // Draw conversion rate
      ctx.fillStyle = '#4a6cf7';
      ctx.font = 'bold 12px Arial';
      ctx.fillText(
        `${nodeData.conversionRate || 0}%`, 
        x + nodeWidth / 2, 
        y + 32
      );
    });
    
    // Draw flow connections
    for (let i = 0; i < pathData.length - 1; i++) {
      const sourceNodeId = pathData[i].nodeId;
      const targetNodeId = pathData[i + 1].nodeId;
      
      if (nodePositions[sourceNodeId] !== undefined && 
          nodePositions[targetNodeId] !== undefined) {
        
        const sourceIndex = nodePositions[sourceNodeId];
        const targetIndex = nodePositions[targetNodeId];
        
        const sourceX = startX + sourceIndex * (nodeWidth + nodeGap) + nodeWidth / 2;
        const sourceY = verticalPadding + nodeHeight;
        
        const targetX = startX + targetIndex * (nodeWidth + nodeGap) + nodeWidth / 2;
        const targetY = verticalPadding;
        
        // Calculate flow width based on conversion volume
        const flowVolume = pathData[i].conversions || 0;
        const maxLineWidth = 8;
        const minLineWidth = 1;
        const lineWidth = Math.max(
          minLineWidth, 
          Math.min(maxLineWidth, flowVolume / 10)
        );
        
        // Draw connection line
        ctx.beginPath();
        ctx.moveTo(sourceX, sourceY);
        
        // Draw curved line
        const controlPointY = sourceY + (targetY - sourceY) / 2;
        ctx.bezierCurveTo(
          sourceX, controlPointY,
          targetX, controlPointY,
          targetX, targetY
        );
        
        // Set line style
        ctx.strokeStyle = 'rgba(74, 108, 247, 0.6)';
        ctx.lineWidth = lineWidth;
        ctx.stroke();
        
        // Draw flow volume
        if (flowVolume > 0) {
          const labelX = (sourceX + targetX) / 2;
          const labelY = controlPointY;
          
          ctx.fillStyle = '#4a6cf7';
          ctx.font = 'bold 10px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(`${flowVolume}`, labelX, labelY - 5);
        }
      }
    }
    
    // Draw legend
    drawLegend(ctx, width, height);
  };
  
  // Draw legend for the visualization
  const drawLegend = (ctx, width, height) => {
    const legendY = height - 20;
    const legendX = 10;
    
    ctx.fillStyle = '#666';
    ctx.font = '10px Arial';
    ctx.textAlign = 'left';
    
    // Node color
    ctx.fillStyle = '#f0f4ff';
    ctx.strokeStyle = '#4a6cf7';
    ctx.lineWidth = 1;
    roundRect(ctx, legendX, legendY, 12, 12, 2, true, true);
    
    ctx.fillStyle = '#666';
    ctx.fillText(t('Node'), legendX + 18, legendY + 10);
    
    // Flow line
    const lineX = legendX + 60;
    ctx.beginPath();
    ctx.moveTo(lineX, legendY + 6);
    ctx.lineTo(lineX + 20, legendY + 6);
    ctx.strokeStyle = 'rgba(74, 108, 247, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.fillStyle = '#666';
    ctx.fillText(t('Flow'), lineX + 25, legendY + 10);
    
    // Conversion fill
    const fillX = lineX + 70;
    ctx.fillStyle = 'rgba(74, 108, 247, 0.2)';
    roundRect(ctx, fillX, legendY, 12, 12, 2, true, false);
    ctx.strokeStyle = '#4a6cf7';
    ctx.lineWidth = 1;
    ctx.strokeRect(fillX, legendY, 12, 12);
    
    ctx.fillStyle = '#666';
    ctx.fillText(t('Conversion %'), fillX + 18, legendY + 10);
  };
  
  // Helper function to draw rounded rectangles
  const roundRect = (ctx, x, y, width, height, radius, fill, stroke) => {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    
    if (fill) {
      ctx.fill();
    }
    
    if (stroke) {
      ctx.stroke();
    }
  };
  
  // Helper function to truncate text
  const truncateText = (text, maxLength) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength - 3) + '...' : text;
  };
  
  if (!data || !nodes || nodes.length === 0) {
    return (
      <div className="conversion-path-empty">
        <p>{t('No conversion path data available')}</p>
      </div>
    );
  }
  
  return (
    <div className="conversion-path-visualizer">
      <canvas 
        ref={canvasRef} 
        className="conversion-path-canvas"
      />
    </div>
  );
};

export default ConversionPathVisualizer;
