import type {
  LearningLesson,
  LearningModule,
  LearningProblem,
} from "@/types/learning";

const TRACK_ID = "java-dsa-100";
const MODULE_ID = "java-dsa-02-strings";
const LESSON_ID = "lesson-java-dsa-02-strings";

export const M02_MODULE: LearningModule = {
  id: MODULE_ID,
  trackId: TRACK_ID,
  slug: "strings",
  title: "2. Strings",
  description:
    "Handle Java String immutability efficiently with StringBuilder, character frequency arrays, two-pointer palindromes, and sliding windows.",
  prerequisites: [
    "Java `String` methods (`length()`, `charAt()`, `substring()`)",
    "Character arithmetic (`ch - 'a'`, `Character.isLetterOrDigit`)",
    "Understanding why `+=` concatenation in loops costs O(n^2)",
  ],
  learnFirstBullets: [
    "Java `String` objects are immutable; use `StringBuilder` or `char[]` inside loops.",
    "Use fixed `int[26]` or `int[128]` frequency arrays instead of `HashMap<Character, Integer>` for ASCII strings.",
    "Expand-around-center handles palindromic substrings cleanly in O(1) extra space.",
  ],
  estimatedHours: 6,
  sortOrder: 2,
};

export const M02_LESSON: LearningLesson = {
  id: LESSON_ID,
  trackId: TRACK_ID,
  moduleId: MODULE_ID,
  slug: "java-strings-frequency-windows",
  title: "Strings, ASCII Counting & Sliding Windows in Java",
  summary:
    "Learn why `StringBuilder` prevents quadratic concatenation, how ASCII `int[26]` tables solve anagram/isomorphic checks, and how sliding windows track unique substrings.",
  keyConcepts: [
    "`StringBuilder` vs `String` immutability",
    "ASCII frequency mapping (`s.charAt(i) - 'a'`)",
    "Two-pointer palindrome validation and center expansion",
    "Variable-size sliding window on strings",
  ],
  prerequisites: ["Arrays & Two Pointers (Module 1)"],
  codeExample: `public class StringPrimer {
  public static int[] lowercaseFreq(String s) {
    int[] freq = new int[26];
    for (int i = 0; i < s.length(); i++) {
      freq[s.charAt(i) - 'a']++;
    }
    return freq;
  }
}`,
  language: "Java",
  sortOrder: 2,
};

