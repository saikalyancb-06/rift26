import React, { useState, useRef, useEffect } from "react";

export default function RingsTable({ rings, selectedRingId, showStoryModal, onSelectRing }) {
  const [hoveredRing, setHoveredRing] = useState(null);
  const containerRef = useRef(null);

  const handleRingClick = (ringId) => {
    onSelectRing?.(ringId);
  };

  if (!rings || rings.length === 0) {
    return (
      <div
        style={{
          backgroundColor: "#FFFFFF",
          border: "2px solid #E5E7EB",
          borderRadius: "12px",
          padding: "48px 32px",
          textAlign: "center",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
        }}
      >
        <h2 style={{ fontSize: "20px", fontWeight: "bold", color: "#0B1F3A", marginBottom: "12px" }}>
          📋 No Fraud Rings Detected
        </h2>
        <p style={{ fontSize: "16px", color: "#6B7280" }}>Upload a CSV file to begin analysis.</p>
      </div>
    );
  }

  const getRiskLevel = (score) => {
    if (score >= 80) return { label: "Critical", color: "#DC2626", bg: "rgba(220, 38, 38, 0.08)" };
    if (score >= 60) return { label: "High", color: "#EA580C", bg: "rgba(234, 88, 12, 0.08)" };
    if (score >= 40) return { label: "Medium", color: "#F59E0B", bg: "rgba(245, 158, 11, 0.08)" };
    return { label: "Low", color: "#10B981", bg: "rgba(16, 185, 129, 0.08)" };
  };

  return (
    <div style={{ marginBottom: "32px" }}>
      <div style={{ marginBottom: "24px" }}>
        <h2
          style={{
            fontSize: "24px",
            fontWeight: "700",
            color: "#0B1F3A",
            marginBottom: "8px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          🔗 Detected Fraud Rings
          <span
            style={{
              backgroundColor: "#E53935",
              color: "#FFFFFF",
              borderRadius: "20px",
              padding: "6px 14px",
              fontSize: "14px",
              fontWeight: "600",
            }}
          >
            {rings.length}
          </span>
        </h2>
        <p style={{ fontSize: "13px", color: "#6B7280" }}>
          Click on a case file to view detailed investigation details
        </p>
      </div>

      <div
        ref={containerRef}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "24px",
        }}
      >
        {rings.map((ring) => {
          const isSelected = showStoryModal && ring.ring_id === selectedRingId;
          const isHovered = ring.ring_id === hoveredRing;
          const riskScore = parseFloat(ring.risk_score || 0);
          const riskLevel = getRiskLevel(riskScore);

          return (
            <div
              key={ring.ring_id}
              onMouseEnter={() => setHoveredRing(ring.ring_id)}
              onMouseLeave={() => setHoveredRing(null)}
              style={{
                backgroundColor: "#FFFFFF",
                border: isSelected
                  ? `3px solid #0066FF`
                  : isHovered
                  ? `2px solid #0066FF`
                  : "2px solid #E5E7EB",
                borderRadius: "12px",
                overflow: "hidden",
                cursor: "pointer",
                transition: "all 0.3s ease",
                boxShadow: isSelected
                  ? "0 20px 40px rgba(0, 102, 255, 0.15)"
                  : isHovered
                  ? "0 12px 24px rgba(0, 0, 0, 0.1)"
                  : "0 2px 8px rgba(0, 0, 0, 0.06)",
                transform: isHovered ? "translateY(-4px)" : "translateY(0)",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Header Bar */}
              <div
                style={{
                  backgroundColor: isSelected ? "#0066FF" : "#F3F4F6",
                  padding: "16px",
                  borderBottom: "1px solid #E5E7EB",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: "600",
                      color: isSelected ? "#94A3B8" : "#6B7280",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  >
                    Case File
                  </div>
                  <div
                    style={{
                      fontSize: "16px",
                      fontWeight: "700",
                      color: isSelected ? "#FFFFFF" : "#0B1F3A",
                      marginTop: "4px",
                      fontFamily: "monospace",
                    }}
                  >
                    {ring.ring_id}
                  </div>
                </div>
                <div
                  style={{
                    fontSize: "24px",
                  }}
                >
                  📋
                </div>
              </div>

              {/* Content */}
              <div style={{ padding: "20px", flex: 1, display: "flex", flexDirection: "column", gap: "16px" }}>
                {/* Pattern Type Tag */}
                <div>
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: "600",
                      color: "#6B7280",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      marginBottom: "6px",
                    }}
                  >
                    Pattern Type
                  </div>
                  <div
                    style={{
                      display: "inline-block",
                      backgroundColor: "#E0E7FF",
                      color: "#3730A3",
                      padding: "6px 12px",
                      borderRadius: "6px",
                      fontSize: "12px",
                      fontWeight: "600",
                      textTransform: "capitalize",
                    }}
                  >
                    {ring.pattern_type ? (
                      <>
                        {ring.pattern_type === "cycle"
                          ? "🔄"
                          : ring.pattern_type === "smurfing"
                          ? "🌊"
                          : "🏚️"}{" "}
                        {ring.pattern_type}
                      </>
                    ) : (
                      "unknown"
                    )}
                  </div>
                </div>

                {/* Risk Score */}
                <div>
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: "600",
                      color: "#6B7280",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      marginBottom: "6px",
                    }}
                  >
                    Risk Score
                  </div>
                  <div
                    style={{
                      backgroundColor: riskLevel.bg,
                      padding: "12px",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontSize: "24px",
                          fontWeight: "700",
                          color: riskLevel.color,
                        }}
                      >
                        {riskScore.toFixed(1)}%
                      </div>
                      <div
                        style={{
                          fontSize: "11px",
                          fontWeight: "600",
                          color: riskLevel.color,
                          marginTop: "2px",
                        }}
                      >
                        {riskLevel.label}
                      </div>
                    </div>
                    {/* Progress Bar */}
                    <div
                      style={{
                        width: "60px",
                        height: "60px",
                        borderRadius: "50%",
                        backgroundColor: "rgba(255, 255, 255, 0.5)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        position: "relative",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "20px",
                          fontWeight: "700",
                          color: riskLevel.color,
                        }}
                      >
                        {Math.round(riskScore)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Member Count */}
                <div>
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: "600",
                      color: "#6B7280",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      marginBottom: "6px",
                    }}
                  >
                    Network
                  </div>
                  <div
                    style={{
                      backgroundColor: "rgba(0, 102, 255, 0.08)",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "#0066FF",
                    }}
                  >
                    👥 {ring.member_accounts.length} Member{ring.member_accounts.length !== 1 ? "s" : ""}
                  </div>
                </div>

                {/* Account Preview */}
                <div>
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: "600",
                      color: "#6B7280",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      marginBottom: "6px",
                    }}
                  >
                    Involved Accounts
                  </div>
                  <div
                    style={{
                      backgroundColor: "#F9FAFB",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      fontSize: "11px",
                      color: "#4B5563",
                      fontFamily: "monospace",
                      maxHeight: "70px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      display: "-webkit-box",
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: "vertical",
                      wordBreak: "break-all",
                    }}
                  >
                    {ring.member_accounts.join(", ")}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleRingClick(ring.ring_id)}
                style={{
                  width: "100%",
                  backgroundColor: isSelected ? "#0066FF" : "#F3F4F6",
                  color: isSelected ? "#FFFFFF" : "#0066FF",
                  border: "none",
                  padding: "14px 16px",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  borderTop: "1px solid #E5E7EB",
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.target.style.backgroundColor = "#E0E7FF";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.target.style.backgroundColor = "#F3F4F6";
                  }
                }}
              >
                {isSelected ? "📖 Viewing Details" : "📖 View Investigation"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

