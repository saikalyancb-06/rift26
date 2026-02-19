from typing import Dict, List, Set, Tuple


def assign_ring_ids(
    rings: List[Tuple[str, Set[str], float]],
    prefix: str = "RING",
) -> List[Dict[str, object]]:
    results: List[Dict[str, object]] = []
    ordered_rings = sorted(
        rings,
        key=lambda ring: (
            min(ring[1]) if ring[1] else "",
            len(ring[1]),
            ring[0],
        ),
    )
    for index, (pattern_type, members, risk_score) in enumerate(
        ordered_rings, start=1
    ):
        ring_id = f"{prefix}_{index:03d}"
        results.append(
            {
                "ring_id": ring_id,
                "member_accounts": sorted(members),
                "pattern_type": pattern_type,
                "risk_score": float(risk_score),
            }
        )
    return results


def select_primary_ring(
    account: str,
    ring_entries: List[Dict[str, object]],
) -> str | None:
    best_ring = None
    best_score = -1.0
    for ring in ring_entries:
        if account in ring["member_accounts"]:
            score = float(ring["risk_score"])
            if score > best_score:
                best_score = score
                best_ring = ring["ring_id"]
    return best_ring
