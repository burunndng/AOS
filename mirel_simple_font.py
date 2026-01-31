#!/usr/bin/env python3
"""
Create simple Mírel font with basic geometric shapes
Uses quadratic Bézier curves (TTF-compatible)
"""

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools import ttLib
import os

FONT_NAME = "Mírel"
FONT_FILENAME = "mirel.ttf"
UNITS_PER_EM = 1000

# Simple ASCII substitution approach
# Map Mírel characters to Unicode Latin equivalents
chars = {
    'A': 65, 'B': 66, 'C': 67, 'D': 68, 'E': 69,
    'F': 70, 'G': 71, 'H': 72, 'I': 73, 'J': 74,
    'K': 75, 'L': 76, 'M': 77, 'N': 78, 'O': 79,
    'P': 80, 'Q': 81, 'R': 82, 'S': 83, 'T': 84,
    'U': 85, 'V': 86, 'W': 87, 'X': 88, 'Y': 89,
    'Z': 90, ' ': 32,
}

print("🎨 Building simplified Mírel font...")

fb = FontBuilder(UNITS_PER_EM, isTTF=True)

# Glyph order
glyph_order = ['.notdef'] + list(chars.keys())
fb.setupGlyphOrder(glyph_order)

# Character map
charmap = {code: name for name, code in chars.items()}
fb.setupCharacterMap(charmap)

# Metrics
metrics = {}
for glyph in glyph_order:
    if glyph == 'space':
        metrics[glyph] = (500, 0)
    elif glyph == '.notdef':
        metrics[glyph] = (600, 50)
    else:
        metrics[glyph] = (650, 50)

fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=800, descent=-200)

# Names
fb.setupNameTable({"familyName": FONT_NAME, "styleName": "Regular"})
fb.setupOS2()
fb.setupPost()

# Create simple glyphs
glyph_dict = {}

# .notdef - simple rectangle
pen = TTGlyphPen(None)
pen.moveTo((100, 0))
pen.lineTo((550, 0))
pen.lineTo((550, 700))
pen.lineTo((100, 700))
pen.closePath()
glyph_dict['.notdef'] = pen.glyph()

# Space - empty glyph (no paths)
glyph_dict['space'] = TTGlyphPen(None).glyph()

# Simple geometric glyphs
def simple_drop(size=1.0):
    """Simple drop shape"""
    pen = TTGlyphPen(None)
    pen.moveTo((150, 100))
    pen.lineTo((500, 400))
    pen.lineTo((150, 700))
    pen.closePath()
    return pen.glyph()

def simple_wave(height=1.0):
    """Simple wave shape"""
    pen = TTGlyphPen(None)
    pen.moveTo((50, 400))
    pen.lineTo((200, 100))
    pen.lineTo((350, 700))
    pen.lineTo((500, 100))
    pen.endPath()
    return pen.glyph()

def simple_arc():
    """Simple arc shape"""
    pen = TTGlyphPen(None)
    pen.moveTo((100, 100))
    pen.lineTo((500, 100))
    pen.lineTo((500, 700))
    pen.lineTo((100, 700))
    pen.closePath()
    return pen.glyph()

# Assign glyphs to consonants that are in glyphorder
drops = 'BPDTGK'
waves = 'MNWVRL'
arcs = 'SZFHCJXQ'

for char in drops:
    if char in glyph_order:
        glyph_dict[char] = simple_drop()

for char in waves:
    if char in glyph_order:
        glyph_dict[char] = simple_wave()

for char in arcs:
    if char in glyph_order:
        glyph_dict[char] = simple_arc()

# Vowels - small marks
for vowel in 'AEIOUY':
    if vowel in glyph_order:
        pen = TTGlyphPen(None)
        pen.moveTo((250, 0))
        pen.lineTo((250, 100))
        pen.endPath()
        glyph_dict[vowel] = pen.glyph()

fb.setupGlyf(glyph_dict)

# Save
try:
    fb.save(FONT_FILENAME)
    print(f"✓ Font created: {FONT_FILENAME}")
    print(f"  Characters: {len(chars)}")

    # Verify
    font = ttLib.TTFont(FONT_FILENAME)
    print(f"✓ Font verified")
    print(f"\nUsage:")
    print(f"  1. Copy {FONT_FILENAME} to ~/.fonts/")
    print(f"  2. Run: fc-cache -fv")
    print(f"  3. Use in CSS: font-family: 'Mírel', sans-serif;")

except Exception as e:
    print(f"✗ Error: {e}")
    import traceback
    traceback.print_exc()
