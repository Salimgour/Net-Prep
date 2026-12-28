import type {
  LearningLesson,
  LearningModule,
  LearningProblem,
} from "@/types/learning";

const TRACK_ID = "java-dsa-100";
const MODULE_ID = "java-dsa-01-arrays";
const LESSON_ID = "lesson-java-dsa-01-arrays";

export const M01_MODULE: LearningModule = {
  id: MODULE_ID,
  trackId: TRACK_ID,
  slug: "basics-complexity-arrays",
  title: "1. Java Basics, Complexity & Arrays",
  description:
    "Master Java array indexing, Big-O time/space reasoning, prefix sums, two pointers, and Kadane's scan patterns.",
  prerequisites: [
    "Java variables, loops (for / enhanced for), and conditionals",
    "Primitive arrays vs ArrayList length & index bounds",
    "Basic O(1), O(n), and O(n^2) operation counting",
  ],
  learnFirstBullets: [
    "Arrays give O(1) random access via index, making linear scans O(n).",
    "Track invariants carefully with read/write two-pointer indices to achieve O(1) extra space.",
    "Use prefix sums and running maximum/minimum variables to eliminate nested O(n^2) loops.",
  ],
  estimatedHours: 8,
  sortOrder: 1,
};

export const M01_LESSON: LearningLesson = {
  id: LESSON_ID,
  trackId: TRACK_ID,
  moduleId: MODULE_ID,
  slug: "arrays-and-two-pointers-primer",
  title: "Arrays, Asymptotic Complexity & In-Place Scans in Java",
  summary:
    "Learn how to reason about Big-O complexity in Java loops, avoid off-by-one bugs, and replace nested loops with linear scans, two pointers, and prefix aggregates.",
  keyConcepts: [
    "Single-pass running max/min state tracking",
    "Read/write pointer partitioning for in-place array compaction",
    "Array reversal helper pattern (`swap` from both ends)",
    "Prefix products and Kadane's running subarray sum",
  ],
  prerequisites: ["Basic Java syntax (`int[]`, `for`, `Math.max` / `Math.min`)"],
  codeExample: `public class ArrayPrimer {
  public static void reverse(int[] arr, int left, int right) {
    while (left < right) {
      int temp = arr[left];
      arr[left] = arr[right];
      arr[right] = temp;
      left++;
      right--;
    }
  }
}`,
  language: "Java",
  sortOrder: 1,
};

