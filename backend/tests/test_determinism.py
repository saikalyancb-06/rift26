from app.config import settings
from app.services.analysis_engine import analyze_transactions
from app.services.parser import parse_csv


def test_deterministic_analysis_output():
    csv_text = """transaction_id,sender_id,receiver_id,amount,timestamp
T1,A,B,100,2024-01-01 00:00:01
T2,B,C,50,2024-01-01 00:00:02
T3,C,A,25,2024-01-01 00:00:03
T4,A,D,10,2024-01-01 01:00:00
T5,D,A,5,2024-01-01 02:00:00
"""

    transactions = parse_csv(csv_text)

    response_a, story_a = analyze_transactions(transactions, settings)
    response_b, story_b = analyze_transactions(transactions, settings)

    assert response_a == response_b
    assert story_a == story_b
