import type {
  LearningLesson,
  LearningModule,
  LearningProblem,
} from "@/types/learning";

const TRACK_ID = "java-dsa-100";
const MODULE_ID = "java-dsa-03-searching-sorting";
const LESSON_ID = "lesson-java-dsa-03-searching-sorting";

export const M03_MODULE: LearningModule = {
  id: MODULE_ID,
  trackId: TRACK_ID,
  slug: "searching-sorting",
  title: "3. Searching & Sorting",
  description:
    "Master binary search invariants (lower/upper bound, rotated arrays, search on answer), elementary sorts, Merge Sort, and interval sorting.",
  prerequisites: [
    "Array traversal and two pointers",
    "Overflow-safe midpoint calculation: `low + (high - low) / 2`",
    "Comparator sorting in Java (`Arrays.sort(arr, (a, b) -> ...)`)",
  ],
  learnFirstBullets: [
    "Use `int mid = low + (high - low) / 2;` to avoid signed 32-bit integer overflow.",
    "Track whether a binary search boundary shrinks toward the left (`high = mid - 1`) or stores a candidate (`ans = mid`).",
    "Merge Sort gives guaranteed O(n log n) time cleanly when `Arrays.sort` on primitives uses Dual-Pivot Quicksort.",
  ],
  estimatedHours: 8,
  sortOrder: 3,
};

export const M03_LESSON: LearningLesson = {
  id: LESSON_ID,
  trackId: TRACK_ID,
  moduleId: MODULE_ID,
  slug: "binary-search-and-sorting-patterns",
  title: "Binary Search Boundaries, Rotated Arrays & Interval Merging",
  summary:
    "Build bug-free binary search templates (exact match, lower bound, answer-space search) alongside Merge Sort and interval sorting in Java.",
  keyConcepts: [
    "Loop condition `while (low <= high)` vs `while (low < high)`",
    "Sorted-half elimination in rotated arrays",
    "Divide-and-conquer Merge Sort in Java",
    "Sorting 2D interval arrays with lambda comparators",
  ],
  prerequisites: ["Arrays (Module 1)"],
  codeExample: `public class BinarySearchPrimer {
  public static int lowerBound(int[] nums, int target) {
    int lo = 0, hi = nums.length;
    while (lo < hi) {
      int mid = lo + (hi - lo) / 2;
      if (nums[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }
}`,
  language: "Java",
  sortOrder: 3,
};

