import React from "react";

export default function DownloadButton({ analysis }) {
  const handleDownload = () => {
    const payload = JSON.stringify(analysis, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "fraud_detection.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleDownload}
      className="inline-flex items-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-2 text-sm font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-md hover:shadow-lg"
    >
      <span className="mr-2">⬇️</span>
      Download JSON
    </button>
  );
}
