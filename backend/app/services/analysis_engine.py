from __future__ import annotations

import random
from typing import Dict, List, Set, Tuple

from app.services.detectors import (
    detect_cycles,
    detect_shell_chains,
    detect_smurfing_fan_in,
    detect_smurfing_fan_out,
)
from app.services.graph_builder import build_edge_list, build_graph
from app.services.rings import assign_ring_ids, select_primary_ring
from app.services.scoring import compute_scores, detect_high_velocity
from app.services.storyline import build_storylines


def analyze_transactions(
    transactions: List[Dict[str, object]],
    settings,
) -> Tuple[Dict[str, object], Dict[str, Dict[str, object]]]:
    random.seed(42)
    try:
        import numpy as np  # type: ignore

        np.random.seed(42)
    except Exception:
        pass

    ordered = sorted(
        transactions, key=lambda tx: (tx["timestamp"], str(tx["transaction_id"]))
    )

    graph = build_graph(ordered)
    edges = build_edge_list(ordered)

    cycles = detect_cycles(graph, settings.cycle_min_len, settings.cycle_max_len)
    fan_in_rings = detect_smurfing_fan_in(
        ordered, settings.smurfing_min_unique, settings.smurfing_window_hours
    )
    fan_out_rings = detect_smurfing_fan_out(
        ordered, settings.smurfing_min_unique, settings.smurfing_window_hours
    )
    shell_chains = detect_shell_chains(
        graph,
        settings.shell_min_hops,
        settings.shell_max_hops,
        settings.shell_degree_min,
        settings.shell_degree_max,
    )

    patterns_by_account = {str(node): set() for node in graph.nodes}
    for cycle in cycles:
        for node in cycle:
            patterns_by_account[str(node)].add("cycle")
    for ring in fan_in_rings + fan_out_rings:
        for node in ring:
            patterns_by_account[str(node)].add("smurfing")
    for chain in shell_chains:
        for node in chain:
            patterns_by_account[str(node)].add("shell")

    high_velocity_accounts = detect_high_velocity(
        ordered,
        settings.high_velocity_threshold,
        settings.high_velocity_window_hours,
    )

    for account in high_velocity_accounts:
        patterns_by_account.setdefault(str(account), set()).add("high_velocity")

    scores = compute_scores(
        patterns_by_account,
        high_velocity_accounts,
        settings.score_cycle,
        settings.score_smurfing,
        settings.score_shell,
        settings.score_high_velocity,
        settings.score_multi_pattern_bonus,
        settings.score_cap,
    )

    ring_defs: List[Tuple[str, Set[str], float]] = []
    for cycle in cycles:
        ring_defs.append(("cycle", set(map(str, cycle)), 0.0))
    for ring in fan_in_rings:
        ring_defs.append(("smurfing_fan_in", set(map(str, ring)), 0.0))
    for ring in fan_out_rings:
        ring_defs.append(("smurfing_fan_out", set(map(str, ring)), 0.0))
    for chain in shell_chains:
        ring_defs.append(("shell_chain", set(map(str, chain)), 0.0))

    ring_entries = assign_ring_ids(ring_defs)

    for ring in ring_entries:
        members = ring["member_accounts"]
        if members:
            ring_score = sum(scores.get(member, 0.0) for member in members) / len(
                members
            )
        else:
            ring_score = 0.0
        ring["risk_score"] = float(round(ring_score, 2))

    suspicious_accounts = []
    for account, score in scores.items():
        patterns = sorted(patterns_by_account.get(account, set()))
        ring_id = select_primary_ring(account, ring_entries)
        rounded_score = float(round(score, 2))
        if rounded_score > 0:
            suspicious_accounts.append(
                {
                    "account_id": account,
                    "suspicion_score": rounded_score,
                    "detected_patterns": patterns,
                    "ring_id": ring_id,
                }
            )

    suspicious_accounts.sort(
        key=lambda item: (-item["suspicion_score"], item["account_id"])
    )

    nodes = []
    for node in sorted(graph.nodes):
        account = str(node)
        score = float(round(scores.get(account, 0.0), 2))
        patterns = sorted(patterns_by_account.get(account, set()))
        ring_id = select_primary_ring(account, ring_entries)
        nodes.append(
            {
                "id": account,
                "label": account,
                "suspicion_score": score,
                "detected_patterns": patterns,
                "ring_id": ring_id,
                "is_suspicious": score > 0,
            }
        )

    response = {
        "analysis": {
            "suspicious_accounts": suspicious_accounts,
            "fraud_rings": ring_entries,
            "summary": {
                "total_accounts_analyzed": len(graph.nodes),
                "suspicious_accounts_flagged": len(suspicious_accounts),
                "fraud_rings_detected": len(ring_entries),
                "processing_time_seconds": 0.0,
            },
        },
        "graph": {
            "nodes": nodes,
            "edges": edges,
        },
    }

    storylines = build_storylines(
        ring_entries,
        suspicious_accounts,
        ordered,
        cycles,
        fan_in_rings,
        fan_out_rings,
        shell_chains,
    )

    return response, storylines
