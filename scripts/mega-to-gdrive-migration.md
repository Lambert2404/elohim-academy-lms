# Elohim Academy — MEGA to Isolated Google Drive Streaming Migration Guide

## Why Migrate Each Course to Its Own Google Drive Folder?
1. **Zero Cross-Course Exposure:** A root MEGA folder link (`mega.nz/folder/<ROOT>#<KEY>`) allows anyone who opens one file to browse and download all other courses in the folder. Moving each course into its own dedicated Google Drive folder and embedding only `https://drive.google.com/file/d/<FILE_ID>/preview` prevents students in one course from seeing or downloading any other course.
2. **Direct In-Platform Streaming:** Google Drive `/preview` embeds stream natively inside `InteractiveVideoPlayer` and `ModuleReader` without asking students to open MEGA or download large `.mp4` files manually.
3. **Zero Local Disk Bottleneck:** Using **Google Colab** + `rclone`, files stream directly from MEGA servers into your Google Drive over Google's datacenter network (~36.5 GB for ZSecurity 1–10 + OWASP completes in minutes without using local PC disk space).

---

## Option A: Zero-Local-Disk Transfer via Google Colab (Recommended)

Open [Google Colab](https://colab.research.google.com/), create a new notebook, and run these two cells:

### Cell 1 — Install rclone & Mount Your Google Drive
```python
from google.colab import drive
drive.mount('/content/drive')

!curl -s https://rclone.org/install.sh | sudo bash
```

### Cell 2 — Configure MEGA Remote & Copy ZSecurity 1–10 + OWASP into Isolated Drive Folders
```bash
# Replace with your read-only MEGA session or public folder link config
# Interactive setup once in Colab or terminal:
# rclone config create elohim_mega mega user "YOUR_MEGA_EMAIL" pass "YOUR_MEGA_PASSWORD"

DEST_ROOT="/content/drive/MyDrive/ELOHIM_ACADEMY_COURSES"
mkdir -p "$DEST_ROOT"

# Copy ONLY the courses shown in ZSECURITY ALL COURSE + OWASP (instead of all 575 GB):
COURSES=(
  "ZSECURITY  ALL  COURSE/1. Learn Ethical Hacking From Scratch"
  "ZSECURITY  ALL  COURSE/3. Website Hacking Penetration Testing & Bug Bounty Hunting"
  "ZSECURITY  ALL  COURSE/5. Learn Hacking Using Android From Scratch"
  "ZSECURITY  ALL  COURSE/6. Network Hacking Continued - Intermediate to Advanced"
  "ZSECURITY  ALL  COURSE/8. Learn Social Engineering From Scratch"
  "ZSECURITY  ALL  COURSE/9. Learn Wi-Fi Password Penetration Testing (WEP WPA WPA2)"
  "Web Security and the OWASP Top 10; The Big Picture"
)

for COURSE in "${COURSES[@]}"; do
  NAME=$(basename "$COURSE")
  echo ">>> Transferring: $NAME"
  rclone copy "elohim_mega:ALL   CYBERSECURITY  COURSE  Preparation Materials 🤖/$COURSE" \
    "$DEST_ROOT/$NAME" --transfers=4 --progress
done
```

### Cell 3 — Generate Google Drive File ID Manifest for Elohim Admin Binder
Once `rclone` has copied each folder into `MyDrive/ELOHIM_ACADEMY_COURSES/<Course Folder>`, share each individual course folder as **"Anyone with the link → Viewer"** in Google Drive, then generate the `fileId` JSON manifest via `rclone lsjson` (if configured with a `gdrive:` remote) or the Google Apps Script snippet below inside [script.google.com](https://script.google.com/):

```javascript
function exportCourseManifest() {
  var folderId = 'PASTE_SINGLE_COURSE_DRIVE_FOLDER_ID';
  var out = [];
  function walk(folder) {
    var files = folder.getFiles();
    while (files.hasNext()) {
      var f = files.next();
      if (/\.(mp4|mkv|webm|mov|pdf)$/i.test(f.getName())) {
        out.push({ name: f.getName(), id: f.getId() });
      }
    }
    var subs = folder.getFolders();
    while (subs.hasNext()) walk(subs.next());
  }
  walk(DriveApp.getFolderById(folderId));
  Logger.log(JSON.stringify(out));
}
```

Paste the resulting JSON output (or list of `https://drive.google.com/file/d/.../view` links) directly into **Admin Dashboard → Google Drive & MEGA Engine → Course Google Drive Stream Binder**. Every video in that course will immediately switch to live embedded `/preview` streaming inside the LMS!

---

## Option B: Local Windows PowerShell Transfer
Run the accompanying script [`scripts/mega-to-gdrive-zsecurity.ps1`](./mega-to-gdrive-zsecurity.ps1) if you have `rclone` installed locally.
