import React, { useState } from "react";

const REQUIRED_COLUMNS =
  "transaction_id,sender_id,receiver_id,amount,timestamp";

export default function UploadPanel({ onUpload, isLoading, error }) {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!file) {
      return;
    }
    onUpload(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.endsWith(".csv")) {
      setFile(droppedFile);
    }
  };

  return (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        border: "2px solid #E5E7EB",
        borderRadius: "12px",
        padding: "32px",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
        maxWidth: "800px",
        margin: "0 auto",
      }}
    >
      <div style={{ marginBottom: "24px" }}>
        <h2
          style={{
            fontSize: "24px",
            fontWeight: "700",
            color: "#0B1F3A",
            marginBottom: "8px",
          }}
        >
          📊 Upload Transaction Data
        </h2>
        <p style={{ fontSize: "14px", color: "#6B7280", marginBottom: "12px" }}>
          Required columns:{" "}
          <code
            style={{
              backgroundColor: "#F3F4F6",
              padding: "2px 6px",
              borderRadius: "4px",
              fontSize: "12px",
              fontFamily: "monospace",
            }}
          >
            {REQUIRED_COLUMNS}
          </code>
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div
          style={{
            border: dragActive ? "2px solid #0066FF" : "2px dashed #D1D5DB",
            borderRadius: "12px",
            padding: "32px",
            textAlign: "center",
            backgroundColor: dragActive
              ? "rgba(0, 102, 255, 0.05)"
              : "#F9FAFB",
            cursor: "pointer",
            transition: "all 0.3s ease",
            marginBottom: "20px",
          }}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept=".csv"
            onChange={(event) => setFile(event.target.files[0])}
            style={{ display: "none" }}
            id="csvInput"
          />
          <label
            htmlFor="csvInput"
            style={{ cursor: "pointer", display: "block" }}
          >
            <div style={{ fontSize: "32px", marginBottom: "8px" }}>📁</div>
            <div
              style={{
                fontSize: "16px",
                fontWeight: "600",
                color: "#0B1F3A",
                marginBottom: "4px",
              }}
            >
              {file ? file.name : "Drag & drop your CSV file here"}
            </div>
            <div style={{ fontSize: "13px", color: "#6B7280" }}>
              or click to browse
            </div>
          </label>
        </div>

        <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
          <button
            type="submit"
            disabled={!file || isLoading}
            style={{
              backgroundColor: !file || isLoading ? "#D1D5DB" : "#0066FF",
              color: "#FFFFFF",
              border: "none",
              padding: "12px 24px",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: !file || isLoading ? "not-allowed" : "pointer",
              transition: "all 0.3s ease",
              boxShadow: `0 2px 8px ${
                !file || isLoading ? "rgba(0, 0, 0, 0.06)" : "rgba(0, 102, 255, 0.2)"
              }`,
            }}
            onMouseEnter={(e) => {
              if (!isLoading && file) {
                e.target.style.backgroundColor = "#0052CC";
                e.target.style.transform = "translateY(-2px)";
                e.target.style.boxShadow = "0 4px 12px rgba(0, 102, 255, 0.3)";
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = !file || isLoading ? "#D1D5DB" : "#0066FF";
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = `0 2px 8px ${
                !file || isLoading ? "rgba(0, 0, 0, 0.06)" : "rgba(0, 102, 255, 0.2)"
              }`;
            }}
          >
            {isLoading ? "⏳ Analyzing Transactions..." : "🚀 Analyze"}
          </button>
          {file && !isLoading && (
            <button
              type="button"
              onClick={() => setFile(null)}
              style={{
                backgroundColor: "#F3F4F6",
                color: "#6B7280",
                border: "1px solid #D1D5DB",
                padding: "12px 24px",
                borderRadius: "8px",
                fontSize: "14px",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = "#E5E7EB";
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = "#F3F4F6";
              }}
            >
              Clear
            </button>
          )}
        </div>

        {error && (
          <div
            style={{
              backgroundColor: "#FEE2E2",
              border: "1px solid #FECACA",
              borderRadius: "8px",
              padding: "12px",
              fontSize: "13px",
              color: "#DC2626",
            }}
          >
            ❌ {error}
          </div>
        )}

        {!error && (
          <div
            style={{
              backgroundColor: "#F0F9FF",
              border: "1px solid #BAE6FD",
              borderRadius: "8px",
              padding: "12px",
              fontSize: "12px",
              color: "#0369A1",
            }}
          >
            ℹ️ Timestamp format: <code>YYYY-MM-DD HH:MM:SS</code>
          </div>
        )}
      </form>
    </div>
  );
}
