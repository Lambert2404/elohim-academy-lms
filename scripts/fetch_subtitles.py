import gdown
import os
import re

os.makedirs("drive_subtitles", exist_ok=True)

res = gdown.download_folder(id='10pMbnZwOCaDoqImdtXMWCn59Fu7BMDOF', skip_download=True)

srt_files = [item for item in res if item.path.endswith('.srt')]
print(f"Found {len(srt_files)} subtitle files.")

for item in srt_files:
    fname = os.path.basename(item.path)
    outpath = os.path.join("drive_subtitles", fname)
    if not os.path.exists(outpath):
        print(f"Downloading {fname}...")
        try:
            gdown.download(id=item.id, output=outpath, quiet=True)
        except Exception as e:
            print(f"Failed to download {fname}: {e}")

print("Downloaded subtitle files successfully.")
