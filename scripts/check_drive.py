import urllib.request
import re
import json

url = 'https://drive.google.com/drive/folders/10pMbnZwOCaDoqImdtXMWCn59Fu7BMDOF'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})

try:
    with urllib.request.urlopen(req) as resp:
        html = resp.read().decode('utf-8', errors='ignore')
        print(f"Status: {resp.status}, HTML length: {len(html)}")
        
        # Save HTML for inspection
        with open("drive_dump.html", "w", encoding="utf-8") as f:
            f.write(html)
            
        # Search for items/files
        matches = re.findall(r'\[\"([a-zA-Z0-9_-]{25,})\",\[\"([^\"]+)\"', html)
        print("Found items count:", len(matches))
        for m in matches[:20]:
            print(m)
            
        # Look for video extensions
        vids = re.findall(r'([^\"]+\.(?:mp4|mkv|mov|avi|webm))', html, re.IGNORECASE)
        print("Videos:", set(vids))
except Exception as e:
    print("Error:", e)
