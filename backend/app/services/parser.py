import csv
import io
from datetime import datetime
from typing import Dict, List

REQUIRED_COLUMNS = [
    "transaction_id",
    "sender_id",
    "receiver_id",
    "amount",
    "timestamp",
]

TIMESTAMP_FORMAT = "%Y-%m-%d %H:%M:%S"


class CsvValidationError(ValueError):
    pass


def parse_csv(text: str) -> List[Dict[str, object]]:
    reader = csv.DictReader(io.StringIO(text))
    if reader.fieldnames is None:
        raise CsvValidationError("Missing CSV header")

    fieldnames = list(reader.fieldnames)
    if sorted(fieldnames) != sorted(REQUIRED_COLUMNS):
        raise CsvValidationError("CSV columns must match required schema")

    transactions: List[Dict[str, object]] = []
    for row in reader:
        timestamp_raw = row.get("timestamp", "")
        try:
            timestamp = datetime.strptime(timestamp_raw, TIMESTAMP_FORMAT)
        except ValueError as exc:
            raise CsvValidationError("Invalid timestamp format") from exc

        try:
            amount = float(row.get("amount", ""))
        except ValueError as exc:
            raise CsvValidationError("Invalid amount") from exc

        transaction = {
            "transaction_id": row.get("transaction_id", "").strip(),
            "sender_id": row.get("sender_id", "").strip(),
            "receiver_id": row.get("receiver_id", "").strip(),
            "amount": amount,
            "timestamp": timestamp,
            "timestamp_str": timestamp_raw,
        }

        if not transaction["transaction_id"]:
            raise CsvValidationError("Missing transaction_id")
        if not transaction["sender_id"] or not transaction["receiver_id"]:
            raise CsvValidationError("Missing sender_id or receiver_id")

        transactions.append(transaction)

    transactions.sort(
        key=lambda tx: (tx["timestamp"], str(tx["transaction_id"]))
    )
    return transactions
