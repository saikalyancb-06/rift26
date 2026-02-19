from typing import Dict, List, Tuple
import networkx as nx


def build_graph(transactions: List[Dict[str, object]]) -> nx.DiGraph:
    graph = nx.DiGraph()
    nodes = set()
    for tx in transactions:
        nodes.add(str(tx["sender_id"]))
        nodes.add(str(tx["receiver_id"]))

    for node in sorted(nodes):
        graph.add_node(node)

    ordered = sorted(
        transactions, key=lambda tx: (tx["timestamp"], str(tx["transaction_id"]))
    )
    for tx in ordered:
        sender = str(tx["sender_id"])
        receiver = str(tx["receiver_id"])
        graph.add_edge(sender, receiver)
    return graph


def build_edge_list(transactions: List[Dict[str, object]]) -> List[Dict[str, object]]:
    edges: List[Dict[str, object]] = []
    ordered = sorted(
        transactions, key=lambda tx: (tx["timestamp"], str(tx["transaction_id"]))
    )
    for tx in ordered:
        edges.append(
            {
                "id": str(tx["transaction_id"]),
                "source": str(tx["sender_id"]),
                "target": str(tx["receiver_id"]),
                "amount": float(tx["amount"]),
                "timestamp": str(tx["timestamp_str"]),
                "transaction_id": str(tx["transaction_id"]),
            }
        )
    return edges
