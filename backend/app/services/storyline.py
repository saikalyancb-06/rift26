from __future__ import annotations

from collections import defaultdict
from datetime import datetime
from typing import Dict, Iterable, List, Set, Tuple
import networkx as nx


def _format_hours(start: datetime | None, end: datetime | None) -> float:
    if not start or not end:
        return 0.0
    hours = (end - start).total_seconds() / 3600
    return float(round(hours, 2))


def _unique_sorted(values: Iterable[str]) -> List[str]:
    return sorted({str(value) for value in values})


def _build_ring_transactions(
    transactions: List[Dict[str, object]], members: Set[str]
) -> List[Dict[str, object]]:
    ring_txs = [
        tx
        for tx in transactions
        if str(tx["sender_id"]) in members and str(tx["receiver_id"]) in members
    ]
    ring_txs.sort(key=lambda tx: (tx["timestamp"], str(tx["transaction_id"])))
    return ring_txs


def _describe_pattern(pattern_type: str) -> str:
    label_map = {
        "smurfing_fan_in": "smurfing-to-layering",
        "smurfing_fan_out": "smurfing-to-layering",
        "cycle": "cycle-based",
        "shell_chain": "layering",
    }
    return label_map.get(pattern_type, pattern_type.replace("_", "-"))


def _build_narrative(
    pattern_type: str,
    aggregator: str | None,
    distributor: str | None,
    relay_list: List[str],
    num_sources: int,
    num_targets: int,
) -> str:
    pattern_label = _describe_pattern(pattern_type)
    aggregator_label = aggregator or "unknown account"
    distributor_label = distributor or "unknown account"
    relay_label = ", ".join(relay_list) if relay_list else "none identified"

    return (
        f"This ring exhibits characteristics of a {pattern_label} money laundering "
        "operation. "
        f"Funds were aggregated from {num_sources} accounts into {aggregator_label}. "
        f"The funds were then routed through shell accounts {relay_label} to obscure "
        "origin. "
        f"Finally, the funds were distributed to {num_targets} beneficiary accounts "
        f"from {distributor_label}."
    )


def _relevant_phases(pattern_type: str) -> List[str]:
    normalized = pattern_type.strip().lower()
    mapping = {
        "cycle": ["Layering"],
        "smurfing_fan_in": ["Aggregation"],
        "smurfing_fan_out": ["Distribution"],
        "layered_shell_chain": ["Layering"],
        "shell_chain": ["Layering"],
        "mixed_pattern": ["Aggregation", "Layering", "Distribution"],
    }
    phases = mapping.get(normalized)
    if phases:
        return phases
    return ["Aggregation", "Layering", "Distribution"]


