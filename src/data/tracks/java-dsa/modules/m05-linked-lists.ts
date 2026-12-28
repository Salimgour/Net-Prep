import type {
  LearningLesson,
  LearningModule,
  LearningProblem,
} from "@/types/learning";

const TRACK_ID = "java-dsa-100";
const MODULE_ID = "java-dsa-05-linked-lists";
const LESSON_ID = "lesson-java-dsa-05-linked-lists";

export const M05_MODULE: LearningModule = {
  id: MODULE_ID,
  trackId: TRACK_ID,
  slug: "linked-lists",
  title: "5. Linked Lists",
  description:
    "Master Java pointer manipulation (`ListNode`), dummy head sentinels, in-place reversal, and Floyd's slow/fast pointer patterns.",
  prerequisites: [
    "Java object references (`ListNode next`)",
    "Null checks (`head == null` and `fast != null && fast.next != null`)",
  ],
  learnFirstBullets: [
    "Use a `ListNode dummy = new ListNode(0);` sentinel node whenever the head itself might change.",
    "Fast (`+2`) and slow (`+1`) pointers detect cycles and locate midpoints without extra space.",
    "Save `ListNode next = curr.next;` before rewiring `curr.next` so the rest of the list isn't lost.",
  ],
  estimatedHours: 6,
  sortOrder: 5,
};

export const M05_LESSON: LearningLesson = {
  id: LESSON_ID,
  trackId: TRACK_ID,
  moduleId: MODULE_ID,
  slug: "linked-list-pointers-and-floyd",
  title: "Linked Lists, Dummy Sentinels & Fast/Slow Pointers in Java",
  summary:
    "Eliminate edge-case null bugs with dummy head nodes, master iterative 3-pointer reversal, and understand Floyd's Tortoise & Hare invariants.",
  keyConcepts: [
    "Dummy head sentinel for merges & deletions",
    "Three-pointer iterative reversal (`prev`, `curr`, `next`)",
    "Slow/Fast pointers for middle & cycle detection",
    "Two-gap pointer offset for k-th node from end",
  ],
  prerequisites: ["Java classes & references"],
  codeExample: `public class ListNodePrimer {
  public static ListNode reverse(ListNode head) {
    ListNode prev = null, curr = head;
    while (curr != null) {
      ListNode nextTemp = curr.next;
      curr.next = prev;
      prev = curr;
      curr = nextTemp;
    }
    return prev;
  }
}`,
  language: "Java",
  sortOrder: 5,
};