export const M03_PROBLEMS: LearningProblem[] = [
  {
    id: "jdsa-026",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "array-linear-search",
    title: "Search an Element in an Array",
    topic: "Searching & Sorting",
    subtopic: "Linear Search",
    difficulty: "Beginner",
    summary:
      "Find the first 0-based index of target value `x` inside an unsorted array, or return `-1` if absent.",
    externalPlatform: "GeeksforGeeks",
    externalUrl:
      "https://www.geeksforgeeks.org/problems/search-an-element-in-an-array-1587115620/1",
    language: "Java",
    learningObjective:
      "Contrast unsorted linear search O(n) against sorted binary search O(log n).",
    prerequisites: ["Array traversal"],
    hints: [
      "Iterate from index `0` up to `arr.length - 1`.",
      "Return `i` immediately on the first match (`arr[i] == x`).",
      "Return `-1` if the loop ends without finding `x`.",
    ],
    approachExplanation:
      "On unsorted data, no ordering invariant exists, so checking left-to-right returns the earliest matching index in O(n) time.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    static int search(int arr[], int x) {
        for (int i = 0; i < arr.length; i++) {
            if (arr[i] == x) return i;
        }
        return -1;
    }
}`,
    commonMistakes: ["Continuing to scan after finding the first match and returning the last occurrence."],
    relatedConcepts: ["Sequential Search", "Early Return"],
    sequenceOrder: 26,
  },
  {
    id: "jdsa-027",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "bubble-sort",
    title: "Bubble Sort",
    topic: "Searching & Sorting",
    subtopic: "Elementary Comparison Sorting",
    difficulty: "Beginner",
    summary:
      "Sort an integer array in ascending order using repeated adjacent passes while stopping early when already sorted.",
    externalPlatform: "GeeksforGeeks",
    externalUrl: "https://www.geeksforgeeks.org/problems/bubble-sort/1",
    language: "Java",
    learningObjective:
      "Implement stable O(n^2) sorting with early termination optimization for already-sorted arrays.",
    prerequisites: ["Nested `for` loops", "In-place swap"],
    hints: [
      "Each outer pass `i` bubbles the largest remaining unsorted element to `n - 1 - i`.",
      "Track `boolean swapped = false;` inside each pass.",
      "If zero swaps occur during a full pass, break early.",
    ],
    approachExplanation:
      "Adjacent swaps place one final element per pass. Adding a `swapped` flag turns best-case already-sorted inputs into O(n).",
    timeComplexity: "O(n^2) worst/avg, O(n) best",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public static void bubbleSort(int arr[]) {
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            boolean swapped = false;
            for (int j = 0; j < n - 1 - i; j++) {
                if (arr[j] > arr[j + 1]) {
                    int tmp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = tmp;
                    swapped = true;
                }
            }
            if (!swapped) break;
        }
    }
}`,
    commonMistakes: ["Running inner loop to `n - 1` every pass instead of `n - 1 - i`."],
    relatedConcepts: ["Stable Sorting", "Adaptive Early Exit"],
    sequenceOrder: 27,
  },
  {
    id: "jdsa-028",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "binary-search",
    title: "Binary Search",
    topic: "Searching & Sorting",
    subtopic: "Standard Binary Search",
    difficulty: "Easy",
    summary:
      "Locate a target integer in an ascending sorted array in logarithmic time, returning its index or `-1`.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/binary-search/",
    language: "Java",
    learningObjective:
      "Write iterative overflow-safe binary search cleanly.",
    prerequisites: ["Sorted ascending invariant"],
    hints: [
      "Initialize `low = 0` and `high = nums.length - 1`.",
      "Use `int mid = low + (high - low) / 2;`.",
      "Eliminate half the search space each iteration until `low > high`.",
    ],
    approachExplanation:
      "Comparing `nums[mid]` with `target` halves `[low..high]` on each step, requiring at most `floor(log2(n)) + 1` comparisons.",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int search(int[] nums, int target) {
        int low = 0, high = nums.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }
}`,
    commonMistakes: ["Using `while (low < high)` and missing single-element checks."],
    relatedConcepts: ["Divide & Conquer", "Logarithmic Search"],
    sequenceOrder: 28,
  },
  {
    id: "jdsa-029",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "search-insert-position",
    title: "Search Insert Position",
    topic: "Searching & Sorting",
    subtopic: "Lower Bound Binary Search",
    difficulty: "Easy",
    summary:
      "Return the index where `target` resides in a sorted distinct array, or the sorted index where it should be inserted.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/search-insert-position/",
    language: "Java",
    learningObjective:
      "Recognize why `low` naturally lands on the lower-bound insertion point when binary search terminates.",
    prerequisites: ["Standard Binary Search"],
    hints: [
      "Think of this as finding the first index `i` where `nums[i] >= target`.",
      "Run standard binary search with `while (low <= high)`.",
      "If not found, `low` stops right past the largest value smaller than `target`—which is the insertion index.",
    ],
    approachExplanation:
      "Every step preserves the invariant that elements before `low` are strictly less than `target`, so when `low > high`, `low` equals the exact sorted insertion index.",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int searchInsert(int[] nums, int target) {
        int low = 0, high = nums.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return low;
    }
}`,
    commonMistakes: ["Returning `high` instead of `low` when `target` is smaller than all elements."],
    relatedConcepts: ["Lower Bound", "Loop Invariant"],
    sequenceOrder: 29,
  },
  {
    id: "jdsa-030",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "sqrtx",
    title: "Sqrt(x)",
    topic: "Searching & Sorting",
    subtopic: "Binary Search on Answer",
    difficulty: "Easy",
    summary:
      "Compute `floor(sqrt(x))` for a non-negative integer without invoking built-in exponent/root functions.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/sqrtx/",
    language: "Java",
    learningObjective:
      "Apply binary search over a monotonic numeric answer space and prevent multiplication overflow with `long` or division.",
    prerequisites: ["Binary Search", "32-bit `int` vs 64-bit `long` bounds"],
    hints: [
      "The square root of `x >= 1` lies between `1` and `x / 2 + 1`.",
      "Watch out: `mid * mid` overflows 32-bit `int` when `x` nears `Integer.MAX_VALUE`—cast to `long` or compare `mid <= x / mid`.",
      "Whenever `mid <= x / mid`, record `ans = mid` and search right (`low = mid + 1`).",
    ],
    approachExplanation:
      "Because `k * k <= x` is monotonic, binary search on `[1..x]` finds the largest integer satisfying `mid <= x / mid` in O(log x) steps.",
    timeComplexity: "O(log x)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int mySqrt(int x) {
        if (x < 2) return x;
        int low = 1, high = x / 2, ans = 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (mid <= x / mid) {
                ans = mid;
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return ans;
    }
}`,
    commonMistakes: ["Computing `mid * mid` in `int` and overflowing cleanly into negative numbers."],
    relatedConcepts: ["Binary Search on Answer", "Integer Overflow Prevention"],
    sequenceOrder: 30,
  },
  {
    id: "jdsa-031",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "merge-sorted-array",
    title: "Merge Sorted Array",
    topic: "Searching & Sorting",
    subtopic: "Backward Two-Pointer Merge",
    difficulty: "Easy",
    summary:
      "Merge sorted array `nums2` of size `n` into sorted `nums1` (which has trailing buffer space of size `n`) in-place.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/merge-sorted-array/",
    language: "Java",
    learningObjective:
      "Merge from back to front to utilize trailing buffer capacity with zero extra memory.",
    prerequisites: ["Two-pointer merge step"],
    hints: [
      "Merging front-to-back overwrites unread elements in `nums1` unless you copy `nums1` first.",
      "Instead place the largest elements at the empty back slots starting at `write = m + n - 1`.",
      "While `p2 >= 0`, copy whichever of `nums1[p1]` or `nums2[p2]` is larger.",
    ],
    approachExplanation:
      "Writing backward from `m + n - 1` never clobbers untouched prefix elements in `nums1[0..m-1]`, achieving O(m + n) time and O(1) space.",
    timeComplexity: "O(m + n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        int p1 = m - 1, p2 = n - 1, write = m + n - 1;
        while (p2 >= 0) {
            if (p1 >= 0 && nums1[p1] > nums2[p2]) {
                nums1[write--] = nums1[p1--];
            } else {
                nums1[write--] = nums2[p2--];
            }
        }
    }
}`,
    commonMistakes: ["Checking `p1 >= 0` improperly and reading `nums1[-1]` when `m == 0`."],
    relatedConcepts: ["In-Place Merge", "Merge Sort Combine Step"],
    sequenceOrder: 31,
  },
  {
    id: "jdsa-032",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "floor-in-a-sorted-array",
    title: "Floor in a Sorted Array",
    topic: "Searching & Sorting",
    subtopic: "Candidate Tracking Binary Search",
    difficulty: "Easy",
    summary:
      "Find the 0-based index of the largest element in a sorted array that is less than or equal to `x`, or `-1` if none exists.",
    externalPlatform: "GeeksforGeeks",
    externalUrl:
      "https://www.geeksforgeeks.org/problems/floor-in-a-sorted-array-1587115620/1",
    language: "Java",
    learningObjective:
      "Handle duplicate values cleanly when tracking the right-most floor candidate.",
    prerequisites: ["Lower/Upper bound binary search"],
    hints: [
      "Initialize `ans = -1`.",
      "Whenever `arr[mid] <= x`, `mid` is a valid floor candidate (even better ones may lie to the right), so store `ans = mid` and set `low = mid + 1`.",
      "When `arr[mid] > x`, eliminate the right side via `high = mid - 1`.",
    ],
    approachExplanation:
      "Recording `ans = mid` whenever `arr[mid] <= x` and pushing `low = mid + 1` guarantees finding the rightmost index `<= x`, handling duplicates cleanly.",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    static int findFloor(int[] arr, int x) {
        int low = 0, high = arr.length - 1, ans = -1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (arr[mid] <= x) {
                ans = mid;
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return ans;
    }
}`,
    commonMistakes: ["Returning immediately on `arr[mid] == x`, missing the rightmost duplicate index."],
    relatedConcepts: ["Upper Bound - 1", "Binary Search Candidate"],
    sequenceOrder: 32,
  },
  {
    id: "jdsa-033",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "find-first-and-last-position",
    title: "Find First and Last Position of Element in Sorted Array",
    topic: "Searching & Sorting",
    subtopic: "Lower & Upper Bounds",
    difficulty: "Medium",
    summary:
      "Locate the starting and ending indices of a `target` value inside a sorted array with duplicates in O(log n) time.",
    externalPlatform: "LeetCode",
    externalUrl:
      "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/",
    language: "Java",
    learningObjective:
      "Parameterize a reusable bound-finding binary search helper for first and last matches.",
    prerequisites: ["Candidate-tracking binary search"],
    hints: [
      "Run two binary searches: one biased leftward (`high = mid - 1` on match) and one biased rightward (`low = mid + 1` on match).",
      "Share a helper `findBound(nums, target, findFirst)` so logic isn't duplicated.",
      "If first occurrence returns `-1`, skip the second search and return `[-1, -1]`.",
    ],
    approachExplanation:
      "After finding `nums[mid] == target`, continuing left reveals the earliest index while continuing right reveals the latest index in O(log n).",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int[] searchRange(int[] nums, int target) {
        int first = findBound(nums, target, true);
        if (first == -1) return new int[] { -1, -1 };
        int last = findBound(nums, target, false);
        return new int[] { first, last };
    }

    private int findBound(int[] nums, int target, boolean findFirst) {
        int low = 0, high = nums.length - 1, bound = -1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == target) {
                bound = mid;
                if (findFirst) high = mid - 1;
                else low = mid + 1;
            } else if (nums[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return bound;
    }
}`,
    commonMistakes: ["Linearly scanning left and right from the match, which degrades to O(n) on many duplicates."],
    relatedConcepts: ["Lower Bound", "Upper Bound"],
    sequenceOrder: 33,
  },
  {
    id: "jdsa-034",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "search-in-rotated-sorted-array",
    title: "Search in Rotated Sorted Array",
    topic: "Searching & Sorting",
    subtopic: "Modified Binary Search",
    difficulty: "Medium",
    summary:
      "Find `target` inside a distinct rotated ascending array in strictly O(log n) time.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
    language: "Java",
    learningObjective:
      "Exploit the property that at least one half (`[low..mid]` or `[mid..high]`) is always sorted.",
    prerequisites: ["Standard Binary Search"],
    hints: [
      "Split at `mid`: either `nums[low] <= nums[mid]` (left half is sorted) or the right half `[mid..high]` is sorted.",
      "Test whether `target` lies inside the sorted half's `[min..max]` interval.",
      "If yes, search inside that sorted half; otherwise discard it and search the other half.",
    ],
    approachExplanation:
      "A single rotation pivot breaks monotonicity at only one point, so one of the two halves relative to `mid` must be strictly sorted and enables O(1) range checking.",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int search(int[] nums, int target) {
        int low = 0, high = nums.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == target) return mid;
            if (nums[low] <= nums[mid]) {
                if (target >= nums[low] && target < nums[mid]) high = mid - 1;
                else low = mid + 1;
            } else {
                if (target > nums[mid] && target <= nums[high]) low = mid + 1;
                else high = mid - 1;
            }
        }
        return -1;
    }
}`,
    commonMistakes: ["Using `<` instead of `<=` in `nums[low] <= nums[mid]` when `low == mid` (2-element subarray)."],
    relatedConcepts: ["Pivot Search", "Sorted Half Invariant"],
    sequenceOrder: 34,
  },
  {
    id: "jdsa-035",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "find-peak-element",
    title: "Find Peak Element",
    topic: "Searching & Sorting",
    subtopic: "Slope Binary Search",
    difficulty: "Medium",
    summary:
      "Return the index of any local peak element strictly greater than its adjacent neighbors in O(log n) time.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/find-peak-element/",
    language: "Java",
    learningObjective:
      "Apply binary search on unsorted arrays using local slope direction.",
    prerequisites: ["`while (low < high)` binary search pattern"],
    hints: [
      "Think of adjacent boundary heights `nums[-1] = -inf` and `nums[n] = -inf`.",
      "If `nums[mid] < nums[mid + 1]`, the slope rises rightward, guaranteeing at least one peak in `[mid + 1..high]`.",
      "Otherwise a peak is guaranteed in `[low..mid]` (`high = mid`).",
    ],
    approachExplanation:
      "Even though the array isn't sorted globally, following any upward slope (`nums[mid] < nums[mid + 1]`) always traps at least one peak inside `[low..high]` until `low == high`.",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int findPeakElement(int[] nums) {
        int low = 0, high = nums.length - 1;
        while (low < high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] < nums[mid + 1]) {
                low = mid + 1;
            } else {
                high = mid;
            }
        }
        return low;
    }
}`,
    commonMistakes: ["Accessing `nums[mid + 1]` when `low == high` (prevented by `while (low < high)`)."],
    relatedConcepts: ["Unimodal / Local Optima", "Binary Search Invariant"],
    sequenceOrder: 35,
  },
  {
    id: "jdsa-036",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "sort-an-array",
    title: "Sort an Array",
    topic: "Searching & Sorting",
    subtopic: "Merge Sort (Divide & Conquer)",
    difficulty: "Medium",
    summary:
      "Implement an O(n log n) guaranteed sorting algorithm cleanly without relying on built-in `Arrays.sort`.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/sort-an-array/",
    language: "Java",
    learningObjective:
      "Write top-down Merge Sort in Java using a shared scratch buffer to avoid repeated allocations.",
    prerequisites: ["Recursion basics", "Two-way sorted merge"],
    hints: [
      "Standard Quicksort degrades to O(n^2) on adversarial inputs unless randomized; Merge Sort is always O(n log n).",
      "Allocate a single temporary `int[nums.length]` array once and pass it through recursive calls.",
      "Split `[l..r]` at `mid`, sort left and right halves, then merge both sorted slices via the scratch buffer.",
    ],
    approachExplanation:
      "Divide-and-conquer halves the array log2(n) times and merges each level in O(n). Reusing one scratch buffer prevents garbage collection churn.",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    referenceSolution: `class Solution {
    public int[] sortArray(int[] nums) {
        int[] temp = new int[nums.length];
        mergeSort(nums, temp, 0, nums.length - 1);
        return nums;
    }

    private void mergeSort(int[] nums, int[] temp, int l, int r) {
        if (l >= r) return;
        int mid = l + (r - l) / 2;
        mergeSort(nums, temp, l, mid);
        mergeSort(nums, temp, mid + 1, r);
        merge(nums, temp, l, mid, r);
    }

    private void merge(int[] nums, int[] temp, int l, int mid, int r) {
        System.arraycopy(nums, l, temp, l, r - l + 1);
        int i = l, j = mid + 1, k = l;
        while (i <= mid && j <= r) {
            if (temp[i] <= temp[j]) nums[k++] = temp[i++];
            else nums[k++] = temp[j++];
        }
        while (i <= mid) nums[k++] = temp[i++];
        while (j <= r) nums[k++] = temp[j++];
    }
}`,
    commonMistakes: ["Allocating new left/right subarrays on every recursive `merge` call."],
    relatedConcepts: ["Merge Sort", "Divide & Conquer", "Stable Sorting"],
    sequenceOrder: 36,
  },
  {
    id: "jdsa-037",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "merge-intervals",
    title: "Merge Intervals",
    topic: "Searching & Sorting",
    subtopic: "Interval Sorting & Sweeping",
    difficulty: "Medium",
    summary:
      "Combine all overlapping `[start, end]` intervals into a minimal list of disjoint sorted intervals.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/merge-intervals/",
    language: "Java",
    learningObjective:
      "Sort 2D intervals using `Integer.compare` in Java and sweep-merge overlaps.",
    prerequisites: ["Java `List<int[]>`", "`Arrays.sort` lambda comparators"],
    hints: [
      "Sort `intervals` by start time ascending: `Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]))`.",
      "Keep `current` interval and compare next interval's `next[0]` against `current[1]`.",
      "If `next[0] <= current[1]`, extend `current[1] = Math.max(current[1], next[1])`; otherwise push `current` and start a new one.",
    ],
    approachExplanation:
      "Once sorted by start points, all intervals that can merge with the active interval appear contiguously, allowing a single linear sweep to coalesce overlaps.",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> merged = new ArrayList<>();
        int[] current = intervals[0];
        for (int i = 1; i < intervals.length; i++) {
            if (intervals[i][0] <= current[1]) {
                current[1] = Math.max(current[1], intervals[i][1]);
            } else {
                merged.add(current);
                current = intervals[i];
            }
        }
        merged.add(current);
        return merged.toArray(new int[merged.size()][]);
    }
}`,
    commonMistakes: [
      "Forgetting `Math.max` when an earlier interval completely encloses a shorter later interval like `[1, 10]` and `[2, 5]`.",
    ],
    relatedConcepts: ["Sweep Line", "Custom Comparator"],
    sequenceOrder: 37,
  },
];
