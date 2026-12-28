import {
  NumericalImportance,
  RoadmapMonthKey,
  RoadmapTopic,
  SubjectName,
} from "@/types/tracker";

export interface RoadmapMonthInfo {
  key: RoadmapMonthKey;
  label: string;
  shortLabel: string;
  subtitle: string;
}

export const ROADMAP_MONTHS: RoadmapMonthInfo[] = [
  {
    key: "2027-01",
    label: "January 2027",
    shortLabel: "Jan 2027",
    subtitle: "DBMS + Operating Systems",
  },
  {
    key: "2027-02",
    label: "February 2027",
    shortLabel: "Feb 2027",
    subtitle: "Computer Networks + DSA",
  },
  {
    key: "2027-03",
    label: "March 2027",
    shortLabel: "Mar 2027",
    subtitle: "Discrete Mathematics + TOC",
  },
  {
    key: "2027-04",
    label: "April 2027",
    shortLabel: "Apr 2027",
    subtitle: "Compiler + COA + Remaining Subjects",
  },
  {
    key: "2027-05",
    label: "May 2027",
    shortLabel: "May 2027",
    subtitle: "Subject Revision, Mixed Mocks & Error Notebook",
  },
  {
    key: "2027-06",
    label: "June 2027",
    shortLabel: "Jun 2027",
    subtitle: "Full CS Paper 2 Mocks, Analysis & Final Prep",
  },
];

function item(
  date: string,
  subjectLabel: string,
  primarySubject: SubjectName | null,
  subjectsCovered: SubjectName[],
  topic: string,
  numericalImportance: NumericalImportance,
  learningObjectives: string[],
  isMockOrRevisionDay = false,
  pyqTarget?: number
): RoadmapTopic {
  return {
    id: date,
    date,
    month: date.slice(0, 7) as RoadmapMonthKey,
    subjectLabel,
    primarySubject,
    subjectsCovered,
    topic,
    numericalImportance,
    learningObjectives,
    pyqTarget,
    isMockOrRevisionDay,
  };
}

/**
 * Complete January – June 2027 UGC NET CS (Paper 2) & JRF daily preparation roadmap.
 * Separated from UI components for easy editing and maintenance.
 */
