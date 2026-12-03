#!/usr/bin/env python3
"""Export the app's existing SQLite rows as D1-compatible INSERT statements."""

from __future__ import annotations

import math
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "database" / "app.sqlite"
OUTPUT = Path(__file__).resolve().parents[1] / ".private" / "old-sqlite-data.sql"

# Parent rows precede rows that reference them. Explicit IDs preserve scan/order history IDs.
TABLES = {
    "users": ("email", "full_name", "role", "password_salt", "password_hash", "created_at"),
    "phone_users": ("phone_e164", "full_name", "role", "created_at"),
    "user_profiles": ("email", "phone", "shipping_address", "avatar_data", "store_name", "store_description", "contact_name", "warehouse_address", "main_category", "opened_at", "updated_at"),
    "workspace_state": ("email", "state_json", "updated_at"),
    "scan_history": ("id", "account_key", "input_type", "risk_score", "result_json", "created_at"),
    "demo_orders": ("id", "account_email", "buyer_email", "seller_email", "status", "payment_status", "payment_provider", "amount", "items_json", "created_at", "updated_at"),
    "demo_order_reviews": ("order_id", "buyer_email", "rating", "review", "created_at"),
}


def sql_value(value: object) -> str:
    if value is None:
        return "NULL"
    if isinstance(value, (bytes, bytearray, memoryview)):
        return "X'" + bytes(value).hex() + "'"
    if isinstance(value, bool):
        return "1" if value else "0"
    if isinstance(value, int):
        return str(value)
    if isinstance(value, float):
        return repr(value) if math.isfinite(value) else "NULL"
    return "'" + str(value).replace("'", "''") + "'"


def main() -> None:
    if not SOURCE.is_file():
        raise SystemExit(f"SQLite file not found: {SOURCE}")

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(f"file:{SOURCE.as_posix()}?mode=ro", uri=True)
    counts: dict[str, int] = {}
    statements: list[str] = [
        "-- Private export from the existing app.sqlite; generated locally.",
        "-- Uses INSERT OR IGNORE so re-running does not overwrite rows already in D1.",
    ]
    try:
        connection.execute("BEGIN")
        existing = {row[0] for row in connection.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        for table, columns in TABLES.items():
            if table not in existing:
                counts[table] = 0
                continue
            quoted_columns = ",".join('"' + name + '"' for name in columns)
            query = f'SELECT {quoted_columns} FROM "{table}"'
            rows = connection.execute(query).fetchall()
            counts[table] = len(rows)
            for row in rows:
                values = ",".join(sql_value(value) for value in row)
                statements.append(f'INSERT OR IGNORE INTO "{table}" ({quoted_columns}) VALUES ({values});')
    finally:
        connection.close()

    OUTPUT.write_text("\n".join(statements) + "\n", encoding="utf-8")
    print("Export created locally; account data is not printed.")
    for table, count in counts.items():
        print(f"{table}: {count} rows")
    print(f"Output: {OUTPUT}")


if __name__ == "__main__":
    main()
