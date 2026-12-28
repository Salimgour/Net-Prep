import type {
  LearningLesson,
  LearningModule,
  LearningProblem,
} from "@/types/learning";

const TRACK_ID = "java-dsa-100";
const MODULE_ID = "java-dsa-07-hashing";
const LESSON_ID = "lesson-java-dsa-07-hashing";

export const M07_MODULE: LearningModule = {
  id: MODULE_ID,
  trackId: TRACK_ID,
  slug: "hashing",
  title: "7. Hashing",
  description:
    "Leverage Java `HashSet`, `HashMap`, canonical string keys, prefix-sum frequency hashing, and O(1) sequence starts.",
  prerequisites: [
    "Java `HashSet<Integer>` and `HashMap<K, V>` (`getOrDefault`, `computeIfAbsent`)",
    "Prefix Sum intuition from Arrays",
  ],
  learnFirstBullets: [
    "`set.add(val)` returns `false` if `val` was already present, simplifying duplicate detection.",
    "Prefix-sum + `HashMap<sum, frequency>` turns arbitrary-sign subarray sum queries from O(n^2) into O(n).",
    "Initialize prefix-sum maps with `map.put(0, 1)` (one empty prefix sum of `0`) before scanning elements!",
  ],
  estimatedHours: 5,
  sortOrder: 7,
};

export const M07_LESSON: LearningLesson = {
  id: LESSON_ID,
  trackId: TRACK_ID,
  moduleId: MODULE_ID,
  slug: "hashing-and-prefix-sum-maps",
  title: "HashSet Lookups, Canonical Signatures & Prefix-Sum Hashing in Java",
  summary:
    "Learn when to use sets, signature maps, and cumulative prefix-sum counts (`map.get(prefixSum - k)`) for optimal O(n) hashing solutions.",
  keyConcepts: [
    "Early exit membership with `HashSet.add`",
    "Canonical character-frequency keys for anagram grouping",
    "Cumulative prefix-sum frequency counts (`prefix - target`)",
    "Start-of-sequence check (`!set.contains(num - 1)`) in O(n)",
  ],
  prerequisites: ["Arrays & Strings (Modules 1–2)"],
  codeExample: `import java.util.*;

public class HashingPrimer {
  public static int countPrefixMatches(int[] nums, int target) {
    Map<Integer, Integer> freq = new HashMap<>();
    freq.put(0, 1);
    int sum = 0, count = 0;
    for (int num : nums) {
      sum += num;
      count += freq.getOrDefault(sum - target, 0);
      freq.put(sum, freq.getOrDefault(sum, 0) + 1);
    }
    return count;
  }
}`,
  language: "Java",
  sortOrder: 7,
};

