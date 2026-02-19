import React, { useState } from "react";
import NavigationBar from "./components/NavigationBar.jsx";
import DashboardSummary from "./components/DashboardSummary.jsx";
import UploadPanel from "./components/UploadPanel.jsx";
import GraphView from "./components/GraphView.jsx";
import RingsTable from "./components/RingsTable.jsx";
import DownloadButton from "./components/DownloadButton.jsx";
import CrimeTimelineView from "./components/CrimeTimelineView.jsx";
import InvestigationStory from "./components/InvestigationStory.jsx";
import { fetchStoryline, uploadCsv } from "./lib/api.js";

const emptyGraph = { nodes: [], edges: [] };

export default function App() {
  const [analysis, setAnalysis] = useState(null);
  const [graph, setGraph] = useState(emptyGraph);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [storylines, setStorylines] = useState({});
  const [selectedRingId, setSelectedRingId] = useState(null);
  const [selectedPhaseKey, setSelectedPhaseKey] = useState(null);
  const [selectedPhaseData, setSelectedPhaseData] = useState(null);
  const [showStoryModal, setShowStoryModal] = useState(false);

  const handleUpload = async (file) => {
    setError("");
    setIsLoading(true);
    try {
      const response = await uploadCsv(file);
      setAnalysis(response.analysis);
      setGraph(response.graph);
      setHoveredNode(null);
      setSelectedNode(null);
      setSelectedPhaseKey(null);
      setSelectedPhaseData(null);

      const ringList = response.analysis.fraud_rings || [];
      setSelectedRingId(ringList[0]?.ring_id || null);

      const storylineResponses = await Promise.all(
        ringList.map((ring) =>
          fetchStoryline(ring.ring_id).catch(() => null)
        )
      );
      const storylineMap = {};
      for (const entry of storylineResponses) {
        if (entry?.ring_id) {
          storylineMap[entry.ring_id] = entry;
        }
      }
      setStorylines(storylineMap);
    } catch (err) {
      setError(err.message || "Unable to process file");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhaseSelect = (ringId, phaseKey, phaseData) => {
    setSelectedRingId(ringId);
    setSelectedPhaseKey(phaseKey);
    setSelectedPhaseData(phaseData);
  };

  const rings = analysis?.fraud_rings || [];
  const summary = analysis?.summary;
  const selectedRing = rings.find((ring) => ring.ring_id === selectedRingId);
  const selectedStoryline = selectedRingId
    ? storylines[selectedRingId]
    : null;
  const relevantPhases = selectedStoryline?.storyline?.relevant_phases || [];
  const activePhaseName = selectedPhaseData?.name || null;
  const normalizedRelevant = relevantPhases.map((phase) =>
    String(phase).toLowerCase()
  );
  const isPhaseRelevant =
    !activePhaseName ||
    !normalizedRelevant.length ||
    normalizedRelevant.includes(String(activePhaseName).toLowerCase());

  return (
    <div style={{ backgroundColor: "#F5F7FA", minHeight: "100vh" }}>
      {/* Navigation Bar */}
      <NavigationBar isLoading={isLoading} onUploadClick={() => {}} />

      {/* Main Content */}
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "32px 24px",
        }}
      >
        {/* Upload Panel - Always Visible */}
        <div style={{ marginBottom: "48px" }}>
          <UploadPanel onUpload={handleUpload} isLoading={isLoading} error={error} />
        </div>

        {analysis && (
          <div style={{ display: "flex", flexDirection: "column", gap: "48px" }}>
            {/* Dashboard Summary Cards */}
            <DashboardSummary summary={summary} rings={rings} />

            {/* Download Button */}
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <DownloadButton analysis={analysis} />
            </div>

            {/* Fraud Rings Table */}
            <RingsTable
              rings={rings}
              selectedRingId={selectedRingId}
              showStoryModal={showStoryModal}
              onSelectRing={(ringId) => {
                setSelectedRingId(ringId);
                setSelectedPhaseKey(null);
                setSelectedPhaseData(null);
                setShowStoryModal(true);
              }}
            />

            {selectedRing && (
              <div style={{ display: "flex", flexDirection: "column", gap: "48px" }}>
                {/* Graph Visualization */}
                <GraphView
                  graph={graph}
                  rings={rings}
                  onNodeHover={setHoveredNode}
                  onNodeClick={setSelectedNode}
                  highlightNodes={selectedPhaseData?.accountsInvolved}
                  highlightEdges={selectedPhaseData?.edgeIds}
                  activePhase={activePhaseName}
                  relevantPhases={relevantPhases}
                  showInvalidPhase={!isPhaseRelevant}
                />

                {/* Node Details Grid */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                    gap: "24px",
                  }}
                >
                  <div
                    style={{
                      backgroundColor: "#FFFFFF",
                      border: "2px solid #E5E7EB",
                      borderRadius: "12px",
                      padding: "24px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                    }}
                  >
                    <h3
                      style={{
                        fontSize: "14px",
                        fontWeight: "700",
                        color: "#0B1F3A",
                        marginBottom: "16px",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                      }}
                    >
                      👆 Hovered Account
                    </h3>
                    {hoveredNode ? (
                      <div style={{ fontSize: "13px", color: "#4B5563", lineHeight: "1.8" }}>
                        <div style={{ marginBottom: "8px" }}>
                          <span style={{ fontWeight: "600", color: "#0B1F3A" }}>ID:</span> {hoveredNode.id}
                        </div>
                        <div style={{ marginBottom: "8px" }}>
                          <span style={{ fontWeight: "600", color: "#0B1F3A" }}>Score:</span>{" "}
                          {hoveredNode.suspicion_score?.toFixed(2) || "N/A"}
                        </div>
                        <div>
                          <span style={{ fontWeight: "600", color: "#0B1F3A" }}>Patterns:</span>{" "}
                          {hoveredNode.detected_patterns?.join(", ") || "N/A"}
                        </div>
                      </div>
                    ) : (
                      <p style={{ fontSize: "13px", color: "#9CA3AF" }}>Hover over a node to inspect details.</p>
                    )}
                  </div>

                  <div
                    style={{
                      backgroundColor: "#FFFFFF",
                      border: "2px solid #E5E7EB",
                      borderRadius: "12px",
                      padding: "24px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                    }}
                  >
                    <h3
                      style={{
                        fontSize: "14px",
                        fontWeight: "700",
                        color: "#0B1F3A",
                        marginBottom: "16px",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                      }}
                    >
                      🔗 Selected Account
                    </h3>
                    {selectedNode ? (
                      <div style={{ fontSize: "13px", color: "#4B5563", lineHeight: "1.8" }}>
                        <div style={{ marginBottom: "8px" }}>
                          <span style={{ fontWeight: "600", color: "#0B1F3A" }}>ID:</span> {selectedNode.id}
                        </div>
                        <div style={{ marginBottom: "8px" }}>
                          <span style={{ fontWeight: "600", color: "#0B1F3A" }}>Score:</span>{" "}
                          {selectedNode.suspicion_score?.toFixed(2) || "N/A"}
                        </div>
                        <div>
                          <span style={{ fontWeight: "600", color: "#0B1F3A" }}>Patterns:</span>{" "}
                          {selectedNode.detected_patterns?.join(", ") || "N/A"}
                        </div>
                      </div>
                    ) : (
                      <p style={{ fontSize: "13px", color: "#9CA3AF" }}>Click a node to pin details.</p>
                    )}
                  </div>
                </div>

                {/* Crime Timeline */}
                <CrimeTimelineView
                  rings={rings}
                  graph={graph}
                  storylinesByRing={storylines}
                  selectedRingId={selectedRingId}
                  selectedPhaseKey={selectedPhaseKey}
                  onSelectPhase={handlePhaseSelect}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Investigation Story Modal */}
      {showStoryModal && selectedRing && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "20px",
            backdropFilter: "blur(5px)",
          }}
          onClick={() => {
            setShowStoryModal(false);
            setSelectedRingId(null);
          }}
        >
          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: "16px",
              maxWidth: "1000px",
              width: "100%",
              maxHeight: "85vh",
              overflow: "auto",
              position: "relative",
              boxShadow: "0 25px 80px rgba(0, 0, 0, 0.3)",
              animation: "slideIn 0.3s ease-out",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => {
                setShowStoryModal(false);
                setSelectedRingId(null);
              }}
              style={{
                position: "fixed",
                top: "30px",
                right: "40px",
                backgroundColor: "#0066FF",
                color: "#FFFFFF",
                border: "none",
                borderRadius: "50%",
                width: "50px",
                height: "50px",
                fontSize: "28px",
                cursor: "pointer",
                zIndex: 10001,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "bold",
                boxShadow: "0 4px 12px rgba(0, 102, 255, 0.3)",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = "#0052CC";
                e.target.style.transform = "scale(1.1)";
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = "#0066FF";
                e.target.style.transform = "scale(1)";
              }}
            >
              ✕
            </button>

            {/* Modal Content */}
            <div style={{ padding: "40px 30px" }}>
              <InvestigationStory
                ring={selectedRing}
                graph={graph}
                storyline={selectedStoryline}
              />
            </div>
          </div>

          <style>{`
            @keyframes slideIn {
              from {
                opacity: 0;
                transform: scale(0.95);
              }
              to {
                opacity: 1;
                transform: scale(1);
              }
            }
          `}</style>
        </div>
      )}
    </div>
  );
}
