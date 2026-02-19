import React, { useEffect, useMemo } from "react";
import { buildPhaseDataForRing } from "../lib/timeline.js";

function formatWindow(phase) {
  if (!phase.startTime || !phase.endTime) {
    return "N/A";
  }
  const hours =
    (phase.endTime.getTime() - phase.startTime.getTime()) / 3600000;
  const rounded = Math.max(hours, 0).toFixed(2);
  return `${phase.startTimestamp} → ${phase.endTimestamp} (${rounded}h)`;
}

export default function CrimeTimelineView({
  rings,
  graph,
  storylinesByRing,
  selectedRingId,
  selectedPhaseKey,
  onSelectPhase,
}) {
  const phaseMap = useMemo(() => {
    const map = {};
    for (const ring of rings) {
      map[ring.ring_id] = buildPhaseDataForRing(
        ring,
        graph,
        storylinesByRing[ring.ring_id]
      );
    }
    return map;
  }, [rings, graph, storylinesByRing]);

  const activePhaseSet = useMemo(() => {
    if (!selectedRingId || !phaseMap[selectedRingId]) {
      return [];
    }
    return phaseMap[selectedRingId].phases || [];
  }, [phaseMap, selectedRingId]);

  useEffect(() => {
    if (!selectedRingId) {
      return;
    }
    const phases = activePhaseSet;
    if (!phases.length) {
      return;
    }
    const selectedExists = phases.some((phase) => phase.key === selectedPhaseKey);
    if (!selectedExists) {
      onSelectPhase(selectedRingId, phases[0].key, phases[0]);
    }
  }, [activePhaseSet, onSelectPhase, selectedPhaseKey, selectedRingId]);

  if (!rings.length) {
    return (
      <div 
        className="card p-6"
        style={{
          backgroundColor: "#ffffff",
          border: "2px solid #E5E7EB",
          borderRadius: "12px",
          boxShadow: "0 4px 12px rgba(11, 31, 58, 0.08)",
        }}
      >
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <span>⏱️</span>
          Crime Timeline View
        </h2>
        <p className="text-gray-500 mt-4">
          Upload a CSV file to generate crime timelines for detected rings.
        </p>
      </div>
    );
  }

  return (
    <div 
      className="card p-6 space-y-6"
      style={{
        backgroundColor: "#ffffff",
        border: "2px solid #E5E7EB",
        borderRadius: "12px",
        boxShadow: "0 4px 12px rgba(11, 31, 58, 0.08)",
      }}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <span>⏱️</span>
          Crime Timeline View
        </h2>
        <span 
          className="text-sm font-bold px-3 py-1 rounded-full"
          style={{
            backgroundColor: "#0066FF",
            color: "#ffffff",
          }}
        >
          {rings.length} Rings
        </span>
      </div>

      <div className="space-y-6">
        {rings.map((ring) => {
          const data = phaseMap[ring.ring_id];
          const isActiveRing = ring.ring_id === selectedRingId;
          const activePhase = isActiveRing
            ? data.phases.find((phase) => phase.key === selectedPhaseKey)
            : null;
          const visiblePhases = data.phases || [];
          const singlePhase = visiblePhases.length === 1;

          return (
            <div key={ring.ring_id} className="space-y-4">
              <div 
                className="p-4 rounded-lg"
                style={{
                  backgroundColor: "#F0F9FF",
                  border: "2px solid #BFDBFE",
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {ring.ring_id}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Pattern: <span style={{ color: "#0066FF", fontWeight: "bold" }}>{ring.pattern_type}</span>
                    </p>
                  </div>
                  <span 
                    className="text-sm font-semibold px-3 py-1 rounded-lg"
                    style={{
                      backgroundColor: "#D1FAE5",
                      color: "#065F46",
                    }}
                  >
                    {ring.member_accounts.length} Members
                  </span>
                </div>
              </div>

              {singlePhase ? (
                <div className="space-y-3 text-center">
                  <p className="text-sm font-semibold text-gray-600 uppercase tracking-widest">
                    {visiblePhases[0].name} Phase Detected
                  </p>
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectPhase(ring.ring_id, visiblePhases[0].key, visiblePhases[0])
                      }
                      className="rounded-lg px-5 py-2 text-sm font-bold bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:shadow-lg transition-all"
                    >
                      {visiblePhases[0].name}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 flex-wrap">
                  {visiblePhases.map((phase, index) => {
                    const isActive =
                      isActiveRing && phase.key === selectedPhaseKey;
                    const phaseColors = {
                      "layering": { active: "#DC2626", inactive: "#FEE2E2" },
                      "aggregation": { active: "#0066FF", inactive: "#DBEAFE" },
                      "distribution": { active: "#10B981", inactive: "#D1FAE5" },
                      "cycling": { active: "#F59E0B", inactive: "#FEF3C7" },
                    };
                    const colors = phaseColors[phase.name.toLowerCase()] || phaseColors["layering"];
                    return (
                      <React.Fragment key={phase.key}>
                        <button
                          type="button"
                          onClick={() =>
                            onSelectPhase(ring.ring_id, phase.key, phase)
                          }
                          style={{
                            backgroundColor: isActive ? colors.active : colors.inactive,
                            color: isActive ? "#ffffff" : "#374151",
                            border: `2px solid ${colors.active}`,
                          }}
                          className="rounded-lg px-4 py-2 text-sm font-bold transition-all hover:shadow-md"
                        >
                          {phase.name}
                        </button>
                        {index < visiblePhases.length - 1 && (
                          <div className="h-1 w-8" style={{ backgroundColor: "#E5E7EB" }} />
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              )}

              <div
                style={{
                  backgroundColor: "#ffffff",
                  border: "2px solid #E5E7EB",
                  borderRadius: "8px",
                  padding: "16px",
                }}
                key={`${ring.ring_id}-${selectedPhaseKey || "idle"}`}
              >
                {activePhase ? (
                  <div className="space-y-4">
                    <div className="grid gap-4 text-sm md:grid-cols-2">
                      <div 
                        style={{
                          backgroundColor: "#F9FAFB",
                          padding: "12px",
                          borderRadius: "6px",
                          border: "1px solid #E5E7EB",
                        }}
                      >
                        <span className="font-bold text-gray-900">
                          Time window:
                        </span>
                        <div className="text-gray-600 text-xs mt-1" style={{ fontFamily: "monospace" }}>
                          {formatWindow(activePhase)}
                        </div>
                      </div>
                      <div 
                        style={{
                          backgroundColor: "#F9FAFB",
                          padding: "12px",
                          borderRadius: "6px",
                          border: "1px solid #E5E7EB",
                        }}
                      >
                        <span className="font-bold text-gray-900">
                          Transactions:
                        </span>
                        <div className="text-gray-600 text-xs mt-1">
                          {activePhase.transactionCount}
                        </div>
                      </div>
                      <div 
                        style={{
                          backgroundColor: "#F9FAFB",
                          padding: "12px",
                          borderRadius: "6px",
                          border: "1px solid #E5E7EB",
                        }}
                      >
                        <span className="font-bold text-gray-900">
                          Total amount moved:
                        </span>
                        <div className="text-gray-600 text-xs mt-1" style={{ fontFamily: "monospace" }}>
                          ${activePhase.totalAmount.toFixed(2)}
                        </div>
                      </div>
                      <div 
                        style={{
                          backgroundColor: "#F9FAFB",
                          padding: "12px",
                          borderRadius: "6px",
                          border: "1px solid #E5E7EB",
                        }}
                      >
                        <span className="font-bold text-gray-900">
                          Accounts involved:
                        </span>
                        <div className="text-gray-600 text-xs mt-1">
                          {activePhase.accountsInvolved.length}
                        </div>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="min-w-full text-sm">
                        <thead style={{ backgroundColor: "#F3F4F6", borderBottom: "2px solid #0066FF" }}>
                          <tr>
                            <th className="px-4 py-2 text-left font-bold text-gray-900">Transaction ID</th>
                            <th className="px-4 py-2 text-left font-bold text-gray-900">From</th>
                            <th className="px-4 py-2 text-left font-bold text-gray-900">To</th>
                            <th className="px-4 py-2 text-right font-bold text-gray-900">Amount</th>
                            <th className="px-4 py-2 text-left font-bold text-gray-900">Timestamp</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activePhase.edges.map((edge, idx) => (
                            <tr
                              key={edge.id}
                              style={{
                                backgroundColor: idx % 2 === 0 ? "#FFFFFF" : "#F9FAFB",
                                borderBottom: "1px solid #E5E7EB",
                              }}
                            >
                              <td className="px-4 py-2 font-semibold text-gray-900" style={{ fontFamily: "monospace", fontSize: "12px" }}>
                                {edge.transaction_id}
                              </td>
                              <td className="px-4 py-2 text-gray-600" style={{ fontFamily: "monospace", fontSize: "12px" }}>
                                {edge.source}
                              </td>
                              <td className="px-4 py-2 text-gray-600" style={{ fontFamily: "monospace", fontSize: "12px" }}>
                                {edge.target}
                              </td>
                              <td className="px-4 py-2 text-right font-semibold text-green-600">
                                ${Number(edge.amount).toFixed(2)}
                              </td>
                              <td className="px-4 py-2 text-gray-600" style={{ fontSize: "12px" }}>
                                {edge.timestamp}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">
                    {visiblePhases.length
                      ? "Select a phase to highlight relevant nodes and view transactions."
                      : "No phase data available for this ring."}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