export const M07_PROBLEMS: LearningProblem[] = [
  {
    id: "jdsa-068",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "contains-duplicate",
    title: "Contains Duplicate",
    topic: "Hashing",
    subtopic: "HashSet Uniqueness Check",
    difficulty: "Easy",
    summary:
      "Return `true` if any integer appears two or more times in the array, and `false` if every element is unique.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/contains-duplicate/",
    language: "Java",
    learningObjective:
      "Achieve O(n) average membership checks using `HashSet<Integer>.add()`.",
    prerequisites: ["Java `HashSet` API"],
    hints: [
      "Iterate through `nums` inserting each integer into a `HashSet<Integer>`.",
      "Note `set.add(num)` returns `false` if `num` is already inside the set.",
      "Return `true` immediately when a duplicate is detected.",
    ],
    approachExplanation:
      "Checking `if (!seen.add(num)) return true;` performs lookup and insertion cleanly in one expected O(1) hash operation per element.",
    timeComplexity: "O(n) average",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int num : nums) {
            if (!seen.add(num)) return true;
        }
        return false;
    }
}`,
    commonMistakes: ["Sorting in O(n log n) when O(n) extra space is allowed cleanly."],
    relatedConcepts: ["HashSet", "Early Exit"],
    sequenceOrder: 68,
  },
  {
    id: "jdsa-069",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "majority-element",
    title: "Majority Element",
    topic: "Hashing",
    subtopic: "Frequency Map & Boyer-Moore Voting",
    difficulty: "Easy",
    summary:
      "Find the guaranteed element occurring strictly more than `floor(n / 2)` times inside an array.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/majority-element/",
    language: "Java",
    learningObjective:
      "Compare `HashMap` frequency counting with Boyer-Moore Voting's O(1)-space pairwise cancellation.",
    prerequisites: ["`HashMap` counting", "Counting majority invariant"],
    hints: [
      "Hashing solution: count occurrences in a `HashMap` until one exceeds `nums.length / 2`.",
      "Follow-up O(1) space: maintain a `candidate` and `votes` balance counter.",
      "Whenever `votes == 0`, pick the current value as the new `candidate`; increment when matching, decrement otherwise.",
    ],
    approachExplanation:
      "Pairing off distinct elements cancels non-majority values while leaving at least one surplus occurrence of the `> n/2` majority element (`O(1)` space Boyer-Moore).",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1) Boyer-Moore (or O(n) HashMap)",
    referenceSolution: `class Solution {
    public int majorityElement(int[] nums) {
        int candidate = 0, votes = 0;
        for (int num : nums) {
            if (votes == 0) candidate = num;
            votes += (num == candidate) ? 1 : -1;
        }
        return candidate;
    }
}`,
    commonMistakes: ["Forgetting Boyer-Moore requires a verification pass when a majority element is NOT guaranteed."],
    relatedConcepts: ["Boyer-Moore Majority Vote", "Frequency Counting"],
    sequenceOrder: 69,
  },
  {
    id: "jdsa-070",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "intersection-of-two-arrays",
    title: "Intersection of Two Arrays",
    topic: "Hashing",
    subtopic: "Set Intersection",
    difficulty: "Easy",
    summary:
      "Return an array containing each unique value common to both `nums1` and `nums2`.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/intersection-of-two-arrays/",
    language: "Java",
    learningObjective:
      "Compute deduplicated set intersection in linear average time using two `HashSet`s.",
    prerequisites: ["`HashSet` conversion"],
    hints: [
      "Insert all elements from the smaller array into `Set<Integer> set1`.",
      "Loop through the second array: if `set1.contains(val)`, add `val` to `Set<Integer> common`.",
      "Copy `common` into an `int[]` array to return.",
    ],
    approachExplanation:
      "Collecting matches inside a second `HashSet` automatically deduplicates repeated occurrences across either input array.",
    timeComplexity: "O(n + m) average",
    spaceComplexity: "O(min(n, m) + k)",
    referenceSolution: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public int[] intersection(int[] nums1, int[] nums2) {
        Set<Integer> set1 = new HashSet<>();
        for (int num : nums1) set1.add(num);

        Set<Integer> common = new HashSet<>();
        for (int num : nums2) {
            if (set1.contains(num)) common.add(num);
        }

        int[] res = new int[common.size()];
        int i = 0;
        for (int val : common) res[i++] = val;
        return res;
    }
}`,
    commonMistakes: ["Including duplicate matches when a common number appears multiple times in `nums2`."],
    relatedConcepts: ["Set Algebra", "Deduplication"],
    sequenceOrder: 70,
  },
  {
    id: "jdsa-071",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "first-unique-character-in-a-string",
    title: "First Unique Character in a String",
    topic: "Hashing",
    subtopic: "Two-Pass Frequency Hashing",
    difficulty: "Easy",
    summary:
      "Find the 0-based index of the earliest non-repeating lowercase letter in string `s`, or return `-1`.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/first-unique-character-in-a-string/",
    language: "Java",
    learningObjective:
      "Separate frequency collection (Pass 1) from earliest index lookup (Pass 2).",
    prerequisites: ["Frequency table `int[26]`"],
    hints: [
      "Pass 1: populate `int[26] freq` for every character in `s`.",
      "Pass 2: scan `s` left-to-right; return the first index `i` where `freq[s.charAt(i) - 'a'] == 1`.",
      "Return `-1` if no unique letter exists.",
    ],
    approachExplanation:
      "Two linear passes preserve original character ordering without needing a `LinkedHashMap`, taking O(n) time and O(1) space.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1) (fixed 26 letters)",
    referenceSolution: `class Solution {
    public int firstUniqChar(String s) {
        int[] freq = new int[26];
        for (int i = 0; i < s.length(); i++) {
            freq[s.charAt(i) - 'a']++;
        }
        for (int i = 0; i < s.length(); i++) {
            if (freq[s.charAt(i) - 'a'] == 1) return i;
        }
        return -1;
    }
}`,
    commonMistakes: ["Iterating over the 26 alphabet buckets instead of `s`, losing index order."],
    relatedConcepts: ["Frequency Array", "Two-Pass Hashing"],
    sequenceOrder: 71,
  },
  {
    id: "jdsa-072",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "group-anagrams",
    title: "Group Anagrams",
    topic: "Hashing",
    subtopic: "Canonical Signature Map",
    difficulty: "Medium",
    summary:
      "Partition an array of strings into grouped lists where all strings in each group are anagrams of one another.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/group-anagrams/",
    language: "Java",
    learningObjective:
      "Design canonical hash keys (either O(K log K) sorted characters or O(K) delimited count string).",
    prerequisites: ["`HashMap<String, List<String>>`", "`computeIfAbsent`"],
    hints: [
      "Two strings are anagrams iff they share the exact same character counts (or sorted char sequence).",
      "Convert `str.toCharArray()`, sort with `Arrays.sort(chars)`, and create `String key = new String(chars);`.",
      "Use `groups.computeIfAbsent(key, k -> new ArrayList<>()).add(str)`.",
    ],
    approachExplanation:
      "Grouping by sorted canonical string (or `int[26]` delimited count signature) maps every anagram directly into the same bucket list.",
    timeComplexity: "O(N * K log K) (or O(N * K) with frequency keys)",
    spaceComplexity: "O(N * K)",
    referenceSolution: `import java.util.*;

class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String str : strs) {
            char[] chars = str.toCharArray();
            Arrays.sort(chars);
            String key = new String(chars);
            groups.computeIfAbsent(key, k -> new ArrayList<>()).add(str);
        }
        return new ArrayList<>(groups.values());
    }
}`,
    commonMistakes: ["Building frequency keys without delimiters (e.g., `[1, 12]` colliding with `[11, 2]`)."],
    relatedConcepts: ["Canonical Key Design", "Map computeIfAbsent"],
    sequenceOrder: 72,
  },
  {
    id: "jdsa-073",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "subarray-sum-equals-k",
    title: "Subarray Sum Equals K",
    topic: "Hashing",
    subtopic: "Prefix Sum + Frequency Map",
    difficulty: "Medium",
    summary:
      "Count the total number of contiguous subarrays (which may contain negative numbers and zeroes) whose elements sum to `k`.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/subarray-sum-equals-k/",
    language: "Java",
    learningObjective:
      "Understand why sliding windows fail with negative values and how `prefixSum - k` map lookups solve any integers in O(n).",
    prerequisites: ["Prefix sums", "`HashMap` frequency counting"],
    hints: [
      "Sum of subarray `[j + 1..i]` equals `prefixSum[i] - prefixSum[j]`.",
      "So you need to count how many earlier prefixes had sum equal to `currentSum - k`!",
      "Seed `map.put(0, 1)` BEFORE the loop so subarrays starting at index `0` get counted.",
    ],
    approachExplanation:
      "Storing cumulative prefix frequencies handles negative numbers, zeroes, and overlapping subarrays seamlessly in one O(n) pass.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> prefixFreq = new HashMap<>();
        prefixFreq.put(0, 1);
        int sum = 0, count = 0;
        for (int num : nums) {
            sum += num;
            count += prefixFreq.getOrDefault(sum - k, 0);
            prefixFreq.put(sum, prefixFreq.getOrDefault(sum, 0) + 1);
        }
        return count;
    }
}`,
    commonMistakes: [
      "Attempting a sliding window (breaks when negative integers appear).",
      "Forgetting `prefixFreq.put(0, 1)` initialization.",
    ],
    relatedConcepts: ["Prefix Sum Hashing", "Complement Subarray Count"],
    sequenceOrder: 73,
  },
  {
    id: "jdsa-074",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "zero-sum-subarrays",
    title: "Zero Sum Subarrays",
    topic: "Hashing",
    subtopic: "Repeated Prefix Sum Identity",
    difficulty: "Medium",
    summary:
      "Count how many contiguous subarrays inside an integer array sum to `0`.",
    externalPlatform: "GeeksforGeeks",
    externalUrl: "https://www.geeksforgeeks.org/problems/zero-sum-subarrays1825/1",
    language: "Java",
    learningObjective:
      "Apply `subarraySum(..., k = 0)` with `long` prefix sums cleanly.",
    prerequisites: ["Subarray Sum Equals K (`k = 0` specialization)"],
    hints: [
      "Notice if `prefixSum` repeats (`prefixSum[i] == prefixSum[j]`), the subarray between `j + 1` and `i` sums to `0`!",
      "Seed `freq.put(0L, 1)` before scanning so prefixes summing to `0` from index `0` count properly.",
      "Use `long` for cumulative sums to prevent overflow across large constraints.",
    ],
    approachExplanation:
      "Every duplicate prefix sum pairs with all prior occurrences of that same sum, counting `0`-sum subarrays cleanly in O(n) time.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int findSubarray(int[] arr) {
        Map<Long, Integer> freq = new HashMap<>();
        freq.put(0L, 1);
        long sum = 0L;
        int count = 0;
        for (int num : arr) {
            sum += num;
            int seen = freq.getOrDefault(sum, 0);
            count += seen;
            freq.put(sum, seen + 1);
        }
        return count;
    }
}`,
    commonMistakes: ["Updating `freq.put(sum, ...)` BEFORE adding `seen` to `count`."],
    relatedConcepts: ["Zero-Sum Subarray", "Prefix Sum Invariant"],
    sequenceOrder: 74,
  },
  {
    id: "jdsa-075",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "longest-consecutive-sequence",
    title: "Longest Consecutive Sequence",
    topic: "Hashing",
    subtopic: "Sequence Start Detection",
    difficulty: "Medium",
    summary:
      "Given an unsorted array of integers, find the length of the longest sequence of consecutive integers in O(n) expected time.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/longest-consecutive-sequence/",
    language: "Java",
    learningObjective:
      "Iterate over unique `HashSet` elements and only expand upward from sequence starts (`!set.contains(x - 1)`).",
    prerequisites: ["`HashSet` membership"],
    hints: [
      "Store all numbers in `Set<Integer> set` for O(1) lookups and automatic deduplication.",
      "Iterate over `set` (NOT `nums` directly so duplicates don't cause repeated O(n) chains!).",
      "Only start counting streaks when `!set.contains(num - 1)`—meaning `num` is the beginning of a maximal run.",
    ],
    approachExplanation:
      "By ignoring every number that has a left neighbor `num - 1`, each consecutive run is traversed strictly once, yielding O(n) overall complexity.",
    timeComplexity: "O(n) average",
    spaceComplexity: "O(n)",
    referenceSolution: `import java.util.HashSet;
import java.util.Set;

class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int num : nums) set.add(num);

        int longest = 0;
        for (int num : set) {
            if (!set.contains(num - 1)) {
                int curr = num;
                int streak = 1;
                while (set.contains(curr + 1)) {
                    curr++;
                    streak++;
                }
                longest = Math.max(longest, streak);
            }
        }
        return longest;
    }
}`,
    commonMistakes: [
      "Counting streaks starting from EVERY element instead of checking `!set.contains(num - 1)`, inflating complexity to O(n^2).",
    ],
    relatedConcepts: ["Sequence Start Filtering", "Amortized O(n) Set Scan"],
    sequenceOrder: 75,
  },
];
