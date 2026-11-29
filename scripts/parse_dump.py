with open("drive_dump.html", "r", encoding="utf-8") as f:
    text = f.read()

import re
# Look for data blobs or title
print("Title in HTML:", re.findall(r'<title>(.*?)</title>', text))
# Check if there are JS data arrays
arrays = re.findall(r'window\[\'_initData\'\]\s*=\s*(.*?);</script>', text, re.DOTALL)
if arrays:
    print("Found _initData, length:", len(arrays[0]))
    with open("init_data.txt", "w", encoding="utf-8") as out:
        out.write(arrays[0][:10000])

# Search for any filenames or extensions
matches = re.findall(r'[\w\s\(\)\-\.]+\.(?:mp4|mkv|pdf|docx|mov)', text, re.IGNORECASE)
print("Matches found:", set(matches))

# Look for drive folder item names or strings
strings = re.findall(r'\[\"([^\"]{3,60})\"', text)
candidates = [s for s in strings if 'cyber' in s.lower() or 'network' in s.lower() or 'intro' in s.lower() or 'video' in s.lower() or 'mp4' in s.lower()]
print("Relevant strings:", candidates[:20])
