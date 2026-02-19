import React from "react";

export default function GraphLegend() {
  const nodeTypes = [
    {
      type: "Account",
      icon: "👤",
      description: "Individual account (bank/wallet)",
      color: "#0066FF",
    },
    {
      type: "Merchant",
      icon: "🏪",
      description: "Merchant or business account",
      color: "#F59E0B",
    },
    {
      type: "Hub",
      icon: "🌐",
      description: "High-degree transaction hub",
      color: "#E53935",
    },
  ];

  const edgeTypes = [
    {
      label: "Regular Flow",
      description: "Normal transaction pattern",
      style: "solid",
      color: "#0B1F3A",
    },
    {
      label: "Suspicious Flow",
      description: "Flagged transaction pattern",
      style: "dashed",
      color: "#E53935",
    },
  ];

  return (
    <div className="absolute bottom-6 left-6 bg-white rounded-lg shadow-lg border border-gray-200 p-4 max-w-xs z-10">
      {/* Header */}
      <div className="mb-4">
        <h3 className="text-sm font-bold text-gray-900 flex items-center">
          <span className="text-lg mr-2">📊</span>
          Graph Legend
        </h3>
        <div className="h-1 w-12 bg-gradient-to-r from-blue-600 to-blue-400 rounded mt-2"></div>
      </div>

      {/* Node Types Section */}
      <div className="mb-4">
        <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">
          Node Types
        </h4>
        <div className="space-y-2">
          {nodeTypes.map((node, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0 mt-0.5"
                style={{ backgroundColor: node.color, opacity: 0.9 }}
              >
                <span className="text-white text-lg">{node.icon}</span>
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-gray-900">{node.type}</p>
                <p className="text-xs text-gray-600">{node.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edge Types Section */}
      <div className="mb-3">
        <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">
          Transaction Flows
        </h4>
        <div className="space-y-2">
          {edgeTypes.map((edge, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <div className="flex-1">
                <p className="text-xs font-medium text-gray-900">{edge.label}</p>
                <p className="text-xs text-gray-600">{edge.description}</p>
              </div>
              <div className="flex-shrink-0">
                <svg width="24" height="2" viewBox="0 0 24 2">
                  <line
                    x1="0"
                    y1="1"
                    x2="24"
                    y2="1"
                    stroke={edge.color}
                    strokeWidth="1.5"
                    strokeDasharray={edge.style === "dashed" ? "4,2" : "0"}
                  />
                </svg>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tip */}
      <div className="border-t border-gray-200 pt-3 mt-3">
        <p className="text-xs text-gray-600 flex items-start gap-2">
          <span className="text-lg">💡</span>
          <span>Hover over nodes to see transaction details and patterns</span>
        </p>
      </div>
    </div>
  );
}