export const M02_PROBLEMS: LearningProblem[] = [
  {
    id: "jdsa-016",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "reverse-string",
    title: "Reverse String",
    topic: "Strings",
    subtopic: "In-Place Character Swap",
    difficulty: "Beginner",
    summary:
      "Reverse an input `char[]` array directly in-place with O(1) extra memory.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/reverse-string/",
    language: "Java",
    learningObjective:
      "Apply symmetric pointer swaps on Java `char[]` buffers.",
    prerequisites: ["Opposite-ends two pointers"],
    hints: [
      "Use `left = 0` and `right = s.length - 1`.",
      "Swap `s[left]` and `s[right]` inside a `while (left < right)` loop.",
      "Increment `left` and decrement `right` until they meet.",
    ],
    approachExplanation:
      "Converging endpoints swap characters pairwise toward the middle in O(n) time and O(1) space.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public void reverseString(char[] s) {
        int left = 0, right = s.length - 1;
        while (left < right) {
            char tmp = s[left];
            s[left++] = s[right];
            s[right--] = tmp;
        }
    }
}`,
    commonMistakes: ["Creating a `StringBuilder(new String(s))`, violating O(1) space."],
    relatedConcepts: ["Two Pointers", "char[] Buffers"],
    sequenceOrder: 16,
  },
  {
    id: "jdsa-017",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "valid-palindrome",
    title: "Valid Palindrome",
    topic: "Strings",
    subtopic: "Alphanumeric Normalization",
    difficulty: "Easy",
    summary:
      "Verify whether a string reads the same forward and backward after converting uppercase letters to lowercase and skipping non-alphanumeric characters.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/valid-palindrome/",
    language: "Java",
    learningObjective:
      "Skip unwanted characters cleanly inside two pointers without allocating a filtered copy string.",
    prerequisites: ["`Character.isLetterOrDigit`", "`Character.toLowerCase`"],
    hints: [
      "Use `left = 0` and `right = s.length() - 1`.",
      "Skip non-alphanumeric characters with inner `while (left < right && !Character.isLetterOrDigit(...))` loops.",
      "Compare `Character.toLowerCase(s.charAt(left))` with `Character.toLowerCase(s.charAt(right))`.",
    ],
    approachExplanation:
      "Skipping punctuation and whitespace dynamically via two pointers achieves O(1) auxiliary space instead of regex replacement.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public boolean isPalindrome(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r) {
            while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
            while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
            if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) {
                return false;
            }
            l++;
            r--;
        }
        return true;
    }
}`,
    commonMistakes: [
      "Forgetting digits (`0`-`9`) are considered alphanumeric (`isLetter` instead of `isLetterOrDigit`).",
    ],
    relatedConcepts: ["Two Pointers", "Java Character Utilities"],
    sequenceOrder: 17,
  },
  {
    id: "jdsa-018",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "valid-anagram",
    title: "Valid Anagram",
    topic: "Strings",
    subtopic: "Character Frequency Balance",
    difficulty: "Easy",
    summary:
      "Check whether two lowercase strings contain the exact same character counts in any permutation.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/valid-anagram/",
    language: "Java",
    learningObjective:
      "Use a compact 26-slot balance array for linear-time anagram verification.",
    prerequisites: ["Character index offset `c - 'a'`"],
    hints: [
      "If `s.length() != t.length()`, return `false` immediately.",
      "Maintain `int[26] counts`: increment `counts[s.charAt(i) - 'a']` and decrement `counts[t.charAt(i) - 'a']`.",
      "Verify all 26 entries equal `0`.",
    ],
    approachExplanation:
      "Counting additions from `s` and subtractions from `t` yields all zeroes iff both strings have identical multisets of characters.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1) (fixed 26-letter alphabet)",
    referenceSolution: `class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] counts = new int[26];
        for (int i = 0; i < s.length(); i++) {
            counts[s.charAt(i) - 'a']++;
            counts[t.charAt(i) - 'a']--;
        }
        for (int c : counts) {
            if (c != 0) return false;
        }
        return true;
    }
}`,
    commonMistakes: ["Sorting `char[]` arrays (O(n log n)) instead of linear counting."],
    relatedConcepts: ["Frequency Table", "Multiset Equality"],
    sequenceOrder: 18,
  },
  {
    id: "jdsa-019",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "longest-common-prefix",
    title: "Longest Common Prefix",
    topic: "Strings",
    subtopic: "Vertical Character Scanning",
    difficulty: "Easy",
    summary:
      "Find the longest prefix string shared by every string inside a `String[]` array.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/longest-common-prefix/",
    language: "Java",
    learningObjective:
      "Practice vertical index comparison with early mismatch exit.",
    prerequisites: ["Nested index bounds check"],
    hints: [
      "Use `strs[0]` as the candidate reference character by character.",
      "For column `col = 0 .. strs[0].length() - 1`, check every remaining string `strs[row]`.",
      "The moment `col == strs[row].length()` or characters differ, return `strs[0].substring(0, col)`.",
    ],
    approachExplanation:
      "Vertical scanning compares position `col` across all strings simultaneously, halting at the shortest string end or first character mismatch.",
    timeComplexity: "O(S) where S is sum of string lengths",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public String longestCommonPrefix(String[] strs) {
        if (strs == null || strs.length == 0) return "";
        String first = strs[0];
        for (int col = 0; col < first.length(); col++) {
            char ch = first.charAt(col);
            for (int row = 1; row < strs.length; row++) {
                if (col == strs[row].length() || strs[row].charAt(col) != ch) {
                    return first.substring(0, col);
                }
            }
        }
        return first;
    }
}`,
    commonMistakes: ["Failing to guard `col == strs[row].length()` before calling `charAt(col)`."],
    relatedConcepts: ["Vertical Scanning", "Prefix Matching"],
    sequenceOrder: 19,
  },
  {
    id: "jdsa-020",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "isomorphic-strings",
    title: "Isomorphic Strings",
    topic: "Strings",
    subtopic: "Bijective Character Mapping",
    difficulty: "Easy",
    summary:
      "Determine whether characters in `s` can be consistently mapped one-to-one (bijectively) onto `t` while keeping character order.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/isomorphic-strings/",
    language: "Java",
    learningObjective:
      "Enforce a strict bijection using symmetric ASCII last-seen index arrays.",
    prerequisites: ["ASCII integer array mapping"],
    hints: [
      "Checking `s -> t` alone misses cases where two distinct chars in `s` map to the same char in `t` (`foo` vs `bar` or `ab` vs `aa`).",
      "Track `lastSeenS[c1]` and `lastSeenT[c2]` using `i + 1` (since `0` means unseen).",
      "If `lastSeenS[c1] != lastSeenT[c2]`, return `false`.",
    ],
    approachExplanation:
      "If `s` and `t` are isomorphic, matching positions `i` must have identical previous-occurrence indices for both `s.charAt(i)` and `t.charAt(i)`.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1) (fixed 256 ASCII tables)",
    referenceSolution: `class Solution {
    public boolean isIsomorphic(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] seenS = new int[256];
        int[] seenT = new int[256];
        for (int i = 0; i < s.length(); i++) {
            char c1 = s.charAt(i);
            char c2 = t.charAt(i);
            if (seenS[c1] != seenT[c2]) return false;
            seenS[c1] = i + 1;
            seenT[c2] = i + 1;
        }
        return true;
    }
}`,
    commonMistakes: ["Storing `i` instead of `i + 1`, colliding with default zero initialization."],
    relatedConcepts: ["Bijection", "ASCII Lookup Table"],
    sequenceOrder: 20,
  },
  {
    id: "jdsa-021",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "rotate-string",
    title: "Rotate String",
    topic: "Strings",
    subtopic: "Cyclic Concatenation Identity",
    difficulty: "Easy",
    summary:
      "Determine whether string `s` can become `goal` after any number of left cyclic shifts.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/rotate-string/",
    language: "Java",
    learningObjective:
      "Recognize that `(s + s)` embeds every possible cyclic shift of `s`.",
    prerequisites: ["`String.contains`"],
    hints: [
      "First verify `s.length() == goal.length()`.",
      "Write down all rotations of `abcde`: notice every single one is a contiguous substring of `abcdeabcde`.",
      "Check `(s + s).contains(goal)`.",
    ],
    approachExplanation:
      "Appending `s` to itself creates all possible circular wrap-arounds cleanly, reducing cyclic equality to equal lengths plus substring containment.",
    timeComplexity: "O(n^2) with standard `contains` (O(n) with KMP)",
    spaceComplexity: "O(n)",
    referenceSolution: `class Solution {
    public boolean rotateString(String s, String goal) {
        return s.length() == goal.length() && (s + s).contains(goal);
    }
}`,
    commonMistakes: ["Forgetting to check equal lengths before checking `(s + s).contains(goal)`."],
    relatedConcepts: ["Cyclic Substring", "String Concatenation"],
    sequenceOrder: 21,
  },
  {
    id: "jdsa-022",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "reverse-words-in-a-string",
    title: "Reverse Words in a String",
    topic: "Strings",
    subtopic: "Tokenization & StringBuilder",
    difficulty: "Medium",
    summary:
      "Reverse the order of words in a sentence while collapsing extra spaces and trimming leading/trailing spaces.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/reverse-words-in-a-string/",
    language: "Java",
    learningObjective:
      "Scan backward over token boundaries cleanly with `StringBuilder` without fragile regex allocations.",
    prerequisites: ["`StringBuilder`", "Backward boundary pointers"],
    hints: [
      "Scan from right (`n - 1`) to left (`0`) skipping spaces.",
      "Whenever you hit a non-space, mark word end `end = i`, step left until space or `-1`, and append `s.substring(i + 1, end + 1)`.",
      "Separate consecutive appended words with a single space.",
    ],
    approachExplanation:
      "Right-to-left boundary scanning reads each word once, naturally strips leading/trailing spaces, collapses multi-spaces, and appends directly to a single `StringBuilder`.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    referenceSolution: `class Solution {
    public String reverseWords(String s) {
        StringBuilder sb = new StringBuilder();
        int i = s.length() - 1;
        while (i >= 0) {
            while (i >= 0 && s.charAt(i) == ' ') i--;
            if (i < 0) break;
            int end = i;
            while (i >= 0 && s.charAt(i) != ' ') i--;
            if (sb.length() > 0) sb.append(' ');
            sb.append(s, i + 1, end + 1);
        }
        return sb.toString();
    }
}`,
    commonMistakes: ["Splitting on `\" \"` alone, leaving empty tokens on multiple spaces."],
    relatedConcepts: ["StringBuilder", "Token Boundary Scanning"],
    sequenceOrder: 22,
  },
  {
    id: "jdsa-023",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "longest-substring-without-repeating-characters",
    title: "Longest Substring Without Repeating Characters",
    topic: "Strings",
    subtopic: "Sliding Window",
    difficulty: "Medium",
    summary:
      "Find the maximum length of any contiguous substring that has zero duplicate characters.",
    externalPlatform: "LeetCode",
    externalUrl:
      "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
    language: "Java",
    learningObjective:
      "Master variable-length sliding windows where `left` jumps past previous duplicates.",
    prerequisites: ["ASCII index tracking", "Two pointers"],
    hints: [
      "Expand window end `right` one character at a time.",
      "Track the last seen index of each ASCII char (`int[128]` initialized to `-1`).",
      "If `lastIndex[ch] >= left`, advance `left = lastIndex[ch] + 1` to keep all chars inside `[left..right]` unique.",
    ],
    approachExplanation:
      "Recording last seen positions lets `left` jump directly past any collision inside the active window (`Math.max(left, lastSeen + 1)`), maintaining O(n) single-pass speed.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1) (fixed 128 ASCII table)",
    referenceSolution: `import java.util.Arrays;

class Solution {
    public int lengthOfLongestSubstring(String s) {
        int[] lastSeen = new int[128];
        Arrays.fill(lastSeen, -1);
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char ch = s.charAt(right);
            if (lastSeen[ch] >= left) {
                left = lastSeen[ch] + 1;
            }
            lastSeen[ch] = right;
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
    commonMistakes: ["Moving `left` backward when encountering an older occurrence from outside `[left..right]`."],
    relatedConcepts: ["Sliding Window", "ASCII Index Array"],
    sequenceOrder: 23,
  },
  {
    id: "jdsa-024",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "longest-palindromic-substring",
    title: "Longest Palindromic Substring",
    topic: "Strings",
    subtopic: "Expand Around Center",
    difficulty: "Medium",
    summary:
      "Return the longest contiguous substring that reads identically forward and backward.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/longest-palindromic-substring/",
    language: "Java",
    learningObjective:
      "Use odd-length and even-length center expansion instead of O(n^2) DP memory.",
    prerequisites: ["Two-pointer palindrome check"],
    hints: [
      "Every palindrome mirrors around either 1 center character (`i, i`) or 2 adjacent centers (`i, i + 1`).",
      "Write a helper expanding `l--` and `r++` while characters match and returning the palindrome length.",
      "Update `[bestStart, bestLen]` whenever a longer palindrome is found.",
    ],
    approachExplanation:
      "There are `2n - 1` possible centers. Expanding outward from each center in O(n) achieves O(n^2) total time with O(1) extra space.",
    timeComplexity: "O(n^2)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public String longestPalindrome(String s) {
        int start = 0, maxLen = 1;
        for (int i = 0; i < s.length(); i++) {
            int oddLen = expand(s, i, i);
            int evenLen = expand(s, i, i + 1);
            int len = Math.max(oddLen, evenLen);
            if (len > maxLen) {
                maxLen = len;
                start = i - (len - 1) / 2;
            }
        }
        return s.substring(start, start + maxLen);
    }

    private int expand(String s, int l, int r) {
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {
            l--;
            r++;
        }
        return r - l - 1;
    }
}`,
    commonMistakes: [
      "Checking only odd-length centers (`expand(s, i, i)`), missing even palindromes like `\"cbbd\"`.",
    ],
    relatedConcepts: ["Expand Around Center", "Substring Indexing"],
    sequenceOrder: 24,
  },
  {
    id: "jdsa-025",
    trackId: TRACK_ID,
    moduleId: MODULE_ID,
    lessonId: LESSON_ID,
    slug: "palindromic-substrings",
    title: "Palindromic Substrings",
    topic: "Strings",
    subtopic: "Counting Symmetric Centers",
    difficulty: "Medium",
    summary:
      "Count the total number of palindromic contiguous substrings inside a string `s`.",
    externalPlatform: "LeetCode",
    externalUrl: "https://leetcode.com/problems/palindromic-substrings/",
    language: "Java",
    learningObjective:
      "Extend expand-around-center from finding maximum length to counting all valid symmetric sub-expansions.",
    prerequisites: ["Longest Palindromic Substring"],
    hints: [
      "Each successful expansion step `s.charAt(l) == s.charAt(r)` represents one distinct valid palindrome.",
      "Count palindromes centered at `(i, i)` for odd lengths and `(i, i + 1)` for even lengths.",
      "Sum both counts for every index `i` from `0` to `s.length() - 1`.",
    ],
    approachExplanation:
      "Every palindrome has a unique center `(l, r)`. Counting successful matches during expansion around each of the `2n - 1` centers enumerates all palindromic substrings cleanly.",
    timeComplexity: "O(n^2)",
    spaceComplexity: "O(1)",
    referenceSolution: `class Solution {
    public int countSubstrings(String s) {
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            total += countFromCenter(s, i, i);
            total += countFromCenter(s, i, i + 1);
        }
        return total;
    }

    private int countFromCenter(String s, int l, int r) {
        int count = 0;
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {
            count++;
            l--;
            r++;
        }
        return count;
    }
}`,
    commonMistakes: ["Deduplicating identical substrings when the problem asks for distinct index substrings."],
    relatedConcepts: ["Center Expansion", "Combinatorial Counting"],
    sequenceOrder: 25,
  },
];
