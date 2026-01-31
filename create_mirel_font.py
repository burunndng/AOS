#!/usr/bin/env python3
"""
Create the Mírel (Dewdrop Script) TrueType Font
Converts SVG-inspired glyph designs into a working font file
"""

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools import ttLib
import os

# Font metadata
FONT_NAME = "Mírel"
FONT_FILENAME = "mirel.ttf"
UNITS_PER_EM = 1000
ASCENDER = 800
DESCENDER = -200

# Create glyph pen helper
def create_glyph(width=600):
    """Factory for creating glyphs with TTGlyphPen"""
    return TTGlyphPen(glyphSet=None)

def draw_drop(pen, x_offset=0, y_offset=0, size=1.0):
    """Draw teardrop shape (for B, P, D, T, G, K)"""
    scale = size
    x = x_offset
    y = y_offset

    # Teardrop outline (curved shape)
    pen.moveTo((x + 250*scale, y + 100*scale))
    pen.curveTo(
        (x + 400*scale, y + 300*scale),
        (x + 400*scale, y + 700*scale),
        (x + 250*scale, y + 900*scale)
    )
    pen.curveTo(
        (x + 100*scale, y + 700*scale),
        (x + 100*scale, y + 300*scale),
        (x + 250*scale, y + 100*scale)
    )
    pen.closePath()

def draw_wave(pen, x_offset=0, y_offset=0, width=1.0):
    """Draw wave/sine curve (for M, N, W, V, R, L)"""
    x = x_offset
    y = y_offset

    pen.moveTo((x + 50, y + 600))
    pen.curveTo(
        (x + 200, y + 200),
        (x + 400, y + 200),
        (x + 550, y + 600)
    )
    pen.endPath()

def draw_arc(pen, x_offset=0, y_offset=0):
    """Draw crescent/arc (for S, Z, F, H, C, J)"""
    x = x_offset
    y = y_offset

    pen.moveTo((x + 400, y + 100))
    pen.curveTo(
        (x + 100, y + 200),
        (x + 100, y + 700),
        (x + 400, y + 800)
    )
    pen.endPath()

def draw_vowel_mark(pen, vowel_type='a', x_offset=0, y_offset=0):
    """Draw vowel marks (trailing decorations)"""
    x = x_offset
    y = y_offset

    if vowel_type == 'a':  # Rising tick
        pen.moveTo((x, y + 200))
        pen.lineTo((x + 150, y))
    elif vowel_type == 'e':  # Dot
        pen.moveTo((x + 75, y + 100))
        pen.lineTo((x + 75, y + 120))
    elif vowel_type == 'i':  # Vertical line
        pen.moveTo((x + 50, y))
        pen.lineTo((x + 50, y + 200))
    elif vowel_type == 'o':  # Circle
        pen.moveTo((x + 100, y + 50))
        pen.curveTo(
            (x + 150, y + 50),
            (x + 150, y + 150),
            (x + 100, y + 150)
        )
        pen.curveTo(
            (x + 50, y + 150),
            (x + 50, y + 50),
            (x + 100, y + 50)
        )
    elif vowel_type == 'u':  # Arc
        pen.moveTo((x, y + 100))
        pen.curveTo(
            (x + 100, y + 200),
            (x + 150, y + 200),
            (x + 250, y + 100)
        )
    elif vowel_type == 'y':  # Two dots
        pen.moveTo((x, y + 100))
        pen.lineTo((x, y + 120))
        pen.endPath()
        pen.moveTo((x + 150, y + 100))
        pen.lineTo((x + 150, y + 120))

    pen.endPath()

# Build character to glyph mapping
glyphs = {
    # Space and common characters
    '.notdef': 0,
    'space': 400,

    # Vowels (A-F in ASCII, but representing A, E, I, O, U, Y)
    'A': 600,  # Actually 'A' vowel mark
    'E': 300,  # 'E' vowel mark
    'I': 600,  # 'I' vowel mark
    'O': 500,  # 'O' vowel mark
    'U': 600,  # 'U' vowel mark
    'Y': 300,  # 'Y' vowel mark

    # Consonants
    'B': 600,
    'C': 650,
    'D': 650,
    'F': 600,
    'G': 650,
    'H': 700,
    'J': 550,
    'K': 650,
    'L': 650,
    'M': 800,
    'N': 650,
    'P': 600,
    'Q': 700,
    'R': 650,
    'S': 600,
    'T': 600,
    'V': 650,
    'W': 800,
    'X': 600,
    'Z': 600,
}

# Pen mapping for each character
def get_glyph_pen(char):
    """Return a TTGlyphPen drawing a specific character"""
    pen = create_glyph(glyphs.get(char, 600))

    # Vowels - simple trailing marks
    if char == 'A':
        draw_vowel_mark(pen, 'a')
    elif char == 'E':
        draw_vowel_mark(pen, 'e')
    elif char == 'I':
        draw_vowel_mark(pen, 'i')
    elif char == 'O':
        draw_vowel_mark(pen, 'o')
    elif char == 'U':
        draw_vowel_mark(pen, 'u')
    elif char == 'Y':
        draw_vowel_mark(pen, 'y')

    # Consonants - drops
    elif char in 'BPDTGK':
        draw_drop(pen, size=0.8)

    # Consonants - waves
    elif char in 'MNWVRL':
        draw_wave(pen, width=0.8)

    # Consonants - arcs
    elif char in 'SZFHCJX':
        draw_arc(pen)

    # Special Q
    elif char == 'Q':
        draw_arc(pen)

    return pen

# Create font
print("🎨 Building Mírel font...")

fb = FontBuilder(UNITS_PER_EM, isTTF=True)
fb.setupGlyphOrder(list(glyphs.keys()))
charmap = {}
for char_name in glyphs.keys():
    if len(char_name) == 1:  # Single character
        charmap[ord(char_name)] = char_name
    # Skip multi-character names like '.notdef'
fb.setupCharacterMap(charmap)

# Setup metrics
metrics = {}
for char in glyphs.keys():
    if char == 'space':
        metrics[char] = (glyphs[char], 0)
    else:
        metrics[char] = (glyphs[char], 50)

fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=ASCENDER, descent=DESCENDER)
fb.setupNameTable({
    "familyName": FONT_NAME,
    "styleName": "Regular"
})

# Setup OS/2 table
fb.setupOS2()

# Setup post table
fb.setupPost()

# Create glyphs
glyph_dict = {}
for char in glyphs.keys():
    pen = get_glyph_pen(char)
    glyph_dict[char] = pen.glyph()

fb.setupGlyf(glyph_dict)

# Save font
output_path = FONT_FILENAME
fb.save(output_path)
print(f"✓ Font created: {output_path}")
print(f"  Size: {os.path.getsize(output_path) / 1024:.1f} KB")
print(f"  Characters: {len(glyphs)}")

# Verify
font = ttLib.TTFont(output_path)
print(f"✓ Font verified (tables: {list(font.keys())})")
