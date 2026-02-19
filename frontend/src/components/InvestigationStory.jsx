import React, { useMemo } from "react";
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

function mapPhaseDescriptions(storyline) {
  const map = {};
  const phases = storyline?.storyline?.phases || [];
  for (const phase of phases) {
    map[phase.phase_name.toLowerCase()] = phase;
  }
  return map;
}

const getRoleColor = (role) => {
  const colors = {
    aggregators: { bg: "#FEE2E2", text: "#991B1B", border: "#DC2626" },
    distributors: { bg: "#DBEAFE", text: "#1E3A8A", border: "#0066FF" },
    relay_mules: { bg: "#FEF3C7", text: "#92400E", border: "#F59E0B" },
    cycle_members: { bg: "#D1FAE5", text: "#065F46", border: "#10B981" },
  };
  return colors[role] || { bg: "#F5F7FA", text: "#374151", border: "#D1D5DB" };
};

export default function InvestigationStory({ ring, graph, storyline }) {
  const phaseData = useMemo(() => {
    if (!ring) {
      return null;
    }
    return buildPhaseDataForRing(ring, graph, storyline);
  }, [ring, graph, storyline]);

  if (!ring) {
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
          <span>📋</span>
          Investigation Story
        </h2>
        <p className="text-gray-500 mt-4">
          Select a fraud ring to view the reconstruction narrative.
        </p>
      </div>
    );
  }

  const narrative = storyline?.storyline?.narrative_summary;
  const roles = storyline?.storyline?.key_roles;
  const phaseDescriptions = mapPhaseDescriptions(storyline);
  const relevant = new Set(
    (storyline?.storyline?.relevant_phases || []).map((phase) =>
      String(phase).toLowerCase()
    )
  );

  return (
    <div 
      className="card p-6 space-y-8"
      style={{
        backgroundColor: "#ffffff",
        border: "2px solid #0066FF",
        borderRadius: "12px",
        boxShadow: "0 10px 25px rgba(0, 102, 255, 0.1)",
      }}
    >
      {/* Header */}
      <div className="space-y-2" style={{ borderBottom: "2px solid #E5E7EB", paddingBottom: "16px" }}>
        <h2 style={{
          fontSize: "24px",
          fontWeight: "bold",
          color: "#0B1F3A",
          margin: 0,
        }}>
          Financial Crime Network — {ring.ring_id}
        </h2>
        <div style={{
          fontSize: "14px",
          color: "#6B7280",
          fontWeight: "500",
          display: "flex",
          gap: "16px",
          flexWrap: "wrap",
        }}>
          <span>Pattern: <span style={{ color: "#0066FF", fontWeight: "bold" }}>{ring.pattern_type || "Unknown"}</span></span>
          <span>Risk Score: <span style={{ color: ring.suspicion_score > 70 ? "#DC2626" : "#F59E0B", fontWeight: "bold" }}>{ring.suspicion_score?.toFixed(2) || "N/A"}</span></span>
          <span>Members: <span style={{ color: "#10B981", fontWeight: "bold" }}>{ring.member_accounts?.length || 0}</span></span>
        </div>
      </div>

      {/* Narrative Summary */}
      <section style={{ space: "20px" }}>
        <div style={{
          fontSize: "16px",
          fontWeight: "bold",
          color: "#0B1F3A",
          marginBottom: "12px",
          borderLeft: "4px solid #0066FF",
          paddingLeft: "12px",
        }}>
          📝 Narrative Summary
        </div>
        <div style={{
          backgroundColor: "#F0F9FF",
          border: "2px solid #BFDBFE",
          borderRadius: "8px",
          padding: "16px",
          fontSize: "14px",
          lineHeight: "1.6",
          color: "#1F2937",
          fontWeight: "500",
        }}>
          {narrative || "⚠️ No narrative summary available for this ring yet."}
        </div>
      </section>

      {/* Key Roles */}
      <section>
        <div style={{
          fontSize: "16px",
          fontWeight: "bold",
          color: "#0B1F3A",
          marginBottom: "12px",
          borderLeft: "4px solid #10B981",
          paddingLeft: "12px",
        }}>
          👥 Key Roles in Network
        </div>
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px",
        }}>
          {[
            ["aggregators", "💰 Aggregators", roles?.aggregators],
            ["distributors", "🔀 Distributors", roles?.distributors],
            ["relay_mules", "🏃 Relay Mules", roles?.relay_mules],
            ["cycle_members", "🔄 Cycle Members", roles?.cycle_members],
          ].map(([key, label, accounts]) => {
            const color = getRoleColor(key);
            return (
              <div
                key={key}
                style={{
                  backgroundColor: color.bg,
                  border: `2px solid ${color.border}`,
                  borderRadius: "8px",
                  padding: "12px",
                }}
              >
                <div style={{
                  fontSize: "12px",
                  fontWeight: "bold",
                  color: color.text,
                  marginBottom: "8px",
                  textTransform: "uppercase",
                }}>
                  {label}
                </div>
                <div style={{
                  fontSize: "13px",
                  color: "#374151",
                  lineHeight: "1.5",
                  fontWeight: "500",
                }}>
                  {accounts?.length ? (
                    accounts.map((acc, idx) => (
                      <div key={idx} style={{
                        backgroundColor: "rgba(255, 255, 255, 0.8)",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        marginBottom: "4px",
                        wordBreak: "break-all",
                        fontSize: "12px",
                        fontFamily: "monospace",
                      }}>
                        {acc}
                      </div>
                    ))
                  ) : (
                    <span style={{ color: "#9CA3AF", fontStyle: "italic" }}>None identified</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Phase Breakdown */}
      <section>
        <div style={{
          fontSize: "16px",
          fontWeight: "bold",
          color: "#0B1F3A",
          marginBottom: "12px",
          borderLeft: "4px solid #F59E0B",
          paddingLeft: "12px",
        }}>
          📊 Crime Timeline - Phase Breakdown
        </div>
        <div style={{ display: "grid", gap: "16px" }}>
          {(phaseData?.phases || [])
            .filter((phase) =>
              relevant.size ? relevant.has(phase.name.toLowerCase()) : true
            )
            .map((phase, idx) => {
              const phaseColors = {
                "layering": { gradient: "linear-gradient(135deg, #FEE2E2, #FECACA)", border: "#DC2626", icon: "🔄" },
                "aggregation": { gradient: "linear-gradient(135deg, #DBEAFE, #BFDBFE)", border: "#0066FF", icon: "📥" },
                "distribution": { gradient: "linear-gradient(135deg, #D1FAE5, #A7F3D0)", border: "#10B981", icon: "📤" },
                "cycling": { gradient: "linear-gradient(135deg, #FEF3C7, #FDE68A)", border: "#F59E0B", icon: "🔁" },
              };
              const phaseColor = phaseColors[phase.name.toLowerCase()] || phaseColors["layering"];

              return (
                <div
                  key={phase.key}
                  style={{
                    background: phaseColor.gradient,
                    border: `2px solid ${phaseColor.border}`,
                    borderRadius: "10px",
                    padding: "16px",
                  }}
                >
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "12px",
                    paddingBottom: "10px",
                    borderBottom: `2px solid ${phaseColor.border}`,
                  }}>
                    <div style={{
                      fontSize: "16px",
                      fontWeight: "bold",
                      color: "#0B1F3A",
                    }}>
                      {phaseColor.icon} {phase.name} Phase
                    </div>
                    <div style={{
                      fontSize: "12px",
                      fontWeight: "bold",
                      backgroundColor: "rgba(0,0,0,0.08)",
                      padding: "6px 12px",
                      borderRadius: "20px",
                      color: "#374151",
                      fontFamily: "monospace",
                    }}>
                      {formatWindow(phase)}
                    </div>
                  </div>

                  <div style={{ fontSize: "13px", lineHeight: "1.8", color: "#374151" }}>
                    <div style={{ marginBottom: "12px" }}>
                      <strong>Description:</strong>
                      <div style={{
                        marginTop: "6px",
                        backgroundColor: "rgba(255,255,255,0.7)",
                        padding: "8px",
                        borderRadius: "6px",
                      }}>
                        {phaseDescriptions[phase.name.toLowerCase()]?.description || "No description available."}
                      </div>
                    </div>

                    <div>
                      <strong>Accounts Involved:</strong>
                      <div style={{
                        marginTop: "6px",
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
                        gap: "8px",
                      }}>
                        {phase.accountsInvolved?.length ? (
                          phase.accountsInvolved.map((account, idx) => (
                            <div
                              key={idx}
                              style={{
                                backgroundColor: "rgba(255,255,255,0.8)",
                                border: `1px solid ${phaseColor.border}`,
                                padding: "6px 8px",
                                borderRadius: "4px",
                                fontSize: "11px",
                                fontWeight: "bold",
                                wordBreak: "break-all",
                                fontFamily: "monospace",
                              }}
                            >
                              {account}
                            </div>
                          ))
                        ) : (
                          <span style={{ color: "#9CA3AF", fontStyle: "italic" }}>No accounts identified</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      {/* Footer */}
      <div style={{
        marginTop: "20px",
        paddingTop: "16px",
        borderTop: "2px solid #E5E7EB",
        fontSize: "11px",
        color: "#9CA3AF",
        textAlign: "center",
        textTransform: "uppercase",
        fontWeight: "bold",
        letterSpacing: "1px",
      }}>
        🔐 Confidential - Financial Crime Detection Report
      </div>
    </div>
  );
}
