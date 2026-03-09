import re

css_path = r"c:\Users\Avik's Laptop\Desktop\ISSA2\assignment-2-avikmjd2\styles.css"
with open(css_path, "r", encoding="utf-8") as f:
    css = f.read()

# Remove existing :root and body.dark-mode if present
css = re.sub(r':root\s*\{[^}]+\}', '', css)
css = re.sub(r'body\.dark-mode\s*\{[^}]+\}', '', css)


# Step 1: Add a clean :root variable definitions at the top
root_css = """
:root {
    /* Color Palette */
    --bgBase: #120e1f;
    --bgAlt: #1a1625;
    --textMain: #f8fafc;
    --textMuted: #94a3b8;
    --accent: #A855F7;
    --accentHover: #9333ea;
    --accentGlow: rgba(168, 85, 247, 0.4);

    /* Type Scale */
    --textSm: 0.875rem;
    --textBase: 1rem;
    --textLg: 1.25rem;
    --textXl: 2rem;
    --textHuge: 4rem;
    
    /* Spacing Scale */
    --spaceXs: 0.5rem;
    --spaceSm: 1rem;
    --spaceMd: 1.5rem;
    --spaceLg: 2rem;
    --spaceXl: 4rem;
}

body.dark-mode {
    --bgBase: #0f172a;
    --bgAlt: #1e293b;
    --textMain: #f8fafc;
    --textMuted: #cbd5e1;
    --accent: #a29bfe;
}
"""

# Let's target ONLY specific attributes

# Background Colors & Gradients
css = re.sub(r'background-color:\s*rgba\(18,\s*18,\s*18,\s*0\.85\);', 'background-color: var(--bgAlt);', css)
css = re.sub(r'background:\s*linear-gradient\(180deg,\s*#06060e\s*0%,\s*#0c0c1d\s*30%,\s*#0a0a18\s*60%,\s*#08060f\s*100%\);', 'background: linear-gradient(180deg, var(--bgBase) 0%, var(--bgAlt) 100%);', css)

# Typographic edits
font_sizes = {
    '0.75rem': 'var(--textSm)',
    '0.8rem': 'var(--textSm)',
    '0.85rem': 'var(--textSm)',
    '0.9rem': 'var(--textSm)',
    '1rem': 'var(--textBase)',
    '1.1rem': 'var(--textBase)',
    '1.2rem': 'var(--textLg)',
    '1.5rem': 'var(--textLg)',
    '2rem': 'var(--textXl)',
    '2.5rem': 'var(--textXl)',
}

for size, var in font_sizes.items():
    css = re.sub(r'(?<=font-size:\s)' + re.escape(size) + r'(?=[;\s!])', var, css)

# Make body use standard bg
css = re.sub(r'background-image:\s*url\("public/bg\.png"\);', 'background-color: var(--bgBase);\n    /* background-image: url("public/bg.png"); */', css)
css = re.sub(r'color:\s*var\(--text-color\);', 'color: var(--textMain);', css)


final_css = root_css + css

with open(css_path, "w", encoding="utf-8") as f:
    f.write(final_css)

print("Safely refactored Typography and Background logic!")
