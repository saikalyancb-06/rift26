import React from "react";

export default function DashboardSummary({ summary, rings }) {
  if (!summary) return null;

  const maxRiskScore =
    rings && rings.length > 0
      ? Math.max(...rings.map((r) => r.risk_score || 0))
      : 0;

  const metricCards = [
    {
      title: "Total Accounts Analyzed",
      value: summary.total_accounts_analyzed,
      icon: "👥",
      color: "#0066FF",
      bgColor: "rgba(0, 102, 255, 0.08)",
    },
    {
      title: "Suspicious Accounts",
      value: summary.suspicious_accounts_flagged,
      icon: "⚠️",
      color: "#F59E0B",
      bgColor: "rgba(245, 158, 11, 0.08)",
    },
    {
      title: "Fraud Rings Detected",
      value: summary.fraud_rings_detected,
      icon: "🔗",
      color: "#E53935",
      bgColor: "rgba(229, 57, 53, 0.08)",
    },
    {
      title: "Highest Risk Score",
      value: maxRiskScore.toFixed(1),
      icon: "📈",
      color: "#10B981",
      bgColor: "rgba(16, 185, 129, 0.08)",
      unit: "%",
    },
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: "24px",
        marginBottom: "32px",
      }}
    >
      {metricCards.map((card, idx) => (
        <div
          key={idx}
          style={{
            backgroundColor: "#FFFFFF",
            border: `2px solid ${card.color}`,
            borderRadius: "12px",
            padding: "24px",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
            transition: "all 0.3s ease",
            cursor: "pointer",
            backgroundImage: `linear-gradient(135deg, ${card.bgColor} 0%, transparent 100%)`,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-4px)";
            e.currentTarget.style.boxShadow = "0 12px 24px rgba(0, 0, 0, 0.12)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.06)";
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
            <div
              style={{
                fontSize: "32px",
                flex: "0 0 auto",
              }}
            >
              {card.icon}
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  color: "#6B7280",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  marginBottom: "8px",
                }}
              >
                {card.title}
              </div>
              <div
                style={{
                  fontSize: "36px",
                  fontWeight: "700",
                  color: card.color,
                  lineHeight: "1",
                }}
              >
                {card.value}
                {card.unit && (
                  <span style={{ fontSize: "20px", marginLeft: "4px" }}>
                    {card.unit}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
