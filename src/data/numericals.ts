import { NumericalTopicDefinition } from "@/types/tracker";

/**
 * Curated high-importance numerical practice topics for UGC NET CS & JRF.
 * Derived directly from the core numerical areas across all subjects.
 */
export const CORE_NUMERICAL_TOPICS: NumericalTopicDefinition[] = [
  // DBMS
  {
    id: "num-dbms-ra",
    subject: "DBMS",
    topic: "Relational Algebra",
    focusAreas: "Tuple counts on joins/division, equivalent RA expressions, outer join sizes",
    linkedRoadmapIds: ["2027-01-07"],
  },
  {
    id: "num-dbms-sql",
    subject: "DBMS",
    topic: "SQL Output & Nested Queries",
    focusAreas: "Correlated subqueries, GROUP BY/HAVING, COUNT with NULLs, set difference",
    linkedRoadmapIds: ["2027-01-09", "2027-01-10", "2027-01-11"],
  },
  {
    id: "num-dbms-fd",
    subject: "DBMS",
    topic: "FD Closure & Canonical Cover",
    focusAreas: "Attribute closure X+, minimal cover steps, FD set equivalence",
    linkedRoadmapIds: ["2027-01-12"],
  },
  {
    id: "num-dbms-keys",
    subject: "DBMS",
    topic: "Candidate Keys & Superkeys",
    focusAreas: "Finding all candidate keys, counting superkeys, prime vs non-prime attributes",
    linkedRoadmapIds: ["2027-01-06", "2027-01-12"],
  },
  {
    id: "num-dbms-norm",
    subject: "DBMS",
    topic: "Normalization & Lossless Decomposition",
    focusAreas: "Highest NF (2NF/3NF/BCNF/4NF), lossless join test, dependency preservation",
    linkedRoadmapIds: ["2027-01-13", "2027-01-14"],
  },

  // Operating Systems
  {
    id: "num-os-cpu",
    subject: "Operating Systems",
    topic: "CPU Scheduling (FCFS, SJF, SRTF, Priority, RR)",
    focusAreas: "Gantt charts, average TAT/WT/RT, context switch counts in Round Robin",
    linkedRoadmapIds: ["2027-01-19", "2027-01-20", "2027-01-21"],
  },
  {
    id: "num-os-sem",
    subject: "Operating Systems",
    topic: "Semaphores & Synchronization",
    focusAreas: "Counting semaphore values, min/max shared counter bounds, deadlock ordering",
    linkedRoadmapIds: ["2027-01-23", "2027-01-24"],
  },
  {
    id: "num-os-banker",
    subject: "Operating Systems",
    topic: "Banker's Algorithm & Deadlock Resource Bounds",
    focusAreas: "Need matrix, safe sequence check, min resources for deadlock-free execution",
    linkedRoadmapIds: ["2027-01-25", "2027-01-26"],
  },
  {
    id: "num-os-paging",
    subject: "Operating Systems",
    topic: "Paging, Multi-level Page Tables & TLB EAT",
    focusAreas: "VPN/offset bit split, page table size, Effective Access Time with TLB",
    linkedRoadmapIds: ["2027-01-28"],
  },
  {
    id: "num-os-pagerepl",
    subject: "Operating Systems",
    topic: "Page Replacement (FIFO, Optimal, LRU, Belady)",
    focusAreas: "Page fault counting across frame sizes, Belady's anomaly detection, EAT",
    linkedRoadmapIds: ["2027-01-29"],
  },
  {
    id: "num-os-disk",
    subject: "Operating Systems",
    topic: "Disk Scheduling & Inode File Size",
    focusAreas: "Seek movements (FCFS/SSTF/SCAN/C-SCAN/LOOK), max file size with indirect blocks",
    linkedRoadmapIds: ["2027-01-30"],
  },

  // Computer Networks
  {
    id: "num-cn-delay",
    subject: "Computer Networks",
    topic: "Delay, Bandwidth & Throughput",
    focusAreas: "Transmission delay L/B, propagation delay d/v, BDP, multi-hop store-and-forward",
    linkedRoadmapIds: ["2027-02-03", "2027-02-04"],
  },
  {
    id: "num-cn-crc",
    subject: "Computer Networks",
    topic: "CRC & Hamming Code",
    focusAreas: "Modulo-2 CRC division, parity bit count r, error syndrome, Hamming distance",
    linkedRoadmapIds: ["2027-02-06", "2027-02-07"],
  },
  {
    id: "num-cn-window",
    subject: "Computer Networks",
    topic: "Stop-and-Wait & Sliding Window Efficiency",
    focusAreas: "Efficiency eta = W/(1+2a), GBN vs SR sequence space, retransmission counts",
    linkedRoadmapIds: ["2027-02-09", "2027-02-10"],
  },
  {
    id: "num-cn-subnet",
    subject: "Computer Networks",
    topic: "IP Addressing, Subnetting & CIDR",
    focusAreas: "FLSM/VLSM subnet masks, usable hosts, broadcast ID, CIDR route aggregation",
    linkedRoadmapIds: ["2027-02-11", "2027-02-12"],
  },

  // DSA
  {
    id: "num-dsa-postfix",
    subject: "Data Structures and Algorithms",
    topic: "Infix/Postfix/Prefix Evaluation & Conversions",
    focusAreas: "Operator precedence/associativity, stack trace evaluation, Catalan stack counts",
    linkedRoadmapIds: ["2027-02-16", "2027-02-17"],
  },
  {
    id: "num-dsa-avl",
    subject: "Data Structures and Algorithms",
    topic: "BST, AVL Rotations & B/B+ Trees",
    focusAreas: "LL/RR/LR/RL rotations, min/max AVL nodes, B-tree order & block capacity",
    linkedRoadmapIds: ["2027-02-18", "2027-02-19", "2027-02-21"],
  },
  {
    id: "num-dsa-heaps",
    subject: "Data Structures and Algorithms",
    topic: "Heaps & Heapify Operations",
    focusAreas: "Build-Heap swap/comparison counts, insert/delete traces, array parent/child indices",
    linkedRoadmapIds: ["2027-02-20"],
  },
  {
    id: "num-dsa-bfsdfs",
    subject: "Data Structures and Algorithms",
    topic: "Graph Traversals (BFS & DFS)",
    focusAreas: "Valid BFS/DFS orderings, discovery/finish timestamps, edge types, SCCs",
    linkedRoadmapIds: ["2027-02-22"],
  },
  {
    id: "num-dsa-mst",
    subject: "Data Structures and Algorithms",
    topic: "MST (Prim's & Kruskal's)",
    focusAreas: "Minimum spanning tree weight, edge selection sequence, unique MST rules",
    linkedRoadmapIds: ["2027-02-23"],
  },
  {
    id: "num-dsa-sp",
    subject: "Data Structures and Algorithms",
    topic: "Shortest Paths (Dijkstra, Bellman-Ford, Floyd)",
    focusAreas: "Stepwise relaxation matrices, negative weight cycles, time complexity comparison",
    linkedRoadmapIds: ["2027-02-24"],
  },
  {
    id: "num-dsa-sort",
    subject: "Data Structures and Algorithms",
    topic: "Sorting Complexity, Hashing & Search",
    focusAreas: "QuickSort/MergeSort comparisons, inversion counts, probing collision sequences",
    linkedRoadmapIds: ["2027-02-25"],
  },
  {
    id: "num-dsa-dp",
    subject: "Data Structures and Algorithms",
    topic: "Recurrences (Master Theorem) & Dynamic Programming",
    focusAreas: "Master theorem bounds, 0/1 Knapsack, MCM scalar multiplications, LCS table",
    linkedRoadmapIds: ["2027-02-26", "2027-02-27"],
  },

  // Discrete Mathematics
  {
    id: "num-dm-logic",
    subject: "Discrete Mathematics",
    topic: "Truth Tables, Equivalences & Quantifiers",
    focusAreas: "Tautology/satisfiability checks, PDNF/PCNF minterms, FOPL quantifier negations",
    linkedRoadmapIds: ["2027-03-01", "2027-03-02", "2027-03-03"],
  },
  {
    id: "num-dm-rel",
    subject: "Discrete Mathematics",
    topic: "Relations & Equivalence Classes",
    focusAreas: "Counting reflexive/symmetric/equivalence relations (Bell numbers), transitive closure",
    linkedRoadmapIds: ["2027-03-05", "2027-03-06"],
  },
  {
    id: "num-dm-hasse",
    subject: "Discrete Mathematics",
    topic: "Hasse Diagrams, Posets & Lattices",
    focusAreas: "GLB/LUB, maximal/minimal elements, distributive & complemented lattice tests",
    linkedRoadmapIds: ["2027-03-08"],
  },
  {
    id: "num-dm-count",
    subject: "Discrete Mathematics",
    topic: "Counting, Pigeonhole & Inclusion-Exclusion",
    focusAreas: "Onto function counts, stars & bars, derangements D_n, PIE & Pigeonhole bounds",
    linkedRoadmapIds: ["2027-03-07", "2027-03-10", "2027-03-11"],
  },
  {
    id: "num-dm-rec",
    subject: "Discrete Mathematics",
    topic: "Recurrence Relations & Generating Functions",
    focusAreas: "Characteristic roots, particular solutions, OGF/EGF coefficient extraction",
    linkedRoadmapIds: ["2027-03-12", "2027-03-13"],
  },
  {
    id: "num-dm-graph",
    subject: "Discrete Mathematics",
    topic: "Graph Theory (Degree, Planar, Chromatic)",
    focusAreas: "Handshaking lemma, Euler planar v-e+r=2, chromatic number, Euler/Hamiltonian tests",
    linkedRoadmapIds: ["2027-03-14", "2027-03-15", "2027-03-16"],
  },

  // TOC
  {
    id: "num-toc-fa",
    subject: "Theory of Computation",
    topic: "DFA/NFA Construction & Conversions",
    focusAreas: "Minimum DFA state count (Myhill-Nerode), subset construction, epsilon-closure",
    linkedRoadmapIds: ["2027-03-18", "2027-03-19", "2027-03-20"],
  },
  {
    id: "num-toc-re",
    subject: "Theory of Computation",
    topic: "Regular Expressions & Pumping Lemma",
    focusAreas: "Arden's theorem, state elimination, equivalence checks, non-regular proofs",
    linkedRoadmapIds: ["2027-03-21", "2027-03-23"],
  },
  {
    id: "num-toc-cfg",
    subject: "Theory of Computation",
    topic: "CFG, Ambiguity, CNF & GNF",
    focusAreas: "Derivation steps in CNF (2n-1), useless/unit/epsilon elimination, parse trees",
    linkedRoadmapIds: ["2027-03-24", "2027-03-25", "2027-03-26"],
  },
  {
    id: "num-toc-pda",
    subject: "Theory of Computation",
    topic: "PDA Design & Acceptance",
    focusAreas: "DPDA vs NPDA language classification, stack trace, final state vs empty stack",
    linkedRoadmapIds: ["2027-03-27", "2027-03-28"],
  },

  // Compiler Design
  {
    id: "num-cd-ff",
    subject: "Compiler Design",
    topic: "FIRST & FOLLOW Sets",
    focusAreas: "Left recursion removal, left factoring, nullable non-terminals, FIRST/FOLLOW sets",
    linkedRoadmapIds: ["2027-04-03"],
  },
  {
    id: "num-cd-ll1",
    subject: "Compiler Design",
    topic: "LL(1) Predictive Parsing Table",
    focusAreas: "Table construction, conflict identification, stack trace parsing steps",
    linkedRoadmapIds: ["2027-04-04"],
  },
  {
    id: "num-cd-lr",
    subject: "Compiler Design",
    topic: "LR / SLR / CLR / LALR Parsing",
    focusAreas: "LR(0) & LR(1) item counts, S/R and R/R conflicts, LALR state merging",
    linkedRoadmapIds: ["2027-04-05", "2027-04-06"],
  },
  {
    id: "num-cd-tac",
    subject: "Compiler Design",
    topic: "Three-Address Code & Basic Blocks",
    focusAreas: "Quadruples/Triples, DAG min nodes, basic block leaders, min temporaries/registers",
    linkedRoadmapIds: ["2027-04-08", "2027-04-09"],
  },

  // COA
  {
    id: "num-coa-bin",
    subject: "Computer Organization and Architecture",
    topic: "Binary Arithmetic & IEEE-754 Floating Point",
    focusAreas: "2's complement overflow, Booth's steps, IEEE-754 bias/mantissa conversions",
    linkedRoadmapIds: ["2027-04-10"],
  },
  {
    id: "num-coa-pipe",
    subject: "Computer Organization and Architecture",
    topic: "Pipeline Speedup, CPI & Hazards",
    focusAreas: "Stage latch delay, speedup S, RAW/WAR/WAW stalls, forwarding & branch penalty CPI",
    linkedRoadmapIds: ["2027-04-14", "2027-04-15"],
  },
  {
    id: "num-coa-cache",
    subject: "Computer Organization and Architecture",
    topic: "Cache Mapping, Tag Size & Hit Ratio (AMAT)",
    focusAreas: "Tag/Index/Offset bit split, tag directory memory, LRU/FIFO miss sequence, AMAT",
    linkedRoadmapIds: ["2027-04-16", "2027-04-17"],
  },

  // Other Subjects
  {
    id: "num-se-cocomo",
    subject: "Software Engineering",
    topic: "COCOMO & Cyclomatic Complexity",
    focusAreas: "Effort/duration estimation, Function Points, McCabe V(G) = E-N+2 = P+1",
    linkedRoadmapIds: ["2027-04-21"],
  },
  {
    id: "num-ai-astar",
    subject: "Artificial Intelligence",
    topic: "A* Heuristic Search & Game Trees",
    focusAreas: "f(n)=g(n)+h(n) node expansion order, admissibility, Alpha-Beta pruned branches",
    linkedRoadmapIds: ["2027-04-24"],
  },
  {
    id: "num-ai-entropy",
    subject: "Artificial Intelligence",
    topic: "Entropy, Information Gain & Naive Bayes",
    focusAreas: "Shannon entropy H(S), ID3 IG(S,A), posterior probability, precision/recall/F1",
    linkedRoadmapIds: ["2027-04-26"],
  },
  {
    id: "num-cg-trans",
    subject: "Computer Graphics",
    topic: "2D/3D Transformations & Clipping",
    focusAreas: "Homogeneous matrix composition, rotation around arbitrary point, Cohen-Sutherland",
    linkedRoadmapIds: ["2027-04-27"],
  },
];
