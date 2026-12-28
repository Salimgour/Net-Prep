import { SubjectMetadata, SubjectName } from "@/types/tracker";

export const SUBJECTS: SubjectMetadata[] = [
  {
    id: "dbms",
    name: "DBMS",
    shortName: "DBMS",
    monthWindow: "Jan 1 – Jan 15, 2027",
    accentColor: "#4f46e5",
    badgeClass:
      "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70",
    description:
      "ER modeling, relational algebra & calculus, SQL querying, functional dependencies, and normalization.",
  },
  {
    id: "os",
    name: "Operating Systems",
    shortName: "OS",
    monthWindow: "Jan 16 – Jan 31, 2027",
    accentColor: "#2563eb",
    badgeClass:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/70",
    description:
      "Processes, threads, CPU scheduling, synchronization, deadlocks, memory management, virtual memory, and disk I/O.",
  },
  {
    id: "cn",
    name: "Computer Networks",
    shortName: "CN",
    monthWindow: "Feb 1 – Feb 14, 2027",
    accentColor: "#0284c7",
    badgeClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/70",
    description:
      "OSI/TCP-IP layers, delay & throughput, error detection/correction, MAC protocols, subnetting, routing, and transport.",
  },
  {
    id: "dsa",
    name: "Data Structures and Algorithms",
    shortName: "DSA",
    monthWindow: "Feb 15 – Feb 28, 2027",
    accentColor: "#0d9488",
    badgeClass:
      "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/70",
    description:
      "Linear structures, trees, balanced trees, heaps, B/B+ trees, graph algorithms, complexity analysis, greedy, and DP.",
  },
  {
    id: "discrete-math",
    name: "Discrete Mathematics",
    shortName: "Discrete Math",
    monthWindow: "Mar 1 – Mar 16, 2027",
    accentColor: "#7c3aed",
    badgeClass:
      "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/70",
    description:
      "Propositional & predicate logic, sets, relations, lattices, Boolean algebra, combinatorics, recurrences, and graph theory.",
  },
  {
    id: "toc",
    name: "Theory of Computation",
    shortName: "TOC",
    monthWindow: "Mar 17 – Mar 31, 2027",
    accentColor: "#9333ea",
    badgeClass:
      "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800/70",
    description:
      "Finite automata, regular expressions, pumping lemma, CFGs, CNF/GNF, pushdown automata, Turing machines, and decidability.",
  },
  {
    id: "compiler-design",
    name: "Compiler Design",
    shortName: "Compiler",
    monthWindow: "Apr 1 – Apr 9, 2027",
    accentColor: "#0891b2",
    badgeClass:
      "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800/70",
    description:
      "Lexical analysis, FIRST/FOLLOW, LL(1) and LR/SLR/CLR/LALR parsing, SDT, three-address code, and optimization.",
  },
  {
    id: "coa",
    name: "Computer Organization and Architecture",
    shortName: "COA",
    monthWindow: "Apr 10 – Apr 19, 2027",
    accentColor: "#4338ca",
    badgeClass:
      "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-800/70",
    description:
      "Number systems, digital logic, instruction formats, pipelining, hazards, cache mapping, memory hierarchy, I/O, and parallelisms.",
  },
  {
    id: "software-engineering",
    name: "Software Engineering",
    shortName: "Soft. Eng.",
    monthWindow: "Apr 20 – Apr 21, 2027",
    accentColor: "#059669",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70",
    description:
      "SDLC, process models, COCOMO estimation, cyclomatic complexity, software testing, and reliability metrics.",
  },
  {
    id: "programming-languages",
    name: "Programming Languages",
    shortName: "Prog. Lang.",
    monthWindow: "Apr 22 – Apr 23, 2027",
    accentColor: "#d97706",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70",
    description:
      "Programming paradigms, syntax/semantics, type systems, scoping, parameter passing mechanisms, and runtime environments.",
  },
  {
    id: "ai",
    name: "Artificial Intelligence",
    shortName: "AI & ML",
    monthWindow: "Apr 24 – Apr 26, 2027",
    accentColor: "#e11d48",
    badgeClass:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70",
    description:
      "Heuristic search (BFS/DFS/A*), knowledge representation, logic, expert systems, decision trees, Bayesian inference, and entropy.",
  },
  {
    id: "computer-graphics",
    name: "Computer Graphics",
    shortName: "Graphics",
    monthWindow: "Apr 27, 2027",
    accentColor: "#475569",
    badgeClass:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    description:
      "2D/3D geometric transformations, homogeneous coordinates, line/polygon clipping, and parallel/perspective projections.",
  },
];

export const SUBJECT_MAP: Record<SubjectName, SubjectMetadata> = SUBJECTS.reduce(
  (acc, item) => {
    acc[item.name] = item;
    return acc;
  },
  {} as Record<SubjectName, SubjectMetadata>
);

export const SUBJECT_NAMES: SubjectName[] = SUBJECTS.map((s) => s.name);
