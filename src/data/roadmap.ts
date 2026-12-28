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
];

function item(
  date: string,
  subjectLabel: string,
  primarySubject: SubjectName | null,
  subjectsCovered: SubjectName[],
  topic: string,
  numericalImportance: NumericalImportance,
  learningObjectives: string[],
  isMockOrRevisionDay = false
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
    isMockOrRevisionDay,
  };
}

/**
 * Complete January – April 2027 UGC NET CS & JRF daily syllabus roadmap.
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
];

export const ROADMAP_BY_ID: Record<string, RoadmapTopic> = ROADMAP_DATA.reduce(
  (acc, entry) => {
    acc[entry.id] = entry;
    return acc;
  },
  {} as Record<string, RoadmapTopic>
);
