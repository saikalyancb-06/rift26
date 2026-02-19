from collections import Counter, deque
from datetime import timedelta
from typing import Dict, List, Set


def detect_high_velocity(
    transactions: List[Dict[str, object]],
    threshold: int,
    window_hours: int,
) -> Set[str]:
    by_account: Dict[str, List[object]] = {}
    for tx in transactions:
        sender = str(tx["sender_id"])
        receiver = str(tx["receiver_id"])
        ts = tx["timestamp"]
        by_account.setdefault(sender, []).append(ts)
        by_account.setdefault(receiver, []).append(ts)

    window = timedelta(hours=window_hours)
    flagged: Set[str] = set()
    for account, timestamps in by_account.items():
        timestamps.sort()
        queue: deque[object] = deque()
        for ts in timestamps:
            queue.append(ts)
            while queue and (ts - queue[0]) > window:
                queue.popleft()
            if len(queue) > threshold:
                flagged.add(account)
                break
    return flagged


def compute_scores(
    patterns_by_account: Dict[str, Set[str]],
    high_velocity_accounts: Set[str],
    score_cycle: float,
    score_smurfing: float,
    score_shell: float,
    score_high_velocity: float,
    score_multi_bonus: float,
    score_cap: float,
) -> Dict[str, float]:
    scores: Dict[str, float] = {}
    for account, patterns in patterns_by_account.items():
        score = 0.0
        if "cycle" in patterns:
            score += score_cycle
        if "smurfing" in patterns:
            score += score_smurfing
        if "shell" in patterns:
            score += score_shell
        if account in high_velocity_accounts:
            score += score_high_velocity
        if len(patterns) >= 2:
            score += score_multi_bonus
        scores[account] = min(score, score_cap)

    for account in high_velocity_accounts:
        if account not in scores:
            scores[account] = min(score_high_velocity, score_cap)

    return scores
