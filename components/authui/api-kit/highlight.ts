// Copyright (c) 2026 AuthUI · shared file fff87835 · MIT License · https://authui.pro/license

export type CodeLanguage = "shell" | "json" | "js" | "ts" | "python" | "go" | "php" | "text"

/** key = property / JSON key, fn = function or env var, punct = punctuation and the shell prompt. */
export type TokenKind = "key" | "string" | "number" | "keyword" | "fn" | "comment" | "punct"

export interface Token {
  text: string
  kind?: TokenKind
}

/** Token colours on the code surface (`bg-muted/50`), AA in both themes. */
export const TOKEN_CLASS: Record<TokenKind, string> = {
  key: "text-violet-700 dark:text-violet-300",
  string: "text-emerald-700 dark:text-emerald-300",
  number: "text-amber-800 dark:text-amber-300",
  keyword: "text-pink-700 dark:text-pink-300",
  fn: "text-blue-700 dark:text-blue-300",
  comment: "text-muted-foreground italic",
  punct: "text-muted-foreground",
}

/** Token colours on the always-dark pane (`inverted`: terminal output, docs split). */
export const TOKEN_CLASS_INVERTED: Record<TokenKind, string> = {
  key: "text-violet-300",
  string: "text-emerald-300",
  number: "text-amber-300",
  keyword: "text-pink-300",
  fn: "text-blue-300",
  comment: "text-zinc-400 italic",
  punct: "text-zinc-400",
}

type Rule = readonly [TokenKind | null, RegExp]

const STRING_DQ: Rule = ["string", /"(?:[^"\\]|\\.)*"?/y]
const STRING_SQ: Rule = ["string", /'(?:[^'\\]|\\.)*'?/y]
const STRING_BT: Rule = ["string", /`(?:[^`\\]|\\.)*`?/y]
const KEY_DQ: Rule = ["key", /"(?:[^"\\]|\\.)*"(?=\s*:)/y]
const NUMBER: Rule = ["number", /-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b/iy]
const CALL: Rule = ["fn", /[A-Za-z_$][\w$]*(?=\()/y]
const WORD: Rule = [null, /[A-Za-z_$][\w$]*/y]
const SLASH_COMMENT: Rule = ["comment", /\/\/.*|\/\*.*?(?:\*\/|$)/y]
const HASH_COMMENT: Rule = ["comment", /(?<=^|\s)#.*/y]

function words(kind: TokenKind, list: string): Rule {
  return [kind, new RegExp(`\\b(?:${list.split(" ").join("|")})\\b`, "y")]
}

const RULES: Record<CodeLanguage, readonly Rule[]> = {
  shell: [
    ["punct", /^\s*[$>](?= )/y],
    HASH_COMMENT,
    ["fn", /\$\{?[A-Za-z_]\w*\}?/y],
    STRING_DQ,
    STRING_SQ,
    [null, /--?[A-Za-z][\w-]*/y],
    WORD,
    NUMBER,
  ],
  json: [KEY_DQ, STRING_DQ, words("number", "true false null"), NUMBER],
  js: [
    SLASH_COMMENT,
    KEY_DQ,
    STRING_DQ,
    STRING_SQ,
    STRING_BT,
    ["fn", /process\.env\.\w+/y],
    words(
      "keyword",
      "const let var await async function return if else for of in new import from export default throw try catch",
    ),
    words("number", "true false null undefined"),
    CALL,
    WORD,
    NUMBER,
  ],
  ts: [],
  python: [
    HASH_COMMENT,
    STRING_DQ,
    STRING_SQ,
    ["fn", /os\.environ(?:\.get)?/y],
    words(
      "keyword",
      "import from def return if elif else for in not and or with as try except raise class lambda",
    ),
    words("number", "True False None"),
    CALL,
    WORD,
    NUMBER,
  ],
  go: [
    SLASH_COMMENT,
    STRING_DQ,
    STRING_BT,
    ["fn", /os\.Getenv/y],
    words(
      "keyword",
      "package import func return if else for range var const type struct defer go err nil",
    ),
    words("number", "true false"),
    CALL,
    WORD,
    NUMBER,
  ],
  php: [
    SLASH_COMMENT,
    HASH_COMMENT,
    STRING_DQ,
    STRING_SQ,
    ["fn", /getenv|\$_(?:SERVER|ENV)/y],
    ["key", /\$[A-Za-z_]\w*/y],
    words("keyword", "function return if else foreach as new use echo fn array try catch throw"),
    words("number", "true false null"),
    CALL,
    WORD,
    NUMBER,
  ],
  text: [],
}

function rulesOf(language: CodeLanguage): readonly Rule[] {
  return language === "ts" ? RULES.js : RULES[language]
}

/** Tokens of one line. Plain runs come back as one token without a kind. */
function line(text: string, rules: readonly Rule[]): Token[] {
  const tokens: Token[] = []
  const push = (part: string, kind?: TokenKind) => {
    const last = tokens[tokens.length - 1]
    if (!kind && last && !last.kind) last.text += part
    else tokens.push(kind ? { text: part, kind } : { text: part })
  }
  let i = 0
  while (i < text.length) {
    let matched = false
    for (const [kind, regex] of rules) {
      regex.lastIndex = i
      const match = regex.exec(text)
      if (!match || match[0].length === 0) continue
      push(match[0], kind ?? undefined)
      i += match[0].length
      matched = true
      break
    }
    if (!matched) {
      push(text.charAt(i))
      i += 1
    }
  }
  return tokens
}

/**
 * A small, dependency-free highlighter for API samples (cURL, JSON, Node.js, Python, Go, PHP):
 * each line is scanned on its own; strings, comments, numbers, keywords, calls, env vars and
 * JSON keys get a kind. Good enough for snippets, not a parser.
 */
export function highlight(code: string, language: CodeLanguage): Token[][] {
  const rules = rulesOf(language)
  return code.split("\n").map((text) => (rules.length ? line(text, rules) : [{ text }]))
}
