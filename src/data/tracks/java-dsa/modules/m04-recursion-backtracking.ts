import type {
  LearningLesson,
  LearningModule,
  LearningProblem,
} from "@/types/learning";

const TRACK_ID = "java-dsa-100";
const MODULE_ID = "java-dsa-04-recursion-backtracking";
const LESSON_ID = "lesson-java-dsa-04-recursion-backtracking";

export const M04_MODULE: LearningModule = {
  id: MODULE_ID,
  trackId: TRACK_ID,
  slug: "recursion-backtracking",
  title: "4. Recursion & Backtracking",
  description:
    "Understand recursion call stacks, base cases, binary exponentiation, and choose/explore/unchoose backtracking trees.",
  prerequisites: [
    "Method calls and JVM stack frames",
    "`ArrayList` copy constructor `new ArrayList<>(path)`",
    "Binary representation intuition for exponentiation",
  ],
  learnFirstBullets: [
    "Always write and verify your base case before making the recursive call.",
    "Backtracking has three repeatable steps: choose -> recurse -> undo choice (`path.remove(path.size() - 1)`).",
    "Copy mutable accumulator lists (`new ArrayList<>(curr)`) when saving answers so later un-choose mutations don't erase stored results.",
  ],
  estimatedHours: 7,
  sortOrder: 4,
};

export const M04_LESSON: LearningLesson = {
  id: LESSON_ID,
  trackId: TRACK_ID,
  moduleId: MODULE_ID,
  slug: "recursion-trees-and-backtracking-template",
  title: "Call Stacks, Divide-and-Conquer & Backtracking Templates in Java",
  summary:
    "Build crystal-clear recursion trees from simple base cases up to subsets, combinations, permutations, and 2D grid DFS backtracking.",
  keyConcepts: [
    "Pre-order vs post-order work in recursion",
    "Pick / Skip branching for subsets & combinations",
    "`boolean[] used` vs index start for permutations vs combinations",
    "In-place visited marker restoration on 2D boards",
  ],
  prerequisites: ["Java `List<List<Integer>>` & `ArrayList`"],
  codeExample: `import java.util.*;

public class BacktrackTemplate {
  public static void backtrack(int[] nums, int idx, List<Integer> path, List<List<Integer>> out) {
    out.add(new ArrayList<>(path));
    for (int i = idx; i < nums.length; i++) {
      path.add(nums[i]);
      backtrack(nums, i + 1, path, out);
      path.remove(path.size() - 1);
    }
  }
}`,
  language: "Java",
  sortOrder: 4,
};

