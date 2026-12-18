"""Small, synthetic CSV import experiment adapted from my university paper.

Requires Python 3.10+ and DuckDB. In a virtual environment:
    python -m pip install duckdb
    python compare_imports.py

This lab compares two end-to-end loading paths, including Python processing
on the SQLite side. It does not reproduce the paper's TPC-H measurements.
"""

import csv
import sqlite3
from contextlib import closing
from itertools import islice
from pathlib import Path
from statistics import median
from tempfile import TemporaryDirectory
from time import perf_counter

import duckdb


ROWS = 100_000
RUNS = 6
SCHEMA = "CREATE TABLE sales (id INTEGER PRIMARY KEY, cents INTEGER NOT NULL)"


def load_sqlite(db, path):
    with path.open(newline="", encoding="utf-8") as source, db:
        rows = csv.reader(source, delimiter="|")
        while batch := list(islice(rows, 50_000)):
            db.executemany("INSERT INTO sales VALUES (?, ?)", batch)


def load_duckdb(db, path):
    db.execute("COPY sales FROM ? (FORMAT CSV, DELIMITER '|', HEADER false)", [str(path)])


def trial(engine, path, expected):
    if engine == "DuckDB":
        db = duckdb.connect(":memory:", config={"threads": 1})
        load = load_duckdb
    else:
        db = sqlite3.connect(":memory:")
        load = load_sqlite

    with closing(db):
        db.execute(SCHEMA)
        start = perf_counter()
        load(db, path)
        elapsed = perf_counter() - start
        actual = db.execute("SELECT COUNT(*), SUM(cents) FROM sales").fetchone()
        if actual != expected:
            raise ValueError(f"{engine}: expected {expected}, got {actual}")
    return elapsed


def main():
    print(f"SQLite {sqlite3.sqlite_version}, DuckDB {duckdb.__version__}")
    with TemporaryDirectory() as directory:
        path = Path(directory) / "sales.csv"
        total = 0
        with path.open("w", newline="", encoding="utf-8") as target:
            writer = csv.writer(target, delimiter="|")
            for i in range(ROWS):
                cents = (i * 37) % 10_000
                writer.writerow((i, cents))
                total += cents

        print(f"Checking {ROWS:,} rows and {total:,} cents after every load.")
        times = {"SQLite": [], "DuckDB": []}
        for run in range(RUNS):
            # Alternate which engine reads the same file first.
            for engine in (reversed(times) if run % 2 else times):
                times[engine].append(trial(engine, path, (ROWS, total)))
        for engine, samples in times.items():
            print(f"{engine}: median of {RUNS} verified loads = {median(samples):.4f} s")


if __name__ == "__main__":
    main()
