import React, { useEffect, useMemo, useRef, useState } from "react";
import cytoscape from "cytoscape";
import { buildElements } from "../lib/graph.js";
import GraphLegend from "./GraphLegend.jsx";

export default function GraphView({
  graph,
  rings,
  onNodeHover,
  onNodeClick,
  highlightNodes,
  highlightEdges,
  activePhase,
  relevantPhases,
  showInvalidPhase,
}) {
  const [showLegend, setShowLegend] = useState(true);
  const containerRef = useRef(null);
  const cyRef = useRef(null);
  const resizeObserverRef = useRef(null);

  const elements = useMemo(() => buildElements(graph, rings), [graph, rings]);

  useEffect(() => {
    if (!containerRef.current) {
      return undefined;
    }

    // Destroy previous instance if it exists
    if (cyRef.current && !cyRef.current.destroyed()) {
      try {
        cyRef.current.destroy();
      } catch (e) {
        console.warn("Error destroying cy instance:", e);
      }
      cyRef.current = null;
    }

    // Force layout recalculation
    const container = containerRef.current;
    container.innerHTML = "";

    container.style.position = "relative";
    container.style.width = "100%";
    container.style.height = "100%";
    container.style.display = "flex";
    container.style.alignItems = "center";
    container.style.justifyContent = "center";
    container.style.backgroundColor = "#f8f9fa";

    console.log("Initializing Cytoscape with", elements.length, "elements");

    cyRef.current = cytoscape({
      container: container,
      elements: elements,
      wheelSensitivity: 0.1,
      pixelRatio: window.devicePixelRatio || 1,
      layout: {
        name: "cose",
        directed: true,
        animate: false,
        animationDuration: 0,
        avoidOverlap: true,
        nodeSpacing: 50,
        nodeSeparation: 80,
        edgeElasticity: (edge) => 0.5,
        gravity: 0.25,
        cooling: 0.99,
        coolingFactor: 0.99,
        numIter: 2000,
        tile: true,
        tilingPaddingVertical: 50,
        tilingPaddingHorizontal: 50,
        randomize: false,
        seededRandom: true,
      },
      style: [
        {
          selector: "node",
          style: {
            "background-color": "#FF0099",
            "background-opacity": 1,
            label: "data(label)",
            color: "#FFFFFF",
            "font-size": 14,
            "font-weight": "bold",
            "text-valign": "center",
            "text-halign": "center",
            "text-background-color": "#000000",
            "text-background-opacity": 0.8,
            "text-background-padding": "4px",
            width: 50,
            height: 50,
            "border-width": 4,
            "border-color": "#FF0099",
            "border-opacity": 1,
            shape: "circle",
            padding: "10px",
          },
        },
        {
          selector: "node.suspicious",
          style: {
            "background-color": "#FF0000",
            "border-color": "#CC0000",
            width: 65,
            height: 65,
            "border-width": 5,
          },
        },
        {
          selector: "node.normal",
          style: {
            "background-color": "#00CCFF",
            "border-color": "#0099CC",
          },
        },
        {
          selector: "node.ring",
          style: {
            display: "none",
          },
        },
        {
          selector: "edge",
          style: {
            "line-color": "#FFFF00",
            "target-arrow-color": "#FFFF00",
            "source-arrow-color": "#FFFF00",
            "target-arrow-shape": "triangle",
            "source-arrow-shape": "circle",
            width: 5,
            opacity: 1,
            "curve-style": "bezier",
            "line-cap": "round",
            "line-join": "round",
          },
        },
        {
          selector: "node.dimmed",
          style: {
            opacity: 0.2,
          },
        },
        {
          selector: "edge.dimmed",
          style: {
            opacity: 0.15,
          },
        },
        {
          selector: "node.phase",
          style: {
            "border-width": 8,
            "border-color": "#00FF00",
            "background-color": "#FF6600",
            opacity: 1,
          },
        },
        {
          selector: "edge.phase-edge",
          style: {
            "line-color": "#00FF00",
            "target-arrow-color": "#00FF00",
            "source-arrow-color": "#00FF00",
            width: 8,
            opacity: 1,
          },
        },
      ],
      headless: false,
      styleEnabled: true,
    });

    const cy = cyRef.current;

    setTimeout(() => {
      cy.resize();
      cy.fit({ padding: 50 });
      cy.center();
      cy.pan({ x: 0, y: 0 });
      console.log("Graph rendered:", cy.nodes().length, "nodes,", cy.edges().length, "edges");
    }, 500);

    const handleWindowResize = () => {
      if (cy && !cy.destroyed()) {
        cy.resize();
        cy.fit({ padding: 50 });
      }
    };

    window.addEventListener("resize", handleWindowResize);

    if (typeof ResizeObserver !== "undefined" && containerRef.current) {
      resizeObserverRef.current = new ResizeObserver(() => {
        if (cy && !cy.destroyed()) {
          setTimeout(() => {
            cy.resize();
            cy.fit({ padding: 50 });
          }, 100);
        }
      });
      resizeObserverRef.current.observe(containerRef.current);
    }

    cy.on("mouseover", "node", (event) => {
      const node = event.target;
      const data = node.data();
      if (data && data.id && !data.id.startsWith("RING_")) {
        onNodeHover(data);
      }
    });

    cy.on("tap", "node", (event) => {
      const node = event.target;
      const data = node.data();
      if (data && data.id && !data.id.startsWith("RING_")) {
        onNodeClick(data);
      }
    });

    return () => {
      window.removeEventListener("resize", handleWindowResize);
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
      }
      if (cyRef.current && !cyRef.current.destroyed()) {
        try {
          cyRef.current.destroy();
        } catch (e) {
          console.warn("Error destroying cy on unmount:", e);
        }
        cyRef.current = null;
      }
    };
  }, [elements, onNodeHover, onNodeClick]);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy || cy.destroyed()) {
      return;
    }

    const nodeIds = new Set(highlightNodes || []);
    const edgeIds = new Set(highlightEdges || []);
    const phaseName = activePhase ? String(activePhase).toLowerCase() : null;
    const phaseList = (relevantPhases || []).map((phase) =>
      String(phase).toLowerCase()
    );

    if (phaseName && phaseList.length && !phaseList.includes(phaseName)) {
      cy.elements().removeClass("dimmed phase phase-edge");
      return;
    }

    cy.batch(() => {
      cy.elements().removeClass("dimmed phase phase-edge");

      if (nodeIds.size > 0 || edgeIds.size > 0) {
        cy.nodes().not(`:id('${Array.from(nodeIds).join("','")}')`).addClass("dimmed");
        cy.edges().not(`:id('${Array.from(edgeIds).join("','")}')`).addClass("dimmed");

        cy.nodes(`:id('${Array.from(nodeIds).join("','")}')`).removeClass("dimmed").addClass("phase");
        cy.edges(`:id('${Array.from(edgeIds).join("','")}')`).removeClass("dimmed").addClass("phase-edge");
      }
    });
  }, [highlightNodes, highlightEdges, activePhase, relevantPhases]);

  const handleZoomIn = () => {
    if (cyRef.current && !cyRef.current.destroyed()) {
      cyRef.current.zoom(cyRef.current.zoom() * 1.2);
    }
  };

  const handleZoomOut = () => {
    if (cyRef.current && !cyRef.current.destroyed()) {
      cyRef.current.zoom(cyRef.current.zoom() / 1.2);
    }
  };

  const handleReset = () => {
    if (cyRef.current && !cyRef.current.destroyed()) {
      cyRef.current.fit({ padding: 50 });
      cyRef.current.center();
    }
  };

  return (
    <div 
      className="card p-4 h-[520px] relative"
      style={{
        backgroundColor: "#ffffff",
        border: "2px solid #0B1F3A",
        borderRadius: "12px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 10px 25px rgba(11, 31, 58, 0.1)",
      }}
    >
      <div className="flex items-center justify-between mb-3 z-10 relative">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <span>📊</span>
          Fraud Ring Network
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-700 bg-blue-50 px-3 py-1 rounded-lg border border-blue-200">
            Nodes: <span className="text-blue-600">{graph.nodes.length}</span>
          </span>
          <span className="text-sm font-semibold text-gray-700 bg-amber-50 px-3 py-1 rounded-lg border border-amber-200">
            Edges: <span className="text-amber-600">{graph.edges.length}</span>
          </span>
        </div>
      </div>

      {/* Graph Container */}
      <div
        ref={containerRef}
        style={{
          flex: 1,
          position: "relative",
          width: "100%",
          minHeight: "400px",
          backgroundColor: "#f8f9fa",
          borderRadius: "8px",
          border: "1px solid #e5e7eb",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      />

      {/* Controls */}
      <div className="absolute top-16 right-4 flex flex-col gap-2 z-20">
        <button
          onClick={handleZoomIn}
          className="p-2 bg-white border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-all transform hover:scale-110 shadow-md font-bold text-lg"
          title="Zoom In"
        >
          +
        </button>
        <button
          onClick={handleZoomOut}
          className="p-2 bg-white border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-all transform hover:scale-110 shadow-md font-bold text-lg"
          title="Zoom Out"
        >
          −
        </button>
        <button
          onClick={handleReset}
          className="p-2 bg-white border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-all transform hover:scale-110 shadow-md text-lg"
          title="Reset View"
        >
          🔄
        </button>
      </div>

      {/* Legend Toggle */}
      <button
        onClick={() => setShowLegend(!showLegend)}
        className="absolute top-4 right-4 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all shadow-md z-20 text-sm font-semibold"
        title="Toggle Legend"
      >
        {showLegend ? "Hide" : "Show"} Legend
      </button>

      {/* Legend */}
      {showLegend && <GraphLegend />}

      {/* Invalid Phase Warning */}
      {showInvalidPhase && (
        <div 
          style={{
            position: "absolute",
            top: "60px",
            left: "20px",
            right: "20px",
            backgroundColor: "#FEE2E2",
            border: "3px solid #E53935",
            borderRadius: "8px",
            padding: "12px",
            zIndex: 100,
            fontSize: "14px",
            fontWeight: "bold",
            color: "#991B1B",
          }}
        >
          ⚠️ This phase is not applicable to this ring pattern.
        </div>
      )}
    </div>
  );
}
