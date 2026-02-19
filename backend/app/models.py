from typing import List, Optional
from pydantic import BaseModel


class SuspiciousAccount(BaseModel):
    account_id: str
    suspicion_score: float
    detected_patterns: List[str]
    ring_id: Optional[str]


class FraudRing(BaseModel):
    ring_id: str
    member_accounts: List[str]
    pattern_type: str
    risk_score: float


class Summary(BaseModel):
    total_accounts_analyzed: int
    suspicious_accounts_flagged: int
    fraud_rings_detected: int
    processing_time_seconds: float


class AnalysisResponse(BaseModel):
    suspicious_accounts: List[SuspiciousAccount]
    fraud_rings: List[FraudRing]
    summary: Summary


class GraphNode(BaseModel):
    id: str
    label: str
    suspicion_score: float
    detected_patterns: List[str]
    ring_id: Optional[str]
    is_suspicious: bool


class GraphEdge(BaseModel):
    id: str
    source: str
    target: str
    amount: float
    timestamp: str
    transaction_id: str


class GraphData(BaseModel):
    nodes: List[GraphNode]
    edges: List[GraphEdge]


class ApiResponse(BaseModel):
    analysis: AnalysisResponse
    graph: GraphData


class StoryPhase(BaseModel):
    phase_name: str
    description: str
    accounts_involved: List[str]


class StoryRoles(BaseModel):
    aggregators: List[str]
    distributors: List[str]
    relay_mules: List[str]
    cycle_members: List[str]


class RoleMetrics(BaseModel):
    in_degree: int
    out_degree: int
    total_degree: int
    betweenness_centrality: float
    roles: List[str]


class Storyline(BaseModel):
    phases: List[StoryPhase]
    key_roles: StoryRoles
    role_mapping: dict[str, RoleMetrics]
    relevant_phases: List[str]
    narrative_summary: str


class StorylineResponse(BaseModel):
    ring_id: str
    storyline: Storyline
