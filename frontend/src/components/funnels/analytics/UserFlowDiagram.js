import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import './UserFlowDiagram.css';

const UserFlowDiagram = ({ data }) => {
  const svgRef = useRef(null);
  
  // Sample data if none provided
  const sampleData = {
    nodes: [
      { id: 'landing', name: 'Landing Page', value: 1000 },
      { id: 'optin', name: 'Opt-in Form', value: 800 },
      { id: 'sales', name: 'Sales Page', value: 500 },
      { id: 'checkout', name: 'Checkout', value: 200 },
      { id: 'thankyou', name: 'Thank You', value: 150 },
      { id: 'exit1', name: 'Exit', value: 200 },
      { id: 'exit2', name: 'Exit', value: 300 },
      { id: 'exit3', name: 'Exit', value: 50 }
    ],
    links: [
      { source: 'landing', target: 'optin', value: 800 },
      { source: 'landing', target: 'exit1', value: 200 },
      { source: 'optin', target: 'sales', value: 500 },
      { source: 'optin', target: 'exit2', value: 300 },
      { source: 'sales', target: 'checkout', value: 200 },
      { source: 'sales', target: 'exit3', value: 50 },
      { source: 'checkout', target: 'thankyou', value: 150 }
    ]
  };
  
  const flowData = data && data.nodes && data.links ? data : sampleData;
  
  useEffect(() => {
    if (!svgRef.current) return;
    
    // Clear any existing SVG content
    d3.select(svgRef.current).selectAll('*').remove();
    
    const svg = d3.select(svgRef.current);
    const width = svgRef.current.clientWidth;
    const height = 600;
    
    // Create a Sankey diagram
    const sankey = d3.sankey()
      .nodeWidth(15)
      .nodePadding(10)
      .extent([[1, 5], [width - 1, height - 5]]);
    
    // Format the data for Sankey
    const graph = sankey({
      nodes: flowData.nodes.map(d => Object.assign({}, d)),
      links: flowData.links.map(d => Object.assign({}, d))
    });
    
    // Add links
    svg.append("g")
      .attr("fill", "none")
      .attr("stroke-opacity", 0.5)
      .selectAll("path")
      .data(graph.links)
      .join("path")
      .attr("d", d3.sankeyLinkHorizontal())
      .attr("stroke", d => {
        // Color links based on source node
        if (d.source.id.includes('exit')) return "#dc3545";
        return "#007bff";
      })
      .attr("stroke-width", d => Math.max(1, d.width))
      .append("title")
      .text(d => `${d.source.name} → ${d.target.name}\n${d.value} users`);
    
    // Add nodes
    const node = svg.append("g")
      .selectAll("rect")
      .data(graph.nodes)
      .join("rect")
      .attr("x", d => d.x0)
      .attr("y", d => d.y0)
      .attr("height", d => d.y1 - d.y0)
      .attr("width", d => d.x1 - d.x0)
      .attr("fill", d => {
        if (d.id.includes('exit')) return "#dc3545";
        if (d.id.includes('thankyou')) return "#28a745";
        return "#007bff";
      })
      .attr("opacity", 0.8)
      .append("title")
      .text(d => `${d.name}\n${d.value} users`);
    
    // Add node labels
    svg.append("g")
      .attr("font-family", "sans-serif")
      .attr("font-size", 10)
      .selectAll("text")
      .data(graph.nodes)
      .join("text")
      .attr("x", d => d.x0 < width / 2 ? d.x1 + 6 : d.x0 - 6)
      .attr("y", d => (d.y1 + d.y0) / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", d => d.x0 < width / 2 ? "start" : "end")
      .text(d => `${d.name} (${d.value})`)
      .attr("fill", "#212529");
    
    // Add value labels on links
    svg.append("g")
      .attr("font-family", "sans-serif")
      .attr("font-size", 8)
      .selectAll("text")
      .data(graph.links)
      .join("text")
      .attr("x", d => (d.source.x1 + d.target.x0) / 2)
      .attr("y", d => (d.y1 + d.y0) / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", "middle")
      .text(d => {
        const percentage = Math.round((d.value / d.source.value) * 100);
        return `${percentage}%`;
      })
      .attr("fill", "#495057")
      .attr("pointer-events", "none")
      .attr("background", "#fff");
      
  }, [flowData]);
  
  return (
    <div className="user-flow-diagram">
      <svg ref={svgRef} width="100%" height="600"></svg>
      <div className="flow-legend">
        <div className="legend-item">
          <div className="legend-color flow"></div>
          <span>User Flow</span>
        </div>
        <div className="legend-item">
          <div className="legend-color exit"></div>
          <span>Exit Points</span>
        </div>
        <div className="legend-item">
          <div className="legend-color conversion"></div>
          <span>Conversion</span>
        </div>
      </div>
    </div>
  );
};

export default UserFlowDiagram;
