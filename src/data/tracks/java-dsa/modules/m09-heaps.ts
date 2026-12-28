import type {
  LearningLesson,
  LearningModule,
  LearningProblem,
} from "@/types/learning";

const TRACK_ID = "java-dsa-100";
const MODULE_ID = "java-dsa-09-heaps";
const LESSON_ID = "lesson-java-dsa-09-heaps";

export const M09_MODULE: LearningModule = {
  id: MODULE_ID,
  trackId: TRACK_ID,
  slug: "heaps-priority-queues",
  title: "9. Heaps & Priority Queues",
  description:
    "Master Java `PriorityQueue` (Min-Heap & Max-Heap), top-K bounded heaps in O(n log k), and custom distance/frequency comparators.",
  prerequisites: [
    "Java `PriorityQueue<T>` natural ordering (Min-Heap by default)",
    "Safe comparators (`Comparator.reverseOrder()` or `Integer.compare` instead of `b - a` overflow!)",
    "Heap push/pop O(log k) complexity",
  ],
  learnFirstBullets: [
    "Counter-intuitive rule: use a **Min-Heap** of size `k` to maintain the **k largest** elements (`heap.peek()` is the k-th largest!).",
    "Use a **Max-Heap** of size `k` (or poll all) for k smallest/closest queries.",
    "Always avoid `a - b` subtraction in comparators when values might exceed half of `Integer.MAX_VALUE`; prefer `Integer.compare`.",
  ],
  estimatedHours: 4,
  sortOrder: 9,
};

export const M09_LESSON: LearningLesson = {
  id: LESSON_ID,
  trackId: TRACK_ID,
  moduleId: MODULE_ID,
  slug: "priority-queue-top-k-pattern",
  title: "Min-Heaps vs Max-Heaps & Top-K Bounded Priority Queues in Java",
  summary:
    "Learn Java `PriorityQueue` idioms, bounded size-k top-k eviction, and overflow-safe custom comparators.",
  keyConcepts: [
    "Min-heap size `k` for k-th largest problems",
    "`PriorityQueue<>(Comparator.reverseOrder())` for Max-Heap",
    "Frequency Map + Heap composition",
    "Safe squared Euclidean distance ordering",
  ],
  prerequisites: ["Hashing (Module 7)", "Binary Trees intuition (Module 8)"],
  codeExample: `import java.util.*;

public class HeapPrimer {
  public static PriorityQueue<Integer> minHeap() {
    return new PriorityQueue<>(); // smallest element always at peek()
  }

  public static PriorityQueue<Integer> maxHeap() {
    return new PriorityQueue<>(Comparator.reverseOrder());
  }
}`,
  language: "Java",
  sortOrder: 9,
};

