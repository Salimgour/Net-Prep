import type {
  LearningLesson,
  LearningModule,
  LearningProblem,
} from "@/types/learning";

const TRACK_ID = "java-dsa-100";
const MODULE_ID = "java-dsa-10-greedy-dp";
const LESSON_ID = "lesson-java-dsa-10-greedy-dp";

export const M10_MODULE: LearningModule = {
  id: MODULE_ID,
  trackId: TRACK_ID,
  slug: "greedy-basic-dp",
  title: "10. Greedy & Basic Dynamic Programming",
  description:
    "Recognize when locally optimal Greedy choices work cleanly, then transition smoothly into 1D/2D Dynamic Programming state transitions and base cases.",
  prerequisites: [
    "Recursion trees & overlapping subproblems (Module 4)",
    "Sorting comparators for Greedy interval/matching orderings",
    "Array initialization with sentinel infinity (`amount + 1` or `Integer.MAX_VALUE`)",
  ],
  learnFirstBullets: [
    "Greedy works when an exchange argument proves the earliest/smallest local choice never blocks a better global outcome.",
    "DP always defines three pieces explicitly: State `dp[i]`, Transition `dp[i] = ...`, and Base Cases `dp[0]`.",
    "Use `amount + 1` (never `Integer.MAX_VALUE`) as sentinel infinity when doing `1 + dp[x]` so adding 1 doesn't overflow negative!",
  ],
  estimatedHours: 8,
  sortOrder: 10,
};

export const M10_LESSON: LearningLesson = {
  id: LESSON_ID,
  trackId: TRACK_ID,
  moduleId: MODULE_ID,
  slug: "greedy-choice-vs-dp-states",
  title: "Greedy Sorting/Reachability vs 1D & 2D DP Tabulation in Java",
  summary:
    "Understand the bridge from greedy choices to Dynamic Programming state recurrence, tabulation ordering, and O(1) space optimization.",
  keyConcepts: [
    "Sort-and-match & earliest-finish-time interval Greedy",
    "Max reachable index tracking (`Jump Game`)",
    "1D Fibonacci-style DP (`Climbing Stairs`, `House Robber`)",
    "Unbounded knapsack (`Coin Change`) & Grid DP (`Unique Paths`)",
  ],
  prerequisites: ["Arrays, Searching & Recursion (Modules 1, 3, 4)"],
  codeExample: `import java.util.Arrays;

public class DpPrimer {
  public static int climbWays(int n) {
    if (n <= 2) return n;
    int a = 1, b = 2;
    for (int i = 3; i <= n; i++) {
      int next = a + b;
      a = b;
      b = next;
    }
    return b;
  }
}`,
  language: "Java",
  sortOrder: 10,
};

