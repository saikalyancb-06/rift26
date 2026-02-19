export function buildElements(graph, rings) {
  const elements = [];

  // Add nodes only - no compound/parent relationships
  for (const node of graph.nodes) {
    const classes = node.is_suspicious ? "suspicious" : "normal";
    elements.push({
      data: {
        id: node.id,
        label: node.label || node.id,
        suspicion_score: node.suspicion_score,
        detected_patterns: node.detected_patterns,
        ring_id: node.ring_id,
      },
      classes,
    });
  }

  // Add edges
  for (const edge of graph.edges) {
    elements.push({
      data: {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        amount: edge.amount,
        timestamp: edge.timestamp,
        transaction_id: edge.transaction_id,
      },
      classes: "edge",
    });
  }

  return elements;
}
