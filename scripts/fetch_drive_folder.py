import gdown
import json

url = 'https://drive.google.com/drive/folders/10pMbnZwOCaDoqImdtXMWCn59Fu7BMDOF'

try:
    print("Fetching folder items using gdown...")
    # List files without downloading large content if possible
    # We can pass remaining_ok=True, or use gdown internal methods
    import requests
    from gdown.download_folder import _get_session
    
    # Let's inspect gdown download_folder internals or test download_folder with dry-run/preview
    # Alternatively gdown.download_folder(url, output='drive_videos', quiet=False)
    # Let's inspect what gdown discovers
    folder_id = '10pMbnZwOCaDoqImdtXMWCn59Fu7BMDOF'
    print(f"Target folder ID: {folder_id}")
    
    # We can call gdown.download_folder
    files = gdown.download_folder(id=folder_id, quiet=False, remaining_ok=True)
    print("Downloaded / found files:", files)
except Exception as e:
    print("Error:", e)