export const M10_PROBLEMS: LearningProblem[] = [
  {
    id: "jdsa-091",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "assign-cookies",
    title: "Assign Cookies",
    topic: "Greedy & Basic DP",
    subtopic: "Sorted Two-Pointer Greedy",
    difficulty: "Easy",
    summary:
      "Maximize the number of children satisfied when each child needs cookie size `>= g[i]` and at most one cookie per child.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/assign-cookies/",
    language: "Java",
    learningObjective:
      "Practice sorting both arrays and satisfying the least greedy child with the smallest valid cookie.",
    prerequisites: ["`Arrays.sort`", "Two pointers"],
    hints: [
      "Sort both greed factors `g[]` and cookie sizes `s[]` ascending.",
      "Maintain pointer `child = 0` and iterate cookies `cookie` from left to right.",
      "Whenever `s[cookie] >= g[child]`, assign it (`child++`); always move to next cookie.",
    ],
    approachExplanation:
      "Giving a smaller cookie to the least-demanding child preserves larger cookies for harder-to-satisfy children, maximizing matched pairs in O(n log n + m log m).",
    timeComplexity: "O(n log n + m log m)",
    spaceComplexity: "O(1) extra",
    referenceSolution: `import java.util.Arrays;

class Solution {
    public int findContentChildren(int[] g, int[] s) {
        Arrays.sort(g);
        Arrays.sort(s);
        int child = 0, cookie = 0;
        while (child < g.length && cookie < s.length) {
            if (s[cookie] >= g[child]) {
                child++;
            }
            cookie++;
        }
        return child;
    }
}`,
    commonMistakes: ["Wasting an oversized cookie on a small greed factor without sorting first."],
    relatedConcepts: ["Greedy Matching", "Sorting"],
    sequenceOrder: 91,
  },
  {
    id: "jdsa-092",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "lemonade-change",
    title: "Lemonade Change",
    topic: "Greedy & Basic DP",
    subtopic: "Denomination Priority Greedy",
    difficulty: "Easy",
    summary:
      "Determine whether exact change can be returned sequentially to customers paying with `$5`, `$10`, or `$20` bills for `$5` lemonades.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/lemonade-change/",
    language: "Java",
    learningObjective:
      "Spend scarce/flexible `$5` bills last when giving `$15` change (`10 + 5` beats `5 + 5 + 5`).",
    prerequisites: ["State counters"],
    hints: [
      "Track only counts of `$5` and `$10` bills (`$20` bills can never be given back as change!).",
      "For `$10`: need one `$5` back (`five--`, `ten++`).",
      "For `$20`: greedily prefer giving `10 + 5` first (`ten > 0 && five > 0`), and fall back to `5 + 5 + 5` only if no `$10` is left.",
    ],
    approachExplanation:
      "`$5` is strictly more versatile than `$10`, so prioritizing `10 + 5` when returning `$15` maximizes future change coverage in O(1) space.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public boolean lemonadeChange(int[] bills) {
        int fives = 0, tens = 0;
        for (int bill : bills) {
            if (bill == 5) {
                fives++;
            } else if (bill == 10) {
                if (fives == 0) return false;
                fives--;
                tens++;
            } else {
                if (tens > 0 && fives > 0) {
                    tens--;
                    fives--;
                } else if (fives >= 3) {
                    fives -= 3;
                } else {
                    return false;
                }
            }
        }
        return true;
    }
}`,
    commonMistakes: ["Giving three `$5` bills first on `$20` when a `$10` was available."],
    relatedConcepts: ["Greedy Exchange Argument", "Change Making"],
    sequenceOrder: 92,
  },
  {
    id: "jdsa-093",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "jump-game",
    title: "Jump Game",
    topic: "Greedy & Basic DP",
    subtopic: "Farthest Reachability Envelope",
    difficulty: "Medium",
    summary:
      "Determine whether index `n - 1` can be reached starting at index `0` when each slot indicates maximum forward jump distance.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/jump-game/",
    language: "Java",
    learningObjective:
      "Track the continuous reachable frontier `maxReach` in O(n) rather than quadratic DP.",
    prerequisites: ["Array traversal"],
    hints: [
      "Track `maxReach = 0` representing the farthest index reachable from indices seen so far.",
      "For each `i`, if `i > maxReach`, index `i` itself cannot even be reached—return `false` immediately!",
      "Otherwise extend `maxReach = Math.max(maxReach, i + nums[i])`.",
    ],
    approachExplanation:
      "Because smaller jumps inside `0..nums[i]` are always allowed, maintaining the monotonic upper bound `maxReach` answers reachability in one linear scan.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public boolean canJump(int[] nums) {
        int maxReach = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > maxReach) return false;
            maxReach = Math.max(maxReach, i + nums[i]);
            if (maxReach >= nums.length - 1) return true;
        }
        return true;
    }
}`,
    commonMistakes: ["Only failing on `nums[i] == 0` checks even when an earlier large jump hopped over the zero."],
    relatedConcepts: ["Reachability Envelope", "Greedy Frontier"],
    sequenceOrder: 93,
  },
  {
    id: "jdsa-094",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "n-meetings-in-one-room",
    title: "N Meetings in One Room",
    topic: "Greedy & Basic DP",
    subtopic: "Activity Selection (Earliest Finish)",
    difficulty: "Easy",
    summary:
      "Find the maximum count of non-overlapping meetings that can be scheduled sequentially in a single room.",
    externalPlatform: "GeeksforGeeks",
    externalUrl:
      "https://www.geeksforgeeks.org/problems/n-meetings-in-one-room-1587115620/1",
    language: "Java",
    learningObjective:
      "Prove why sorting by **end time ascending** (not start time or shortest duration) yields maximum interval capacity.",
    prerequisites: ["Custom sorting with 2D pairs in Java"],
    hints: [
      "Pair each meeting `(start[i], end[i])` into an array and sort by `end` ascending.",
      "Always take the first meeting (`lastEnd = meetings[0][1]`, `count = 1`).",
      "For remaining meetings, take any whose strict `start > lastEnd`, updating `lastEnd = end`.",
    ],
    approachExplanation:
      "Choosing the compatible meeting that finishes earliest leaves the maximum remaining timeline available for all subsequent meetings.",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.Arrays;

class Solution {
    public int maxMeetings(int start[], int end[]) {
        int n = start.length;
        int[][] meetings = new int[n][2];
        for (int i = 0; i < n; i++) {
            meetings[i][0] = start[i];
            meetings[i][1] = end[i];
        }
        Arrays.sort(meetings, (a, b) -> {
            if (a[1] != b[1]) return Integer.compare(a[1], b[1]);
            return Integer.compare(a[0], b[0]);
        });

        int count = 0;
        int lastEnd = -1;
        for (int[] m : meetings) {
            if (m[0] > lastEnd) {
                count++;
                lastEnd = m[1];
            }
        }
        return count;
    }
}`,
    commonMistakes: ["Sorting by start time or duration, or allowing `m[0] >= lastEnd` when strict `>` is required."],
    relatedConcepts: ["Activity Selection", "Interval Scheduling"],
    sequenceOrder: 94,
  },
  {
    id: "jdsa-095",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "climbing-stairs",
    title: "Climbing Stairs",
    topic: "Greedy & Basic DP",
    subtopic: "1D Counting DP",
    difficulty: "Easy",
    summary:
      "Count the distinct number of ways to climb `n` steps when taking either `1` or `2` steps at a time.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/climbing-stairs/",
    language: "Java",
    learningObjective:
      "Define your first bottom-up DP state transition `dp[i] = dp[i - 1] + dp[i - 2]` and compress to O(1) space.",
    prerequisites: ["Fibonacci sequence"],
    hints: [
      "You can arrive at step `i` either from `i - 1` (1 step) or from `i - 2` (2 steps).",
      "So `ways(i) = ways(i - 1) + ways(i - 2)`, with `ways(1) = 1` and `ways(2) = 2`.",
      "Keep only two rolling variables `prev2` and `prev1` to achieve O(1) memory.",
    ],
    approachExplanation:
      "Counting transitions from `i - 1` and `i - 2` follows Fibonacci recurrence; rolling two integers avoids allocating a full `dp[]` array.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int climbStairs(int n) {
        if (n <= 2) return n;
        int prev2 = 1, prev1 = 2;
        for (int i = 3; i <= n; i++) {
            int curr = prev1 + prev2;
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}`,
    commonMistakes: ["Using pure recursion without memoization, timing out at O(2^n)."],
    relatedConcepts: ["1D Dynamic Programming", "Space Optimization"],
    sequenceOrder: 95,
  },
  {
    id: "jdsa-096",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "min-cost-climbing-stairs",
    title: "Min Cost Climbing Stairs",
    topic: "Greedy & Basic DP",
    subtopic: "1D Minimization DP",
    difficulty: "Easy",
    summary:
      "Find the minimum cumulative cost to reach past the top of a staircase where climbing from step `i` costs `cost[i]` for 1 or 2 steps, starting at index `0` or `1`.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/min-cost-climbing-stairs/",
    language: "Java",
    learningObjective:
      "Extend counting DP to optimization (`Math.min`) cleanly past the end index `n`.",
    prerequisites: ["Climbing Stairs"],
    hints: [
      "The top floor sits at index `n` (one step BEYOND `cost[n - 1]`).",
      "Min cost to reach step `i` (paying to enter or step off earlier steps) satisfies: `dp[i] = min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2])`.",
      "Both `dp[0] = 0` and `dp[1] = 0` since starting at index `0` or `1` costs nothing upfront.",
    ],
    approachExplanation:
      "Defining `dp[i]` as minimum cost to reach index `i` (free entry at `0` and `1`) computes the exact optimal arrival cost at `i = n` using two rolling integers.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int minCostClimbingStairs(int[] cost) {
        int prev2 = 0, prev1 = 0;
        for (int i = 2; i <= cost.length; i++) {
            int curr = Math.min(prev1 + cost[i - 1], prev2 + cost[i - 2]);
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}`,
    commonMistakes: ["Stopping at `cost[n - 1]` instead of stepping all the way past the roof at `i == n`."],
    relatedConcepts: ["Optimization DP", "Rolling Variables"],
    sequenceOrder: 96,
  },
  {
    id: "jdsa-097",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "house-robber",
    title: "House Robber",
    topic: "Greedy & Basic DP",
    subtopic: "Include / Exclude 1D DP",
    difficulty: "Medium",
    summary:
      "Calculate the maximum total stash achievable without taking values from any two adjacent houses.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/house-robber/",
    language: "Java",
    learningObjective:
      "Master the canonical Pick vs Skip recurrence `dp[i] = max(skip: dp[i-1], pick: nums[i] + dp[i-2])`.",
    prerequisites: ["1D Dynamic Programming"],
    hints: [
      "At house `i`, you have two options: skip it (best up to `i - 1`) or rob it (`nums[i]` + best up to `i - 2`).",
      "Track `prev2 = 0` (`dp[i - 2]`) and `prev1 = 0` (`dp[i - 1]`).",
      "On each house `val`, update `curr = Math.max(prev1, prev2 + val); prev2 = prev1; prev1 = curr;`.",
    ],
    approachExplanation:
      "Respecting non-adjacency means picking `nums[i]` restricts prior gains to `i - 2`, captured directly with two O(1)-space rolling values.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int rob(int[] nums) {
        int prev2 = 0, prev1 = 0;
        for (int num : nums) {
            int curr = Math.max(prev1, prev2 + num);
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}`,
    commonMistakes: ["Trying to take `max(evenIndicesSum, oddIndicesSum)` greedily (fails on `[2, 1, 1, 2] -> 4`)."],
    relatedConcepts: ["Include/Exclude Pattern", "Non-Adjacent Maximum Sum"],
    sequenceOrder: 97,
  },
  {
    id: "jdsa-098",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "coin-change",
    title: "Coin Change",
    topic: "Greedy & Basic DP",
    subtopic: "Unbounded Minimum Knapsack DP",
    difficulty: "Medium",
    summary:
      "Compute the minimum number of coins required to sum up to `amount`, or `-1` if no coin combination works.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/coin-change/",
    language: "Java",
    learningObjective:
      "Understand why greedy largest-coin-first fails on arbitrary coin sets and build exact 1D bottom-up DP.",
    prerequisites: ["Safe DP sentinel initialization (`amount + 1`)"],
    hints: [
      "Greedy fails on e.g. coins `[1, 3, 4]` for `amount = 6` (`4+1+1 = 3` coins vs optimal `3+3 = 2` coins!).",
      "Let `dp[a]` = minimum coins to make sum `a`. Initialize `Arrays.fill(dp, amount + 1)` with `dp[0] = 0`.",
      "For each `a = 1..amount` and coin `c <= a`, update `dp[a] = Math.min(dp[a], 1 + dp[a - c])`.",
    ],
    approachExplanation:
      "Using `amount + 1` as impossible sentinel avoids `Integer.MAX_VALUE + 1` overflow cleanly; returning `-1` when `dp[amount] > amount` handles unachievable totals.",
    timeComplexity: "O(amount * coins.length)",
    spaceComplexity: "O(amount)",
    referenceSolution: `import java.util.Arrays;

class Solution {
    public int coinChange(int[] coins, int amount) {
        int maxSentinel = amount + 1;
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, maxSentinel);
        dp[0] = 0;

        for (int a = 1; a <= amount; a++) {
            for (int coin : coins) {
                if (coin <= a) {
                    dp[a] = Math.min(dp[a], 1 + dp[a - coin]);
                }
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
}`,
    commonMistakes: ["Filling `dp[]` with `Integer.MAX_VALUE` and writing `1 + dp[a - coin]`, causing signed integer overflow to `-2147483648`!"],
    relatedConcepts: ["Unbounded Knapsack", "Sentinel Infinity"],
    sequenceOrder: 98,
  },
  {
    id: "jdsa-099",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "longest-increasing-subsequence",
    title: "Longest Increasing Subsequence",
    topic: "Greedy & Basic DP",
    subtopic: "Subsequence DP vs Patience Binary Search",
    difficulty: "Medium",
    summary:
      "Compute the length of the longest strictly increasing subsequence (not necessarily contiguous) in an array.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/longest-increasing-subsequence/",
    language: "Java",
    learningObjective:
      "Build classic O(n^2) subsequence DP `dp[i]` ending at index `i`, then observe the O(n log n) tails binary search refinement.",
    prerequisites: ["1D Dynamic Programming", "Nested comparisons"],
    hints: [
      "Define `dp[i]` = length of longest increasing subsequence ENDING specifically at `nums[i]` (initialized to `1`).",
      "For every earlier `j < i` where `nums[j] < nums[i]`, relax `dp[i] = Math.max(dp[i], dp[j] + 1)`.",
      "Answer is `max(dp[0..n-1])` (NOT always `dp[n - 1]`!).",
    ],
    approachExplanation:
      "Checking all compatible predecessors `j < i` builds exact longest chain lengths ending at each index in O(n^2), cleanly teaching subsequence DP transitions.",
    timeComplexity: "O(n^2) DP (O(n log n) with tails binary search)",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.Arrays;

class Solution {
    public int lengthOfLIS(int[] nums) {
        int n = nums.length;
        int[] dp = new int[n];
        Arrays.fill(dp, 1);
        int best = 1;
        for (int i = 1; i < n; i++) {
            for (int j = 0; j < i; j++) {
                if (nums[j] < nums[i]) {
                    dp[i] = Math.max(dp[i], dp[j] + 1);
                }
            }
            best = Math.max(best, dp[i]);
        }
        return best;
    }
}`,
    commonMistakes: ["Checking `nums[j] <= nums[i]` instead of strict `<`, or returning `dp[n - 1]` instead of `best`."],
    relatedConcepts: ["Subsequence DP", "Patience Sorting Intuition"],
    sequenceOrder: 99,
  },
  {
    id: "jdsa-100",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "unique-paths",
    title: "Unique Paths",
    topic: "Greedy & Basic DP",
    subtopic: "2D Grid Counting DP",
    difficulty: "Medium",
    summary:
      "Count the total number of distinct routes from top-left `(0, 0)` to bottom-right `(m - 1, n - 1)` in an `m x n` grid moving strictly right or down.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/unique-paths/",
    language: "Java",
    learningObjective:
      "Master 2D grid DP transitions (`ways[r][c] = ways[r - 1][c] + ways[r][c - 1]`) and compress cleanly into a 1D row array.",
    prerequisites: ["1D Dynamic Programming", "2D matrix traversal"],
    hints: [
      "Every cell along row `0` or column `0` has strictly `1` path.",
      "Every interior cell `(r, c)` is entered from top `(r - 1, c)` or left `(r, c - 1)`, so `dp[c]` updates via `dp[c] += dp[c - 1]` row by row!",
      "A single 1D row `int[n]` filled with `1`s computes the entire table in O(n) space.",
    ],
    approachExplanation:
      "Updating a 1D row left-to-right adds previous-row value `dp[c]` (top neighbor) to updated left value `dp[c - 1]`, solving grid paths in O(m * n) time and O(n) space.",
    timeComplexity: "O(m * n)",
    spaceComplexity: "O(n) (compressed from O(m * n))",
    referenceSolution: `import java.util.Arrays;

class Solution {
    public int uniquePaths(int m, int n) {
        int[] dp = new int[n];
        Arrays.fill(dp, 1);
        for (int r = 1; r < m; r++) {
            for (int c = 1; c < n; c++) {
                dp[c] += dp[c - 1];
            }
        }
        return dp[n - 1];
    }
}`,
    commonMistakes: ["Starting inner loop at `c = 0` or overwriting `dp[0]` with `0` instead of keeping border cells at `1`."],
    relatedConcepts: ["2D Grid DP", "Space Compression", "Combinatorics"],
    sequenceOrder: 100,
  },
];