export const ROADMAP_DATA: RoadmapTopic[] = [
  // ==========================================
  // JANUARY 2027 — DBMS + OS
  // ==========================================
  item(
    "2027-01-01",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "DBMS introduction and file system",
    "Low",
    [
      "Contrast traditional file processing systems with modern DBMS advantages",
      "Understand data redundancy, inconsistency, concurrency, and isolation issues",
      "Review database users, DBA responsibilities, and metadata catalog concepts",
    ]
  ),
  item(
    "2027-01-02",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "DBMS architecture, schema and instances",
    "Low",
    [
      "Master the three-schema ANSI/SPARC architecture (external, conceptual, internal)",
      "Distinguish database schema (intension) from database instance (extension)",
      "Understand centralized vs client-server DBMS architectures",
    ]
  ),
  item(
    "2027-01-03",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "Data models and data independence",
    "Low",
    [
      "Compare hierarchical, network, relational, ER, and object-oriented data models",
      "Differentiate logical data independence vs physical data independence",
      "Identify mappings between schema layers and query processing pipeline",
    ]
  ),
  item(
    "2027-01-04",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "ER model",
    "Medium",
    [
      "Identify strong vs weak entity sets and discriminator attributes",
      "Classify simple, composite, single-valued, multi-valued, and derived attributes",
      "Understand specialization, generalization, and aggregation in EER diagrams",
    ]
  ),
  item(
    "2027-01-05",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "Relationships, cardinality and ER conversion",
    "Medium",
    [
      "Determine 1:1, 1:N, N:1, and M:N cardinality ratios and participation constraints",
      "Convert ER/EER diagrams into minimum relational tables without losing constraints",
      "Handle weak entities, composite attributes, and foreign key placements in tables",
    ]
  ),
  item(
    "2027-01-06",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "Relational model and keys",
    "High",
    [
      "Define super key, candidate key, primary key, alternate key, and foreign key",
      "Apply entity integrity and referential integrity rules (CASCADE, SET NULL, RESTRICT)",
      "Solve key-counting and candidate-key identification problems from schemas",
    ]
  ),
  item(
    "2027-01-07",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "Relational algebra",
    "High",
    [
      "Write queries using selection, projection, union, set difference, and Cartesian product",
      "Master natural join, theta join, outer joins, and division operator edge cases",
      "Evaluate tuple counts and equivalent relational algebra expressions from PYQs",
    ]
  ),
  item(
    "2027-01-08",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "Relational calculus",
    "Medium",
    [
      "Translate queries between Tuple Relational Calculus (TRC) and Domain Relational Calculus (DRC)",
      "Understand universal and existential quantifiers and safe expressions",
      "Compare expressive power of relational algebra, TRC, and DRC",
    ]
  ),
  item(
    "2027-01-09",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "SQL basics",
    "Medium",
    [
      "Review DDL, DML, DCL, TCL commands and integrity constraints (CHECK, UNIQUE)",
      "Evaluate SELECT-FROM-WHERE clauses, DISTINCT, ORDER BY, LIKE, and NULL three-valued logic",
      "Understand views, materialized views, and set operations (UNION, INTERSECT, EXCEPT)",
    ]
  ),
  item(
    "2027-01-10",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "Joins and nested queries",
    "High",
    [
      "Trace outputs of INNER, LEFT, RIGHT, FULL OUTER, and NATURAL joins",
      "Evaluate correlated vs non-correlated subqueries with IN, EXISTS, ANY, and ALL",
      "Solve multi-table SQL output and negation-with-NULL tricky NET questions",
    ]
  ),
  item(
    "2027-01-11",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "Aggregates, GROUP BY and HAVING",
    "High",
    [
      "Predict outputs of COUNT(*), COUNT(col), SUM, AVG, MIN, and MAX with NULLs",
      "Apply execution order: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY",
      "Combine grouping with nested queries for top-k and threshold filtering",
    ]
  ),
  item(
    "2027-01-12",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "Functional dependencies",
    "High",
    [
      "Apply Armstrong's axioms and compute attribute closures X+ rapidly",
      "Find all candidate keys and classify prime vs non-prime attributes",
      "Compute minimal (canonical) cover and check equivalence of two FD sets",
    ]
  ),
  item(
    "2027-01-13",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "1NF, 2NF and 3NF",
    "High",
    [
      "Identify partial dependencies (2NF violations) and transitive dependencies (3NF violations)",
      "Verify lossless join and dependency preservation properties of decompositions",
      "Decompose relations into 3NF using synthesis algorithm while preserving dependencies",
    ]
  ),
  item(
    "2027-01-14",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "BCNF, 4NF and 5NF",
    "High",
    [
      "Check BCNF condition (X -> Y implies X is a superkey) and trade-off with dependency preservation",
      "Understand multivalued dependencies (MVDs) for 4NF and join dependencies for 5NF",
      "Solve highest-normal-form identification problems from UGC NET PYQs",
    ]
  ),
  item(
    "2027-01-15",
    "DBMS",
    "DBMS",
    ["DBMS"],
    "DBMS revision and 40–50 PYQs",
    "High",
    [
      "Revise ER-to-table, relational algebra, SQL edge cases, and normalization formulas",
      "Solve a timed 40–50 PYQ mixed DBMS practice set",
      "Log mistakes and recurring traps into the revision/error notebook",
    ],
    false
  ),

  // OS (Jan 16 – Jan 31)
  item(
    "2027-01-16",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "OS types and services",
    "Low",
    [
      "Compare batch, multiprogramming, time-sharing, real-time, and distributed OS",
      "Understand dual-mode operation (user vs kernel mode) and system call lifecycle",
      "Differentiate monolithic, layered, microkernel, and modular OS structures",
    ]
  ),
  item(
    "2027-01-17",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "Processes, PCB and process states",
    "Medium",
    [
      "Trace 5-state and 7-state (suspended) process state transition diagrams",
      "Understand Process Control Block (PCB) fields and context switching overhead",
      "Compute process counts created by nested fork() system calls",
    ]
  ),
  item(
    "2027-01-18",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "Threads",
    "Low",
    [
      "Compare thread-shared vs thread-private resources (stack, registers vs heap, code, files)",
      "Contrast user-level threads vs kernel-level threads and M:1, 1:1, M:N models",
      "Understand Amdahl's law speedup limits and multithreading pitfalls",
    ]
  ),
  item(
    "2027-01-19",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "FCFS and SJF scheduling",
    "High",
    [
      "Compute completion time, turnaround time, waiting time, and response time using Gantt charts",
      "Analyze convoy effect in FCFS and starvation in SJF / SRTF (preemptive SJF)",
      "Solve numerical problems with arrival times, I/O bursts, and tie-breaking rules",
    ]
  ),
  item(
    "2027-01-20",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "Priority and Round Robin scheduling",
    "High",
    [
      "Trace preemptive & non-preemptive priority scheduling and aging to prevent starvation",
      "Calculate context switches and average waiting/turnaround times in Round Robin",
      "Analyze effect of time quantum q size on Round Robin responsiveness",
    ]
  ),
  item(
    "2027-01-21",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "Multilevel queues",
    "Medium",
    [
      "Compare Multilevel Queue (MLQ) vs Multilevel Feedback Queue (MLFQ) scheduling",
      "Understand fixed-priority vs time-slice partitioning across system/interactive/batch queues",
      "Solve numerical scheduling problems combining MLQ priorities and Round Robin",
    ]
  ),
  item(
    "2027-01-22",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "Critical section and synchronization",
    "Medium",
    [
      "Verify mutual exclusion, progress, and bounded waiting criteria for synchronization algorithms",
      "Trace Peterson's solution, Dekker's algorithm, and hardware TestAndSet/Swap instructions",
      "Identify race conditions in concurrent shared-variable executions",
    ]
  ),
  item(
    "2027-01-23",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "Mutex, semaphores and monitors",
    "High",
    [
      "Differentiate binary semaphores, counting semaphores, and mutex locks",
      "Trace wait(P) and signal(V) execution paths to find max/min variable values",
      "Understand monitor condition variables (Hoare vs Mesa semantics)",
    ]
  ),
  item(
    "2027-01-24",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "Classical synchronization problems",
    "High",
    [
      "Analyze Bounded Buffer (Producer-Consumer) semaphore ordering and deadlock traps",
      "Solve Readers-Writers (readers priority vs writers priority) synchronization problems",
      "Trace Dining Philosophers deadlock causes and asymmetry/resource-hierarchy fixes",
    ]
  ),
  item(
    "2027-01-25",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "Deadlock and Banker's algorithm",
    "High",
    [
      "Verify the four Coffman conditions and deadlock prevention strategies",
      "Execute Banker's Safety Algorithm and Resource-Request Algorithm step-by-step",
      "Calculate minimum resources needed to guarantee deadlock-free execution",
    ]
  ),
  item(
    "2027-01-26",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "Deadlock detection, recovery and RAG",
    "Medium",
    [
      "Detect deadlocks via Resource Allocation Graph (RAG) cycle vs knot rules",
      "Run multi-instance deadlock detection matrix reduction",
      "Compare process termination and resource preemption recovery strategies",
    ]
  ),
  item(
    "2027-01-27",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "Memory management",
    "Medium",
    [
      "Contrast compile-time, load-time, and execution-time address binding",
      "Compare internal vs external fragmentation and First Fit, Best Fit, Worst Fit allocation",
      "Understand overlays, swapping, and contiguous memory relocation registers",
    ]
  ),
  item(
    "2027-01-28",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "Paging and segmentation",
    "High",
    [
      "Calculate page offset bits, page number bits, frame count, and page table size",
      "Compute Effective Access Time (EAT) with TLB hit ratio and multi-level page tables",
      "Translate logical-to-physical addresses using segment tables and protection checks",
    ]
  ),
  item(
    "2027-01-29",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "Virtual memory and page replacement",
    "High",
    [
      "Compute page faults for FIFO, Optimal, LRU, and Clock/Second-Chance algorithms",
      "Understand Belady's anomaly (which algorithms are stack vs non-stack)",
      "Calculate EAT with page fault service time and analyze thrashing/working set",
    ]
  ),
  item(
    "2027-01-30",
    "Operating Systems",
    "Operating Systems",
    ["Operating Systems"],
    "Disk scheduling and file systems",
    "High",
    [
      "Compute total head movements for FCFS, SSTF, SCAN, C-SCAN, LOOK, and C-LOOK",
      "Understand inode structure, max file size with direct/indirect blocks, and free-space management",
      "Compare contiguous, linked, and indexed file allocation performance",
    ]
  ),
  item(
    "2027-01-31",
    "DBMS + OS",
    null,
    ["DBMS", "Operating Systems"],
    "DBMS + OS mock test",
    "High",
    [
      "Attempt a full-length combined DBMS + Operating Systems mock test (45–50 questions)",
      "Score accuracy, speed per numerical, and log test metrics in Mock Tests",
      "Identify weak subtopics across SQL, normalization, scheduling, paging, and Banker's algorithm",
    ],
    true
  ),

  // ==========================================
  // FEBRUARY 2027 — CN + DSA
  // ==========================================
  item(
    "2027-02-01",
    "Computer Networks",
    "Computer Networks",
    ["Computer Networks"],
    "Network basics and topologies",
    "Low",
    [
      "Classify LAN, MAN, WAN and switching techniques (circuit, packet, virtual circuit)",
      "Calculate link/cable counts and port requirements for mesh, star, bus, ring, and hybrid topologies",
      "Compare broadcast vs point-to-point communication characteristics",
    ]
  ),
  item(
    "2027-02-02",
    "Computer Networks",
    "Computer Networks",
    ["Computer Networks"],
    "OSI and TCP/IP models",
    "Low",
    [
      "Map functions, PDUs, and devices (hub, switch, router, gateway) to all 7 OSI layers",
      "Compare OSI 7-layer model with TCP/IP 4/5-layer suite and protocol placement",
      "Understand encapsulation, de-encapsulation, and header overhead across layers",
    ]
  ),
  item(
    "2027-02-03",
    "Computer Networks",
    "Computer Networks",
    ["Computer Networks"],
    "Physical layer and transmission media",
    "Medium",
    [
      "Apply Nyquist bit-rate formula (2B log2 V) and Shannon capacity (B log2(1 + S/N))",
      "Compare twisted pair, coaxial cable, optical fiber, and wireless propagation modes",
      "Differentiate bit rate vs baud rate and signal-to-noise ratio in dB",
    ]
  ),
  item(
    "2027-02-04",
    "Computer Networks",
    "Computer Networks",
    ["Computer Networks"],
    "Delay and bandwidth",
    "High",
    [
      "Calculate transmission delay (L/B), propagation delay (d/v), queuing, and processing delays",
      "Compute Bandwidth-Delay Product (BDP) and effective end-to-end throughput",
      "Solve multi-hop store-and-forward packet delay numericals",
    ]
  ),
  item(
    "2027-02-05",
    "Computer Networks",
    "Computer Networks",
    ["Computer Networks"],
    "Encoding, modulation and multiplexing",
    "Medium",
    [
      "Trace NRZ, Manchester, Differential Manchester, and AMI line coding waveforms",
      "Compare ASK, FSK, PSK, and QAM modulation efficiency",
      "Distinguish FDM, TDM (synchronous/statistical), WDM, and CDMA multiplexing",
    ]
  ),
  item(
    "2027-02-06",
    "Computer Networks",
    "Computer Networks",
    ["Computer Networks"],
    "Parity and checksum",
    "Medium",
    [
      "Analyze single-bit and 2D parity error detection limits via Hamming distance",
      "Compute 1's complement internet checksum at sender and verify at receiver",
      "Identify burst-error patterns undetected by simple parity/checksum",
    ]
  ),
  item(
    "2027-02-07",
    "Computer Networks",
    "Computer Networks",
    ["Computer Networks"],
    "CRC and Hamming code",
    "High",
    [
      "Perform modulo-2 polynomial division to compute CRC remainder and detect invalid generators",
      "Calculate minimum parity bits r (2^r >= m + r + 1) and syndrome bit for Hamming code",
      "Apply Hamming distance rules (d >= s+1 detection, d >= 2t+1 correction)",
    ]
  ),
  item(
    "2027-02-08",
    "Computer Networks",
    "Computer Networks",
    ["Computer Networks"],
    "Data link layer, framing and MAC",
    "Medium",
    [
      "Trace byte stuffing, bit stuffing (01111110 flags), and physical layer violations",
      "Compute throughput for Pure ALOHA (18.4%) and Slotted ALOHA (36.8%)",
      "Compare random access, controlled access (reservation/polling/token), and channelization",
    ]
  ),
  item(
    "2027-02-09",
    "Computer Networks",
    "Computer Networks",
    ["Computer Networks"],
    "Stop-and-wait and sliding window",
    "High",
    [
      "Calculate link utilization eta = 1/(1 + 2a) for Stop-and-Wait and W/(1 + 2a) for Sliding Window",
      "Determine sequence number bit requirements for Go-Back-N (2^k - 1) and Selective Repeat (2^(k-1))",
      "Compute total frame transmissions with frame loss probabilities",
    ]
  ),
  item(
    "2027-02-10",
    "Computer Networks",
    "Computer Networks",
    ["Computer Networks"],
    "Ethernet and CSMA",
    "Medium",
    [
      "Derive minimum Ethernet frame size (L >= 2 * T_prop * B) for CSMA/CD collision detection",
      "Compare CSMA/CD (IEEE 802.3) vs CSMA/CA with RTS/CTS (IEEE 802.11)",
      "Trace binary exponential backoff timing and collision domains vs broadcast domains",
    ]
  ),
  item(
    "2027-02-11",
    "Computer Networks",
    "Computer Networks",
    ["Computer Networks"],
    "IP addressing and subnetting",
    "High",
    [
      "Identify Class A/B/C/D/E ranges, private IP blocks, and special loopback/broadcast addresses",
      "Compute network ID, broadcast ID, first/last host, and usable host counts for FLSM & VLSM",
      "Partition address blocks across variable subnet sizes cleanly",
    ]
  ),
  item(
    "2027-02-12",
    "Computer Networks",
    "Computer Networks",
    ["Computer Networks"],
    "IPv4, IPv6 and CIDR",
    "High",
    [
      "Apply CIDR supernetting/route aggregation and longest-prefix matching in forwarding tables",
      "Trace IPv4 fragmentation fields (Identification, DF/MF flags, Fragment Offset in 8-byte units)",
      "Contrast IPv4 vs IPv6 headers, NAT, ARP, RARP, ICMP, and DHCP roles",
    ]
  ),
  item(
    "2027-02-13",
    "Computer Networks",
    "Computer Networks",
    ["Computer Networks"],
    "Routing algorithms",
    "Medium",
    [
      "Trace Distance Vector Routing (Bellman-Ford) and count-to-infinity / split-horizon issues",
      "Execute Link State Routing (OSPF / Dijkstra) and compare RIP vs OSPF vs BGP",
      "Understand flooding, hierarchical routing, and multicast routing concepts",
    ]
  ),
  item(
    "2027-02-14",
    "Computer Networks",
    "Computer Networks",
    ["Computer Networks"],
    "TCP, UDP, congestion, DNS and HTTP",
    "Medium",
    [
      "Trace TCP 3-way handshake, 4-way teardown, flow control (rwnd), and congestion control (AIMD, Slow Start)",
      "Calculate cwnd evolution across RTTs and wrap-around time for sequence numbers",
      "Review UDP header simplicity and application protocols (DNS, HTTP/HTTPS, SMTP, FTP, SNMP)",
    ]
  ),

  // DSA (Feb 15 – Feb 28)
  item(
    "2027-02-15",
    "Data Structures and Algorithms",
    "Data Structures and Algorithms",
    ["Data Structures and Algorithms"],
    "Arrays and linked lists",
    "Medium",
    [
      "Compute row-major and column-major 2D/multi-dimensional array memory addresses",
      "Compare time/space complexities of singly, doubly, and circular linked list operations",
      "Analyze sparse matrix representations and dynamic array amortized resizing",
    ]
  ),
  item(
    "2027-02-16",
    "Data Structures and Algorithms",
    "Data Structures and Algorithms",
    ["Data Structures and Algorithms"],
    "Stack and queue",
    "Medium",
    [
      "Count valid stack permutations (Catalan numbers) and trace stack push/pop sequences",
      "Implement circular queue full/empty conditions and priority queue / deque variants",
      "Simulate queue using two stacks and stack using two queues",
    ]
  ),
  item(
    "2027-02-17",
    "Data Structures and Algorithms",
    "Data Structures and Algorithms",
    ["Data Structures and Algorithms"],
    "Infix, postfix and prefix",
    "High",
    [
      "Convert infix expressions with operator precedence and associativity to postfix and prefix",
      "Evaluate complex postfix and prefix expressions using stacks without errors",
      "Trace parenthesization and expression tree construction",
    ]
  ),
  item(
    "2027-02-18",
    "Data Structures and Algorithms",
    "Data Structures and Algorithms",
    ["Data Structures and Algorithms"],
    "Trees and traversals",
    "High",
    [
      "Reconstruct unique binary trees from Preorder+Inorder and Postorder+Inorder sequences",
      "Apply binary tree node/leaf/height formulas (strict, full, complete binary trees)",
      "Understand threaded binary trees and level-order traversal",
    ]
  ),
  item(
    "2027-02-19",
    "Data Structures and Algorithms",
    "Data Structures and Algorithms",
    ["Data Structures and Algorithms"],
    "BST and AVL",
    "High",
    [
      "Trace BST insertion, deletion (inorder predecessor/successor), and unique BST counts (Catalan)",
      "Perform LL, RR, LR, and RL AVL rotations and track balance factors",
      "Compute minimum/maximum nodes in an AVL tree of height h",
    ]
  ),
  item(
    "2027-02-20",
    "Data Structures and Algorithms",
    "Data Structures and Algorithms",
    ["Data Structures and Algorithms"],
    "Heaps",
    "High",
    [
      "Trace min-heap/max-heap insert, extract-min/max, and O(n) bottom-up Build-Heap",
      "Count swaps/comparisons during heapify and verify array index relationships",
      "Analyze binomial/Fibonacci heap and priority queue application complexities",
    ]
  ),
  item(
    "2027-02-21",
    "Data Structures and Algorithms",
    "Data Structures and Algorithms",
    ["Data Structures and Algorithms"],
    "B-tree and B+ tree",
    "High",
    [
      "Calculate order p, max/min keys, and max/min children for B-trees and B+ trees",
      "Trace node splitting during insertion and borrowing/merging during deletion",
      "Solve disk-block capacity numericals for B-tree/B+ tree index nodes",
    ]
  ),
  item(
    "2027-02-22",
    "Data Structures and Algorithms",
    "Data Structures and Algorithms",
    ["Data Structures and Algorithms"],
    "Graphs, BFS and DFS",
    "High",
    [
      "Compare adjacency matrix vs adjacency list space/time complexities",
      "Trace BFS (shortest unweighted path) and DFS (tree, back, forward, cross edges)",
      "Apply DFS for topological sort, cycle detection, and strongly connected components",
    ]
  ),
  item(
    "2027-02-23",
    "Data Structures and Algorithms",
    "Data Structures and Algorithms",
    ["Data Structures and Algorithms"],
    "MST, Prim and Kruskal",
    "High",
    [
      "Execute Prim's and Kruskal's algorithms to find MST total weight and edge order",
      "Apply cut property, cycle property, and unique-MST edge weight conditions",
      "Analyze Union-Find (disjoint set with path compression & rank) complexities",
    ]
  ),
  item(
    "2027-02-24",
    "Data Structures and Algorithms",
    "Data Structures and Algorithms",
    ["Data Structures and Algorithms"],
    "Dijkstra and Floyd algorithms",
    "High",
    [
      "Trace Dijkstra's single-source shortest path and understand negative-edge failure cases",
      "Execute Bellman-Ford (negative cycle detection) and Floyd-Warshall all-pairs matrix updates",
      "Compare O((V+E) log V), O(VE), and O(V^3) complexities across graph densities",
    ]
  ),
  item(
    "2027-02-25",
    "Data Structures and Algorithms",
    "Data Structures and Algorithms",
    ["Data Structures and Algorithms"],
    "Searching and sorting",
    "High",
    [
      "Compare best/average/worst time, space, stability, and in-place traits of all sorting algorithms",
      "Analyze QuickSort partition pivot cases, MergeSort inversions, and Counting/Radix/Bucket sort",
      "Solve binary search, interpolation search, and hashing (linear/quadratic probing, chaining) problems",
    ]
  ),
  item(
    "2027-02-26",
    "Data Structures and Algorithms",
    "Data Structures and Algorithms",
    ["Data Structures and Algorithms"],
    "Asymptotic complexity",
    "High",
    [
      "Master Big-O, Big-Omega, Big-Theta, small-o, and small-omega growth hierarchy",
      "Apply Master Theorem (all 3 cases + extended form) and recursion-tree method",
      "Analyze nested loops with geometric/logarithmic bounds",
    ]
  ),
  item(
    "2027-02-27",
    "Data Structures and Algorithms",
    "Data Structures and Algorithms",
    ["Data Structures and Algorithms"],
    "Greedy, DP and recursion",
    "High",
    [
      "Trace Greedy solutions: Huffman coding, Fractional Knapsack, Activity Selection, Job Sequencing",
      "Solve DP tables: 0/1 Knapsack, Matrix Chain Multiplication, LCS, Coin Change, Optimal BST",
      "Compare optimal substructure and overlapping subproblems across paradigm choices",
    ]
  ),
  item(
    "2027-02-28",
    "CN + DSA",
    null,
    ["Computer Networks", "Data Structures and Algorithms"],
    "CN + DSA mock test",
    "High",
    [
      "Take a timed 45–50 question combined CN + DSA mock test",
      "Evaluate speed on subnetting, sliding window, CRC, complexity, MST, and DP numericals",
      "Record weak topics and schedule targeted revisions in Revision Manager",
    ],
    true
  ),

  // ==========================================
  // MARCH 2027 — DISCRETE MATHEMATICS + TOC
  // ==========================================
  item(
    "2027-03-01",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Propositional logic",
    "High",
    [
      "Evaluate compound propositions, truth tables, tautologies, contradictions, and contingencies",
      "Master conditional (p -> q), biconditional, converse, inverse, and contrapositive",
      "Count truth-table assignments and check validity using rules of inference",
    ]
  ),
  item(
    "2027-03-02",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Logical equivalence and implication",
    "High",
    [
      "Simplify logical expressions using De Morgan's, distributive, and absorption laws",
      "Determine PDNF, PCNF, satisfiability, and functional completeness of connective sets (NAND/NOR)",
      "Prove logical implications and equivalences without building full truth tables",
    ]
  ),
  item(
    "2027-03-03",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Predicate logic and quantifiers",
    "High",
    [
      "Translate English statements into First-Order Predicate Logic (FOPL) accurately",
      "Apply negation rules for universal and existential quantifiers and nested quantifier order",
      "Identify free vs bound variables and verify domain validity of FOPL formulas",
    ]
  ),
  item(
    "2027-03-04",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Sets",
    "Medium",
    [
      "Apply set operations, power set cardinality (2^n), and Cartesian products",
      "Prove set identities using membership tables and algebraic laws",
      "Analyze finite vs countably infinite sets (Cantor's diagonalization)",
    ]
  ),
  item(
    "2027-03-05",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Relations",
    "High",
    [
      "Check reflexive, irreflexive, symmetric, antisymmetric, asymmetric, and transitive properties",
      "Count total relations of each property on an n-element set (formula recall & derivation)",
      "Compute relational composition and Warshall's transitive closure matrix",
    ]
  ),
  item(
    "2027-03-06",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Equivalence classes",
    "High",
    [
      "Verify equivalence relations and compute partitions induced by equivalence classes",
      "Count equivalence relations on n elements using Bell numbers B_n",
      "Solve modular arithmetic equivalence class problems",
    ]
  ),
  item(
    "2027-03-07",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Functions and counting",
    "High",
    [
      "Classify injective (1-1), surjective (onto), and bijective functions and inverse conditions",
      "Calculate exact counts of functions, onto functions (Stirling numbers), and bijections",
      "Analyze function composition properties (if g o f is 1-1/onto, what follows?)",
    ]
  ),
  item(
    "2027-03-08",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Partial orders and lattices",
    "High",
    [
      "Construct and read Hasse diagrams; find minimal, maximal, least, greatest, LUB, and GLB",
      "Verify posets, total orders, well-ordered sets, and topological sort extensions",
      "Classify bounded, complemented, distributive, and modular lattices (M3, N5 tests)",
    ]
  ),
  item(
    "2027-03-09",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Boolean algebra",
    "Medium",
    [
      "Verify Boolean algebra axioms, Stone's theorem (finite Boolean algebras have 2^n elements)",
      "Convert expressions to SOP/POS canonical forms and count minterms/Boolean functions",
      "Apply duality principle and simplify Boolean expressions",
    ]
  ),
  item(
    "2027-03-10",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Permutations and combinations",
    "High",
    [
      "Solve circular permutations, permutations with repetition, and stars-and-bars distributions",
      "Apply binomial theorem, Pascal's identity, and Vandermonde's identity",
      "Solve constrained word/committee/digit arrangement NET PYQs",
    ]
  ),
  item(
    "2027-03-11",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Pigeonhole principle and inclusion-exclusion",
    "High",
    [
      "Apply basic and generalized Pigeonhole Principle (ceil(N/k)) to guarantee collisions/subsets",
      "Use Principle of Inclusion-Exclusion (PIE) for 3–4 overlapping sets",
      "Compute derangements D_n and Euler totient phi(n) via inclusion-exclusion",
    ]
  ),
  item(
    "2027-03-12",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Recurrence relations",
    "High",
    [
      "Solve linear homogeneous recurrence relations (distinct and repeated characteristic roots)",
      "Solve linear non-homogeneous recurrences using particular solution guesses",
      "Model combinatorial sequences (Fibonacci, derangements, bitstrings) as recurrences",
    ]
  ),
  item(
    "2027-03-13",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Generating functions",
    "High",
    [
      "Formulate Ordinary Generating Functions (OGFs) for constrained integer partitions and sums",
      "Extract coefficients using binomial series (1 - x)^(-n) and partial fractions",
      "Use Exponential Generating Functions (EGFs) for permutation counting problems",
    ]
  ),
  item(
    "2027-03-14",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Graph theory",
    "High",
    [
      "Apply Handshaking Lemma (sum of degrees = 2|E|) and Havel-Hakimi degree sequence test",
      "Identify isomorphism invariants, bipartite graphs (no odd cycles), and regular/complete graphs",
      "Count edges/subgraphs in K_n, K_{m,n}, Q_n (hypercube), and complements",
    ]
  ),
  item(
    "2027-03-15",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Trees, connectivity, Euler and Hamiltonian graphs",
    "High",
    [
      "Apply vertex/edge connectivity, cut-vertices, bridges, and Cayley's n^(n-2) spanning trees",
      "Check Eulerian circuit/trail conditions (even degrees / <= 2 odd vertices)",
      "Apply Dirac's and Ore's sufficient conditions for Hamiltonian graphs",
    ]
  ),
  item(
    "2027-03-16",
    "Discrete Mathematics",
    "Discrete Mathematics",
    ["Discrete Mathematics"],
    "Planarity, coloring and matching",
    "High",
    [
      "Apply Euler's planar formula (v - e + r = 2), edge bounds (e <= 3v-6, e <= 2v-4), and K5/K3,3",
      "Determine chromatic number, chromatic polynomial, and Brooks'/Four-Color bounds",
      "Solve Hall's Marriage Theorem matching and vertex cover / independent set relations",
    ]
  ),

  // TOC (Mar 17 – Mar 31)
  item(
    "2027-03-17",
    "Theory of Computation",
    "Theory of Computation",
    ["Theory of Computation"],
    "Strings, languages and grammars",
    "Low",
    [
      "Review alphabets, string concatenation, Kleene closure (*, +), and formal language operations",
      "Understand Chomsky Hierarchy (Type 0, 1, 2, 3 grammars and corresponding automata)",
      "Distinguish finite, infinite, countable, and uncountable language sets",
    ]
  ),
  item(
    "2027-03-18",
    "Theory of Computation",
    "Theory of Computation",
    ["Theory of Computation"],
    "DFA",
    "High",
    [
      "Design minimal DFAs for divisibility, substring/prefix/suffix, and parity conditions",
      "Apply Myhill-Nerode equivalence classes to compute exact minimum DFA states",
      "Execute Myhill-Nerode / table-filling DFA state minimization algorithm",
    ]
  ),
  item(
    "2027-03-19",
    "Theory of Computation",
    "Theory of Computation",
    ["Theory of Computation"],
    "NFA and epsilon-NFA",
    "High",
    [
      "Construct NFAs and epsilon-NFAs and trace acceptance via non-deterministic paths",
      "Compute epsilon-closure of state subsets accurately",
      "Compare Mealy and Moore finite-state machines with output (state count conversions)",
    ]
  ),
  item(
    "2027-03-20",
    "Theory of Computation",
    "Theory of Computation",
    ["Theory of Computation"],
    "NFA to DFA conversion",
    "High",
    [
      "Execute subset construction to convert NFA / epsilon-NFA into equivalent DFA",
      "Understand worst-case 2^n state blowup and identify reachable subset states",
      "Minimize the resulting DFA to verify language equivalence",
    ]
  ),
  item(
    "2027-03-21",
    "Theory of Computation",
    "Theory of Computation",
    ["Theory of Computation"],
    "Regular expressions",
    "High",
    [
      "Write and simplify regular expressions using algebraic identities and Arden's Theorem",
      "Convert DFA <-> Regular Expression using state elimination and Thompson's construction",
      "Identify whether two regular expressions denote identical languages",
    ]
  ),
  item(
    "2027-03-22",
    "Theory of Computation",
    "Theory of Computation",
    ["Theory of Computation"],
    "Regular languages and closure properties",
    "Medium",
    [
      "Memorize closure under union, intersection, complement, concatenation, Kleene*, reversal, homomorphism",
      "Solve language classification questions (when is union/subset of regular and non-regular regular?)",
      "Review decision problems for regular languages (emptiness, finiteness, equivalence)",
    ]
  ),
  item(
    "2027-03-23",
    "Theory of Computation",
    "Theory of Computation",
    ["Theory of Computation"],
    "Pumping lemma",
    "High",
    [
      "Apply Pumping Lemma for regular languages to disprove regularity (e.g., a^n b^n, prime lengths)",
      "Understand why Pumping Lemma is necessary but NOT sufficient for regularity",
      "Apply CFL Pumping Lemma (uv^i w x^i y) to identify non-context-free languages (a^n b^n c^n)",
    ]
  ),
  item(
    "2027-03-24",
    "Theory of Computation",
    "Theory of Computation",
    ["Theory of Computation"],
    "Context-free grammars",
    "High",
    [
      "Design CFGs for balanced parentheses, palindromes, a^n b^n, and unequal counts",
      "Identify language generated by a given CFG (and recognize DCFL vs CFL vs CSL)",
      "Check closure properties of CFLs and DCFLs (note intersection and complement differences!)",
    ]
  ),
  item(
    "2027-03-25",
    "Theory of Computation",
    "Theory of Computation",
    ["Theory of Computation"],
    "Parse trees, derivations and ambiguity",
    "High",
    [
      "Construct leftmost derivations, rightmost derivations, and parse trees",
      "Detect grammar ambiguity (two distinct parse trees) and remove ambiguity for expressions/if-else",
      "Understand inherently ambiguous CFLs",
    ]
  ),
  item(
    "2027-03-26",
    "Theory of Computation",
    "Theory of Computation",
    ["Theory of Computation"],
    "CFG simplification, CNF and GNF",
    "High",
    [
      "Eliminate useless symbols (non-generating/unreachable), epsilon-productions, and unit productions",
      "Convert simplified CFGs to Chomsky Normal Form (CNF: A -> BC | a) and trace derivation steps (2n - 1)",
      "Convert CFGs to Greibach Normal Form (GNF: A -> a alpha) and understand CYK O(n^3) parsing",
    ]
  ),
  item(
    "2027-03-27",
    "Theory of Computation",
    "Theory of Computation",
    ["Theory of Computation"],
    "PDA",
    "High",
    [
      "Design deterministic (DPDA) and non-deterministic Pushdown Automata (NPDA)",
      "Compare acceptance by final state vs empty stack",
      "Trace instantaneous descriptions (IDs) on sample strings like w c w^R vs w w^R",
    ]
  ),
  item(
    "2027-03-28",
    "Theory of Computation",
    "Theory of Computation",
    ["Theory of Computation"],
    "CFG-PDA equivalence",
    "Medium",
    [
      "Convert a CFG (or GNF) systematically into a single-state empty-stack NPDA",
      "Understand triple-state construction from PDA back to CFG",
      "Distinguish DCFL (DPDA) vs general CFL (NPDA) closure and decision properties",
    ]
  ),
  item(
    "2027-03-29",
    "Theory of Computation",
    "Theory of Computation",
    ["Theory of Computation"],
    "Turing machines",
    "Medium",
    [
      "Trace single-tape Turing Machine configurations and halting vs looping behavior",
      "Understand equivalence of multi-tape, non-deterministic TM, and Linear Bounded Automata (LBA)",
      "Contrast Recursive (decidable) vs Recursively Enumerable (RE / Turing-recognizable) languages",
    ]
  ),
  item(
    "2027-03-30",
    "Theory of Computation",
    "Theory of Computation",
    ["Theory of Computation"],
    "Decidability, reducibility and complexity",
    "Medium",
    [
      "Master decidability table across Regular, DCFL, CFL, CSL, Recursive, and RE languages",
      "Apply Rice's Theorem, Halting Problem reduction, and Post Correspondence Problem (PCP)",
      "Review P, NP, NP-Complete (SAT, 3-SAT, Clique, Vertex Cover, TSP), and NP-Hard relationships",
    ]
  ),
  item(
    "2027-03-31",
    "Discrete Mathematics + TOC",
    null,
    ["Discrete Mathematics", "Theory of Computation"],
    "Discrete Mathematics + TOC mock test",
    "High",
    [
      "Attempt a full 45–50 question combined Discrete Math + TOC mock test",
      "Audit accuracy on logic, combinatorics, graph theory, DFA/RE, CNF, and decidability",
      "Log mistakes and create targeted revision dates for tricky proofs/tables",
    ],
    true
  ),

  // ==========================================
  // APRIL 2027 — COMPILER + COA + REMAINING SUBJECTS
  // ==========================================
  item(
    "2027-04-01",
    "Compiler Design",
    "Compiler Design",
    ["Compiler Design"],
    "Compiler phases and lexical analysis",
    "Low",
    [
      "Trace all 6 compiler phases (lexical, syntax, semantic, ICG, optimizer, target codegen)",
      "Count tokens in C/code snippets and understand lexemes, patterns, and input buffering",
      "Compare single-pass vs multi-pass compilers and bootstrapping",
    ]
  ),
  item(
    "2027-04-02",
    "Compiler Design",
    "Compiler Design",
    ["Compiler Design"],
    "Regular expressions and automata",
    "Medium",
    [
      "Apply regular definitions for identifiers, constants, and longest-match disambiguation",
      "Trace Thompson's NFA construction and direct RE-to-DFA (firstpos, lastpos, followpos)",
      "Understand Lex/Flex conflict resolution rules",
    ]
  ),
  item(
    "2027-04-03",
    "Compiler Design",
    "Compiler Design",
    ["Compiler Design"],
    "FIRST and FOLLOW",
    "High",
    [
      "Eliminate left recursion (immediate and indirect) and perform left factoring",
      "Compute FIRST(X) and FOLLOW(A) sets systematically including epsilon propagation",
      "Verify LL(1) disjointness conditions using FIRST and FOLLOW",
    ]
  ),
  item(
    "2027-04-04",
    "Compiler Design",
    "Compiler Design",
    ["Compiler Design"],
    "LL(1) parsing",
    "High",
    [
      "Construct predictive LL(1) parsing tables and identify conflicting entries",
      "Trace stack-driven top-down LL(1) parsing moves and recursive descent limitations",
      "Identify why ambiguous or left-recursive grammars cannot be LL(1)",
    ]
  ),
  item(
    "2027-04-05",
    "Compiler Design",
    "Compiler Design",
    ["Compiler Design"],
    "Shift-reduce and LR parsing",
    "High",
    [
      "Identify handles, viable prefixes, and shift/reduce/accept/error moves",
      "Resolve shift-reduce and reduce-reduce conflicts in operator-precedence/LR parsers",
      "Understand LR(0) automaton items, closure(), and goto() transitions",
    ]
  ),
  item(
    "2027-04-06",
    "Compiler Design",
    "Compiler Design",
    ["Compiler Design"],
    "SLR, CLR and LALR",
    "High",
    [
      "Construct LR(0)/SLR(1), CLR(1), and LALR(1) item sets and parsing tables",
      "Master hierarchy: LL(1) vs LR(0) vs SLR(1) vs LALR(1) vs LR(1)",
      "Understand how merging LR(1) cores creates LALR(1) without new S/R conflicts (only possible R/R)",
    ]
  ),
  item(
    "2027-04-07",
    "Compiler Design",
    "Compiler Design",
    ["Compiler Design"],
    "Syntax-directed translation",
    "Medium",
    [
      "Compare S-attributed vs L-attributed Syntax-Directed Definitions (SDDs)",
      "Evaluate synthesized vs inherited attributes on annotated parse trees",
      "Trace SDT semantic actions during bottom-up and top-down parsing",
    ]
  ),
  item(
    "2027-04-08",
    "Compiler Design",
    "Compiler Design",
    ["Compiler Design"],
    "Intermediate code and three-address code",
    "High",
    [
      "Translate expressions, arrays, loops, and short-circuit booleans into Three-Address Code (TAC)",
      "Compare Quadruples, Triples, Indirect Triples, and DAG representations",
      "Convert expressions into Static Single Assignment (SSA) form and count minimum temporaries",
    ]
  ),
  item(
    "2027-04-09",
    "Compiler Design",
    "Compiler Design",
    ["Compiler Design"],
    "Code optimization and code generation",
    "Medium",
    [
      "Construct basic blocks and Control Flow Graphs (CFGs) and find leaders",
      "Apply peephole, local, and loop optimizations (constant folding, dead-code elimination, strength reduction, code motion)",
      "Analyze live-variable analysis, interference graphs, and Sethi-Ullman register allocation",
    ]
  ),

  // Computer Organization and Architecture (Apr 10 – Apr 19)
  item(
    "2027-04-10",
    "Computer Organization and Architecture",
    "Computer Organization and Architecture",
    ["Computer Organization and Architecture"],
    "Number systems and binary arithmetic",
    "High",
    [
      "Convert across binary, octal, decimal, hex, BCD, Gray, and Excess-3 codes",
      "Perform 1's/2's complement subtraction, overflow detection, and Booth's multiplication",
      "Decode and encode IEEE-754 single (32-bit) and double (64-bit) floating-point numbers",
    ]
  ),
  item(
    "2027-04-11",
    "Computer Organization and Architecture",
    "Computer Organization and Architecture",
    ["Computer Organization and Architecture"],
    "Boolean algebra and combinational circuits",
    "Medium",
    [
      "Minimize 3- and 4-variable Boolean expressions using K-maps with don't-care conditions",
      "Analyze MUX, DEMUX, encoders, decoders, half/full adders, and carry-lookahead adders",
      "Implement arbitrary Boolean functions using NAND/NOR universal gates or MUXes",
    ]
  ),
  item(
    "2027-04-12",
    "Computer Organization and Architecture",
    "Computer Organization and Architecture",
    ["Computer Organization and Architecture"],
    "Sequential circuits, registers and counters",
    "Medium",
    [
      "Master SR, JK, D, and T flip-flop characteristic and excitation tables",
      "Analyze synchronous vs ripple counters (mod-N counters, ring/Johnson counters)",
      "Trace shift register serial/parallel operations and setup/hold timing",
    ]
  ),
  item(
    "2027-04-13",
    "Computer Organization and Architecture",
    "Computer Organization and Architecture",
    ["Computer Organization and Architecture"],
    "CPU, instruction formats and addressing modes",
    "Medium",
    [
      "Solve opcode/operand bit-allocation problems for 0-, 1-, 2-, and 3-address instructions",
      "Calculate effective addresses for immediate, direct, indirect, indexed, PC-relative, and auto-inc modes",
      "Contrast RISC vs CISC design philosophies and register file organization",
    ]
  ),
  item(
    "2027-04-14",
    "Computer Organization and Architecture",
    "Computer Organization and Architecture",
    ["Computer Organization and Architecture"],
    "Instruction cycle and pipelining",
    "High",
    [
      "Compare hardwired vs microprogrammed control units (horizontal vs vertical microinstructions)",
      "Calculate pipeline clock cycle, latency, throughput, and speedup S = (k + n - 1) vs k*n",
      "Solve non-uniform stage delay and latch-overhead pipeline numericals",
    ]
  ),
  item(
    "2027-04-15",
    "Computer Organization and Architecture",
    "Computer Organization and Architecture",
    ["Computer Organization and Architecture"],
    "Pipeline hazards",
    "High",
    [
      "Identify structural, data (RAW, WAR, WAW), and control hazards in instruction streams",
      "Calculate stall cycles and CPI with and without operand forwarding",
      "Compute branch penalty impact with static/dynamic branch prediction",
    ]
  ),
  item(
    "2027-04-16",
    "Computer Organization and Architecture",
    "Computer Organization and Architecture",
    ["Computer Organization and Architecture"],
    "Cache mapping",
    "High",
    [
      "Break physical addresses into Tag, Index/Set, and Block Offset bits for Direct, Fully, and K-way Set Associative caches",
      "Calculate total tag directory size (including valid and dirty bits)",
      "Trace cache hit/miss sequences under LRU and FIFO replacement policies",
    ]
  ),
  item(
    "2027-04-17",
    "Computer Organization and Architecture",
    "Computer Organization and Architecture",
    ["Computer Organization and Architecture"],
    "Memory hierarchy",
    "High",
    [
      "Compute Average Memory Access Time (AMAT) for multi-level hierarchical vs simultaneous lookup caches",
      "Contrast write-through vs write-back, write-allocate vs no-write-allocate policies",
      "Calculate memory chip counts, decoder requirements, and RAM/ROM interleaving bandwidth",
    ]
  ),
  item(
    "2027-04-18",
    "Computer Organization and Architecture",
    "Computer Organization and Architecture",
    ["Computer Organization and Architecture"],
    "I/O, DMA and interrupts",
    "Medium",
    [
      "Compare Programmed I/O, Interrupt-driven I/O, and Direct Memory Access (DMA)",
      "Compute CPU overhead during cycle-stealing vs burst-mode DMA transfers",
      "Understand daisy chaining, vectored interrupts, and memory-mapped vs isolated I/O",
    ]
  ),
  item(
    "2027-04-19",
    "Computer Organization and Architecture",
    "Computer Organization and Architecture",
    ["Computer Organization and Architecture"],
    "Parallel architecture and Flynn's taxonomy",
    "Low",
    [
      "Classify SISD, SIMD, MISD, and MIMD architectures with real examples",
      "Understand cache coherence (MESI protocol, snooping vs directory) and UMA vs NUMA",
      "Apply Amdahl's law and Gustafson's law for multi-core parallel speedup",
    ]
  ),

  // Remaining Subjects (Apr 20 – Apr 30)
  item(
    "2027-04-20",
    "Software Engineering",
    "Software Engineering",
    ["Software Engineering"],
    "Software engineering, SDLC and process models",
    "Low",
    [
      "Compare Waterfall, Incremental, Spiral, Prototyping, RAD, V-Model, and Agile/Scrum",
      "Distinguish functional vs non-functional requirements and SRS IEEE-830 qualities",
      "Review cohesion (functional highest -> coincidental lowest) and coupling hierarchy",
    ]
  ),
  item(
    "2027-04-21",
    "Software Engineering",
    "Software Engineering",
    ["Software Engineering"],
    "Software metrics, testing, reliability, COCOMO and cyclomatic complexity",
    "High",
    [
      "Calculate Basic & Intermediate COCOMO effort, development time, and Function Point (FP) counts",
      "Compute McCabe's Cyclomatic Complexity V(G) = E - N + 2 = P + 1 = Regions",
      "Compare black-box vs white-box testing, Halstead metrics, and MTTF/MTTR availability",
    ]
  ),
  item(
    "2027-04-22",
    "Programming Languages",
    "Programming Languages",
    ["Programming Languages"],
    "Programming paradigms, syntax and semantics",
    "Low",
    [
      "Compare imperative, object-oriented, functional (lambda calculus/closures), and logic (Prolog) paradigms",
      "Understand BNF/EBNF syntax descriptions vs operational/denotational/axiomatic semantics",
      "Review OOPS pillars: polymorphism, dynamic dispatch, virtual tables, and inheritance semantics",
    ]
  ),
  item(
    "2027-04-23",
    "Programming Languages",
    "Programming Languages",
    ["Programming Languages"],
    "Type systems, parameter passing and runtime",
    "Medium",
    [
      "Trace output differences across Call-by-Value, Call-by-Reference, Call-by-Value-Result, and Call-by-Name",
      "Compare static vs dynamic scoping (with nested functions) and static vs dynamic typing",
      "Understand activation records, stack frames, heap allocation, and garbage collection algorithms",
    ]
  ),
  item(
    "2027-04-24",
    "Artificial Intelligence",
    "Artificial Intelligence",
    ["Artificial Intelligence"],
    "AI search: BFS, DFS and A*",
    "High",
    [
      "Compare completeness, optimality, time, and space of BFS, DFS, DLS, IDS, and UCS",
      "Trace Best-First Search and A* algorithm f(n) = g(n) + h(n) with admissible & consistent heuristics",
      "Execute Minimax and Alpha-Beta pruning on game trees to count pruned nodes",
    ]
  ),
  item(
    "2027-04-25",
    "Artificial Intelligence",
    "Artificial Intelligence",
    ["Artificial Intelligence"],
    "Knowledge representation, logic and expert systems",
    "Medium",
    [
      "Convert FOPL formulas to Clausal Form (Skolemization) and perform Resolution refutation",
      "Review semantic networks, frames, conceptual dependency, and forward vs backward chaining",
      "Understand certainty factors, fuzzy logic membership operations, and NLP parsing basics",
    ]
  ),
  item(
    "2027-04-26",
    "Artificial Intelligence",
    "Artificial Intelligence",
    ["Artificial Intelligence"],
    "ML fundamentals, decision trees, Bayesian methods and entropy",
    "High",
    [
      "Calculate Shannon Entropy H(S) and Information Gain IG(S, A) for ID3 decision trees",
      "Apply Bayes' Theorem and Naive Bayes conditional independence on classification datasets",
      "Review supervised vs unsupervised learning, ANN perceptron/backprop, confusion matrix & F1",
    ]
  ),
  item(
    "2027-04-27",
    "Computer Graphics",
    "Computer Graphics",
    ["Computer Graphics"],
    "Computer graphics: transformations, clipping and projections",
    "High",
    [
      "Compute 2D/3D homogeneous transformation matrices (translation, rotation, scaling, reflection, shear)",
      "Trace DDA/Bresenham line algorithms and Cohen-Sutherland outcode region line clipping",
      "Compare Sutherland-Hodgman polygon clipping, Bezier/B-spline curves, and parallel vs perspective projection",
    ]
  ),
  item(
    "2027-04-28",
    "DBMS + OS + CN",
    null,
    ["DBMS", "Operating Systems", "Computer Networks"],
    "DBMS + OS + CN revision/mock",
    "High",
    [
      "Review error-notebook notes for DBMS, OS, and Computer Networks",
      "Attempt a 50-question mixed revision mock across core systems subjects",
      "Drill weak numerical formulas (normalization, Banker's, paging, subnetting, CRC)",
    ],
    true
  ),
  item(
    "2027-04-29",
    "DSA + Discrete Math + TOC",
    null,
    ["Data Structures and Algorithms", "Discrete Mathematics", "Theory of Computation"],
    "DSA + Discrete Mathematics + TOC revision/mock",
    "High",
    [
      "Review error-notebook notes for DSA, Discrete Math, and TOC",
      "Attempt a 50-question mixed revision mock across theory & algorithms",
      "Reinforce recurrences, combinatorics, graph theory, DFA minimization, and CNF/PDA rules",
    ],
    true
  ),
  item(
    "2027-04-30",
    "Compiler + COA + Remaining",
    null,
    [
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Compiler + COA + remaining subjects mock",
    "High",
    [
      "Attempt a 50-question comprehensive mock across Compiler, COA, SE, PL, AI, and Graphics",
      "Review overall 120-day syllabus completion and weak-topic hotspots",
      "Transition May 2027 plan into full-length Paper 1 + Paper 2 mock testing & revision cycles",
    ],
    true
  ),

  // ==========================================
  // MAY 2027 — SUBJECT REVISION + MIXED MOCKS
  // ==========================================
  // May 1–8: DBMS and OS revision
  item(
    "2027-05-01",
    "DBMS Revision",
    null,
    ["DBMS"],
    "DBMS revision: Data models, ER conversion & keys",
    "High",
    [
      "Revise three-schema architecture, data independence, and ER-to-table conversion rules",
      "Practice superkey, candidate key, and referential integrity PYQs",
      "Mark remaining key-identification traps in the error notebook",
    ],
    true,
    25
  ),
  item(
    "2027-05-02",
    "DBMS Revision",
    null,
    ["DBMS"],
    "DBMS revision: Relational algebra, calculus & SQL",
    "High",
    [
      "Revise selection, projection, joins, division operator, and TRC/DRC safety",
      "Solve nested SQL, GROUP BY, HAVING, and NULL three-valued logic output PYQs",
      "Verify query equivalence edge cases under time pressure",
    ],
    true,
    30
  ),
  item(
    "2027-05-03",
    "DBMS Revision",
    null,
    ["DBMS"],
    "DBMS revision: Functional dependencies & normalization",
    "High",
    [
      "Drill attribute closures X+, minimal cover, and equivalence of FD sets",
      "Practice 1NF, 2NF, 3NF, BCNF, 4NF, and 5NF classification questions",
      "Verify lossless join and dependency preservation on multi-table decompositions",
    ],
    true,
    30
  ),
  item(
    "2027-05-04",
    "DBMS Revision",
    null,
    ["DBMS"],
    "DBMS revision: Mixed PYQ drill & error notebook",
    "High",
    [
      "Complete a timed mixed DBMS Paper 2 PYQ practice block",
      "Audit wrong answers and update DBMS error notebook formulas",
      "Flag weak DBMS subtopics for a second revision pass",
    ],
    true,
    35
  ),
  item(
    "2027-05-05",
    "OS Revision",
    null,
    ["Operating Systems"],
    "OS revision: Processes, threads & CPU scheduling",
    "High",
    [
      "Revise process states, PCB, fork() process counts, and user vs kernel threads",
      "Practice numericals on FCFS, SJF/SRTF, Priority, Round Robin, and MLQ",
      "Check edge cases in preemptive arrival-time Gantt charts",
    ],
    true,
    30
  ),
  item(
    "2027-05-06",
    "OS Revision",
    null,
    ["Operating Systems"],
    "OS revision: Synchronization, semaphores & deadlocks",
    "High",
    [
      "Revise Peterson's solution, binary/counting semaphores, and classical sync problems",
      "Drill Banker's safety algorithm, RAG cycle/knot detection, and minimum resource bounds",
      "Record semaphore P/V race-condition mistakes in the error notebook",
    ],
    true,
    30
  ),
  item(
    "2027-05-07",
    "OS Revision",
    null,
    ["Operating Systems"],
    "OS revision: Paging, virtual memory & disk scheduling",
    "High",
    [
      "Practice page table size, multi-level paging, and TLB Effective Access Time numericals",
      "Drill FIFO, Optimal, LRU page fault counts, Belady's anomaly, and disk seek schedules",
      "Review inode direct/indirect block max file size calculations",
    ],
    true,
    30
  ),
  item(
    "2027-05-08",
    "DBMS + OS Revision",
    null,
    ["DBMS", "Operating Systems"],
    "DBMS + OS combined revision & timed CS mock",
    "High",
    [
      "Attempt a timed 50-question DBMS + Operating Systems Computer Science mock",
      "Analyze accuracy across SQL, normalization, scheduling, Banker's, and paging",
      "Log weak DBMS/OS topics into Revision Manager for June follow-up",
    ],
    true,
    50
  ),

  // May 9–15: CN and DSA revision
  item(
    "2027-05-09",
    "CN Revision",
    null,
    ["Computer Networks"],
    "CN revision: OSI/TCP-IP, physical layer & delays",
    "High",
    [
      "Revise network topologies, OSI vs TCP/IP PDUs, and Nyquist/Shannon capacity",
      "Drill transmission delay, propagation delay, BDP, and multi-hop throughput numericals",
      "Check line coding and multiplexing concepts from PYQs",
    ],
    true,
    25
  ),
  item(
    "2027-05-10",
    "CN Revision",
    null,
    ["Computer Networks"],
    "CN revision: Error control, MAC & sliding window",
    "High",
    [
      "Practice parity, internet checksum, CRC polynomial division, and Hamming code parity bits",
      "Drill Pure/Slotted ALOHA, CSMA/CD minimum frame size, and backoff timing",
      "Solve Stop-and-Wait, Go-Back-N, and Selective Repeat utilization & sequence space problems",
    ],
    true,
    30
  ),
  item(
    "2027-05-11",
    "CN Revision",
    null,
    ["Computer Networks"],
    "CN revision: IP subnetting, CIDR, routing & TCP",
    "High",
    [
      "Practice FLSM/VLSM subnetting, broadcast/host ranges, IPv4 fragmentation, and CIDR",
      "Revise Bellman-Ford vs Dijkstra routing, TCP 3-way handshake, cwnd, and DNS/HTTP",
      "Update CN error notebook for CIDR longest-prefix and TCP header traps",
    ],
    true,
    30
  ),
  item(
    "2027-05-12",
    "DSA Revision",
    null,
    ["Data Structures and Algorithms"],
    "DSA revision: Arrays, stacks, queues & expressions",
    "High",
    [
      "Revise row/column-major array address formulas and linked-list pointer complexities",
      "Practice Catalan stack permutations and circular queue boundary conditions",
      "Drill infix-to-postfix/prefix conversion and stack expression evaluation",
    ],
    true,
    25
  ),
  item(
    "2027-05-13",
    "DSA Revision",
    null,
    ["Data Structures and Algorithms"],
    "DSA revision: Trees, BST, AVL, heaps & B/B+ trees",
    "High",
    [
      "Practice reconstructing binary trees from traversals and leaf/node formulas",
      "Drill BST deletion, AVL LL/RR/LR/RL rotations, and min-heap/max-heap Build-Heap",
      "Solve B-tree/B+ tree order, node splitting, and block-capacity numericals",
    ],
    true,
    30
  ),
  item(
    "2027-05-14",
    "DSA Revision",
    null,
    ["Data Structures and Algorithms"],
    "DSA revision: Graphs, sorting, Master Theorem & DP",
    "High",
    [
      "Revise BFS/DFS edge types, Prim/Kruskal MST, Dijkstra, Bellman-Ford, and Floyd-Warshall",
      "Compare sorting best/average/worst complexities, stability, and hashing collision resolution",
      "Drill Master Theorem recurrences, Greedy choices, and DP recurrence tables",
    ],
    true,
    30
  ),
  item(
    "2027-05-15",
    "CN + DSA Revision",
    null,
    ["Computer Networks", "Data Structures and Algorithms"],
    "CN + DSA combined revision & timed CS mock",
    "High",
    [
      "Attempt a timed 50-question CN + DSA Computer Science Paper 2 mock",
      "Check speed and accuracy on subnetting, sliding window, complexity, MST, and DP",
      "Record missed formulas in the error notebook",
    ],
    true,
    50
  ),

  // May 16–21: Discrete Mathematics and TOC revision
  item(
    "2027-05-16",
    "Discrete Math Revision",
    null,
    ["Discrete Mathematics"],
    "Discrete Math revision: Propositional & predicate logic",
    "High",
    [
      "Revise truth tables, tautologies, logical equivalences, PDNF/PCNF, and NAND/NOR completeness",
      "Practice FOPL quantifier negations, nested quantifier order, and inference rules",
      "Solve past NET logic translation traps accurately",
    ],
    true,
    25
  ),
  item(
    "2027-05-17",
    "Discrete Math Revision",
    null,
    ["Discrete Mathematics"],
    "Discrete Math revision: Sets, relations, functions & lattices",
    "High",
    [
      "Drill relation property counting, equivalence classes, and Bell numbers",
      "Practice injective/surjective/onto function counts and composition properties",
      "Revise Hasse diagrams, posets, bounded/distributive lattices, and Boolean algebra",
    ],
    true,
    30
  ),
  item(
    "2027-05-18",
    "Discrete Math Revision",
    null,
    ["Discrete Mathematics"],
    "Discrete Math revision: Combinatorics, recurrences & graphs",
    "High",
    [
      "Practice Pigeonhole Principle, inclusion-exclusion, derangements, and generating functions",
      "Solve linear homogeneous/non-homogeneous recurrence relations",
      "Drill Handshaking Lemma, planar graphs (v-e+r=2), Euler/Hamiltonian, and graph coloring",
    ],
    true,
    30
  ),
  item(
    "2027-05-19",
    "TOC Revision",
    null,
    ["Theory of Computation"],
    "TOC revision: DFA, NFA, RegEx & Pumping Lemma",
    "High",
    [
      "Revise Chomsky hierarchy, minimal DFA state counting (Myhill-Nerode), and NFA-to-DFA",
      "Practice Arden's theorem, state elimination, and regular language closure rules",
      "Review regular & CFL Pumping Lemma disproof patterns",
    ],
    true,
    30
  ),
  item(
    "2027-05-20",
    "TOC Revision",
    null,
    ["Theory of Computation"],
    "TOC revision: CFGs, ambiguity, CNF/GNF & PDA",
    "High",
    [
      "Drill leftmost/rightmost derivations, ambiguous grammars, and CFG simplification",
      "Practice CNF/GNF conversion, CNF 2n-1 derivation steps, and CYK complexity",
      "Compare DPDA vs NPDA acceptance and DCFL vs CFL closure differences",
    ],
    true,
    30
  ),
  item(
    "2027-05-21",
    "Discrete + TOC Revision",
    null,
    ["Discrete Mathematics", "Theory of Computation"],
    "TOC decidability & Discrete Math + TOC timed mock",
    "High",
    [
      "Revise Turing machines, Rice's theorem, PCP, decidability tables, and P/NP reductions",
      "Attempt a timed 50-question Discrete Mathematics + TOC Paper 2 mock test",
      "Log recurring theory mistakes in the error notebook",
    ],
    true,
    50
  ),

  // May 22–26: Compiler Design and COA revision
  item(
    "2027-05-22",
    "Compiler Revision",
    null,
    ["Compiler Design"],
    "Compiler revision: Lexical analysis, FIRST/FOLLOW & LL(1)",
    "High",
    [
      "Revise compiler phases, token counting, and regular-definition lexical rules",
      "Practice left recursion elimination, left factoring, FIRST, and FOLLOW sets",
      "Construct LL(1) parsing tables and identify grammar conflicts",
    ],
    true,
    25
  ),
  item(
    "2027-05-23",
    "Compiler Revision",
    null,
    ["Compiler Design"],
    "Compiler revision: LR/SLR/CLR/LALR, SDT & TAC",
    "High",
    [
      "Drill LR(0), SLR(1), CLR(1), and LALR(1) item counts and S/R or R/R conflicts",
      "Revise S-attributed vs L-attributed SDTs and parse-tree attribute evaluation",
      "Practice Three-Address Code, quadruples/triples, DAGs, and basic block optimizations",
    ],
    true,
    30
  ),
  item(
    "2027-05-24",
    "COA Revision",
    null,
    ["Computer Organization and Architecture"],
    "COA revision: Binary arithmetic, logic circuits & CPU modes",
    "High",
    [
      "Practice 1's/2's complement overflow, Booth's multiplication, and IEEE-754 conversions",
      "Revise K-map simplification, combinational MUX/adders, and sequential flip-flops/counters",
      "Drill instruction encoding bit splits and addressing-mode effective address calculations",
    ],
    true,
    30
  ),
  item(
    "2027-05-25",
    "COA Revision",
    null,
    ["Computer Organization and Architecture"],
    "COA revision: Pipelining, hazards & cache memory",
    "High",
    [
      "Practice pipeline speedup, stage latch delay, and CPI with RAW/WAR/WAW hazards",
      "Drill Direct/Associative/Set-Associative cache Tag/Index/Offset bits and AMAT",
      "Revise I/O DMA modes, interrupts, and Flynn's taxonomy",
    ],
    true,
    30
  ),
  item(
    "2027-05-26",
    "Compiler + COA Revision",
    null,
    ["Compiler Design", "Computer Organization and Architecture"],
    "Compiler Design + COA combined revision & timed mock",
    "High",
    [
      "Attempt a timed 50-question Compiler Design + COA Paper 2 mock test",
      "Analyze mistakes across LR tables, TAC, pipelining, and cache hit-ratio numericals",
      "Schedule weak subtopics for early June final revision",
    ],
    true,
    50
  ),

  // May 27–31: Remaining subjects, mixed mock tests and error notebook
  item(
    "2027-05-27",
    "SE + PL Revision",
    null,
    ["Software Engineering", "Programming Languages"],
    "Remaining subjects revision: Software Engineering & Programming Languages",
    "High",
    [
      "Revise SDLC models, cohesion/coupling hierarchy, black-box vs white-box testing",
      "Practice COCOMO estimation, Function Points, and McCabe's Cyclomatic Complexity",
      "Drill Call-by-Value/Reference/Value-Result/Name, static vs dynamic scoping, and activation records",
    ],
    true,
    30
  ),
  item(
    "2027-05-28",
    "AI + Graphics Revision",
    null,
    ["Artificial Intelligence", "Computer Graphics"],
    "Remaining subjects revision: AI, ML & Computer Graphics",
    "High",
    [
      "Revise BFS/DFS/IDS/A*, Alpha-Beta pruning, FOPL Skolemization, and resolution",
      "Practice Shannon Entropy, Information Gain, Naive Bayes, and confusion matrix metrics",
      "Drill 2D/3D homogeneous transformation matrices, Cohen-Sutherland clipping, and projections",
    ],
    true,
    30
  ),
  item(
    "2027-05-29",
    "CS Paper 2 Mixed Mock",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
    ],
    "Mixed CS Paper 2 mock test #1 (Systems + Theory)",
    "High",
    [
      "Attempt a timed 50-question mixed Computer Science Paper 2 mock across Systems and Theory",
      "Record marks, accuracy, and weak subjects in Mock Tests",
      "Review every incorrect numerical step-by-step",
    ],
    true,
    50
  ),
  item(
    "2027-05-30",
    "CS Paper 2 Mixed Mock",
    null,
    [
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Mixed CS Paper 2 mock test #2 (Architecture + Core Remaining)",
    "High",
    [
      "Attempt a timed 50-question mixed CS Paper 2 mock covering Compiler, COA, SE, PL, AI, and Graphics",
      "Log weak subjects and missed formulas in Mock Tests",
      "Compare accuracy vs May 29 mixed mock",
    ],
    true,
    50
  ),
  item(
    "2027-05-31",
    "Error Notebook",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "May error notebook audit & pre-June formula consolidation",
    "High",
    [
      "Review every May error-notebook entry across all 12 CS subjects",
      "Consolidate high-frequency numerical formulas into one rapid-revision sheet",
      "Verify readiness for June's 3-per-week full-length CS Paper 2 mock schedule",
    ],
    true,
    30
  ),

  // ==========================================
  // JUNE 2027 — FINAL REVISION + 3 FULL CS MOCKS / WEEK
  // ==========================================
  // Week 1 (Jun 1 – Jun 6): 3 Full-Length CS Mocks (Jun 1, 3, 5)
  item(
    "2027-06-01",
    "Full CS Paper 2 Mock",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Full-length CS Paper 2 mock test #1 (100 questions)",
    "High",
    [
      "Attempt a complete 100-question Computer Science Paper 2 mock in strict exam conditions",
      "Track time split between conceptual MCQs and multi-step numericals",
      "Record score, accuracy, and weak subjects in Mock Tests",
    ],
    true,
    100
  ),
  item(
    "2027-06-02",
    "Mock Analysis + DBMS/OS",
    null,
    ["DBMS", "Operating Systems"],
    "Mock #1 analysis + final DBMS & OS subject-wise revision",
    "High",
    [
      "Analyze every wrong and guessed question from Mock #1 and log errors",
      "Complete final high-yield revision of DBMS (SQL, BCNF, RA) and OS (scheduling, Banker's, paging)",
      "Drill 25 targeted numericals in weakest DBMS/OS areas",
    ],
    true,
    25
  ),
  item(
    "2027-06-03",
    "Full CS Paper 2 Mock",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Full-length CS Paper 2 mock test #2 (100 questions)",
    "High",
    [
      "Attempt the second weekly 100-question Computer Science Paper 2 mock",
      "Focus on eliminating silly reading errors on assertion/statement questions",
      "Log score, accuracy, and weak subjects in Mock Tests",
    ],
    true,
    100
  ),
  item(
    "2027-06-04",
    "Mock Analysis + CN/DSA",
    null,
    ["Computer Networks", "Data Structures and Algorithms"],
    "Mock #2 analysis + final CN & DSA subject-wise revision",
    "High",
    [
      "Perform full error breakdown of Mock #2 and update error notebook",
      "Complete final subject-wise revision of CN (subnetting, sliding window, CRC) and DSA (trees, graphs, DP)",
      "Practice timed CN and DSA numerical drills",
    ],
    true,
    25
  ),
  item(
    "2027-06-05",
    "Full CS Paper 2 Mock",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Full-length CS Paper 2 mock test #3 (100 questions)",
    "High",
    [
      "Attempt the third weekly 100-question Computer Science Paper 2 mock",
      "Benchmark accuracy vs Mock #1 and Mock #2",
      "Record weak subjects and flag topics for second revision",
    ],
    true,
    100
  ),
  item(
    "2027-06-06",
    "Weak-Topic & Error Notebook",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
    ],
    "Week 1 mock analysis, weak-topic revision & error notebook",
    "High",
    [
      "Analyze Mock #3 mistakes and merge Week 1 errors into the error notebook",
      "Run targeted weak-topic revision on lowest-accuracy Week 1 subjects",
      "Complete second-revision checkoffs in Revision Manager",
    ],
    true,
    25
  ),

  // Week 2 (Jun 7 – Jun 13): 3 Full-Length CS Mocks (Jun 7, 9, 11)
  item(
    "2027-06-07",
    "Full CS Paper 2 Mock",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Full-length CS Paper 2 mock test #4 (100 questions)",
    "High",
    [
      "Attempt Week 2 first full-length 100-question CS Paper 2 mock",
      "Maintain strict question-skipping discipline on lengthy numericals",
      "Log marks, accuracy, and weak subjects in Mock Tests",
    ],
    true,
    100
  ),
  item(
    "2027-06-08",
    "Mock Analysis + Discrete/TOC",
    null,
    ["Discrete Mathematics", "Theory of Computation"],
    "Mock #4 analysis + final Discrete Math & TOC subject-wise revision",
    "High",
    [
      "Analyze Mock #4 mistakes and update error notebook",
      "Complete final revision of Discrete Math (logic, posets, combinatorics, graphs) and TOC (DFA, CNF, PDA, decidability)",
      "Drill 25 high-yield Discrete Math & TOC numericals",
    ],
    true,
    25
  ),
  item(
    "2027-06-09",
    "Full CS Paper 2 Mock",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Full-length CS Paper 2 mock test #5 (100 questions)",
    "High",
    [
      "Attempt Week 2 second full-length 100-question CS Paper 2 mock",
      "Monitor accuracy across match-the-following and assertion/reason items",
      "Record score and weak subjects in Mock Tests",
    ],
    true,
    100
  ),
  item(
    "2027-06-10",
    "Mock Analysis + Compiler/COA",
    null,
    ["Compiler Design", "Computer Organization and Architecture"],
    "Mock #5 analysis + final Compiler & COA subject-wise revision",
    "High",
    [
      "Review every Mock #5 error and update error notebook entries",
      "Complete final subject-wise revision of Compiler (FIRST/FOLLOW, LL(1)/LR, TAC) and COA (pipelining, cache, IEEE-754)",
      "Drill Compiler and COA numerical practice sets",
    ],
    true,
    25
  ),
  item(
    "2027-06-11",
    "Full CS Paper 2 Mock",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Full-length CS Paper 2 mock test #6 (100 questions)",
    "High",
    [
      "Attempt Week 2 third full-length 100-question CS Paper 2 mock",
      "Compare score trend across Mocks #1–#6",
      "Tag recurring weak subjects for weekend revision",
    ],
    true,
    100
  ),
  item(
    "2027-06-12",
    "Mock Analysis + Remaining",
    null,
    [
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Mock #6 analysis + final SE, PL, AI & Graphics revision",
    "High",
    [
      "Analyze Mock #6 mistakes and log recurring conceptual gaps",
      "Complete final subject-wise revision of SE (COCOMO, cyclomatic complexity), PL, AI (A*, entropy), and Computer Graphics",
      "Practice numericals from these four scoring subjects",
    ],
    true,
    25
  ),
  item(
    "2027-06-13",
    "Numerical + Error Notebook",
    null,
    [
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
    ],
    "Week 2 numerical practice & error notebook consolidation",
    "High",
    [
      "Drill all Numerical Tracker topics still marked Not Started or Practicing",
      "Review Week 2 error notebook entries thoroughly",
      "Update 2nd-revision completion status for weak subjects",
    ],
    true,
    30
  ),

  // Week 3 (Jun 14 – Jun 20): 3 Full-Length CS Mocks (Jun 14, 16, 18)
  item(
    "2027-06-14",
    "Full CS Paper 2 Mock",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Full-length CS Paper 2 mock test #7 (100 questions)",
    "High",
    [
      "Attempt Week 3 first full-length 100-question CS Paper 2 mock",
      "Aim for high first-pass accuracy on direct concept questions",
      "Record score, accuracy, and weak subjects in Mock Tests",
    ],
    true,
    100
  ),
  item(
    "2027-06-15",
    "Mock Analysis + Systems Numericals",
    null,
    ["DBMS", "Operating Systems", "Computer Networks", "Computer Organization and Architecture"],
    "Mock #7 analysis & systems numerical practice",
    "High",
    [
      "Analyze Mock #7 mistakes and note speed bottlenecks",
      "Practice high-yield numericals across DBMS, OS, CN, and COA",
      "Revise weak topics surfaced in Mock #7",
    ],
    true,
    30
  ),
  item(
    "2027-06-16",
    "Full CS Paper 2 Mock",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Full-length CS Paper 2 mock test #8 (100 questions)",
    "High",
    [
      "Attempt Week 3 second full-length 100-question CS Paper 2 mock",
      "Test second-pass numerical triage strategy",
      "Log marks, accuracy, and weak subjects",
    ],
    true,
    100
  ),
  item(
    "2027-06-17",
    "Mock Analysis + Theory Numericals",
    null,
    ["Data Structures and Algorithms", "Discrete Mathematics", "Theory of Computation", "Compiler Design"],
    "Mock #8 analysis & theory/algorithm numerical practice",
    "High",
    [
      "Analyze Mock #8 errors and update error notebook",
      "Drill numericals across DSA, Discrete Math, TOC, and Compiler Design",
      "Complete pending second revisions for flagged theory topics",
    ],
    true,
    30
  ),
  item(
    "2027-06-18",
    "Full CS Paper 2 Mock",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Full-length CS Paper 2 mock test #9 (100 questions)",
    "High",
    [
      "Attempt Week 3 third full-length 100-question CS Paper 2 mock",
      "Check consistency of score and accuracy against JRF target",
      "Log results and weak subjects in Mock Tests",
    ],
    true,
    100
  ),
  item(
    "2027-06-19",
    "Mock Analysis + Weak Topics",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
    ],
    "Mock #9 analysis & weak-topic revision cycle",
    "High",
    [
      "Perform thorough Mock #9 question-by-question error review",
      "Revisit the lowest-scoring topics identified by Mock Tests and PYQ logs",
      "Drill missed PYQ patterns without skipping steps",
    ],
    true,
    25
  ),
  item(
    "2027-06-20",
    "Error Notebook",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Week 3 error notebook & formula sheet audit",
    "High",
    [
      "Read through complete error notebook across all 12 CS subjects",
      "Verify all formulas for scheduling, subnetting, cache, B-tree, and COCOMO",
      "Clear overdue revisions in Revision Manager",
    ],
    true,
    20
  ),

  // Week 4 (Jun 21 – Jun 27): 3 Full-Length CS Mocks (Jun 21, 23, 25)
  item(
    "2027-06-21",
    "Full CS Paper 2 Mock",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Full-length CS Paper 2 mock test #10 (100 questions)",
    "High",
    [
      "Attempt Week 4 first full-length 100-question CS Paper 2 mock",
      "Maintain steady pacing across all 100 Computer Science questions",
      "Log score, accuracy, and weak subjects",
    ],
    true,
    100
  ),
  item(
    "2027-06-22",
    "Mock Analysis + Rapid Revision",
    null,
    ["DBMS", "Operating Systems", "Computer Networks", "Data Structures and Algorithms", "Compiler Design", "Computer Organization and Architecture"],
    "Mock #10 analysis & weak-subject rapid revision (Part 1)",
    "High",
    [
      "Analyze Mock #10 mistakes and record remaining traps in error notebook",
      "Rapid-revise weak topics across Systems, DSA, Compiler, and COA",
      "Drill 20–25 targeted numericals in low-accuracy areas",
    ],
    true,
    25
  ),
  item(
    "2027-06-23",
    "Full CS Paper 2 Mock",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Full-length CS Paper 2 mock test #11 (100 questions)",
    "High",
    [
      "Attempt Week 4 second full-length 100-question CS Paper 2 mock",
      "Verify high accuracy on familiar PYQ concepts",
      "Update Mock Tests tracker with score and weak subjects",
    ],
    true,
    100
  ),
  item(
    "2027-06-24",
    "Mock Analysis + Rapid Revision",
    null,
    ["Discrete Mathematics", "Theory of Computation", "Software Engineering", "Programming Languages", "Artificial Intelligence", "Computer Graphics"],
    "Mock #11 analysis & weak-subject rapid revision (Part 2)",
    "High",
    [
      "Analyze Mock #11 mistakes and check error notebook patterns",
      "Rapid-revise weak topics across Discrete Math, TOC, SE, PL, AI, and Graphics",
      "Drill final numerical edge cases (graphs, CNF/PDA, A*, entropy, transforms)",
    ],
    true,
    25
  ),
  item(
    "2027-06-25",
    "Full CS Paper 2 Mock",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Full-length CS Paper 2 mock test #12 (100 questions)",
    "High",
    [
      "Attempt Week 4 third full-length 100-question CS Paper 2 mock",
      "Validate exam-day composure and calculation speed",
      "Record score and weak subjects in Mock Tests",
    ],
    true,
    100
  ),
  item(
    "2027-06-26",
    "Mock Analysis + Error Notebook",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Mock #12 analysis, numerical formulas & error notebook pass",
    "High",
    [
      "Review Mock #12 mistakes and finalize error-notebook highlights",
      "Practice short numerical check-sums across weak topics",
      "Verify all critical Revision Manager items are resolved",
    ],
    true,
    20
  ),
  item(
    "2027-06-27",
    "Final Revision",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Complete CS Paper 2 rapid formula & theorem revision",
    "High",
    [
      "Run a crisp rapid pass over formulas, complexity tables, and decidability charts",
      "Avoid new unstudied material; consolidate high-confidence scoring areas",
      "Review final revision notes across all 12 subjects",
    ],
    true,
    20
  ),

  // Final Stretch (Jun 28 – Jun 30)
  item(
    "2027-06-28",
    "Final CS Paper 2 Mock",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Final full-length CS Paper 2 mock test #13 & pacing check",
    "High",
    [
      "Attempt final full-length 100-question CS Paper 2 dress-rehearsal mock",
      "Confirm smooth pacing and calm accuracy without rushing",
      "Log final mock score and quick error takeaways",
    ],
    true,
    100
  ),
  item(
    "2027-06-29",
    "Error Notebook & Weak Topics",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Final error notebook & weak-topic recall",
    "Medium",
    [
      "Do a light, focused pass through your error notebook and 2nd-revision highlights",
      "Review high-yield formulas without overloading on heavy new problem sets",
      "Confirm exam logistics and rest plan",
    ],
    true,
    15
  ),
  item(
    "2027-06-30",
    "Final Exam Preparation",
    null,
    [
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures and Algorithms",
      "Discrete Mathematics",
      "Theory of Computation",
      "Compiler Design",
      "Computer Organization and Architecture",
      "Software Engineering",
      "Programming Languages",
      "Artificial Intelligence",
      "Computer Graphics",
    ],
    "Final revision and exam-ready preparation",
    "Low",
    [
      "Skim summary flashcards, core definitions, and formula sheets calmly",
      "Review exam-day time allocation strategy for Computer Science Paper 2",
      "Rest well and stay confident for the June 2027 UGC NET & JRF exam",
    ],
    true,
    10
  ),
];

export const ROADMAP_BY_ID: Record<string, RoadmapTopic> = ROADMAP_DATA.reduce(
  (acc, entry) => {
    acc[entry.id] = entry;
    return acc;
  },
  {} as Record<string, RoadmapTopic>
);
