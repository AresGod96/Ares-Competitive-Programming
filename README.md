# Ares Competitive Programming :computer:

My C++ solutions to competitive programming problems, with written editorials for many of them and a small library of reusable algorithms.

**Profiles:** Codeforces [**RaidenEi**](https://codeforces.com/profile/RaidenEi) · BOJ [**aresgod**](https://www.acmicpc.net/user/aresgod) · solved.ac [**aresgod**](https://solved.ac/profile/aresgod)

**Jump to:** [Statistics](#statistics) · [Latest problems](#latest-problems-sparkles) · [Repository layout](#repository-layout) · [Algorithm library](#algorithm-library) · [Editorials](#editorials-books) · [Running a solution](#running-a-solution)

## Statistics

> :bar_chart: **159 solved problems** across 10 sources. Difficulty tiers cover the **32 problems** rated on the [solved.ac](https://solved.ac) scale (mostly BOJ, ICPC, and olympiad problems).

<img src="./assets/stats-sources.svg" alt="Problems by source" width="720">

<img src="./assets/stats-tiers.svg" alt="Problems by solved.ac difficulty tier" width="720">

<!-- latest:start -->
## Latest problems :sparkles:

The 5 most recently added or updated problems (auto-generated):

| Date | Problem | Difficulty | Editorial |
|---|---|---|---|
| 2026-06-24 | [BOJ 3176 - Lubenica](./boj/03176-Lubenica) | <img src="./boj-icon/plat4.svg" alt="Platinum 4" width="16" height="16"> Platinum 4 | [EN](./boj/03176-Lubenica/README.md) |
| 2026-06-24 | [BOJ 11437 - LCA](./boj/11437-LCA) | <img src="./boj-icon/gold3.svg" alt="Gold 3" width="16" height="16"> Gold 3 | [EN](./boj/11437-LCA/README.md) |
| 2026-06-24 | [BOJ 11438 - LCA](./boj/11438-LCA%202) | <img src="./boj-icon/plat5.svg" alt="Platinum 5" width="16" height="16"> Platinum 5 | [EN](./boj/11438-LCA%202/README.md) |
| 2026-06-24 | [20033-Square Not Rectangle](./boj/20033-Square%20Not%20Rectangle) | <img src="./boj-icon/0.svg" alt="Unrated" width="16" height="16"> Unrated | — |
| 2026-06-24 | [A](./codeforces/Round%20544%20Div3/A) | <img src="./boj-icon/0.svg" alt="Unrated" width="16" height="16"> Unrated | — |
<!-- latest:end -->

## Repository layout

| Folder | Contents |
|---|---|
| [`boj/`](./boj) | [Baekjoon Online Judge](https://www.acmicpc.net) |
| [`codeforces/`](./codeforces) | [Codeforces](https://codeforces.com) rounds |
| [`cses/`](./cses) | [CSES Problem Set](https://cses.fi/problemset/) |
| [`free-contest/`](./free-contest) | Free Contest |
| [`gcj/`](./gcj) | Google Code Jam |
| [`gym/`](./gym) | [Codeforces Gym](https://codeforces.com/gyms) and other team contests |
| [`icpc/`](./icpc) | [ICPC](https://icpc.global) regionals and nationals |
| [`olympiads/`](./olympiads) | National olympiads (VOI, USACO, MCO, …) |
| [`spoj/`](./spoj) | [Sphere Online Judge](https://www.spoj.com) |
| [`vnoj/`](./vnoj) | [VNOJ](https://oj.vnoi.info) |
| [`library/`](./library) | Reusable algorithms and data structures |

Naming rules, the solution template, and its macros are documented in [`CONVENTIONS.md`](./CONVENTIONS.md).

## Algorithm library

| Module | What it does |
|---|---|
| [Disjoint Set Union](./library/Disjoint%20Set%20-%20Union%20Find) | Union–find with union by rank and path compression |
| [Hash Function](./library/Hash%20Function) | Polynomial rolling hash |
| [LCA](./library/lca) | Lowest common ancestor by binary lifting |
| [Matrix Multiplication](./library/Matrix%20Multiplication) | Fast matrix exponentiation |
| [Merge Sort Tree](./library/MergeSortTree) | Range-count queries on a segment tree of sorted nodes |
| [Minimum Spanning Tree](./library/Minimum%20Spanning%20Tree) | Kruskal's algorithm |
| [Mo's Algorithm](./library/MoAlgorithm) | Offline range queries |
| [SSSP – Dijkstra](./library/SSSP-Dijkstra) | Single-source shortest paths with a priority queue |

## Editorials :books:

Many solutions come with an editorial: a `README.md` next to the code. Each one has:

- **Header:** judge, problem ID, title, and difficulty badge.
- **Links:** the original problem statement and source judge.
- **Tags:** the key techniques, linked to the matching [`library/`](./library) module when there is one.
- **Solution:** *why* the approach works, with worked examples, implementation gotchas, and a complexity analysis.

Selected editorials also have a Vietnamese translation in `README-vi.md`.

Difficulty follows the [solved.ac](https://solved.ac) scale, from **Bronze V** <img src="./boj-icon/bronze5.svg" alt="Bronze 5" width="16" height="16"> (easiest) to **Ruby I** <img src="./boj-icon/ruby1.svg" alt="Ruby 1" width="16" height="16"> (hardest). For problems from other judges, the tier is an estimate.

> :pencil: Editorials are generated with the repo's `/write-tutorial` helper, which reads the solution, fills in the template, and estimates the difficulty tier.

## Running a solution

Every `.cpp` file is self-contained. Most of them read `input.txt` from the current directory when run locally, so run them from the problem's folder:

```bash
cd spoj/PT07Y
g++ -std=c++17 -O2 -o PT07Y PT07Y.cpp
./PT07Y
```

The charts, problem counts, and latest-problems table are regenerated on every push to `master`. To refresh them locally, run `node scripts/gen-stats.mjs`.