export const M01_PROBLEMS: LearningProblem[] = [
  {
    id: "jdsa-001",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "largest-element-in-array",
    title: "Largest Element in Array",
    topic: "Arrays",
    subtopic: "Linear Traversal & Extremes",
    difficulty: "Beginner",
    summary:
      "Given a non-empty integer array, scan the elements once and return the maximum value present.",
    externalPlatform: "GeeksforGeeks",
    externalUrl: "https://www.geeksforgeeks.org/problems/largest-element-in-array/0",
    language: "Java",
    learningObjective:
      "Practice O(n) sequential traversal in Java and proper initialization of running extremes.",
    prerequisites: ["Java array indexing (`arr[i]`)", "`for` loop bounds (`0` to `n - 1`)"],
    hints: [
      "Avoid initializing your maximum variable to 0 in case arrays can contain negative values.",
      "Initialize `max = arr[0]` and iterate from index `1` through `arr.length - 1`.",
      "Whenever `arr[i] > max`, update `max = arr[i]` and return `max` after the loop.",
    ],
    approachExplanation:
      "Sorting takes O(n log n), but maintaining a single running maximum variable solves the problem in a single pass. Initializing with `arr[0]` handles both positive and negative values safely.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public static int largest(int[] arr) {
        int maxVal = arr[0];
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] > maxVal) {
                maxVal = arr[i];
            }
        }
        return maxVal;
    }
}`,
    commonMistakes: [
      "Initializing `maxVal = 0`, which breaks if all array values are negative.",
      "Sorting the array unnecessarily (`Arrays.sort`), adding O(n log n) cost.",
    ],
    relatedConcepts: ["Linear Scan", "Loop Invariant", "Space Complexity"],
    sequenceOrder: 1,
  },
  {
    id: "jdsa-002",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "second-largest-element",
    title: "Second Largest Element",
    topic: "Arrays",
    subtopic: "Single-Pass State Tracking",
    difficulty: "Beginner",
    summary:
      "Find the second largest distinct value in an array of positive integers in one pass, returning -1 if no distinct second maximum exists.",
    externalPlatform: "GeeksforGeeks",
    externalUrl: "https://www.geeksforgeeks.org/problems/second-largest4235/1",
    language: "Java",
    learningObjective:
      "Track multiple ordered state variables simultaneously during one array traversal without sorting.",
    prerequisites: ["Largest Element linear scan pattern"],
    hints: [
      "Maintain two variables: `largest = -1` and `secondLargest = -1`.",
      "When `num > largest`, demote the old `largest` to `secondLargest` before updating `largest`.",
      "Be careful with duplicate maximum values: only update `secondLargest` when `num < largest && num > secondLargest`.",
    ],
    approachExplanation:
      "On encountering a strictly larger value than `largest`, both variables shift (`second = largest`, `largest = num`). When encountering a duplicate of `largest`, we skip updating `second`, ensuring distinctness.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int getSecondLargest(int[] arr) {
        int largest = -1;
        int secondLargest = -1;
        for (int num : arr) {
            if (num > largest) {
                secondLargest = largest;
                largest = num;
            } else if (num < largest && num > secondLargest) {
                secondLargest = num;
            }
        }
        return secondLargest;
    }
}`,
    commonMistakes: [
      "Allowing `num == largest` to overwrite `secondLargest`, returning the largest value twice.",
      "Failing to return `-1` when all elements are equal.",
    ],
    relatedConcepts: ["Distinct Extremes", "Two-Variable Tracking"],
    sequenceOrder: 2,
  },
  {
    id: "jdsa-003",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "reverse-an-array",
    title: "Reverse an Array",
    topic: "Arrays",
    subtopic: "Opposite-Ends Two Pointers",
    difficulty: "Beginner",
    summary:
      "Reverse all elements of an integer array in-place without allocating a second array.",
    externalPlatform: "GeeksforGeeks",
    externalUrl: "https://www.geeksforgeeks.org/problems/reverse-an-array/0",
    language: "Java",
    learningObjective:
      "Build muscle memory with left/right converging pointers and in-place swapping in Java.",
    prerequisites: ["Array indexing", "Temporary variable swap"],
    hints: [
      "Place `left = 0` at the start and `right = arr.length - 1` at the end.",
      "While `left < right`, swap `arr[left]` and `arr[right]` using a `temp` variable.",
      "Move `left++` and `right--` after every swap.",
    ],
    approachExplanation:
      "Opposite-end pointers mirror elements across the center. Stopping at `left < right` avoids un-swapping the middle element on odd-length arrays.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public void reverseArray(int[] arr) {
        int left = 0, right = arr.length - 1;
        while (left < right) {
            int temp = arr[left];
            arr[left] = arr[right];
            arr[right] = temp;
            left++;
            right--;
        }
    }
}`,
    commonMistakes: [
      "Using `while (left <= n - 1)` which swaps twice and restores the original array.",
      "Allocating a new `int[n]` array instead of modifying in-place.",
    ],
    relatedConcepts: ["Two Pointers", "In-Place Algorithm"],
    sequenceOrder: 3,
  },
  {
    id: "jdsa-004",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "check-if-array-is-sorted-and-rotated",
    title: "Check if Array Is Sorted and Rotated",
    topic: "Arrays",
    subtopic: "Circular Order Verification",
    difficulty: "Easy",
    summary:
      "Determine whether an integer array could have originated from sorting a non-decreasing array and rotating it circularly any number of times.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/check-if-array-is-sorted-and-rotated/",
    language: "Java",
    learningObjective:
      "Recognize circular wrap-around comparisons with modulo indexing (`(i + 1) % n`).",
    prerequisites: ["Modulo arithmetic (`%`)", "Sorted order check"],
    hints: [
      "In a sorted array with zero rotations, how many adjacent pairs satisfy `nums[i] > nums[(i + 1) % n]`?",
      "If a sorted array is rotated, there can be at most one index where `nums[i]` drops to a smaller `nums[(i + 1) % n]`.",
      "Count wrap-around inversions across all `i` from `0` to `n - 1` and return `drops <= 1`.",
    ],
    approachExplanation:
      "Counting inversions `(i, (i + 1) % n)` treats the array as a ring. Any rotated non-decreasing sequence has zero drops (all equal or unrotated) or exactly one drop at the rotation pivot.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public boolean check(int[] nums) {
        int drops = 0;
        int n = nums.length;
        for (int i = 0; i < n; i++) {
            if (nums[i] > nums[(i + 1) % n]) {
                drops++;
            }
        }
        return drops <= 1;
    }
}`,
    commonMistakes: [
      "Forgetting to compare the last element `nums[n - 1]` against `nums[0]`.",
      "Using strict `<` checks that fail when duplicate values exist.",
    ],
    relatedConcepts: ["Cyclic Indexing", "Inversion Counting"],
    sequenceOrder: 4,
  },
  {
    id: "jdsa-005",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "running-sum-of-1d-array",
    title: "Running Sum of 1d Array",
    topic: "Arrays",
    subtopic: "Prefix Sums",
    difficulty: "Beginner",
    summary:
      "Transform an input array so each position `i` stores the cumulative sum of elements from index `0` up to `i`.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/running-sum-of-1d-array/",
    language: "Java",
    learningObjective:
      "Build foundational intuition for prefix sums used across subarray and range-query algorithms.",
    prerequisites: ["Basic `for` loop traversal"],
    hints: [
      "Notice that `prefix[i] = prefix[i - 1] + nums[i]` for every `i >= 1`.",
      "You can either build a separate output array or update `nums` in place starting at index `1`.",
      "Keep index `0` unchanged since its running sum is `nums[0]`.",
    ],
    approachExplanation:
      "Each prefix sum reuses the previous prefix value in O(1), turning what would be O(n^2) repeated summation into an O(n) pass.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1) extra space",
    referenceSolution: `class Solution {
    public int[] runningSum(int[] nums) {
        for (int i = 1; i < nums.length; i++) {
            nums[i] += nums[i - 1];
        }
        return nums;
    }
}`,
    commonMistakes: [
      "Starting the loop at `i = 0` and indexing `nums[-1]`.",
      "Re-summing from `0` to `i` inside a nested loop (O(n^2)).",
    ],
    relatedConcepts: ["Prefix Sum", "Dynamic Accumulation"],
    sequenceOrder: 5,
  },
  {
    id: "jdsa-006",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "remove-duplicates-from-sorted-array",
    title: "Remove Duplicates from Sorted Array",
    topic: "Arrays",
    subtopic: "Fast & Slow Pointers",
    difficulty: "Easy",
    summary:
      "Compact a sorted array in-place so each unique element appears once at the front, returning the count `k` of unique elements.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/remove-duplicates-from-sorted-array/",
    language: "Java",
    learningObjective:
      "Separate read pointer exploration from write pointer placement in sorted sequences.",
    prerequisites: ["Sorted array property", "Two-pointer traversal"],
    hints: [
      "Because the array is already sorted, duplicate values always sit adjacently.",
      "Keep a `writeIndex = 1` representing where the next unique number belongs.",
      "Whenever `nums[read] != nums[writeIndex - 1]`, write `nums[writeIndex++] = nums[read]`.",
    ],
    approachExplanation:
      "A slow `writeIndex` marks the boundary of the deduplicated prefix while `read` scans ahead. Whenever `nums[read]` differs from the last written unique item, we copy it forward.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int removeDuplicates(int[] nums) {
        if (nums.length == 0) return 0;
        int write = 1;
        for (int read = 1; read < nums.length; read++) {
            if (nums[read] != nums[write - 1]) {
                nums[write++] = nums[read];
            }
        }
        return write;
    }
}`,
    commonMistakes: [
      "Returning `write - 1` instead of `write` as the unique element length.",
      "Using a `HashSet` and wasting O(n) memory when input is already sorted.",
    ],
    relatedConcepts: ["Read/Write Two Pointers", "In-Place Compaction"],
    sequenceOrder: 6,
  },
  {
    id: "jdsa-007",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "move-zeroes",
    title: "Move Zeroes",
    topic: "Arrays",
    subtopic: "In-Place Partitioning",
    difficulty: "Easy",
    summary:
      "Shift all zeroes to the end of the array in-place while preserving the relative ordering of non-zero elements.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/move-zeroes/",
    language: "Java",
    learningObjective:
      "Apply stable in-place compaction with a write index or swap-based partition.",
    prerequisites: ["Read/Write two pointers"],
    hints: [
      "Keep `insertPos = 0` for placing non-zero elements in their original relative order.",
      "When `nums[i] != 0`, swap `nums[insertPos]` and `nums[i]` (or overwrite and zero-fill remaining slots), then increment `insertPos`.",
      "Swapping in one loop preserves stability and moves zeroes backward automatically.",
    ],
    approachExplanation:
      "Every element strictly before `insertPos` is non-zero, and every element between `insertPos` and `i` is zero. Swapping non-zero items with `nums[insertPos]` keeps order intact in one pass.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public void moveZeroes(int[] nums) {
        int insertPos = 0;
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] != 0) {
                int temp = nums[insertPos];
                nums[insertPos] = nums[i];
                nums[i] = temp;
                insertPos++;
            }
        }
    }
}`,
    commonMistakes: [
      "Using left/right swaps from the end, which breaks relative order of non-zero values.",
      "Skipping the trailing zero fill if choosing overwrite instead of swap.",
    ],
    relatedConcepts: ["Stable Partitioning", "Two Pointers"],
    sequenceOrder: 7,
  },
  {
    id: "jdsa-008",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "rotate-array",
    title: "Rotate Array",
    topic: "Arrays",
    subtopic: "Three-Reversal Technique",
    difficulty: "Medium",
    summary:
      "Rotate an array circularly to the right by `k` steps using O(1) auxiliary space.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/rotate-array/",
    language: "Java",
    learningObjective:
      "Master the three-step reversal identity to perform cyclic array rotations in-place.",
    prerequisites: ["Modulo normalization (`k %= n`)", "In-place array reversal"],
    hints: [
      "Remember that rotating by `k >= nums.length` wraps around, so first reduce `k %= nums.length`.",
      "Reverse the entire array `[0, n - 1]` so the last `k` elements move to the front in reverse order.",
      "Reverse the first `k` elements `[0, k - 1]` and the remaining `[k, n - 1]` to restore original order.",
    ],
    approachExplanation:
      "Splitting `[A | B]` and reversing all elements produces `[B_rev | A_rev]`. Reversing each segment individually yields `[B | A]`, completing the right rotation in O(1) space.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public void rotate(int[] nums, int k) {
        int n = nums.length;
        k %= n;
        if (k == 0) return;
        reverse(nums, 0, n - 1);
        reverse(nums, 0, k - 1);
        reverse(nums, k, n - 1);
    }

    private void reverse(int[] nums, int l, int r) {
        while (l < r) {
            int temp = nums[l];
            nums[l++] = nums[r];
            nums[r--] = temp;
        }
    }
}`,
    commonMistakes: [
      "Forgetting `k %= n`, causing `ArrayIndexOutOfBoundsException` when `k > n`.",
      "Rotating one step at a time `k` times, which takes O(n * k) time.",
    ],
    relatedConcepts: ["Modular Arithmetic", "Block Swap / Reversal"],
    sequenceOrder: 8,
  },
  {
    id: "jdsa-009",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "missing-number",
    title: "Missing Number",
    topic: "Arrays",
    subtopic: "XOR & Arithmetic Series",
    difficulty: "Easy",
    summary:
      "Given `n` distinct integers chosen from `[0, n]`, identify the single missing value in linear time and constant space.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/missing-number/",
    language: "Java",
    learningObjective:
      "Contrast Gauss sum formula with XOR cancellation to eliminate overflow concerns.",
    prerequisites: ["Bitwise XOR (`^`) properties (`a ^ a = 0`, `a ^ 0 = a`)"],
    hints: [
      "Notice every index `0..n-1` plus `n` spans the full `[0..n]` range.",
      "XOR cancels matching values (`x ^ x == 0`) regardless of order.",
      "Start `xor = nums.length` and XOR with both `i` and `nums[i]` for every `i`.",
    ],
    approachExplanation:
      "XORing all expected indices `[0..n]` with all present array values cancels every matched pair, leaving only the missing integer without risking 32-bit integer addition overflow.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int missingNumber(int[] nums) {
        int xor = nums.length;
        for (int i = 0; i < nums.length; i++) {
            xor ^= i ^ nums[i];
        }
        return xor;
    }
}`,
    commonMistakes: [
      "Overflowing `int` when multiplying `n * (n + 1) / 2` for very large `n`.",
      "Sorting the array first (`O(n log n)`).",
    ],
    relatedConcepts: ["Bit Manipulation (XOR)", "Arithmetic Progression"],
    sequenceOrder: 9,
  },
  {
    id: "jdsa-010",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "max-consecutive-ones",
    title: "Max Consecutive Ones",
    topic: "Arrays",
    subtopic: "Streak Counting",
    difficulty: "Easy",
    summary:
      "Count the longest contiguous run of `1`s inside a binary array of `0`s and `1`s.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/max-consecutive-ones/",
    language: "Java",
    learningObjective:
      "Maintain a resettable streak counter and global maximum in a single scan.",
    prerequisites: ["Linear scan", "`Math.max`"],
    hints: [
      "Maintain `currentStreak` and `best` initialized to `0`.",
      "Increment `currentStreak` on `1` and update `best = Math.max(best, currentStreak)`.",
      "Reset `currentStreak = 0` immediately whenever `0` is encountered.",
    ],
    approachExplanation:
      "Whenever a `1` continues a streak, we grow `currentStreak` and update `best`; encountering `0` resets the active window back to zero.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int findMaxConsecutiveOnes(int[] nums) {
        int best = 0;
        int current = 0;
        for (int num : nums) {
            if (num == 1) {
                current++;
                best = Math.max(best, current);
            } else {
                current = 0;
            }
        }
        return best;
    }
}`,
    commonMistakes: [
      "Only updating `best` inside the `else` branch and missing a streak ending at the final element.",
    ],
    relatedConcepts: ["Contiguous Run", "State Reset"],
    sequenceOrder: 10,
  },
  {
    id: "jdsa-011",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "two-sum",
    title: "Two Sum",
    topic: "Arrays",
    subtopic: "Complement Lookup",
    difficulty: "Easy",
    summary:
      "Return the two distinct indices whose array values add up to a given `target` sum.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/two-sum/",
    language: "Java",
    learningObjective:
      "Trade O(n) lookup memory via a Java `HashMap` to speed up quadratic pair search to O(n).",
    prerequisites: ["Java `HashMap<Integer, Integer>`", "Complement arithmetic (`target - nums[i]`)"],
    hints: [
      "Instead of testing all pairs `(i, j)` in O(n^2), think: for `nums[i]`, what exact number must we look for?",
      "Check whether `complement = target - nums[i]` was seen at an earlier index in a `HashMap`.",
      "Insert `map.put(nums[i], i)` *after* checking the map so the same element is never reused.",
    ],
    approachExplanation:
      "A single-pass `HashMap` stores `value -> index` for visited items. Checking `target - nums[i]` before inserting guarantees distinct indices in O(n) expected time.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (seen.containsKey(complement)) {
                return new int[] { seen.get(complement), i };
            }
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}`,
    commonMistakes: [
      "Sorting the array first and returning sorted indices instead of original indices.",
      "Putting all elements into the map before checking, failing on `target = 6, nums = [3, 3]` if index check is missing.",
    ],
    relatedConcepts: ["HashMap Complement", "Space-Time Tradeoff"],
    sequenceOrder: 11,
  },
  {
    id: "jdsa-012",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "best-time-to-buy-and-sell-stock",
    title: "Best Time to Buy and Sell Stock",
    topic: "Arrays",
    subtopic: "Prefix Minimum Tracking",
    difficulty: "Easy",
    summary:
      "Given daily stock prices, compute the highest profit achievable from at most one buy followed later by one sell.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
    language: "Java",
    learningObjective:
      "Maintain the minimum prefix price seen prior to the current sell day.",
    prerequisites: ["Prefix minimum invariant"],
    hints: [
      "You cannot sell before buying, so for sell day `i`, the ideal buy price is the minimum seen across `0..i-1`.",
      "Track `minPrice = Integer.MAX_VALUE` and `maxProfit = 0`.",
      "Update `minPrice` when a cheaper price appears; otherwise update `maxProfit = Math.max(maxProfit, price - minPrice)`.",
    ],
    approachExplanation:
      "At each price, considering it as a sell point against the lowest historical buy price checks every valid transaction pair implicitly in one O(n) pass.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int maxProfit(int[] prices) {
        int minPrice = Integer.MAX_VALUE;
        int maxProfit = 0;
        for (int price : prices) {
            if (price < minPrice) {
                minPrice = price;
            } else {
                maxProfit = Math.max(maxProfit, price - minPrice);
            }
        }
        return maxProfit;
    }
}`,
    commonMistakes: [
      "Finding global max minus global min even if max precedes min.",
      "Using negative initial profit instead of returning `0` when prices strictly decline.",
    ],
    relatedConcepts: ["Greedy Scan", "Prefix Minimum"],
    sequenceOrder: 12,
  },
  {
    id: "jdsa-013",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "maximum-subarray",
    title: "Maximum Subarray",
    topic: "Arrays",
    subtopic: "Kadane's Algorithm",
    difficulty: "Medium",
    summary:
      "Compute the largest possible sum of any non-empty contiguous subarray inside an integer array.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/maximum-subarray/",
    language: "Java",
    learningObjective:
      "Understand Kadane's local-vs-reset choice when a running subarray sum turns detrimental.",
    prerequisites: ["Running sum tracking"],
    hints: [
      "At element `nums[i]`, you either extend the previous subarray (`currSum + nums[i]`) or start fresh at `nums[i]`.",
      "Notice extending helps only when `currSum > 0`; otherwise starting fresh at `nums[i]` is better.",
      "Initialize both `currSum` and `bestSum` to `nums[0]` so all-negative arrays still work.",
    ],
    approachExplanation:
      "Kadane's algorithm sets `currSum = Math.max(nums[i], currSum + nums[i])` and tracks `bestSum = Math.max(bestSum, currSum)` across the array.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int maxSubArray(int[] nums) {
        int currSum = nums[0];
        int bestSum = nums[0];
        for (int i = 1; i < nums.length; i++) {
            currSum = Math.max(nums[i], currSum + nums[i]);
            bestSum = Math.max(bestSum, currSum);
        }
        return bestSum;
    }
}`,
    commonMistakes: [
      "Initializing `bestSum = 0`, which gives `0` instead of the least negative element when all inputs are negative.",
    ],
    relatedConcepts: ["Kadane's Algorithm", "1D Dynamic Programming"],
    sequenceOrder: 13,
  },
  {
    id: "jdsa-014",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "sort-colors",
    title: "Sort Colors",
    topic: "Arrays",
    subtopic: "Dutch National Flag (3-Way Partition)",
    difficulty: "Medium",
    summary:
      "Sort an array containing only `0`, `1`, and `2` in-place within one linear traversal.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/sort-colors/",
    language: "Java",
    learningObjective:
      "Maintain three invariant partitions `[0..low-1]`, `[low..mid-1]`, and `[high+1..n-1]` using three pointers.",
    prerequisites: ["Two-pointer swaps"],
    hints: [
      "Divide the array with `low`, `mid`, and `high` pointers for `0`s (left), `1`s (middle), and `2`s (right).",
      "When `nums[mid] == 0`, swap with `low` and advance both `low` and `mid`.",
      "When `nums[mid] == 2`, swap with `high` and decrement `high` ONLY—do not advance `mid` yet because the swapped element hasn't been inspected.",
    ],
    approachExplanation:
      "Dijkstra's Dutch National Flag algorithm scans `[mid..high]` until `mid > high`, placing every `0` before `low` and every `2` after `high` in one O(n) pass.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public void sortColors(int[] nums) {
        int low = 0, mid = 0, high = nums.length - 1;
        while (mid <= high) {
            if (nums[mid] == 0) {
                swap(nums, low++, mid++);
            } else if (nums[mid] == 1) {
                mid++;
            } else {
                swap(nums, mid, high--);
            }
        }
    }

    private void swap(int[] nums, int i, int j) {
        int temp = nums[i];
        nums[i] = nums[j];
        nums[j] = temp;
    }
}`,
    commonMistakes: [
      "Incrementing `mid` after swapping with `nums[high]`, skipping inspection of the newly placed item.",
    ],
    relatedConcepts: ["3-Way Partition", "QuickSort Partitioning"],
    sequenceOrder: 14,
  },
  {
    id: "jdsa-015",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "product-of-array-except-self",
    title: "Product of Array Except Self",
    topic: "Arrays",
    subtopic: "Prefix & Suffix Accumulation",
    difficulty: "Medium",
    summary:
      "Build an array where each index `i` equals the product of all elements other than `nums[i]`, without using division.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/product-of-array-except-self/",
    language: "Java",
    learningObjective:
      "Combine forward prefix sweeps and backward suffix sweeps inside the result array for O(1) extra space.",
    prerequisites: ["Prefix Sum pattern"],
    hints: [
      "Division fails cleanly if zeroes appear in the array and is prohibited here.",
      "Every answer position equals `(product of all elements strictly left of i) * (product of all elements strictly right of i)`.",
      "First store left prefix products in `ans[]`, then sweep right-to-left with a running `suffix` accumulator.",
    ],
    approachExplanation:
      "First pass populates `ans[i]` with the product of indices `[0..i-1]`. Second backward pass multiplies each `ans[i]` by the running suffix product from `[i+1..n-1]`.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1) extra space (excluding output array)",
    referenceSolution: `class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] ans = new int[n];
        ans[0] = 1;
        for (int i = 1; i < n; i++) {
            ans[i] = ans[i - 1] * nums[i - 1];
        }
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) {
            ans[i] *= suffix;
            suffix *= nums[i];
        }
        return ans;
    }
}`,
    commonMistakes: [
      "Using total product divided by `nums[i]`, which throws `ArithmeticException` on zeroes.",
    ],
    relatedConcepts: ["Prefix & Suffix Products", "O(1) Auxiliary Output Reuse"],
    sequenceOrder: 15,
  },
];
