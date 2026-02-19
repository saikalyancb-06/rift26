import React from "react";

export default function NavigationBar({ isLoading, onUploadClick }) {
  return (
    <nav
      style={{
        backgroundColor: "#0B1F3A",
        borderBottom: "2px solid #0066FF",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
        padding: "16px 32px",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Left: Title Section */}
        <div>
          <div
            style={{
              fontSize: "14px",
              fontWeight: "600",
              color: "#0066FF",
              letterSpacing: "1.5px",
              textTransform: "uppercase",
              marginBottom: "4px",
            }}
          >
            🔍 Financial Forensics Platform
          </div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: "700",
              color: "#FFFFFF",
              letterSpacing: "-0.5px",
            }}
          >
            Money Muling Detection Engine
          </div>
        </div>

        {/* Center: Status Indicator */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 16px",
            backgroundColor: "rgba(16, 185, 129, 0.1)",
            borderRadius: "20px",
            border: "1px solid #10B981",
          }}
        >
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: "#10B981",
              animation: isLoading ? "pulse 1.5s infinite" : "none",
            }}
          />
          <span style={{ fontSize: "12px", fontWeight: "500", color: "#10B981" }}>
            {isLoading ? "Processing..." : "Ready"}
          </span>
        </div>

        {/* Right: Upload Button */}
        <button
          onClick={onUploadClick}
          disabled={isLoading}
          style={{
            backgroundColor: "#0066FF",
            color: "#FFFFFF",
            border: "none",
            padding: "10px 24px",
            borderRadius: "8px",
            fontSize: "14px",
            fontWeight: "600",
            cursor: isLoading ? "not-allowed" : "pointer",
            transition: "all 0.3s ease",
            boxShadow: "0 4px 12px rgba(0, 102, 255, 0.3)",
            opacity: isLoading ? 0.6 : 1,
          }}
          onMouseEnter={(e) => {
            if (!isLoading) {
              e.target.style.backgroundColor = "#0052CC";
              e.target.style.transform = "translateY(-2px)";
              e.target.style.boxShadow = "0 6px 16px rgba(0, 102, 255, 0.4)";
            }
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = "#0066FF";
            e.target.style.transform = "translateY(0)";
            e.target.style.boxShadow = "0 4px 12px rgba(0, 102, 255, 0.3)";
          }}
        >
          {isLoading ? "⏳ Analyzing..." : "📤 Upload CSV"}
        </button>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </nav>
  );
}
