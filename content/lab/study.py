from pathlib import Path
from urllib.request import urlretrieve
import duckdb

repo = "librarian-bots/arxiv-metadata-snapshot"
rev = "c428226b689a0e17db2cd55265133b9eca15d97f"
base = f"https://huggingface.co/datasets/{repo}/resolve/{rev}"
files = []
for i in range(11):
    path = Path(f"{i}.parquet")
    if not path.exists():
        urlretrieve(f"{base}/data/train-{i:05}-of-00011.parquet", path)
    files.append(str(path))

db = duckdb.connect(config={"threads": 2})
rows = db.execute("""
    SELECT id, title FROM read_parquet(?)
    WHERE left(id, 4) BETWEEN '1410' AND '2609'
      AND regexp_matches(id, '^[0-9]{4}[.]')
      AND regexp_matches(categories, '(^| )cs[.](AI|CL|CV|LG|RO)( |$)')
    ORDER BY id
""", [files]).fetchall()
assert len(rows) == len(set(pid for pid, _ in rows))
print(len(rows), rows[-1])
# %%
import re
from collections import Counter
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

years = list(range(2015, 2027))
def period(pid):
    return 2000 + int(pid[:2]) + (int(pid[2:4]) >= 10)

def phrases(title):
    words = re.findall(r"[a-z0-9]+", title.lower())
    return {f"{a} {b}" for a, b in zip(words, words[1:])
            if min(len(a), len(b)) >= 2
            and a not in ENGLISH_STOP_WORDS
            and b not in ENGLISH_STOP_WORDS}

sizes = Counter(period(pid) for pid, _ in rows)
counts = {y: Counter() for y in years}
for pid, title in rows:
    counts[period(pid)].update(phrases(title))

def share(y, term):
    return 10000 * counts[y][term] / sizes[y]

print(sorted(sizes.items()))
# %%
from math import log2

def score(y, term):
    now, prev = share(y, term), share(y-1, term)
    return (now - prev) * log2((now + 5) / (prev + 5))

def ranking(y, method):
    pool = [t for t, n in counts[y].items()
            if n >= 10 and share(y, t) > share(y-1, t)]
    return sorted(pool, key=lambda t: (-method(y, t), t))

def hit(y, t):
    return share(y+1, t) >= max(share(y, t) * 1.5, share(y, t) + 5)

runs = []
for y in years[1:]:
    picks = ranking(y, score)[:5]
    popular = ranking(y, share)[:5]
    runs.append(dict(year=y, picks=picks, popular=popular))
    print(y, picks, popular)
# %%
for method in ["picks", "popular"]:
    results = [sum(hit(r["year"], t) for t in r[method])
               for r in runs[:-1]]
    print(method, results, sum(results))
# %%
import numpy as np
from sklearn.cluster import KMeans
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import normalize

latest = [title for pid, title in rows if period(pid) == years[-1]]
terms = [t for t, n in counts[2026].items() if n >= 10]
terms = sorted(terms, key=lambda t: (-counts[2026][t], t))[:120]
docs = TfidfVectorizer(stop_words="english", min_df=30).fit_transform(latest)
mentions = TfidfVectorizer(analyzer=phrases, vocabulary=terms,
                           norm=None, use_idf=False).fit_transform(latest)
vectors = normalize((mentions.T @ docs).toarray())
labels = KMeans(6, random_state=42, n_init=10).fit_predict(vectors)
clusters = [[t for t, label in zip(terms, labels) if label == i]
            for i in range(6)]
print([group[:6] for group in clusters])
# %%
import json

tracked = set(terms)
for run in runs:
    tracked.update(run["picks"], run["popular"])
tracked.update(["diffusion models", "language models", "vision transformer",
                "retrieval augmented", "large language", "ai agents",
                "neural networks", "reinforcement learning"])
examples = {t: {} for t in tracked}
for pid, title in rows:
    y = period(pid)
    for t in phrases(title) & tracked:
        papers = examples[t].setdefault(y, [])
        if len(papers) < 3:
            papers.append([pid, " ".join(title.split())])

series = {t: [counts[y][t] for y in years] for t in sorted(tracked)}
data = dict(years=years, sizes=[sizes[y] for y in years],
            series=series, runs=runs, clusters=clusters, examples=examples)
Path("study.json").write_text(json.dumps(data, ensure_ascii=False))