export const M05_PROBLEMS: LearningProblem[] = [
  {
    id: "jdsa-048",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "linked-list-insertion-at-end",
    title: "Linked List Insertion At End",
    topic: "Linked Lists",
    subtopic: "Node Traversal & Appending",
    difficulty: "Beginner",
    summary:
      "Given the head of a singly linked list (possibly `null`) and an integer `x`, append a new node with value `x` at the tail and return the head.",
    externalPlatform: "GeeksforGeeks",
    externalUrl:
      "https://www.geeksforgeeks.org/problems/linked-list-insertion-1587115620/1",
    language: "Java",
    learningObjective:
      "Practice basic singly linked list traversal, empty-list guards, and tail link attachment.",
    prerequisites: ["Node `.next` references"],
    hints: [
      "Create `Node newNode = new Node(x);` first.",
      "If `head == null`, `newNode` becomes the head—return `newNode` directly.",
      "Otherwise advance `curr` with `while (curr.next != null)` and set `curr.next = newNode;`.",
    ],
    approachExplanation:
      "Stopping at `curr.next != null` (not `curr != null`) ensures `curr` stops directly on the tail node so attaching `curr.next = newNode` mutates the list.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    Node insertAtEnd(Node head, int x) {
        Node newNode = new Node(x);
        if (head == null) return newNode;
        Node curr = head;
        while (curr.next != null) {
            curr = curr.next;
        }
        curr.next = newNode;
        return head;
    }
}`,
    commonMistakes: ["Looping `while (curr != null)` and throwing `NullPointerException` when assigning `curr.next`."],
    relatedConcepts: ["Singly Linked List", "Null Tail Guard"],
    sequenceOrder: 48,
  },
  {
    id: "jdsa-049",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "middle-of-the-linked-list",
    title: "Middle of the Linked List",
    topic: "Linked Lists",
    subtopic: "Slow & Fast Pointers",
    difficulty: "Easy",
    summary:
      "Return the middle node of a singly linked list in one traversal (returning the second middle node on even lengths).",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/middle-of-the-linked-list/",
    language: "Java",
    learningObjective:
      "Use two-speed pointer traversal (`1x` vs `2x`) to locate the midpoint in a single pass.",
    prerequisites: ["Node traversal"],
    hints: [
      "Initialize both `slow = head` and `fast = head`.",
      "In each step (`while (fast != null && fast.next != null)`), move `slow = slow.next` and `fast = fast.next.next`.",
      "When `fast` reaches the end, `slow` sits cleanly on the middle node.",
    ],
    approachExplanation:
      "`fast` covers twice as many nodes per step as `slow`. Checking `fast != null && fast.next != null` safely lands `slow` on the second middle node for even counts.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public ListNode middleNode(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }
}`,
    commonMistakes: ["Writing `fast.next != null && fast != null` (wrong guard order causing NPE)."],
    relatedConcepts: ["Tortoise and Hare", "Single-Pass Traversal"],
    sequenceOrder: 49,
  },
  {
    id: "jdsa-050",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "reverse-linked-list",
    title: "Reverse Linked List",
    topic: "Linked Lists",
    subtopic: "In-Place Pointer Reversal",
    difficulty: "Easy",
    summary:
      "Reverse a singly linked list iteratively (or recursively) and return the new head.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/reverse-linked-list/",
    language: "Java",
    learningObjective:
      "Master the fundamental three-pointer reversal loop used as a subroutine in harder linked-list problems.",
    prerequisites: ["Linked list references"],
    hints: [
      "Track `prev = null` and `curr = head`.",
      "Before changing `curr.next`, store `ListNode next = curr.next;`.",
      "Assign `curr.next = prev; prev = curr; curr = next;` and return `prev` at the end.",
    ],
    approachExplanation:
      "Reversing one `next` link per step while keeping a pointer to the rest of the untouched suffix reverses the list in O(1) extra space.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null, curr = head;
        while (curr != null) {
            ListNode next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }
        return prev;
    }
}`,
    commonMistakes: ["Returning `curr` (which is `null`) instead of `prev`."],
    relatedConcepts: ["Pointer Reversal", "In-Place Transformation"],
    sequenceOrder: 50,
  },
  {
    id: "jdsa-051",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "merge-two-sorted-lists",
    title: "Merge Two Sorted Lists",
    topic: "Linked Lists",
    subtopic: "Dummy Head Merge",
    difficulty: "Easy",
    summary:
      "Splice two sorted singly linked lists together into one ascending sorted list.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/merge-two-sorted-lists/",
    language: "Java",
    learningObjective:
      "Eliminate separate empty-head branches with a sentinel `dummy` node.",
    prerequisites: ["Two-way sorted merge"],
    hints: [
      "Create `ListNode dummy = new ListNode(0);` and `ListNode tail = dummy;`.",
      "While both `list1 != null && list2 != null`, attach the smaller node to `tail.next` and advance.",
      "Attach whichever non-null tail remainder (`list1 != null ? list1 : list2`) and return `dummy.next`.",
    ],
    approachExplanation:
      "Using a dummy sentinel avoids special initialization for the head node, and attaching the unconsumed list remainder connects everything in O(1) at the end.",
    timeComplexity: "O(m + n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) {
                tail.next = list1;
                list1 = list1.next;
            } else {
                tail.next = list2;
                list2 = list2.next;
            }
            tail = tail.next;
        }
        tail.next = (list1 != null) ? list1 : list2;
        return dummy.next;
    }
}`,
    commonMistakes: ["Allocating brand-new `new ListNode(val)` objects unnecessarily instead of relinking existing nodes."],
    relatedConcepts: ["Dummy Sentinel Node", "Sorted List Merge"],
    sequenceOrder: 51,
  },
  {
    id: "jdsa-052",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "linked-list-cycle",
    title: "Linked List Cycle",
    topic: "Linked Lists",
    subtopic: "Floyd's Cycle Detection",
    difficulty: "Easy",
    summary:
      "Detect whether a linked list contains a cycle in O(1) memory without modifying node values.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/linked-list-cycle/",
    language: "Java",
    learningObjective:
      "Apply Floyd's Tortoise & Hare relative-speed convergence inside loops.",
    prerequisites: ["Fast & slow pointers"],
    hints: [
      "Advance `slow` by 1 step and `fast` by 2 steps.",
      "If there is a cycle, their relative gap narrows by 1 each iteration until `slow == fast`.",
      "Compare node references (`slow == fast`), not `slow.val == fast.val`.",
    ],
    approachExplanation:
      "Inside any loop, `fast` closes the distance to `slow` by exactly 1 step per iteration, guaranteeing collision before `slow` finishes one lap.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `public class Solution {
    public boolean hasCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }
}`,
    commonMistakes: ["Checking `slow == fast` BEFORE moving `slow`/`fast` on the first iteration (always true!)."],
    relatedConcepts: ["Floyd's Cycle Algorithm", "O(1) Space Cycle Check"],
    sequenceOrder: 52,
  },
  {
    id: "jdsa-053",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "palindrome-linked-list",
    title: "Palindrome Linked List",
    topic: "Linked Lists",
    subtopic: "Midpoint + Second-Half Reversal",
    difficulty: "Easy",
    summary:
      "Check whether a singly linked list reads the same forward and backward in O(n) time and O(1) extra space.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/palindrome-linked-list/",
    language: "Java",
    learningObjective:
      "Compose two fundamental subroutines: find middle + reverse second half.",
    prerequisites: ["Middle of Linked List", "Reverse Linked List"],
    hints: [
      "Find the midpoint using slow/fast pointers.",
      "Reverse the second half starting from `slow`.",
      "Compare nodes from `head` and reversed `secondHalf` pairwise (`while (right != null)`).",
    ],
    approachExplanation:
      "Reversing the right half in-place enables symmetric comparison without copying node values into an external `ArrayList` or `Stack`.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public boolean isPalindrome(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        ListNode prev = null, curr = slow;
        while (curr != null) {
            ListNode next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }
        ListNode left = head, right = prev;
        while (right != null) {
            if (left.val != right.val) return false;
            left = left.next;
            right = right.next;
        }
        return true;
    }
}`,
    commonMistakes: ["Comparing `while (left != null)` instead of `while (right != null)` on odd-length lists."],
    relatedConcepts: ["Subroutine Composition", "In-Place Palindrome Check"],
    sequenceOrder: 53,
  },
  {
    id: "jdsa-054",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "remove-nth-node-from-end-of-list",
    title: "Remove Nth Node From End of List",
    topic: "Linked Lists",
    subtopic: "Fixed-Gap Two Pointers",
    difficulty: "Medium",
    summary:
      "Delete the `n`-th node counting from the end of a linked list in a single traversal.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
    language: "Java",
    learningObjective:
      "Maintain a fixed `n + 1` node distance between `fast` and `slow` anchored at a dummy sentinel.",
    prerequisites: ["Dummy head node", "Two-pointer offset"],
    hints: [
      "Attach `ListNode dummy = new ListNode(0, head);` so removing the first node works cleanly.",
      "Advance `fast` by `n + 1` steps ahead of `slow = dummy`.",
      "Move both together until `fast == null`; then `slow` points directly BEFORE the node to unlink (`slow.next = slow.next.next`).",
    ],
    approachExplanation:
      "Starting both pointers at `dummy` with an `n + 1` lead places `slow` exactly one node before the deletion target when `fast` hits `null`.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head);
        ListNode fast = dummy, slow = dummy;
        for (int i = 0; i <= n; i++) {
            fast = fast.next;
        }
        while (fast != null) {
            fast = fast.next;
            slow = slow.next;
        }
        slow.next = slow.next.next;
        return dummy.next;
    }
}`,
    commonMistakes: ["Deleting `head` without a dummy node, crashing when `n` equals list length."],
    relatedConcepts: ["Fixed Window Offset", "Dummy Sentinel"],
    sequenceOrder: 54,
  },
  {
    id: "jdsa-055",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "linked-list-cycle-ii",
    title: "Linked List Cycle II",
    topic: "Linked Lists",
    subtopic: "Floyd Cycle Entry Proof",
    difficulty: "Medium",
    summary:
      "Return the exact node where the cycle starts if one exists, or `null` otherwise, using O(1) space.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/linked-list-cycle-ii/",
    language: "Java",
    learningObjective:
      "Derive and apply the two-phase Floyd distance identity (`a = kC - b`) to find cycle entry.",
    prerequisites: ["Linked List Cycle (Phase 1)"],
    hints: [
      "Phase 1: run slow/fast pointers until `slow == fast` (if no meeting, return `null`).",
      "Phase 2: reset one pointer `entry = head` while keeping `slow` at the meeting spot.",
      "Move both `entry` and `slow` by 1 step at a time—where they meet is the cycle start node!",
    ],
    approachExplanation:
      "If distance from head to cycle start is `a`, and meeting point is `b` steps into cycle `C`, Floyd algebra gives `a ≡ C - b (mod C)`, so stepping 1-by-1 from `head` and meeting node collides at entry.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `public class Solution {
    public ListNode detectCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                ListNode entry = head;
                while (entry != slow) {
                    entry = entry.next;
                    slow = slow.next;
                }
                return entry;
            }
        }
        return null;
    }
}`,
    commonMistakes: ["Continuing to move `slow` by 2 steps or forgetting `entry = head` reset in Phase 2."],
    relatedConcepts: ["Floyd Cycle Entry", "Modular Path Distance"],
    sequenceOrder: 55,
  },
  {
    id: "jdsa-056",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "add-two-numbers",
    title: "Add Two Numbers",
    topic: "Linked Lists",
    subtopic: "Elementary Digit-by-Digit Carry",
    difficulty: "Medium",
    summary:
      "Add two non-negative numbers stored in reverse-digit linked lists and return their sum as a linked list.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/add-two-numbers/",
    language: "Java",
    learningObjective:
      "Simulate arbitrary-precision addition cleanly without converting large lists to `long` (which overflows).",
    prerequisites: ["Dummy head sentinel", "Carry arithmetic (`/ 10` and `% 10`)"],
    hints: [
      "Loop while `l1 != null || l2 != null || carry != 0`.",
      "Read `v1 = (l1 != null) ? l1.val : 0` and `v2 = (l2 != null) ? l2.val : 0`.",
      "Create `new ListNode(sum % 10)` and update `carry = sum / 10`.",
    ],
    approachExplanation:
      "Because lists store least-significant digits first, traversing both simultaneously mirrors grade-school addition and handles uneven lengths plus final carry cleanly.",
    timeComplexity: "O(max(m, n))",
    spaceComplexity: "O(max(m, n)) output list",
    referenceSolution: `class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        int carry = 0;
        while (l1 != null || l2 != null || carry != 0) {
            int sum = carry;
            if (l1 != null) {
                sum += l1.val;
                l1 = l1.next;
            }
            if (l2 != null) {
                sum += l2.val;
                l2 = l2.next;
            }
            tail.next = new ListNode(sum % 10);
            tail = tail.next;
            carry = sum / 10;
        }
        return dummy.next;
    }
}`,
    commonMistakes: [
      "Omitting `|| carry != 0` in the loop condition, dropping a trailing carry (e.g., `99 + 1 -> 00` instead of `001`).",
      "Converting lists to `int`/`long`, which fails for 100-digit numbers.",
    ],
    relatedConcepts: ["Big-Integer Arithmetic", "Dummy Head"],
    sequenceOrder: 56,
  },
  {
    id: "jdsa-057",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "odd-even-linked-list",
    title: "Odd Even Linked List",
    topic: "Linked Lists",
    subtopic: "Alternating Sublist Rewiring",
    difficulty: "Medium",
    summary:
      "Group all 1-indexed odd nodes together followed by all even-indexed nodes in-place while maintaining relative order.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/odd-even-linked-list/",
    language: "Java",
    learningObjective:
      "Maintain two interleaved chain pointers (`odd`, `even`) plus `evenHead` anchor.",
    prerequisites: ["Pointer rewiring"],
    hints: [
      "Guard empty/single-node lists (`if (head == null) return null;`).",
      "Start `odd = head`, `even = head.next`, and save `evenHead = even`.",
      "While `even != null && even.next != null`, weave `odd.next = even.next; odd = odd.next; even.next = odd.next; even = even.next;` then connect `odd.next = evenHead`.",
    ],
    approachExplanation:
      "Hopping odd and even chains separately keeps relative order and finishes by connecting the tail of `odd` directly to `evenHead` in O(1) space.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public ListNode oddEvenList(ListNode head) {
        if (head == null) return null;
        ListNode odd = head;
        ListNode even = head.next;
        ListNode evenHead = even;
        while (even != null && even.next != null) {
            odd.next = even.next;
            odd = odd.next;
            even.next = odd.next;
            even = even.next;
        }
        odd.next = evenHead;
        return head;
    }
}`,
    commonMistakes: [
      "Grouping by node *value* parity (`node.val % 2`) instead of node *index* parity.",
    ],
    relatedConcepts: ["Sublist Partitioning", "Reference Interleaving"],
    sequenceOrder: 57,
  },
];
