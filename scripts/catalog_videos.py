import gdown
import json
import re

res = gdown.download_folder(id='10pMbnZwOCaDoqImdtXMWCn59Fu7BMDOF', skip_download=True)

video_files = []
srt_files = {}

for item in res:
    path = item.path.replace('\\', '/')
    filename = path.split('/')[-1]
    file_id = item.id
    
    if filename.endswith('.mp4'):
        # Extract lecture number and title
        match = re.match(r'^(\d+)\.\s*(.*)\.mp4$', filename)
        if match:
            num = int(match.group(1))
            title = match.group(2).strip()
        else:
            num = 999
            title = filename.replace('.mp4', '')
            
        video_files.append({
            'num': num,
            'title': title,
            'filename': filename,
            'file_id': file_id,
            'drive_url': f"https://drive.google.com/file/d/{file_id}/view",
            'preview_url': f"https://drive.google.com/file/d/{file_id}/preview",
            'download_url': f"https://drive.google.com/uc?export=download&id={file_id}"
        })
    elif filename.endswith('.srt'):
        match = re.match(r'^(\d+)\.\s*(.*)\.en\.srt$', filename)
        if match:
            num = int(match.group(1))
            srt_files[num] = file_id

video_files.sort(key=lambda x: x['num'])

for v in video_files:
    if v['num'] in srt_files:
        v['srt_id'] = srt_files[v['num']]

with open("drive_videos_catalog.json", "w", encoding="utf-8") as f:
    json.dump(video_files, f, indent=2)

print(f"Successfully cataloged {len(video_files)} video lectures!")
for v in video_files:
    print(f"{v['num']:2d}. {v['title']} (ID: {v['file_id']})")
