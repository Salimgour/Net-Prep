import type {
  LearningLesson,
  LearningModule,
  LearningProblem,
} from "@/types/learning";

const TRACK_ID = "java-dsa-100";
const MODULE_ID = "java-dsa-08-trees-bst";
const LESSON_ID = "lesson-java-dsa-08-trees-bst";

export const M08_MODULE: LearningModule = {
  id: MODULE_ID,
  trackId: TRACK_ID,
  slug: "binary-trees-bst",
  title: "8. Binary Trees & BST",
  description:
    "Master recursive DFS traversals (Preorder/Inorder), BFS level-order queues, subtree return heights, BST bounds validation, and Lowest Common Ancestor.",
  prerequisites: [
    "Recursion call stack & base case (`root == null`)",
    "Java `Queue<TreeNode>` via `ArrayDeque`",
    "Binary Search Tree invariant (`left < node.val < right` for entire subtrees!)",
  ],
  learnFirstBullets: [
    "Almost every tree problem either passes info DOWN (bounds `min..max`) or computes info UP (height/validity) via recursion.",
    "Level-order BFS snapshots `int levelSize = queue.size();` before dequeuing one full layer.",
    "BST validation MUST enforce `(min, max)` bounds rather than checking only immediate children.",
  ],
  estimatedHours: 8,
  sortOrder: 8,
};

export const M08_LESSON: LearningLesson = {
  id: LESSON_ID,
  trackId: TRACK_ID,
  moduleId: MODULE_ID,
  slug: "tree-dfs-bfs-and-bst-invariants",
  title: "Tree DFS Traversals, BFS Level Order & BST Subtree Bounds in Java",
  summary:
    "Build reliable recursive tree helpers, level-size snapshot BFS loops, and strict `(long min, long max)` BST invariant validation.",
  keyConcepts: [
    "Inorder (Left-Root-Right) & Preorder (Root-Left-Right)",
    "Bottom-up tree height calculation",
    "Queue `levelSize` snapshot BFS",
    "BST `(Long.MIN_VALUE, Long.MAX_VALUE)` range narrowing",
  ],
  prerequisites: ["Recursion (Module 4)", "Queue basics (Module 6)"],
  codeExample: `public class TreePrimer {
  public static int height(TreeNode root) {
    if (root == null) return 0;
    return 1 + Math.max(height(root.left), height(root.right));
  }
}`,
  language: "Java",
  sortOrder: 8,
};

