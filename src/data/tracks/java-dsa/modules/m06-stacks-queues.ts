import type {
  LearningLesson,
  LearningModule,
  LearningProblem,
} from "@/types/learning";

const TRACK_ID = "java-dsa-100";
const MODULE_ID = "java-dsa-06-stacks-queues";
const LESSON_ID = "lesson-java-dsa-06-stacks-queues";

export const M06_MODULE: LearningModule = {
  id: MODULE_ID,
  trackId: TRACK_ID,
  slug: "stacks-queues",
  title: "6. Stacks & Queues",
  description:
    "Use Java's `ArrayDeque` as both LIFO stack and FIFO queue, master bracket matching, Min Stack, postfix evaluation, circular queues, and monotonic stacks.",
  prerequisites: [
    "Why Java recommends `ArrayDeque<T>` over legacy `Stack<T>` (unsynchronized & faster)",
    "LIFO vs FIFO orderings",
  ],
  learnFirstBullets: [
    "In Java interviews, prefer `Deque<Integer> st = new ArrayDeque<>();` (`push`/`pop`/`peek`) over synchronized `java.util.Stack`.",
    "Monotonic stacks store indices (not just values!) so distances like `i - st.pop()` can be calculated in O(1).",
    "Amortized O(1) operations often appear when lazy-moving elements between two stacks or arrays.",
  ],
  estimatedHours: 7,
  sortOrder: 6,
};

export const M06_LESSON: LearningLesson = {
  id: LESSON_ID,
  trackId: TRACK_ID,
  moduleId: MODULE_ID,
  slug: "arraydeque-and-monotonic-stacks",
  title: "ArrayDeque, Queue-Stack Duals & Monotonic Stack Pattern in Java",
  summary:
    "Master idiomatic `ArrayDeque` usage in Java and understand why storing decreasing indices resolves Next Greater Element & Daily Temperatures in linear time.",
  keyConcepts: [
    "`ArrayDeque` vs `Stack` & `LinkedList` in Java",
    "Bracket & expression evaluation stacks",
    "Amortized O(1) lazy two-stack queue",
    "Monotonic decreasing stack storing indices",
  ],
  prerequisites: ["Arrays (Module 1)", "Java `HashMap` basics"],
  codeExample: `import java.util.*;

public class MonotonicStackPrimer {
  public static int[] nextGreaterIndices(int[] nums) {
    int n = nums.length;
    int[] ans = new int[n];
    Arrays.fill(ans, -1);
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < n; i++) {
      while (!st.isEmpty() && nums[i] > nums[st.peek()]) {
        ans[st.pop()] = nums[i];
      }
      st.push(i);
    }
    return ans;
  }
}`,
  language: "Java",
  sortOrder: 6,
};

