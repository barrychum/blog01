---
title: use restic to restore from restic (backrest) repo
date: 2026-12-27
readSpeed: 150
tags:
  - restic
  - backrest
---

{% raw %}

On macOS, set your `restic` repository and password variables first, then run `snapshots` to list backups, `mount` to browse them in Finder/Terminal, and `restore` to pull the latest backup into a staging folder. (If you use an S3, B2, SFTP, or rclone Backrest repo, export those backend credentials too.)

### 1. Set repo & password (once per shell)

```bash
export RESTIC_REPOSITORY="/path/to/your/repo"
export RESTIC_PASSWORD_FILE="$HOME/.config/restic-password"

```

### 2. List backups in the repo

```bash
restic snapshots

```
### 3. Mount the repo on macOS

```bash
mkdir -p ~/mnt/restic
restic mount ~/mnt/restic

```

*Verification:* Open Finder or run `ls -la ~/mnt/restic/snapshots/latest` to see the snapshot tree. Leave this terminal open while browsing, and press `Ctrl+C` (or run `umount ~/mnt/restic`) when finished.

> Note: `restic mount` on macOS requires FUSE (such as `macFUSE`) to be installed; if it fails with a FUSE error, skip straight to `restic restore`.

### 4. Restore the latest backup

```bash
restic restore latest --target ~/Desktop/restic-restore

```



### 1. Find the exact path inside the snapshot

`restic` expects the path as it appears *inside* the snapshot (under `/homeassistant/backup`), so list the files first:

```bash
restic ls 51e3a2b0 | grep -i "filename"

```

*Verification:* Confirm the output shows a full path starting with `/homeassistant/backup/...` (for example, `/homeassistant/backup/automations.yaml`).

### 2. Restore only that file to a staging folder

```bash
restic restore 51e3a2b0 \
  --target ~/Desktop/restic-one-file \
  --include /homeassistant/backup/path/to/file.yaml

```


1. **Hash a single file with zero disk storage (macOS):**
```bash
restic dump 51e3a2b0 /homeassistant/backup/some-file.tar | md5

```


### Why `restic check` is usually better for whole-repo verification

* **MD5 of a tar stream isn't deterministic:** File ordering, metadata, and timestamps can change the digest even when backup contents are identical.
* **`restic check --read-data`** verifies that all pack files and blobs in snapshot `51e3a2b0` decrypt and match their content hashes—without staging a full restore:
```bash
restic check --read-data

```


*Verification:* Confirm it exits `0` with no corrupt pack or missing blob errors.

{% endraw %}
