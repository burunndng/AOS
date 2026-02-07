#!/usr/bin/env python3
"""
Symbolic Compactor Helper - Utilities for text compression/decompression
Provides validation, domain selection, and compression ratio analysis
"""

import re
from typing import List, Tuple, Dict

# Symbol definitions organized by domain
SYMBOLS = {
    "status": {
        "✓": "done, complete, yes, correct, approved",
        "✗": "failed, no, rejected, incorrect",
        "⚠️": "warning, caution, risk",
        "❌": "blocked, error, critical",
        "⏳": "pending, waiting, in progress",
        "🔄": "recurring, retry, ongoing",
        "⏸": "paused, on hold",
        "▶": "active, started, running",
        "■": "stopped, terminated",
    },
    "priority": {
        "P0": "critical priority",
        "P1": "high priority",
        "P2": "medium priority",
        "P3": "low priority",
        "🔴": "urgent",
        "🟡": "medium",
        "🟢": "ok",
    },
    "sentiment": {
        "(+)": "positive, favorable",
        "(-)": "negative, unfavorable",
        "(~)": "neutral, mixed",
        "💡": "idea, insight",
        "⚡": "urgent, energetic",
    },
    "entities": {
        "👤": "person",
        "👥": "group/team",
        "🏢": "organization",
        "📍": "location",
        "💰": "money/budget",
        "📅": "date",
        "⏰": "time/deadline",
    },
    "logic": {
        "→": "if...then",
        "∧": "and (both)",
        "∨": "or (at least one)",
        "¬": "not",
        "↔": "if and only if",
        "∀": "for all",
        "∃": "there exists",
        "∴": "therefore",
    },
    "structure": {
        "└──": "last child",
        "├──": "branch/sibling",
        "│": "continuation",
        "/": "path separator",
    },
}

def validate_symbols(text: str) -> Tuple[bool, List[str]]:
    """
    Validate that all symbols in text are recognized.
    Returns (is_valid, list_of_issues)
    """
    issues = []
    symbol_pattern = re.compile(r'[✓✗⚠️❌⏳🔄⏸▶■○◐●🆕📌P\d🔴🟡🟢★↑↓←→∧∨¬∀∃∴∴↔⊕⊗∉∪∩∅❮❯]')

    found_symbols = symbol_pattern.findall(text)
    all_symbols = {sym for domain_syms in SYMBOLS.values() for sym in domain_syms.keys()}

    for sym in found_symbols:
        if sym not in all_symbols:
            issues.append(f"Unrecognized symbol: {sym}")

    return len(issues) == 0, issues

def suggest_domains(text: str) -> List[str]:
    """
    Suggest which domains would be appropriate for compressing this text.
    """
    text_lower = text.lower()
    suggestions = []

    domain_keywords = {
        "status": ["complete", "done", "pending", "in progress", "finished", "blocked"],
        "priority": ["urgent", "critical", "important", "asap", "must", "high", "low"],
        "sentiment": ["good", "bad", "positive", "negative", "uncertain", "unsure"],
        "entities": ["person", "team", "group", "organization", "date", "time", "money", "budget"],
        "logic": ["if", "then", "and", "or", "not", "requirement", "rule"],
        "comparison": ["increase", "decrease", "higher", "lower", "more", "less", "change"],
    }

    for domain, keywords in domain_keywords.items():
        if any(kw in text_lower for kw in keywords):
            suggestions.append(domain)

    return list(set(suggestions)) if suggestions else ["status", "structure"]

def calculate_compression_ratio(original: str, compressed: str) -> float:
    """
    Calculate the compression ratio.
    Returns percentage reduction (0-100).
    """
    if len(original) == 0:
        return 0.0
    reduction = len(original) - len(compressed)
    return round((reduction / len(original)) * 100, 1)

def count_symbols(text: str) -> Dict[str, int]:
    """Count occurrences of each symbol in text."""
    counts = {}
    for domain, symbols in SYMBOLS.items():
        for sym in symbols.keys():
            count = text.count(sym)
            if count > 0:
                if domain not in counts:
                    counts[domain] = 0
                counts[domain] += count
    return counts

def expand_shorthand(compressed: str) -> str:
    """
    Expand common shorthand abbreviations.
    Useful for semi-automatic decompression.
    """
    expansions = {
        r"\bw/\b": "with",
        r"\bw/o\b": "without",
        r"\bb/c\b": "because",
        r"\b&\b": "and",
        r"\b@\b": "at",
        r"\bvia\b": "by way of",
        r"\basap\b": "as soon as possible",
        r"\btbd\b": "to be determined",
        r"\bn/a\b": "not applicable",
        r"\bimo\b": "in my opinion",
        r"\brake\b": "also known as",
        r"\be\.g\.\b": "for example",
        r"\bi\.e\.\b": "that is",
    }

    result = compressed
    for pattern, expansion in expansions.items():
        result = re.sub(pattern, expansion, result, flags=re.IGNORECASE)
    return result

def analyze_compression(original: str, compressed: str) -> Dict:
    """
    Full analysis of compression quality.
    """
    ratio = calculate_compression_ratio(original, compressed)
    symbol_counts = count_symbols(compressed)

    return {
        "original_length": len(original),
        "compressed_length": len(compressed),
        "compression_ratio": f"{ratio}%",
        "symbol_domains": symbol_counts,
        "is_valid": validate_symbols(compressed)[0],
        "validation_issues": validate_symbols(compressed)[1],
    }

if __name__ == "__main__":
    # Example usage
    example = """Project Q3:
├── Engineering: ✓ on schedule
├── Product: ⏳ waiting for design review
├── 💰: est. $250K (approved)
└── Objective: launch beta asap
"""

    print("Example compressed text:")
    print(example)
    print("\n--- Analysis ---")
    analysis = analyze_compression("This is a sample project status", example)
    for key, value in analysis.items():
        print(f"{key}: {value}")