export const M08_PROBLEMS: LearningProblem[] = [
  {
    id: "jdsa-076",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "binary-tree-inorder-traversal",
    title: "Binary Tree Inorder Traversal",
    topic: "Binary Trees & BST",
    subtopic: "DFS Inorder Traversal",
    difficulty: "Easy",
    summary:
      "Return the values of a binary tree visited in Left -> Root -> Right inorder sequence.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/binary-tree-inorder-traversal/",
    language: "Java",
    learningObjective:
      "Master standard recursive inorder traversal (which produces sorted output on Binary Search Trees).",
    prerequisites: ["Recursive helper functions"],
    hints: [
      "Create `List<Integer> res = new ArrayList<>();` and pass it into a `dfs(TreeNode node, List<Integer> res)` helper.",
      "Base case: `if (node == null) return;`.",
      "Recurse `node.left`, add `node.val`, then recurse `node.right`.",
    ],
    approachExplanation:
      "Inorder DFS descends all the way left, collects the root, and descends right, visiting every node once in O(n) time.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h) call stack (O(n) worst skewed, O(log n) balanced)",
    referenceSolution: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        dfs(root, res);
        return res;
    }

    private void dfs(TreeNode node, List<Integer> res) {
        if (node == null) return;
        dfs(node.left, res);
        res.add(node.val);
        dfs(node.right, res);
    }
}`,
    commonMistakes: ["Allocating new `ArrayList` instances on every recursive return instead of sharing one accumulator list."],
    relatedConcepts: ["Inorder DFS", "Tree Traversal"],
    sequenceOrder: 76,
  },
  {
    id: "jdsa-077",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "binary-tree-preorder-traversal",
    title: "Binary Tree Preorder Traversal",
    topic: "Binary Trees & BST",
    subtopic: "DFS Preorder Traversal",
    difficulty: "Easy",
    summary:
      "Collect binary tree node values in Root -> Left -> Right preorder sequence.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/binary-tree-preorder-traversal/",
    language: "Java",
    learningObjective:
      "Understand root-first traversal ordering used for tree serialization and top-down copying.",
    prerequisites: ["Recursive DFS traversal"],
    hints: [
      "Visit `node.val` immediately upon entering the call (`if (node == null) return;`).",
      "Then recurse left, then recurse right.",
      "Try implementing iteratively with an `ArrayDeque` stack too (push right BEFORE left!).",
    ],
    approachExplanation:
      "Preorder visits the current node before delegating to left and right subtrees cleanly in O(n) time.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    referenceSolution: `import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> preorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        dfs(root, res);
        return res;
    }

    private void dfs(TreeNode node, List<Integer> res) {
        if (node == null) return;
        res.add(node.val);
        dfs(node.left, res);
        dfs(node.right, res);
    }
}`,
    commonMistakes: ["In the iterative stack version, pushing `left` before `right` (causes right child to pop first!)."],
    relatedConcepts: ["Preorder DFS", "Iterative Stack DFS"],
    sequenceOrder: 77,
  },
  {
    id: "jdsa-078",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "maximum-depth-of-binary-tree",
    title: "Maximum Depth of Binary Tree",
    topic: "Binary Trees & BST",
    subtopic: "Bottom-Up Subtree Height",
    difficulty: "Easy",
    summary:
      "Compute the number of nodes along the longest root-to-leaf path in a binary tree.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
    language: "Java",
    learningObjective:
      "Build bottom-up tree DP intuition: `depth(node) = 1 + max(depth(left), depth(right))`.",
    prerequisites: ["Tree recursion base cases"],
    hints: [
      "An empty tree (`root == null`) has depth `0`.",
      "For non-null root, ask left subtree its height and right subtree its height.",
      "Return `1 + Math.max(leftDepth, rightDepth)`.",
    ],
    approachExplanation:
      "Post-order recursion aggregates leaf heights upward, touching every node once.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    referenceSolution: `class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;
        return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}`,
    commonMistakes: ["Returning `1` for `null`, adding an off-by-one extra level."],
    relatedConcepts: ["Post-Order Recursion", "Tree Height"],
    sequenceOrder: 78,
  },
  {
    id: "jdsa-079",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "same-tree",
    title: "Same Tree",
    topic: "Binary Trees & BST",
    subtopic: "Parallel Structural Comparison",
    difficulty: "Easy",
    summary:
      "Verify whether two binary trees are structurally identical and contain equal node values everywhere.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/same-tree/",
    language: "Java",
    learningObjective:
      "Traverse two trees in lockstep while handling asymmetric `null` cases cleanly.",
    prerequisites: ["Tree recursion"],
    hints: [
      "If both `p == null && q == null`, they match (`return true;`).",
      "If only one is `null`, OR `p.val != q.val`, they differ (`return false;`).",
      "Recurse `isSameTree(p.left, q.left) && isSameTree(p.right, q.right)`.",
    ],
    approachExplanation:
      "Checking null symmetry before reading `.val` prevents NullPointerExceptions and short-circuits on the first mismatch.",
    timeComplexity: "O(min(n, m))",
    spaceComplexity: "O(min(h1, h2))",
    referenceSolution: `class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        if (p == null && q == null) return true;
        if (p == null || q == null || p.val != q.val) return false;
        return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
    }
}`,
    commonMistakes: ["Reading `p.val == q.val` before checking whether either `p` or `q` is `null`."],
    relatedConcepts: ["Parallel Tree DFS", "Structural Equality"],
    sequenceOrder: 79,
  },
  {
    id: "jdsa-080",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "invert-binary-tree",
    title: "Invert Binary Tree",
    topic: "Binary Trees & BST",
    subtopic: "Recursive Subtree Mirroring",
    difficulty: "Easy",
    summary:
      "Mirror a binary tree cleanly by swapping left and right children across every node.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/invert-binary-tree/",
    language: "Java",
    learningObjective:
      "Transform tree structure in-place recursively.",
    prerequisites: ["Reference swap", "Tree DFS"],
    hints: [
      "If `root == null`, return `null`.",
      "Swap `root.left` and `root.right` references.",
      "Recursively call `invertTree(root.left)` and `invertTree(root.right)`, then return `root`.",
    ],
    approachExplanation:
      "Swapping child references at every node (either top-down or bottom-up) mirrors the entire hierarchy cleanly in O(n) time.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    referenceSolution: `class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        TreeNode temp = root.left;
        root.left = invertTree(root.right);
        root.right = invertTree(temp);
        return root;
    }
}`,
    commonMistakes: ["Assigning `root.left = invertTree(root.right)` directly without saving old `root.left` in `temp`!"],
    relatedConcepts: ["Tree Mirroring", "In-Place Pointer Swap"],
    sequenceOrder: 80,
  },
  {
    id: "jdsa-081",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "diameter-of-binary-tree",
    title: "Diameter of Binary Tree",
    topic: "Binary Trees & BST",
    subtopic: "Global Max Path via Height DFS",
    difficulty: "Easy",
    summary:
      "Compute the length (edge count) of the longest path between any two nodes in a binary tree.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/diameter-of-binary-tree/",
    language: "Java",
    learningObjective:
      "Compute `leftHeight + rightHeight` at every node during a single O(n) height traversal instead of O(n^2) repeated height calls.",
    prerequisites: ["Maximum Depth of Binary Tree"],
    hints: [
      "Notice the longest path may NOT pass through the root!",
      "At any node, the longest path turning through IT has length `leftHeight + rightHeight` edges.",
      "Keep an instance variable `maxDiameter = 0`, update `maxDiameter = Math.max(maxDiameter, left + right)` inside height DFS, and return `1 + Math.max(left, right)`.",
    ],
    approachExplanation:
      "Combining height return values with a side-effect diameter maximum visits each node strictly once in O(n), avoiding quadratic top-down height recalculation.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    referenceSolution: `class Solution {
    private int maxDiameter = 0;

    public int diameterOfBinaryTree(TreeNode root) {
        maxDiameter = 0;
        height(root);
        return maxDiameter;
    }

    private int height(TreeNode node) {
        if (node == null) return 0;
        int left = height(node.left);
        int right = height(node.right);
        maxDiameter = Math.max(maxDiameter, left + right);
        return 1 + Math.max(left, right);
    }
}`,
    commonMistakes: [
      "Calling `maxDepth(left) + maxDepth(right)` separately per node (O(n^2)).",
      "Forgetting diameter asks for EDGES (not node count).",
    ],
    relatedConcepts: ["Tree DP", "Post-Order Height Aggregation"],
    sequenceOrder: 81,
  },
  {
    id: "jdsa-082",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "binary-tree-level-order-traversal",
    title: "Binary Tree Level Order Traversal",
    topic: "Binary Trees & BST",
    subtopic: "BFS Layer Snapshot",
    difficulty: "Medium",
    summary:
      "Group binary tree node values level by level from top to bottom and left to right.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
    language: "Java",
    learningObjective:
      "Implement Breadth-First Search with level-boundary snapshotting using `Queue<TreeNode>`.",
    prerequisites: ["Java `ArrayDeque` Queue (`offer`, `poll`, `size`)"],
    hints: [
      "Guard `if (root == null) return res;` before inserting into the queue (`ArrayDeque` forbids `null` elements!).",
      "At the start of each outer loop iteration, record `int size = queue.size();`.",
      "Loop `size` times polling nodes for the current level and offering non-null left and right children.",
    ],
    approachExplanation:
      "Snapshotting `queue.size()` isolates each tree depth into its own list while advancing breadth-first across the queue in O(n) time.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(w) max tree width (O(n) worst)",
    referenceSolution: `import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;

