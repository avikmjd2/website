import os

# Files to update
html_files = [
    r"c:\Users\Avik's Laptop\Desktop\ISSA2\assignment-2-avikmjd2\index.html",
    r"c:\Users\Avik's Laptop\Desktop\ISSA2\assignment-2-avikmjd2\about.html",
    r"c:\Users\Avik's Laptop\Desktop\ISSA2\assignment-2-avikmjd2\projects.html",
    r"c:\Users\Avik's Laptop\Desktop\ISSA2\assignment-2-avikmjd2\contact.html"
]

font_link = '    <link rel="preconnect" href="https://fonts.googleapis.com">\n    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Outfit:wght@500;700;800;900&display=swap" rel="stylesheet">\n'

for filepath in html_files:
    if os.path.exists(filepath):
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        # Check if already added
        if 'fonts.googleapis.com' not in content:
            # Add right before </head>
            content = content.replace('</head>', font_link + '</head>')
            
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
        
        print(f"Updated {filepath}")