export const M09_PROBLEMS: LearningProblem[] = [
  {
    id: "jdsa-086",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "kth-largest-element-in-a-stream",
    title: "Kth Largest Element in a Stream",
    topic: "Heaps & Priority Queues",
    subtopic: "Bounded Streaming Min-Heap",
    difficulty: "Easy",
    summary:
      "Design a streaming class that efficiently maintains the `k`-th largest score every time a new score arrives via `add(val)`.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/kth-largest-element-in-a-stream/",
    language: "Java",
    learningObjective:
      "Use a size-`k` Min-Heap so the root `peek()` is always the exact `k`-th largest item.",
    prerequisites: ["Java `PriorityQueue` basics"],
    hints: [
      "Only the top `k` largest values ever matter—everything smaller than the `k`-th largest can be discarded safely.",
      "Keep a Min-Heap `PriorityQueue<Integer>` capped at `size <= k`.",
      "Whenever `pq.size() > k`, `pq.poll()` drops the smallest excess element, leaving the `k`-th largest right at `pq.peek()`.",
    ],
    approachExplanation:
      "Evicting whenever heap size exceeds `k` guarantees the heap stores the `k` biggest items seen so far, making `pq.peek()` the `k`-th largest in O(1) after O(log k) insertion.",
    timeComplexity: "O(log k) per `add`, O(N log k) init",
    spaceComplexity: "O(k)",
    referenceSolution: `import java.util.PriorityQueue;

class KthLargest {
    private final PriorityQueue<Integer> minHeap = new PriorityQueue<>();
    private final int k;

    public KthLargest(int k, int[] nums) {
        this.k = k;
        for (int num : nums) {
            add(num);
        }
    }

    public int add(int val) {
        minHeap.offer(val);
        if (minHeap.size() > k) {
            minHeap.poll();
        }
        return minHeap.peek();
    }
}`,
    commonMistakes: ["Using a Max-Heap of size `n`, making each query O(n) or O(k log n)."],
    relatedConcepts: ["Streaming Top-K", "Min-Heap Invariant"],
    sequenceOrder: 86,
  },
  {
    id: "jdsa-087",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "last-stone-weight",
    title: "Last Stone Weight",
    topic: "Heaps & Priority Queues",
    subtopic: "Max-Heap Simulation",
    difficulty: "Easy",
    summary:
      "Repeatedly smash the two heaviest stones together (replacing them with `y - x` if unequal) until at most one stone remains.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/last-stone-weight/",
    language: "Java",
    learningObjective:
      "Simulate dynamic repeated maximum extraction using a Java Max-Heap (`Comparator.reverseOrder()`).",
    prerequisites: ["Java Max-Heap syntax"],
    hints: [
      "Insert all weights into `PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Comparator.reverseOrder());`.",
      "While `maxHeap.size() > 1`, poll `y` (heaviest) and `x` (second heaviest).",
      "If `y > x`, push `y - x` back; at the end return `maxHeap.isEmpty() ? 0 : maxHeap.peek()`.",
    ],
    approachExplanation:
      "Each smash removes up to two maximum values and pushes at most one remainder in O(log n), avoiding re-sorting on every turn.",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.Comparator;
import java.util.PriorityQueue;

class Solution {
    public int lastStoneWeight(int[] stones) {
        PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Comparator.reverseOrder());
        for (int stone : stones) {
            maxHeap.offer(stone);
        }
        while (maxHeap.size() > 1) {
            int y = maxHeap.poll();
            int x = maxHeap.poll();
            if (y != x) {
                maxHeap.offer(y - x);
            }
        }
        return maxHeap.isEmpty() ? 0 : maxHeap.peek();
    }
}`,
    commonMistakes: ["Calling `maxHeap.peek()` when the final two stones are equal weight and the heap becomes empty."],
    relatedConcepts: ["Max-Heap", "Greedy Simulation"],
    sequenceOrder: 87,
  },
  {
    id: "jdsa-088",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "kth-largest-element-in-an-array",
    title: "Kth Largest Element in an Array",
    topic: "Heaps & Priority Queues",
    subtopic: "Fixed Size-K Min-Heap",
    difficulty: "Medium",
    summary:
      "Find the `k`-th largest element in an unsorted integer array without fully sorting it.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/kth-largest-element-in-an-array/",
    language: "Java",
    learningObjective:
      "Apply the O(n log k) bounded Min-Heap selection pattern cleanly.",
    prerequisites: ["Bounded Min-Heap (`Kth Largest Element in a Stream`)"],
    hints: [
      "Maintain a Min-Heap of capacity `k`.",
      "Optimization: only push `num` when `minHeap.size() < k` or `num > minHeap.peek()`.",
      "Return `minHeap.peek()` after processing all elements.",
    ],
    approachExplanation:
      "Keeping the `k` largest values inside a size-`k` Min-Heap solves selection cleanly in O(n log k) time and O(k) space.",
    timeComplexity: "O(n log k)",
    spaceComplexity: "O(k)",
    referenceSolution: `import java.util.PriorityQueue;

class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>(k);
        for (int num : nums) {
            minHeap.offer(num);
            if (minHeap.size() > k) {
                minHeap.poll();
            }
        }
        return minHeap.peek();
    }
}`,
    commonMistakes: ["Confusing `k`-th largest *distinct* element with `k`-th largest in sorted order (duplicates count here!)."],
    relatedConcepts: ["Top-K Selection", "Min-Heap"],
    sequenceOrder: 88,
  },
  {
    id: "jdsa-089",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "top-k-frequent-elements",
    title: "Top K Frequent Elements",
    topic: "Heaps & Priority Queues",
    subtopic: "HashMap + Frequency Min-Heap",
    difficulty: "Medium",
    summary:
      "Identify the `k` most frequently appearing integers in an array in better than O(n log n) time.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/top-k-frequent-elements/",
    language: "Java",
    learningObjective:
      "Combine `HashMap<value, count>` with a bounded size-`k` Min-Heap ordered by frequency.",
    prerequisites: ["`HashMap` frequency map", "Custom `PriorityQueue` comparator"],
    hints: [
      "Step 1: build `Map<Integer, Integer> freq` counting every integer.",
      "Step 2: push keys into a Min-Heap ordered by `Integer.compare(freq.get(a), freq.get(b))`.",
      "Keep heap size `<= k` (`if (pq.size() > k) pq.poll()`); remaining `k` keys are your answer.",
    ],
    approachExplanation:
      "Counting frequencies in O(n) then maintaining a Min-Heap of size `k` selects top-`k` unique keys in O(n log k) time.",
    timeComplexity: "O(n log k) (or O(n) with Bucket Sort)",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.*;

class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int num : nums) {
            freq.put(num, freq.getOrDefault(num, 0) + 1);
        }

        PriorityQueue<Integer> minHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(freq.get(a), freq.get(b))
        );
        for (int key : freq.keySet()) {
            minHeap.offer(key);
            if (minHeap.size() > k) {
                minHeap.poll();
            }
        }

        int[] res = new int[k];
        for (int i = 0; i < k; i++) {
            res[i] = minHeap.poll();
        }
        return res;
    }
}`,
    commonMistakes: ["Building the heap over `nums` instead of unique keys `freq.keySet()`."],
    relatedConcepts: ["Frequency Heap", "Top-K Pattern"],
    sequenceOrder: 89,
  },
  {
    id: "jdsa-090",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "k-closest-points-to-origin",
    title: "K Closest Points to Origin",
    topic: "Heaps & Priority Queues",
    subtopic: "Custom Distance Max-Heap",
    difficulty: "Medium",
    summary:
      "Return the `k` coordinates from a 2D array that lie closest to `(0, 0)` by Euclidean distance.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/k-closest-points-to-origin/",
    language: "Java",
    learningObjective:
      "Flip the top-K pattern to a **Max-Heap** of size `k` when seeking `k` *smallest* metrics, comparing exact squared integer distances (`x^2 + y^2`).",
    prerequisites: ["Custom object/array comparators in `PriorityQueue`"],
    hints: [
      "Avoid `Math.sqrt`: `sqrt(x^2 + y^2)` is strictly monotonic, so comparing `x*x + y*y` directly is faster and exact!",
      "Because we want the `k` SMALLEST distances, keep a **Max-Heap** capped at size `k` so the *farthest* point gets evicted whenever size exceeds `k`.",
      "Comparator: `(a, b) -> Integer.compare(dist(b), dist(a))`.",
    ],
    approachExplanation:
      "A size-`k` Max-Heap discards the farthest coordinate whenever a closer point arrives, leaving only the `k` closest points in O(n log k) time.",
    timeComplexity: "O(n log k)",
    spaceComplexity: "O(k)",
    referenceSolution: `import java.util.PriorityQueue;

class Solution {
    public int[][] kClosest(int[][] points, int k) {
        PriorityQueue<int[]> maxHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(distSq(b), distSq(a))
        );
        for (int[] p : points) {
            maxHeap.offer(p);
            if (maxHeap.size() > k) {
                maxHeap.poll();
            }
        }
        int[][] res = new int[k][2];
        for (int i = 0; i < k; i++) {
            res[i] = maxHeap.poll();
        }
        return res;
    }

    private int distSq(int[] p) {
        return p[0] * p[0] + p[1] * p[1];
    }
}`,
    commonMistakes: [
      "Using a Min-Heap with bounded eviction (which accidentally deletes the *closest* points instead of the farthest!).",
    ],
    relatedConcepts: ["Max-Heap Top-K Smallest", "Squared Distance"],
    sequenceOrder: 90,
  },
];