class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> queue = new ArrayDeque<>();
        queue.offer(root);
        while (!queue.isEmpty()) {
            int size = queue.size();
            List<Integer> level = new ArrayList<>(size);
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.poll();
                level.add(node.val);
                if (node.left != null) queue.offer(node.left);
                if (node.right != null) queue.offer(node.right);
            }
            res.add(level);
        }
        return res;
    }
}`,
    commonMistakes: ["Evaluating `i < queue.size()` inside the `for` condition dynamically while `offer()` changes queue size!"],
    relatedConcepts: ["Breadth-First Search", "Level Snapshot"],
    sequenceOrder: 82,
  },
  {
    id: "jdsa-083",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "search-in-a-binary-search-tree",
    title: "Search in a Binary Search Tree",
    topic: "Binary Trees & BST",
    subtopic: "BST Iterative Search",
    difficulty: "Easy",
    summary:
      "Locate and return the subtree rooted at node `val` inside a Binary Search Tree, or `null` if absent.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/search-in-a-binary-search-tree/",
    language: "Java",
    learningObjective:
      "Exploit BST ordering iteratively in O(h) time and O(1) space.",
    prerequisites: ["BST property (`left < root < right`)"],
    hints: [
      "While `root != null && root.val != val`, step left if `val < root.val` else right.",
      "Iterative traversal avoids recursion stack overhead (`O(1)` space).",
      "Return `root` when the loop terminates.",
    ],
    approachExplanation:
      "Every comparison discards one entire subtree cleanly, following a single root-down path in O(h) time.",
    timeComplexity: "O(h) (O(log n) balanced)",
    spaceComplexity: "O(1) iterative",
    referenceSolution: `class Solution {
    public TreeNode searchBST(TreeNode root, int val) {
        while (root != null && root.val != val) {
            root = (val < root.val) ? root.left : root.right;
        }
        return root;
    }
}`,
    commonMistakes: ["Searching both left and right branches like a regular binary tree (O(n))."],
    relatedConcepts: ["Binary Search Tree", "Iterative Path Descent"],
    sequenceOrder: 83,
  },
  {
    id: "jdsa-084",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "validate-binary-search-tree",
    title: "Validate Binary Search Tree",
    topic: "Binary Trees & BST",
    subtopic: "BST Value Bounds Checking",
    difficulty: "Medium",
    summary:
      "Verify whether a binary tree satisfies the strict global Binary Search Tree ordering invariant at every node.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/validate-binary-search-tree/",
    language: "Java",
    learningObjective:
      "Pass tightening `(long min, long max)` subtree bounds downward to catch deep descendant violations.",
    prerequisites: ["Tree DFS", "64-bit `long` limits (`Long.MIN_VALUE`, `Long.MAX_VALUE`)"],
    hints: [
      "Beware of checking only immediate children (`node.left.val < node.val`)—a deep grandchild on the right of left subtree could exceed the root!",
      "Pass `long min` and `long max` bounds: require `node.val > min && node.val < max`.",
      "Going left tightens `max` to `node.val`; going right tightens `min` to `node.val`.",
    ],
    approachExplanation:
      "Using `long` bounds safely handles edge values `Integer.MIN_VALUE` and `Integer.MAX_VALUE` while ensuring every node falls strictly within all ancestor constraints.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    referenceSolution: `class Solution {
    public boolean isValidBST(TreeNode root) {
        return validate(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    private boolean validate(TreeNode node, long min, long max) {
        if (node == null) return true;
        if (node.val <= min || node.val >= max) return false;
        return validate(node.left, min, node.val) && validate(node.right, node.val, max);
    }
}`,
    commonMistakes: [
      "Using `Integer.MIN_VALUE` / `Integer.MAX_VALUE` bounds, failing on single-node trees with `[2147483647]`.",
      "Using non-strict `<`/`>` comparisons that wrongly accept duplicate values.",
    ],
    relatedConcepts: ["Top-Down Constraints", "BST Invariant"],
    sequenceOrder: 84,
  },
  {
    id: "jdsa-085",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "lowest-common-ancestor-of-a-bst",
    title: "Lowest Common Ancestor of a Binary Search Tree",
    topic: "Binary Trees & BST",
    subtopic: "BST Split-Point Descent",
    difficulty: "Medium",
    summary:
      "Given a BST and two existing nodes `p` and `q`, find their deepest common ancestor.",
    externalPlatform: "LeetCode",
    externalUrl:
      "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/",
    language: "Java",
    learningObjective:
      "Identify the first split node where `p` and `q` diverge to opposite sides (or match the current node).",
    prerequisites: ["BST search invariant"],
    hints: [
      "If both `p.val < curr.val` and `q.val < curr.val`, their LCA must lie strictly in the left subtree.",
      "If both `p.val > curr.val` and `q.val > curr.val`, step into the right subtree.",
      "Otherwise `curr` splits `p` and `q` (or equals one of them)—so `curr` IS the LCA!",
    ],
    approachExplanation:
      "Because all BST keys follow strict order, descending until `p` and `q` split immediately locates the LCA in O(h) time and O(1) iterative space.",
    timeComplexity: "O(h)",
    spaceComplexity: "O(1) iterative",
    referenceSolution: `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        TreeNode curr = root;
        while (curr != null) {
            if (p.val < curr.val && q.val < curr.val) {
                curr = curr.left;
            } else if (p.val > curr.val && q.val > curr.val) {
                curr = curr.right;
            } else {
                return curr;
            }
        }
        return null;
    }
}`,
    commonMistakes: ["Running full binary-tree O(n) DFS instead of using BST ordering (`O(h)`)."],
    relatedConcepts: ["Lowest Common Ancestor", "BST Split Point"],
    sequenceOrder: 85,
  },
];