def build_storylines(
    ring_entries: List[Dict[str, object]],
    suspicious_accounts: List[Dict[str, object]],
    transactions: List[Dict[str, object]],
    cycles: List[List[str]],
    fan_in_rings: List[Set[str]],
    fan_out_rings: List[Set[str]],
    shell_chains: List[List[str]],
) -> Dict[str, Dict[str, object]]:
    cycle_members = {str(node) for cycle in cycles for node in cycle}

    storylines: Dict[str, Dict[str, object]] = {}

    for ring in ring_entries:
        ring_id = str(ring["ring_id"])
        pattern_type = str(ring.get("pattern_type", "unknown"))
        members = {str(account) for account in ring["member_accounts"]}
        ring_txs = _build_ring_transactions(transactions, members)

        in_counts: Dict[str, int] = defaultdict(int)
        out_counts: Dict[str, int] = defaultdict(int)
        senders_to: Dict[str, Set[str]] = defaultdict(set)
        receivers_from: Dict[str, Set[str]] = defaultdict(set)

        ring_graph = nx.DiGraph()

        for tx in ring_txs:
            sender = str(tx["sender_id"])
            receiver = str(tx["receiver_id"])
            out_counts[sender] += 1
            in_counts[receiver] += 1
            senders_to[receiver].add(sender)
            receivers_from[sender].add(receiver)
            ring_graph.add_edge(sender, receiver)

        for account in sorted(members):
            ring_graph.add_node(account)

        betweenness = nx.betweenness_centrality(ring_graph, normalized=True)

        role_mapping: Dict[str, Dict[str, object]] = {}
        aggregators: Set[str] = set()
        distributors: Set[str] = set()
        relay_mules: Set[str] = set()
        cycle_nodes: Set[str] = set()

        for account in sorted(members):
            in_degree = int(ring_graph.in_degree(account))
            out_degree = int(ring_graph.out_degree(account))
            total_degree = in_degree + out_degree
            roles: List[str] = []

            if in_degree >= 10:
                roles.append("aggregator")
                aggregators.add(account)
            if out_degree >= 10:
                roles.append("distributor")
                distributors.add(account)
            if 2 <= total_degree <= 3:
                roles.append("relay_mule")
                relay_mules.add(account)
            if account in cycle_members:
                roles.append("cycle_member")
                cycle_nodes.add(account)

            role_mapping[account] = {
                "in_degree": in_degree,
                "out_degree": out_degree,
                "total_degree": total_degree,
                "betweenness_centrality": float(round(betweenness.get(account, 0.0), 6)),
                "roles": roles,
            }

        start_ts = ring_txs[0]["timestamp"] if ring_txs else None
        end_ts = ring_txs[-1]["timestamp"] if ring_txs else None
        window_hours = _format_hours(start_ts, end_ts)

        aggregation_desc = "No aggregation pattern detected within this ring."
        aggregation_accounts = set()
        aggregator = None
        contributor_count = 0
        if aggregators:
            aggregator = sorted(aggregators)[0]
            contributors = senders_to.get(aggregator, set())
            contributor_count = len(contributors)
            aggregation_accounts = set(contributors) | {aggregator}
            aggregation_desc = (
                "Funds were aggregated from "
                f"{len(contributors)} accounts into {aggregator} within "
                f"{window_hours} hours."
            )

        layering_desc = "No layering sequence detected within this ring."
        layering_accounts = set()
        if relay_mules:
            layering_accounts = set(relay_mules)
            layering_desc = (
                "Funds were layered through shell accounts "
                f"{', '.join(_unique_sorted(relay_mules))} to obscure origin."
            )

        distribution_desc = "No distribution pattern detected within this ring."
        distribution_accounts = set()
        distributor = None
        recipient_count = 0
        if distributors:
            distributor = sorted(distributors)[0]
            recipients = receivers_from.get(distributor, set())
            recipient_count = len(recipients)
            distribution_accounts = set(recipients) | {distributor}
            distribution_desc = (
                "Final distribution occurred from "
                f"{distributor} to {len(recipients)} accounts."
            )

        narrative_summary = _build_narrative(
            pattern_type,
            aggregator,
            distributor,
            _unique_sorted(relay_mules),
            contributor_count,
            recipient_count,
        )
        relevant_phases = _relevant_phases(pattern_type)

        storylines[ring_id] = {
            "ring_id": ring_id,
            "storyline": {
                "phases": [
                    {
                        "phase_name": "Aggregation",
                        "description": aggregation_desc,
                        "accounts_involved": _unique_sorted(aggregation_accounts),
                    },
                    {
                        "phase_name": "Layering",
                        "description": layering_desc,
                        "accounts_involved": _unique_sorted(layering_accounts),
                    },
                    {
                        "phase_name": "Distribution",
                        "description": distribution_desc,
                        "accounts_involved": _unique_sorted(distribution_accounts),
                    },
                ],
                "key_roles": {
                    "aggregators": _unique_sorted(aggregators),
                    "distributors": _unique_sorted(distributors),
                    "relay_mules": _unique_sorted(relay_mules),
                    "cycle_members": _unique_sorted(cycle_nodes),
                },
                "role_mapping": role_mapping,
                "relevant_phases": relevant_phases,
                "narrative_summary": narrative_summary,
            },
        }

    return storylines
