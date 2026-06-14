/**
 * Prism Silq Plugin
 *
 * Silq 是苏黎世联邦理工学院(ETH Zurich)开发的高级量子编程语言。
 *
 * @license MIT
 * @see https://silq.ethz.ch/
 * @see https://github.com/silq-lang/silq
 */

// CommonJS / npm support: when loaded via require() or import,
// resolve the Prism dependency automatically.
if (typeof module === "object" && module.exports) {
  var Prism = require("prismjs");
}

(function (Prism) {
  "use strict";

  // ────────────────────────────────────────────
  //  1. 注释 (三种风格)
  // ────────────────────────────────────────────
  // Silq 独有 /+ ... +/ 块级注释
  var comment = [
    // 行注释 //
    /\/\/.*/.source,
    // 块注释 /* */
    /\/\*[\s\S]*?\*\//.source,
    // Silq 块注释 /+ +/
    /\/\+[\s\S]*?\+\//.source,
  ].join("|");

  // ────────────────────────────────────────────
  //  2. 关键字 (参考 prism-neos 的数组+join 模式)
  // ────────────────────────────────────────────
  var keyword = [
    "dat",
    "def",
    "if",
    "then",
    "else",
    "observe",
    "cobserve",
    "assert",
    "return",
    "repeat",
    "for",
    "while",
    "in",
    "import",
    "quantum",
    "const",
    "lifted",
    "qfree",
    "mfree",
    "\u03BB",
    "lambda", // λ
    "forget",
    "as",
    "coerce",
    "pun",
    "let",
    "new",
    "old",
  ].join("|");

  // ────────────────────────────────────────────
  //  3. 内置函数 / 量子门
  // ────────────────────────────────────────────
  var builtin = [
    // 量子门
    "H",
    "X",
    "Y",
    "Z",
    "phase",
    "rotX",
    "rotY",
    "rotZ",
    "Rz",
    "Rx",
    "Ry",
    // 测量
    "measure",
    "reset",
    // 量子操作
    "dup",
    "array",
    "vector",
    "forget",
    // 控制流相关
    "gate",
    "unitary",
    "classical",
  ].join("|");

  // ────────────────────────────────────────────
  //  4. 数学常量
  // ────────────────────────────────────────────
  var constant = [
    "\u03C0",
    "Pi", // π
    "\u03B8", // θ
    "\u03C8", // ψ
  ].join("|");

  // ────────────────────────────────────────────
  //  5. Unicode 类型字符 (参考 prism-neos extract 模式)
  // ────────────────────────────────────────────
  var typeChars = "\uD835\uDDD9\uD835\uDD39\u2115\u2124\u211A\u211D"; // 𝟙𝔹ℕℤℚℝ

  // ────────────────────────────────────────────
  //  6. 运算符 (参考 prism-svelte 的变量定义方式)
  // ────────────────────────────────────────────
  var operator = [
    // 算术
    "\\+\\+?",
    "-",
    "\\*\\*?",
    "\\/",
    // 比较
    "===?",
    "!==?",
    "<=",
    ">=",
    "<",
    ">",
    // 逻辑
    "&&",
    "\\|\\|",
    "!",
    // 赋值
    "\\+=",
    "-=",
    "\\*=",
    "/=",
    ":=",
    // 量子 / Unicode 运算符
    "\u2192", // →
    "\u22C5", // ⋅
    "\u00AC", // ¬
    "\u00D7", // ×
    "\u00B1", // ±
    // 位运算 & 其他
    "&",
    "\\|",
    "\\^",
    "~",
    // Silq 专用
    "\\.\\.",
    "\\.\\.\\<",
    "::",
    "=>",
  ].join("|");

  // ────────────────────────────────────────────
  //  7. 核心语言定义 (参考 prism-neos 的 IIFE 结构)
  // ────────────────────────────────────────────
  Prism.languages.silq = {
    // ── 注释 ──
    comment: {
      pattern: RegExp(comment),
      greedy: true,
    },

    // ── 字符串 ──
    string: {
      pattern: /"(?:\\.|[^\\"\r\n])*"/,
      greedy: true,
    },

    // ── 关键字 ──
    keyword: {
      pattern: RegExp("\\b(?:" + keyword + ")\\b"),
      greedy: true,
    },

    // ── 内置函数 ──
    builtin: {
      pattern: RegExp("\\b(?:" + builtin + ")\\b"),
      greedy: true,
    },

    // ── 常量 (三角函数等) ──
    constant: {
      pattern: RegExp("\\b(?:" + constant + ")\\b"),
      greedy: true,
    },

    // ── 布尔值 ──
    boolean: {
      pattern: /\b(?:true|false)\b/,
      greedy: true,
    },

    // ── Unicode 类型 ──
    type: {
      pattern: RegExp("[" + typeChars + "]"),
      greedy: true,
    },

    // ── 数字 ──
    number: [
      {
        // 带类型后缀的数字: 5ℕ, 3ℤ 等
        pattern: /\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?[𝟙𝔹ℕℤℚℝ]?\b/,
        greedy: true,
      },
      {
        // 十六进制
        pattern: /\b0[xX][0-9a-fA-F]+\b/,
        greedy: true,
      },
      {
        // 二进制
        pattern: /\b0[bB][01]+\b/,
        greedy: true,
      },
    ],

    // ── 运算符 ──
    operator: {
      pattern: RegExp("(?:" + operator + ")"),
      greedy: true,
    },

    // ── 标点符号 ──
    punctuation: /[{}[\]();,.:`]/,
  };

  // ────────────────────────────────────────────
  //  8. insertBefore 精细化插入 (参考两个文件的写法)
  // ────────────────────────────────────────────

  // 8a. 类型名 (int, uint, qint)
  Prism.languages.insertBefore("silq", "number", {
    "type-name": {
      pattern: /\b(?:int|uint|qint|quint)(?:\[[^\]]*\])?\b/,
      greedy: true,
      alias: "type",
    },
  });

  // 8b. import 路径高亮 (参考 prism-svelte 的 inlined 思路)
  Prism.languages.insertBefore("silq", "string", {
    "import-path": {
      pattern: /(?<=import\s+)(?:\w+(?:\.\w+)*(?:\/\w+)*)(?=\s*;|\s*$)/,
      lookbehind: true,
      greedy: true,
      alias: "string",
    },
  });

  // 8c. 函数定义检测: def funcName(...)
  Prism.languages.insertBefore("silq", "punctuation", {
    function: {
      pattern: /(?<=def\s+)[a-zA-Z_]\w*(?=\s*\()/,
      lookbehind: true,
      greedy: true,
    },
  });

  // 8d. Lambda / 箭头函数
  Prism.languages.insertBefore("silq", "operator", {
    arrow: {
      pattern: /(?:λ|lambda)\s*[a-zA-Z_]\w*(?=\s*\.)/,
      greedy: true,
      inside: {
        keyword: /λ|lambda/,
        variable: /[a-zA-Z_]\w*/,
      },
    },
  });

  // ────────────────────────────────────────────
  //  9. 后处理 Hook: 类型数字着色 (参考两个文件的 hook 模式)
  // ────────────────────────────────────────────
  Prism.hooks.add("wrap", function (env) {
    if (env.type === "type") {
      // 给 Unicode 类型字符添加说明 title
      var typeMap = {
        "\uD835\uDDD9": "𝟙 (unit type)",
        "\uD835\uDD39": "𝔹 (boolean type)",
        "\u2115": "ℕ (natural numbers)",
        "\u2124": "ℤ (integers)",
        "\u211A": "ℚ (rational numbers)",
        "\u211D": "ℝ (real numbers)",
      };
      var title = typeMap[env.content];
      if (title) {
        env.attributes["title"] = title;
      }
    }
  });

  // ────────────────────────────────────────────
  //  10. 别名: slq → silq (兼容性)
  // ────────────────────────────────────────────
  Prism.languages.slq = Prism.languages.silq;
})(Prism);
