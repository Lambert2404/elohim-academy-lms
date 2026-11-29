import os
import re
import json

def parse_srt(filepath):
    with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()
    
    # Parse timestamps and texts
    pattern = r'(\d+)\s*\n(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*\n(.*?)(?=\n\s*\d+\s*\n|\Z)'
    matches = re.findall(pattern, content, re.DOTALL)
    
    if not matches:
        return 0, ""
    
    # Last end time
    last_match = matches[-1]
    hours = int(last_match[5])
    mins = int(last_match[6])
    secs = int(last_match[7])
    total_seconds = hours * 3600 + mins * 60 + secs
    
    # Build clean transcript
    transcript_lines = []
    for m in matches:
        text = m[9].replace('\n', ' ').strip()
        if text:
            transcript_lines.append(text)
            
    transcript = " ".join(transcript_lines)
    # clean extra spaces
    transcript = re.sub(r'\s+', ' ', transcript)
    return total_seconds, transcript

with open("drive_videos_catalog.json", "r", encoding="utf-8") as f:
    catalog = json.load(f)

# Module mapping
module_mapping = {
    1: (1, "What is Networking"),
    2: (3, "Different Types of Networks"),
    3: (3, "LAN vs. WAN"),
    4: (1, "Understanding a Simple Network - Part 1"),
    5: (7, "MAC Addresses"),
    6: (2, "Routers, Switches, Modems"),
    7: (5, "Client Server vs. Peer to Peer"),
    8: (5, "Understanding a Simple Network - Part 2"),
    9: (3, "Star Topology"),
    10: (3, "Bus Topology"),
    11: (3, "Ring Topology"),
    12: (3, "Mesh Topology"),
    13: (3, "Hybrid Topology"),
    14: (8, "IP Addresses"),
    15: (9, "Subnetting"),
    16: (16, "Common Networking Commands"),
    17: (6, "OSI (Open Systems Interconnection) Model"),
    18: (5, "What Is a Protocol"),
    19: (6, "TCP/IP Protocol Suite"),
    20: (11, "HTTP & HTTPS Web Protocols"),
    21: (11, "File Transfer Protocol (FTP)"),
    22: (11, "Domain Name System (DNS)"),
    23: (11, "Secure Shell (SSH)"),
    24: (11, "Other Common Network Protocols"),
    25: (13, "Understanding a Simple Network - Part 3"),
    26: (17, "Types Of Network Threats"),
    27: (17, "Windows Firewall & Host Defense"),
    28: (17, "Understanding a Simple Network - Part 4")
}

processed_videos = []

srt_dir = "drive_subtitles"
for item in catalog:
    num = item['num']
    # find srt
    srt_candidates = [f for f in os.listdir(srt_dir) if f.startswith(f"{num}.") and f.endswith(".srt")]
    if srt_candidates:
        srt_path = os.path.join(srt_dir, srt_candidates[0])
        dur, transcript = parse_srt(srt_path)
    else:
        dur = 300
        transcript = ""
        
    mod_id, clean_title = module_mapping.get(num, (1, item['title']))
    
    # Define custom checkpoint based on topic
    midpoint = max(30, int(dur * 0.5))
    near_end = max(45, int(dur * 0.85))
    
    processed_videos.append({
        'id': f"ztm-vid-{num}",
        'lectureNumber': num,
        'moduleId': mod_id,
        'title': clean_title,
        'filename': item['filename'],
        'durationSeconds': max(60, dur),
        'driveFileId': item['file_id'],
        'drivePreviewUrl': f"https://drive.google.com/file/d/{item['file_id']}/preview",
        'driveDownloadUrl': f"https://drive.google.com/uc?export=download&id={item['file_id']}",
        'transcript': transcript,
        'midpoint': midpoint,
        'nearEnd': near_end
    })

print(f"Processed {len(processed_videos)} videos with transcripts and durations.")
with open("processed_videos.json", "w", encoding="utf-8") as f:
    json.dump(processed_videos, f, indent=2)
