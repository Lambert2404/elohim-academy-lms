with open("drive_dump.html", "r", encoding="utf-8") as f:
    html = f.read()

import re
import json

# Find any strings containing file IDs or names
# In drive, item names often appear in data-id, aria-label, or json structures
# Let's search for patterns like: [ "id", "name", ... ]
matches = re.findall(r'\[\"([a-zA-Z0-9_-]{20,})\",\[\"(.*?)\"\]', html)
print("Matches length:", len(matches))
for m in matches[:30]:
    print(m)

# Find any json arrays containing strings
candidates = re.findall(r'\"([0-9]+\s*-\s*[^\"]+)\"', html)
print("Numbered candidates:", set(candidates))

# Also search for "folder" or "video"
keywords = re.findall(r'\"([^\"]*(?:Section|Lecture|Introduction|Networking|TCP|IP|DNS|DHCP|Subnet|OSI|Routing|Switch)[^\"]*)\"', html, re.IGNORECASE)
print("Keyword matches:", set(keywords[:40]))
