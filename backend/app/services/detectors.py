from collections import Counter, deque
from datetime import timedelta
from typing import Dict, Iterable, List, Set, Tuple
import networkx as nx


def _canonical_cycle(cycle: List[str]) -> Tuple[str, ...]:
    if not cycle:
        return tuple()
    min_index = min(range(len(cycle)), key=lambda i: cycle[i])
    rotated = cycle[min_index:] + cycle[:min_index]
    return tuple(rotated)


def detect_cycles(graph: nx.DiGraph, min_len: int, max_len: int) -> List[List[str]]:
    unique_cycles: Set[Tuple[str, ...]] = set()
    cycles: List[List[str]] = []
    for cycle in nx.simple_cycles(graph):
        if min_len <= len(cycle) <= max_len:
            key = _canonical_cycle([str(node) for node in cycle])
            if key not in unique_cycles:
                unique_cycles.add(key)
                cycles.append(list(key))
    cycles.sort(key=lambda item: (len(item), item))
    return cycles


def detect_smurfing_fan_in(
    transactions: List[Dict[str, object]],
    min_unique: int,
    window_hours: int,
) -> List[Set[str]]:
    by_receiver: Dict[str, List[Tuple[object, str]]] = {}
    for tx in transactions:
        receiver = str(tx["receiver_id"])
        sender = str(tx["sender_id"])
        by_receiver.setdefault(receiver, []).append((tx["timestamp"], sender))

    rings: List[Set[str]] = []
    window = timedelta(hours=window_hours)
    for receiver, events in by_receiver.items():
        events.sort(key=lambda x: x[0])
        queue: deque[Tuple[object, str]] = deque()
        counter: Counter[str] = Counter()
        best_members: Set[str] = set()
        for ts, sender in events:
            queue.append((ts, sender))
            counter[sender] += 1
            while queue and (ts - queue[0][0]) > window:
                _, old_sender = queue.popleft()
                counter[old_sender] -= 1
                if counter[old_sender] <= 0:
                    del counter[old_sender]
            if len(counter) >= min_unique:
                members = set(counter.keys())
                members.add(receiver)
                if len(members) > len(best_members):
                    best_members = members
        if best_members:
            rings.append(best_members)
    return rings


def detect_smurfing_fan_out(
    transactions: List[Dict[str, object]],
    min_unique: int,
    window_hours: int,
) -> List[Set[str]]:
    by_sender: Dict[str, List[Tuple[object, str]]] = {}
    for tx in transactions:
        sender = str(tx["sender_id"])
        receiver = str(tx["receiver_id"])
        by_sender.setdefault(sender, []).append((tx["timestamp"], receiver))

    rings: List[Set[str]] = []
    window = timedelta(hours=window_hours)
    for sender, events in by_sender.items():
        events.sort(key=lambda x: x[0])
        queue: deque[Tuple[object, str]] = deque()
        counter: Counter[str] = Counter()
        best_members: Set[str] = set()
        for ts, receiver in events:
            queue.append((ts, receiver))
            counter[receiver] += 1
            while queue and (ts - queue[0][0]) > window:
                _, old_receiver = queue.popleft()
                counter[old_receiver] -= 1
                if counter[old_receiver] <= 0:
                    del counter[old_receiver]
            if len(counter) >= min_unique:
                members = set(counter.keys())
                members.add(sender)
                if len(members) > len(best_members):
                    best_members = members
        if best_members:
            rings.append(best_members)
    return rings


def detect_shell_chains(
    graph: nx.DiGraph,
    min_hops: int,
    max_hops: int,
    degree_min: int,
    degree_max: int,
) -> List[List[str]]:
    degrees = {
        node: graph.in_degree(node) + graph.out_degree(node) for node in graph.nodes
    }
    paths: Set[Tuple[str, ...]] = set()

    def dfs(path: List[str]) -> None:
        if len(path) - 1 >= max_hops:
            return
        last = path[-1]
        for neighbor in graph.successors(last):
            if neighbor in path:
                continue
            next_path = path + [str(neighbor)]
            hops = len(next_path) - 1
            if hops >= min_hops:
                intermediates = next_path[1:-1]
                if intermediates and all(
                    degree_min <= degrees[node] <= degree_max
                    for node in intermediates
                ):
                    paths.add(tuple(next_path))
            dfs(next_path)

    for node in graph.nodes:
        dfs([str(node)])

    return [list(path) for path in paths]
