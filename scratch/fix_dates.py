import re

file_path = 'docs/daily_progress.md'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace "# Day X - 2026-07-01" or "# Day X - 27-07-2026" with just "# Day X"
# Regex matches "# Day <numbers>" optionally followed by " - <anything>" up to the end of the line
new_content = re.sub(r'^(# Day \d+).*$', r'\1', content, flags=re.MULTILINE)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(new_content)

print("Successfully removed all calendar dates from the daily progress headers!")