export const M06_PROBLEMS: LearningProblem[] = [
  {
    id: "jdsa-058",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "implement-stack-using-array",
    title: "Implement Stack using Array",
    topic: "Stacks & Queues",
    subtopic: "Array-Backed Stack Internals",
    difficulty: "Beginner",
    summary:
      "Design a fixed-capacity array stack supporting O(1) `push(x)` and `pop()` operations using a `top` index.",
    externalPlatform: "GeeksforGeeks",
    externalUrl: "https://www.geeksforgeeks.org/problems/implement-stack-using-array/1",
    language: "Java",
    learningObjective:
      "Understand how stack overflow/underflow boundaries work under the hood of array-backed LIFO containers.",
    prerequisites: ["Primitive arrays in Java"],
    hints: [
      "Keep an array `int[] arr` and index `int top = -1;`.",
      "`push(x)`: if `top < arr.length - 1`, store `arr[++top] = x`.",
      "`pop()`: if `top == -1`, return `-1`; else return `arr[top--]`.",
    ],
    approachExplanation:
      "Maintaining `top = -1` directly encodes empty (`-1`), full (`arr.length - 1`), and current height (`top + 1`), enabling O(1) push and pop.",
    timeComplexity: "O(1) per operation",
    spaceComplexity: "O(N) capacity",
    referenceSolution: `class MyStack {
    private int[] arr;
    private int top;

    public MyStack() {
        arr = new int[1000];
        top = -1;
    }

    public void push(int x) {
        if (top < arr.length - 1) {
            arr[++top] = x;
        }
    }

    public int pop() {
        if (top == -1) return -1;
        return arr[top--];
    }
}`,
    commonMistakes: ["Checking `arr[--top]` on pop (returning the wrong slot instead of `arr[top--]`)."],
    relatedConcepts: ["LIFO", "Stack Pointer Invariant"],
    sequenceOrder: 58,
  },
  {
    id: "jdsa-059",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "valid-parentheses",
    title: "Valid Parentheses",
    topic: "Stacks & Queues",
    subtopic: "Bracket Matching Stack",
    difficulty: "Easy",
    summary:
      "Validate whether an expression of `()`, `{}`, and `[]` brackets closes every opening delimiter in proper LIFO nesting order.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/valid-parentheses/",
    language: "Java",
    learningObjective:
      "Practice pushing expected closing brackets on `ArrayDeque<Character>` for ultra-clean matching.",
    prerequisites: ["`ArrayDeque` stack operations"],
    hints: [
      "Notice an odd-length string can never be valid.",
      "Whenever seeing `'('`, `'{'`, or `'['`, push the matching closing character `')'`, `'}'`, or `']'` onto the stack.",
      "Whenever seeing a closing bracket, check `!stack.isEmpty() && stack.pop() == ch`.",
    ],
    approachExplanation:
      "Pushing the expected closing delimiter turns closing verification into a single equality check, requiring only `stack.isEmpty()` at the end.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch == '(') stack.push(')');
            else if (ch == '{') stack.push('}');
            else if (ch == '[') stack.push(']');
            else if (stack.isEmpty() || stack.pop() != ch) return false;
        }
        return stack.isEmpty();
    }
}`,
    commonMistakes: ["Returning `true` when leftover unclosed brackets still remain inside the stack."],
    relatedConcepts: ["Parsing", "Delimiters", "ArrayDeque"],
    sequenceOrder: 59,
  },
  {
    id: "jdsa-060",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "implement-queue-using-stacks",
    title: "Implement Queue using Stacks",
    topic: "Stacks & Queues",
    subtopic: "Amortized Lazy Pour (Two Stacks)",
    difficulty: "Easy",
    summary:
      "Implement a FIFO queue (`push`, `pop`, `peek`, `empty`) using strictly two LIFO stacks with amortized O(1) operations.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/implement-queue-using-stacks/",
    language: "Java",
    learningObjective:
      "Achieve amortized O(1) dequeue by transferring elements from input stack to output stack lazily only when output is empty.",
    prerequisites: ["LIFO vs FIFO reversal by double-push"],
    hints: [
      "Keep an `in` stack for `push(x)` and an `out` stack for `pop()`/`peek()`.",
      "Never pour `in` into `out` while `out` still has elements—wait until `out.isEmpty()`!",
      "Every element enters `in` once, pours to `out` once, and pops once -> O(1) amortized time.",
    ],
    approachExplanation:
      "Lazy pouring transfers elements in bulk only when `out` empties, reversing LIFO order once so `out.peek()` and `out.pop()` return the oldest queued item in amortized O(1).",
    timeComplexity: "Amortized O(1) per op",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.ArrayDeque;
import java.util.Deque;

class MyQueue {
    private final Deque<Integer> in = new ArrayDeque<>();
    private final Deque<Integer> out = new ArrayDeque<>();

    public void push(int x) {
        in.push(x);
    }

    public int pop() {
        shiftStacks();
        return out.pop();
    }

    public int peek() {
        shiftStacks();
        return out.peek();
    }

    public boolean empty() {
        return in.isEmpty() && out.isEmpty();
    }

    private void shiftStacks() {
        if (out.isEmpty()) {
            while (!in.isEmpty()) {
                out.push(in.pop());
            }
        }
    }
}`,
    commonMistakes: ["Transferring elements back and forth on every single `pop`, causing O(n) per operation."],
    relatedConcepts: ["Amortized Analysis", "Container Simulation"],
    sequenceOrder: 60,
  },
  {
    id: "jdsa-061",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "implement-stack-using-queues",
    title: "Implement Stack using Queues",
    topic: "Stacks & Queues",
    subtopic: "Queue Rotation Stack",
    difficulty: "Easy",
    summary:
      "Simulate LIFO stack behavior using FIFO queue operations (`offer`, `poll`, `peek`, `isEmpty`).",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/implement-stack-using-queues/",
    language: "Java",
    learningObjective:
      "Implement a 1-queue rotation trick on `push` so `pop` and `top` stay O(1).",
    prerequisites: ["Java `Queue<Integer>` via `ArrayDeque`"],
    hints: [
      "Only a single `Queue<Integer>` is needed!",
      "After calling `q.offer(x)`, record `size = q.size()` before adding or loop `size - 1` times rotating `q.offer(q.poll())`.",
      "Now the newly pushed element sits cleanly at the front of the queue!",
    ],
    approachExplanation:
      "Rotating existing `n - 1` elements behind the newly offered element places the newest element at the queue head so `poll()` and `peek()` act as LIFO `pop` and `top` in O(1).",
    timeComplexity: "O(n) push, O(1) pop/top",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.ArrayDeque;
import java.util.Queue;

class MyStack {
    private final Queue<Integer> q = new ArrayDeque<>();

    public void push(int x) {
        q.offer(x);
        for (int i = 0; i < q.size() - 1; i++) {
            q.offer(q.poll());
        }
    }

    public int pop() {
        return q.poll();
    }

    public int top() {
        return q.peek();
    }

    public boolean empty() {
        return q.isEmpty();
    }
}`,
    commonMistakes: ["Rotating `q.size()` times instead of `q.size() - 1`, leaving the newest item at the back."],
    relatedConcepts: ["Circular Rotation", "FIFO vs LIFO"],
    sequenceOrder: 61,
  },
  {
    id: "jdsa-062",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "next-greater-element-i",
    title: "Next Greater Element I",
    topic: "Stacks & Queues",
    subtopic: "Monotonic Stack + Map",
    difficulty: "Easy",
    summary:
      "For each element in subset `nums1`, find the first strictly greater element appearing to its right in `nums2`, or `-1`.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/next-greater-element-i/",
    language: "Java",
    learningObjective:
      "Combine a monotonic decreasing stack with a `HashMap` lookup for O(m + n) resolution.",
    prerequisites: ["`ArrayDeque`", "`HashMap`"],
    hints: [
      "Precompute next greater elements for EVERY value in `nums2` using a decreasing stack.",
      "While `!stack.isEmpty() && num > stack.peek()`, record `nextGreater.put(stack.pop(), num)`.",
      "Look up `nextGreater.getOrDefault(val, -1)` for each entry in `nums1`.",
    ],
    approachExplanation:
      "Scanning `nums2` left-to-right maintains unresolved values in decreasing stack order; any larger value resolves all smaller tops on the stack in amortized O(1) each.",
    timeComplexity: "O(nums1.length + nums2.length)",
    spaceComplexity: "O(nums2.length)",
    referenceSolution: `import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] nextGreaterElement(int[] nums1, int[] nums2) {
        Map<Integer, Integer> nextMap = new HashMap<>();
        Deque<Integer> stack = new ArrayDeque<>();
        for (int num : nums2) {
            while (!stack.isEmpty() && num > stack.peek()) {
                nextMap.put(stack.pop(), num);
            }
            stack.push(num);
        }
        int[] ans = new int[nums1.length];
        for (int i = 0; i < nums1.length; i++) {
            ans[i] = nextMap.getOrDefault(nums1[i], -1);
        }
        return ans;
    }
}`,
    commonMistakes: ["Scanning `nums2` repeatedly for every query in `nums1` (O(m * n))."],
    relatedConcepts: ["Monotonic Stack", "HashMap Lookup"],
    sequenceOrder: 62,
  },
  {
    id: "jdsa-063",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "min-stack",
    title: "Min Stack",
    topic: "Stacks & Queues",
    subtopic: "Auxiliary Minimum Synchronization",
    difficulty: "Medium",
    summary:
      "Design a stack that supports `push`, `pop`, `top`, and `getMin` all in O(1) worst-case time.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/min-stack/",
    language: "Java",
    learningObjective:
      "Store state snapshots or synchronized companion min stacks so pops restore prior minima cleanly.",
    prerequisites: ["Stack invariants"],
    hints: [
      "Keep a companion `minStack` tracking the minimum value active at each depth (or push `int[]{val, currentMin}`).",
      "`newMin = stack.isEmpty() ? val : Math.min(val, minStack.peek())`.",
      "Popping pops from both synchronized stacks so previous minimums stay intact even with duplicates.",
    ],
    approachExplanation:
      "Tracking `(value, prefixMin)` pairs guarantees O(1) `getMin()` without rescans and handles duplicate minimums accurately upon `pop()`.",
    timeComplexity: "O(1) all operations",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.ArrayDeque;
import java.util.Deque;

class MinStack {
    private final Deque<int[]> stack = new ArrayDeque<>();

    public void push(int val) {
        int currentMin = stack.isEmpty() ? val : Math.min(val, stack.peek()[1]);
        stack.push(new int[] { val, currentMin });
    }

    public void pop() {
        stack.pop();
    }

    public int top() {
        return stack.peek()[0];
    }

    public int getMin() {
        return stack.peek()[1];
    }
}`,
    commonMistakes: [
      "Only pushing to `minStack` on strict `<` and forgetting duplicates—causing premature minimum loss on `pop()`.",
    ],
    relatedConcepts: ["Prefix Minimum Stack", "O(1) Augmented Data Structure"],
    sequenceOrder: 63,
  },
  {
    id: "jdsa-064",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "evaluate-reverse-polish-notation",
    title: "Evaluate Reverse Polish Notation",
    topic: "Stacks & Queues",
    subtopic: "Postfix Expression Stack",
    difficulty: "Medium",
    summary:
      "Evaluate an arithmetic expression written in Reverse Polish (postfix) notation (`+`, `-`, `*`, `/`) with division truncating toward zero.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/evaluate-reverse-polish-notation/",
    language: "Java",
    learningObjective:
      "Respect operand pop ordering (`right` popped first, `left` popped second!) for non-commutative `-` and `/`.",
    prerequisites: ["`Integer.parseInt`", "`ArrayDeque`"],
    hints: [
      "Operands get pushed onto the stack via `Integer.parseInt(token)`.",
      "When hitting an operator, pop `b = st.pop()` FIRST, then `a = st.pop()` SECOND.",
      "Compute `a - b` or `a / b` (NOT `b - a`!) and push the result back.",
    ],
    approachExplanation:
      "Postfix evaluation pushes numbers and collapses the top two operands whenever encountering an operator, keeping pop order right-then-left for `-` and `/`.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int evalRPN(String[] tokens) {
        Deque<Integer> stack = new ArrayDeque<>();
        for (String token : tokens) {
            if (token.equals("+")) {
                stack.push(stack.pop() + stack.pop());
            } else if (token.equals("*")) {
                stack.push(stack.pop() * stack.pop());
            } else if (token.equals("-")) {
                int b = stack.pop(), a = stack.pop();
                stack.push(a - b);
            } else if (token.equals("/")) {
                int b = stack.pop(), a = stack.pop();
                stack.push(a / b);
            } else {
                stack.push(Integer.parseInt(token));
            }
        }
        return stack.pop();
    }
}`,
    commonMistakes: ["Evaluating `b - a` or `b / a` because LIFO pops the right operand before the left operand."],
    relatedConcepts: ["Postfix Evaluation", "Expression Parsing"],
    sequenceOrder: 64,
  },
  {
    id: "jdsa-065",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "daily-temperatures",
    title: "Daily Temperatures",
    topic: "Stacks & Queues",
    subtopic: "Monotonic Decreasing Index Stack",
    difficulty: "Medium",
    summary:
      "For each day's temperature, calculate how many days you must wait until a strictly warmer temperature.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/daily-temperatures/",
    language: "Java",
    learningObjective:
      "Store array indices inside a monotonic decreasing stack to compute wait durations cleanly.",
    prerequisites: ["Next Greater Element pattern"],
    hints: [
      "Push indices `i` (not raw temperatures!) onto `stack`.",
      "While `!stack.isEmpty() && temperatures[i] > temperatures[stack.peek()]`, pop `prevIdx` and set `ans[prevIdx] = i - prevIdx`.",
      "Unresolved trailing indices naturally stay `0` in Java's default `int[]` array.",
    ],
    approachExplanation:
      "Every index enters and leaves the stack at most once, resolving wait days in O(n) total time.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        int n = temperatures.length;
        int[] ans = new int[n];
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            while (!stack.isEmpty() && temperatures[i] > temperatures[stack.peek()]) {
                int prev = stack.pop();
                ans[prev] = i - prev;
            }
            stack.push(i);
        }
        return ans;
    }
}`,
    commonMistakes: ["Checking `>=` instead of strict `>` (same temperature is NOT warmer)."],
    relatedConcepts: ["Monotonic Stack", "Index Tracking"],
    sequenceOrder: 65,
  },
  {
    id: "jdsa-066",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "next-greater-element-ii",
    title: "Next Greater Element II",
    topic: "Stacks & Queues",
    subtopic: "Circular Monotonic Stack",
    difficulty: "Medium",
    summary:
      "Find the next greater element for every position in a circular array wrapping around from the end back to index `0`.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/next-greater-element-ii/",
    language: "Java",
    learningObjective:
      "Simulate circular wrapping using a `2 * n` pass with modulo indexing `i % n`.",
    prerequisites: ["Daily Temperatures monotonic index stack", "Modulo wrap-around"],
    hints: [
      "Initialize `ans[]` with `-1`.",
      "Iterate `i` from `0` to `2 * n - 1` using `curr = nums[i % n]` to resolve earlier indices.",
      "Only push indices during the first pass (`if (i < n) stack.push(i)`).",
    ],
    approachExplanation:
      "Sweeping twice virtually concatenates `nums + nums` without allocating extra array memory; pushing only for `i < n` resolves wrap-around elements cleanly.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;

class Solution {
    public int[] nextGreaterElements(int[] nums) {
        int n = nums.length;
        int[] ans = new int[n];
        Arrays.fill(ans, -1);
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < 2 * n; i++) {
            int val = nums[i % n];
            while (!stack.isEmpty() && val > nums[stack.peek()]) {
                ans[stack.pop()] = val;
            }
            if (i < n) stack.push(i);
        }
        return ans;
    }
}`,
    commonMistakes: ["Pushing indices for `i >= n` too, leaving extra duplicate work."],
    relatedConcepts: ["Circular Arrays", "Monotonic Stack"],
    sequenceOrder: 66,
  },
  {
    id: "jdsa-067",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "design-circular-queue",
    title: "Design Circular Queue",
    topic: "Stacks & Queues",
    subtopic: "Ring Buffer Implementation",
    difficulty: "Medium",
    summary:
      "Implement a fixed-size FIFO ring buffer supporting `enQueue`, `deQueue`, `Front`, `Rear`, `isEmpty`, and `isFull` in O(1).",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/design-circular-queue/",
    language: "Java",
    learningObjective:
      "Eliminate front/rear ambiguity cleanly in circular buffers using an explicit `size` counter.",
    prerequisites: ["Modulo arithmetic", "Array queue mechanics"],
    hints: [
      "Track `front`, `size`, and `capacity = data.length`.",
      "Notice `rearIndex` is always `(front + size - 1) % capacity` cleanly without tracking two ambiguous pointers!",
      "Insert at `(front + size) % capacity` when `!isFull()` and advance `front = (front + 1) % capacity` on `deQueue`.",
    ],
    approachExplanation:
      "Storing `front` and active `size` avoids off-by-one empty-vs-full collisions completely, keeping all six ring-buffer operations exact and O(1).",
    timeComplexity: "O(1) all operations",
    spaceComplexity: "O(k)",
    referenceSolution: `class MyCircularQueue {
    private final int[] data;
    private int front = 0;
    private int size = 0;

    public MyCircularQueue(int k) {
        data = new int[k];
    }

    public boolean enQueue(int value) {
        if (isFull()) return false;
        int idx = (front + size) % data.length;
        data[idx] = value;
        size++;
        return true;
    }

    public boolean deQueue() {
        if (isEmpty()) return false;
        front = (front + 1) % data.length;
        size--;
        return true;
    }

    public int Front() {
        return isEmpty() ? -1 : data[front];
    }

    public int Rear() {
        if (isEmpty()) return -1;
        return data[(front + size - 1) % data.length];
    }

    public boolean isEmpty() {
        return size == 0;
    }

    public boolean isFull() {
        return size == data.length;
    }
}`,
    commonMistakes: ["Trying to distinguish full vs empty solely with `front == rear` without sacrificing a slot or tracking `size`."],
    relatedConcepts: ["Ring Buffer", "Modulo Wrap-Around"],
    sequenceOrder: 67,
  },
];