export const M04_PROBLEMS: LearningProblem[] = [
  {
    id: "jdsa-038",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "print-1-to-n-without-loop",
    title: "Print 1 to N Without Loop",
    topic: "Recursion & Backtracking",
    subtopic: "Call Stack Basics",
    difficulty: "Beginner",
    summary:
      "Print integers from `1` up to `n` separated by spaces using pure recursion without any loop construct.",
    externalPlatform: "GeeksforGeeks",
    externalUrl:
      "https://www.geeksforgeeks.org/problems/print-1-to-n-without-using-loops-1587115620/1",
    language: "Java",
    learningObjective:
      "Distinguish pre-recursion execution (`n -> 1`) from post-recursion unwinding (`1 -> n`).",
    prerequisites: ["Method recursion"],
    hints: [
      "What should happen when `n <= 0`? Return immediately as the base case.",
      "Call `printNos(n - 1)` BEFORE printing `n` so smaller values print while unwinding.",
      "Notice printing before recursing would output `n` down to `1` instead.",
    ],
    approachExplanation:
      "Recursing down to `n == 0` first and printing during stack unwinding prints numbers in ascending `1..n` order.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n) recursion call stack",
    referenceSolution: `class Solution {
    public void printNos(int n) {
        if (n <= 0) return;
        printNos(n - 1);
        System.out.print(n + " ");
    }
}`,
    commonMistakes: ["Printing before the recursive call, producing reversed `N..1` output."],
    relatedConcepts: ["Stack Unwinding", "Base Case"],
    sequenceOrder: 38,
  },
  {
    id: "jdsa-039",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "factorial-of-a-number",
    title: "Factorial of a Number",
    topic: "Recursion & Backtracking",
    subtopic: "Linear Recurrence",
    difficulty: "Beginner",
    summary:
      "Compute `n! = n * (n - 1) * ... * 1` cleanly from base case `0! = 1`.",
    externalPlatform: "GeeksforGeeks",
    externalUrl: "https://www.geeksforgeeks.org/problems/factorial5739/1",
    language: "Java",
    learningObjective:
      "Translate mathematical recurrence `f(n) = n * f(n - 1)` directly into Java.",
    prerequisites: ["Base case return value (`n <= 1`)"],
    hints: [
      "Both `0!` and `1!` equal `1`.",
      "For `n > 1`, multiply `n` by `factorial(n - 1)`.",
      "Watch integer bounds depending on problem signature (`int` vs `long`).",
    ],
    approachExplanation:
      "Each call delegates `n - 1` cleanly down to base case `n <= 1` and returns the product back up the call stack.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n) call stack",
    referenceSolution: `class Solution {
    static int factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n - 1);
    }
}`,
    commonMistakes: ["Returning `0` for `n == 0`, which zeroes out the entire product chain."],
    relatedConcepts: ["Mathematical Induction", "Recurrence Relation"],
    sequenceOrder: 39,
  },
  {
    id: "jdsa-040",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "fibonacci-number",
    title: "Fibonacci Number",
    topic: "Recursion & Backtracking",
    subtopic: "Branching Recursion vs Iteration",
    difficulty: "Easy",
    summary:
      "Calculate the `n`-th Fibonacci term `F(n) = F(n - 1) + F(n - 2)` with `F(0) = 0, F(1) = 1`.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/fibonacci-number/",
    language: "Java",
    learningObjective:
      "Understand why naive O(2^n) binary recursion repeats subproblems and optimize to O(n) / O(1) space.",
    prerequisites: ["Multiple recursive branches"],
    hints: [
      "Naive `fib(n - 1) + fib(n - 2)` works for small `n` cleanly as a conceptual baseline, taking O(2^n).",
      "Notice you only ever need the last two computed values `prev2` and `prev1`.",
      "Updating `curr = prev1 + prev2` iteratively drops time to O(n) and space to O(1).",
    ],
    approachExplanation:
      "Tracing the Fibonacci tree shows overlapping subproblems; keeping only two rolling variables avoids both exponential recomputation and stack depth.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int fib(int n) {
        if (n <= 1) return n;
        int prev2 = 0, prev1 = 1;
        for (int i = 2; i <= n; i++) {
            int curr = prev1 + prev2;
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}`,
    commonMistakes: ["Stopping loop at `i < n` instead of `i <= n`, returning off-by-one `F(n - 1)`."],
    relatedConcepts: ["Overlapping Subproblems", "Memoization Bridge"],
    sequenceOrder: 40,
  },
  {
    id: "jdsa-041",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "power-of-two",
    title: "Power of Two",
    topic: "Recursion & Backtracking",
    subtopic: "Halving Recurrence & Bit Trick",
    difficulty: "Easy",
    summary:
      "Determine whether an integer `n` is an exact power of `2` (`2^k` for some non-negative `k`).",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/power-of-two/",
    language: "Java",
    learningObjective:
      "Verify positive division-by-2 recurrence and observe the O(1) bit-mask equivalence `n & (n - 1)`.",
    prerequisites: ["Modulo `%`", "Bitwise AND (`&`)"],
    hints: [
      "Zero and negative integers cannot be powers of two (`n > 0` required).",
      "Recursively: `n == 1` is true; otherwise return `n % 2 == 0 && isPowerOfTwo(n / 2)`.",
      "Bonus O(1) insight: powers of two have exactly one set bit, so `n > 0 && (n & (n - 1)) == 0`.",
    ],
    approachExplanation:
      "Recursively dividing even numbers by 2 reaches 1 iff `n = 2^k`; equivalently, clearing the lowest set bit with `n & (n - 1)` produces 0 in O(1).",
    timeComplexity: "O(log n) recursive / O(1) bitwise",
    spaceComplexity: "O(log n) recursive / O(1) bitwise",
    referenceSolution: `class Solution {
    public boolean isPowerOfTwo(int n) {
        if (n <= 0) return false;
        if (n == 1) return true;
        return (n % 2 == 0) && isPowerOfTwo(n / 2);
    }
}`,
    commonMistakes: ["Evaluating `(n & (n - 1)) == 0` without checking `n > 0` (which wrongly treats `0` as true)."],
    relatedConcepts: ["Binary Representation", "Recursive Reduction"],
    sequenceOrder: 41,
  },
  {
    id: "jdsa-042",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "powx-n",
    title: "Pow(x, n)",
    topic: "Recursion & Backtracking",
    subtopic: "Binary Exponentiation",
    difficulty: "Medium",
    summary:
      "Compute `x` raised to integer power `n` (positive, zero, or negative `Integer.MIN_VALUE`) efficiently in O(log |n|) time.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/powx-n/",
    language: "Java",
    learningObjective:
      "Implement fast exponentiation by squaring and handle `-Integer.MIN_VALUE` safely with `long`.",
    prerequisites: ["Divide & Conquer", "`long` overflow safety"],
    hints: [
      "Notice `-Integer.MIN_VALUE` (`2147483648`) overflows 32-bit `int`! Cast `long exp = n;` first.",
      "If `exp < 0`, rewrite `x = 1.0 / x` and `exp = -exp`.",
      "Recursive identity: `half = fastPow(x, exp / 2)`, return `exp % 2 == 0 ? half * half : half * half * x`.",
    ],
    approachExplanation:
      "Squaring the base halves the remaining exponent at every step, reducing billions of multiplications down to at most 32 operations.",
    timeComplexity: "O(log |n|)",
    spaceComplexity: "O(log |n|) recursive / O(1) iterative",
    referenceSolution: `class Solution {
    public double myPow(double x, int n) {
        long exp = n;
        if (exp < 0) {
            x = 1.0 / x;
            exp = -exp;
        }
        return fastPow(x, exp);
    }

    private double fastPow(double x, long exp) {
        if (exp == 0) return 1.0;
        double half = fastPow(x, exp / 2);
        return (exp % 2 == 0) ? half * half : half * half * x;
    }
}`,
    commonMistakes: ["Negating `n = -n` while `n` is still an `int`, overflowing on `n = -2147483648`."],
    relatedConcepts: ["Binary Exponentiation", "Divide & Conquer"],
    sequenceOrder: 42,
  },
  {
    id: "jdsa-043",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "subsets",
    title: "Subsets",
    topic: "Recursion & Backtracking",
    subtopic: "Power Set Backtracking",
    difficulty: "Medium",
    summary:
      "Generate the full power set (all `2^n` subsets) of an array of distinct integers without duplicate subsets.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/subsets/",
    language: "Java",
    learningObjective:
      "Learn choose/explore/unchoose backtracking on subset trees.",
    prerequisites: ["Java `List<List<Integer>>`", "Copy constructor `new ArrayList<>(path)`"],
    hints: [
      "At every recursive state, the current `path` itself is a valid subset—add `new ArrayList<>(path)` immediately.",
      "Loop `i` from `start` to `nums.length - 1` so subsets never revisit earlier indices.",
      "Push `nums[i]`, recurse with `i + 1`, then pop `path.remove(path.size() - 1)`.",
    ],
    approachExplanation:
      "Advancing `start = i + 1` ensures elements are chosen strictly in increasing index order, producing each subset of the `2^n` power set exactly once.",
    timeComplexity: "O(n * 2^n)",
    spaceComplexity: "O(n) recursion & path stack",
    referenceSolution: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        backtrack(nums, 0, new ArrayList<>(), res);
        return res;
    }

    private void backtrack(int[] nums, int start, List<Integer> path, List<List<Integer>> res) {
        res.add(new ArrayList<>(path));
        for (int i = start; i < nums.length; i++) {
            path.add(nums[i]);
            backtrack(nums, i + 1, path, res);
            path.remove(path.size() - 1);
        }
    }
}`,
    commonMistakes: [
      "Calling `res.add(path)` directly instead of `new ArrayList<>(path)`, causing all results to become empty at the end.",
    ],
    relatedConcepts: ["Backtracking", "Power Set", "Depth-First Search"],
    sequenceOrder: 43,
  },
  {
    id: "jdsa-044",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "combination-sum",
    title: "Combination Sum",
    topic: "Recursion & Backtracking",
    subtopic: "Bounded Pruning & Reuse",
    difficulty: "Medium",
    summary:
      "Find all unique combinations of positive candidates that sum to `target`, allowing each candidate to be chosen multiple times.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/combination-sum/",
    language: "Java",
    learningObjective:
      "Allow repeated selection (`i` instead of `i + 1`) while keeping combination order monotonic to prevent permutation duplicates.",
    prerequisites: ["Subsets backtracking"],
    hints: [
      "Sort `candidates` first so you can prune immediately whenever `candidates[i] > remaining`.",
      "If `remaining == 0`, add `new ArrayList<>(path)` to results.",
      "Because elements can repeat, recurse with index `i` (NOT `i + 1`), while still starting loops from `start`.",
    ],
    approachExplanation:
      "Passing `i` allows reusing `candidates[i]` multiple times, while restricting the loop to `>= start` prevents reordering the same combination in different orders.",
    timeComplexity: "O(N^(T/M + 1)) worst case",
    spaceComplexity: "O(T / M) recursion depth",
    referenceSolution: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> res = new ArrayList<>();
        backtrack(candidates, 0, target, new ArrayList<>(), res);
        return res;
    }

    private void backtrack(int[] candidates, int start, int remaining, List<Integer> path, List<List<Integer>> res) {
        if (remaining == 0) {
            res.add(new ArrayList<>(path));
            return;
        }
        for (int i = start; i < candidates.length; i++) {
            if (candidates[i] > remaining) break;
            path.add(candidates[i]);
            backtrack(candidates, i, remaining - candidates[i], path, res);
            path.remove(path.size() - 1);
        }
    }
}`,
    commonMistakes: ["Starting loops from `0` instead of `start`, generating duplicate permutations like `[2,3]` and `[3,2]`."],
    relatedConcepts: ["Pruning", "Unbounded Combinations"],
    sequenceOrder: 44,
  },
  {
    id: "jdsa-045",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "permutations",
    title: "Permutations",
    topic: "Recursion & Backtracking",
    subtopic: "State Tracking with Visited Array",
    difficulty: "Medium",
    summary:
      "Return all `n!` distinct orderings of an array of unique integers.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/permutations/",
    language: "Java",
    learningObjective:
      "Use a `boolean[] used` array to generate ordered permutations cleanly.",
    prerequisites: ["Subsets vs Permutations distinction"],
    hints: [
      "Unlike subsets, every element can appear in ANY position as long as it isn't already in the current permutation.",
      "Maintain a `boolean[] used = new boolean[nums.length]` alongside `List<Integer> path`.",
      "Record `path` when `path.size() == nums.length`.",
    ],
    approachExplanation:
      "At each depth, looping from `0` to `nums.length - 1` skips elements marked `used[i]`, marks `used[i] = true` before recursing, and resets both `used[i]` and `path` afterward.",
    timeComplexity: "O(n * n!)",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        backtrack(nums, new boolean[nums.length], new ArrayList<>(), res);
        return res;
    }

    private void backtrack(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> res) {
        if (path.size() == nums.length) {
            res.add(new ArrayList<>(path));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            path.add(nums[i]);
            backtrack(nums, used, path, res);
            path.remove(path.size() - 1);
            used[i] = false;
        }
    }
}`,
    commonMistakes: ["Forgetting to reset `used[i] = false;` when backtracking."],
    relatedConcepts: ["Visited State Array", "Combinatorial Permutations"],
    sequenceOrder: 45,
  },
  {
    id: "jdsa-046",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "generate-parentheses",
    title: "Generate Parentheses",
    topic: "Recursion & Backtracking",
    subtopic: "Constrained String Backtracking",
    difficulty: "Medium",
    summary:
      "Generate all well-formed combinations of `n` pairs of parentheses.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/generate-parentheses/",
    language: "Java",
    learningObjective:
      "Enforce structural validity constraints (`open < n`, `close < open`) during construction rather than filtering afterward.",
    prerequisites: ["`StringBuilder` append/setLength rollback"],
    hints: [
      "Track `open` count and `close` count placed so far.",
      "You can append `'('` whenever `open < n`.",
      "You can append `')'` strictly when `close < open` (guaranteeing balance at every prefix).",
    ],
    approachExplanation:
      "Pruning invalid transitions during backtracking ensures only valid Catalan-number sequences are ever completed, using `sb.setLength(sb.length() - 1)` for O(1) rollback.",
    timeComplexity: "O(4^n / sqrt(n)) Catalan bound",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> res = new ArrayList<>();
        backtrack(n, 0, 0, new StringBuilder(), res);
        return res;
    }

    private void backtrack(int n, int open, int close, StringBuilder sb, List<String> res) {
        if (sb.length() == 2 * n) {
            res.add(sb.toString());
            return;
        }
        if (open < n) {
            sb.append('(');
            backtrack(n, open + 1, close, sb, res);
            sb.setLength(sb.length() - 1);
        }
        if (close < open) {
            sb.append(')');
            backtrack(n, open, close + 1, sb, res);
            sb.setLength(sb.length() - 1);
        }
    }
}`,
    commonMistakes: ["Allowing `close < n` instead of `close < open`, creating unbalanced `\"())(\"` prefixes."],
    relatedConcepts: ["Catalan Numbers", "Prefix Validity Pruning"],
    sequenceOrder: 46,
  },
  {
    id: "jdsa-047",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "word-search",
    title: "Word Search",
    topic: "Recursion & Backtracking",
    subtopic: "2D Grid Backtracking",
    difficulty: "Medium",
    summary:
      "Determine if a target word can be traced horizontally or vertically across a `char[][]` grid without reusing the same cell.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/word-search/",
    language: "Java",
    learningObjective:
      "Perform 4-directional grid DFS with temporary in-place cell marking and restoration.",
    prerequisites: ["2D matrix boundary checks"],
    hints: [
      "Start a DFS from every cell `(r, c)` that matches `word.charAt(0)`.",
      "Temporarily mark `board[r][c] = '#'` so the current path does not step back onto the same cell.",
      "Restore `board[r][c] = originalChar` after checking all 4 neighbors so other paths remain unaffected.",
    ],
    approachExplanation:
      "Grid DFS explores up/down/left/right matching `word[idx]`, temporarily corrupting `board[r][c]` to avoid visited matrix allocation, then restoring on backtrack.",
    timeComplexity: "O(M * N * 3^L)",
    spaceComplexity: "O(L) recursion stack",
    referenceSolution: `class Solution {
    public boolean exist(char[][] board, String word) {
        int rows = board.length, cols = board[0].length;
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (dfs(board, word, r, c, 0)) return true;
            }
        }
        return false;
    }

    private boolean dfs(char[][] board, String word, int r, int c, int idx) {
        if (idx == word.length()) return true;
        if (r < 0 || c < 0 || r >= board.length || c >= board[0].length) return false;
        if (board[r][c] != word.charAt(idx)) return false;

        char saved = board[r][c];
        board[r][c] = '#';
        boolean found =
            dfs(board, word, r + 1, c, idx + 1) ||
            dfs(board, word, r - 1, c, idx + 1) ||
            dfs(board, word, r, c + 1, idx + 1) ||
            dfs(board, word, r, c - 1, idx + 1);
        board[r][c] = saved;
        return found;
    }
}`,
    commonMistakes: ["Forgetting to restore `board[r][c] = saved` when a branch returns `false`."],
    relatedConcepts: ["Matrix DFS", "In-Place Visited Marker"],
    sequenceOrder: 47,
  },
];
