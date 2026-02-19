export function parseTimestamp(value) {
  if (!value) {
    return null;
  }
  const normalized = value.replace(" ", "T");
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
}

function buildPhaseEdges(edges, members, roles, phaseKey) {
  const roleMatches = {
    aggregation: (edge) => roles.aggregators.has(edge.target),
    layering: (edge) =>
      roles.relayMules.has(edge.source) || roles.relayMules.has(edge.target),
    distribution: (edge) => roles.distributors.has(edge.source),
  };

  const matcher = roleMatches[phaseKey];
  if (!matcher) {
    return [];
  }

  return edges.filter(
    (edge) =>
      members.has(edge.source) &&
      members.has(edge.target) &&
      matcher(edge)
  );
}

function summarizePhase(edges) {
  if (!edges.length) {
    return {
      edges: [],
      edgeIds: [],
      accountsInvolved: [],
      startTime: null,
      endTime: null,
      startTimestamp: null,
      endTimestamp: null,
      transactionCount: 0,
      totalAmount: 0,
    };
  }

  const sorted = [...edges].sort(
    (a, b) => parseTimestamp(a.timestamp) - parseTimestamp(b.timestamp)
  );
  const accounts = new Set();
  let totalAmount = 0;

  for (const edge of sorted) {
    accounts.add(edge.source);
    accounts.add(edge.target);
    totalAmount += Number(edge.amount) || 0;
  }

  const startTimestamp = sorted[0].timestamp;
  const endTimestamp = sorted[sorted.length - 1].timestamp;
  const startTime = parseTimestamp(startTimestamp);
  const endTime = parseTimestamp(endTimestamp);

  return {
    edges: sorted,
    edgeIds: sorted.map((edge) => edge.id),
    accountsInvolved: Array.from(accounts),
    startTime,
    endTime,
    startTimestamp,
    endTimestamp,
    transactionCount: sorted.length,
    totalAmount,
  };
}

export function buildPhaseDataForRing(ring, graph, storyline) {
  const members = new Set(ring.member_accounts || []);
  const edges = graph.edges || [];
    const relevant = new Set(
      (storyline?.storyline?.relevant_phases || []).map((phase) =>
        String(phase).toLowerCase()
      )
    );

  const roles = {
    aggregators: new Set(storyline?.storyline?.key_roles?.aggregators || []),
    distributors: new Set(storyline?.storyline?.key_roles?.distributors || []),
    relayMules: new Set(storyline?.storyline?.key_roles?.relay_mules || []),
  };

  const phases = [
    { key: "aggregation", name: "Aggregation" },
    { key: "layering", name: "Layering" },
    { key: "distribution", name: "Distribution" },
  ];

    const results = phases.map((phase) => {
    const phaseEdges = buildPhaseEdges(edges, members, roles, phase.key);
    const summary = summarizePhase(phaseEdges);
    return {
      ...phase,
      ...summary,
    };
    });

    const filtered = results.filter((phase) => {
      if (relevant.size && !relevant.has(phase.name.toLowerCase())) {
        return false;
      }
      if (!phase.transactionCount) {
        return false;
      }
      if (!phase.startTime || !phase.endTime) {
        return false;
      }
      return true;
    });

    return {
      ringId: ring.ring_id,
      phases: filtered,
    };
}
