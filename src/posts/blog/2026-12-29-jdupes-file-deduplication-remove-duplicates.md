---
title: jdupes file deduplication (remove duplicates)
date: 2026-12-29
readSpeed: 150
tags:
  - jdupes
  - fdupes
  - dedupe
  - duplicate
---

{% raw %}

# jdupes: Compare, Remove and Move Duplicates

Compares matching subfolders one by one (`keepDir/a` vs `targetDir/a`, `keepDir/b` vs `targetDir/b`, and so on) instead of scanning both trees at once, which is much faster on large folders.

## Folder roles

| Variable | Role |
|----------|------|
| `keepDir` | Reference folder. Its files are **always kept**. |
| `targetDir` | Folder to clean. Duplicates found here are listed, deleted or moved. |
| `tempDir` | Holding folder for duplicates moved out of `targetDir`. Use the same volume as `targetDir` and keep it outside `targetDir`. |

## Setup

```bash
keepDir=/path/to/keepDir
targetDir=/path/to/targetDir
tempDir=/path/to/tempDir
```

Use paths with no trailing slash, written the same way each time. The move commands strip `$targetDir` from jdupes' output, so a mismatch breaks them.

## Flags used

| Flag | Meaning |
|------|---------|
| `-r` | Recurse into subfolders |
| `-O` | Sort by command-line order, so `keepDir` is the "first" file in each match set |
| `-I` | Isolate: only match files across the two folders, never within one folder |
| `-u` | List only unique files (no match). Needs a recent jdupes. |
| `-f` | Omit the first file in each match set, so only the `targetDir` copies are listed |
| `-N` | No prompt (use with `-d`) |
| `-d` | Delete duplicates |

Check that your version supports the newer flags:

```bash
jdupes --help | grep -iE "isolate|omit|unique"
```

## 1. Clean junk files first (optional)

Removing `.DS_Store` files, Synology `@eaDir` folders and empty folders before comparing avoids false results.

```bash
find "$keepDir" -type f -name ".DS_Store" -delete
find "$keepDir" -type d -name '@eaDir' -exec rm -rf {} +
find "$keepDir" -type d -empty -delete

find "$targetDir" -type f -name ".DS_Store" -delete
find "$targetDir" -type d -name '@eaDir' -exec rm -rf {} +
find "$targetDir" -type d -empty -delete
```

## 2. List the same files (duplicates)

```bash
for d in "$keepDir"/*/; do n=${d%/}; n=${n##*/}; [ -d "$targetDir/$n" ] && { echo "== $n"; jdupes -rOI "$keepDir/$n" "$targetDir/$n"; }; done
```

## 3. List the different files (no match)

Requires a jdupes version with `-u`.

```bash
for d in "$keepDir"/*/; do n=${d%/}; n=${n##*/}; [ -d "$targetDir/$n" ] && { echo "== $n"; jdupes -rOIu "$keepDir/$n" "$targetDir/$n"; }; done
```

## 4. Delete duplicates

Permanently deletes the `targetDir` copies and keeps the `keepDir` copies. Run step 2 first and check the output.

```bash
for d in "$keepDir"/*/; do n=${d%/}; n=${n##*/}; [ -d "$targetDir/$n" ] && { echo "== $n"; jdupes -rOINd "$keepDir/$n" "$targetDir/$n"; }; done


for d in "$keepDir"/*/; do n=${d%/}; n=${n##*/}; [ -d "$targetDir/$n" ] && { echo "== $n (<100M, full compare)"; jdupes -rOINd -X size-:100M "$keepDir/$n" "$targetDir/$n"; echo "== $n (>=100M, hash only)"; jdupes -rOINdQ -X size+=:100M "$keepDir/$n" "$targetDir/$n"; }; done

```

## 5. Move duplicates to a temp folder

Moves the `targetDir` duplicates into `tempDir`, keeping the same folder structure. For example, `targetDir/a/x/file.txt` becomes `tempDir/a/x/file.txt`.

### Dry run (prints only)

```bash
for d in "$keepDir"/*/; do n=${d%/}; n=${n##*/}; [ -d "$targetDir/$n" ] && jdupes -rOIf "$keepDir/$n" "$targetDir/$n" | grep -v '^$' | while IFS= read -r f; do echo "$f -> $tempDir/${f#"$targetDir"/}"; done; done
```

### Move for real

```bash
for d in "$keepDir"/*/; do n=${d%/}; n=${n##*/}; [ -d "$targetDir/$n" ] && jdupes -rOIf "$keepDir/$n" "$targetDir/$n" | grep -v '^$' | while IFS= read -r f; do r=${f#"$targetDir"/}; mkdir -p "$tempDir/${r%/*}" && mv -n "$f" "$tempDir/$r"; done; done
```

### Restore

```bash
rsync -a "$tempDir"/ "$targetDir"/
```

Add `--remove-source-files` to also empty `tempDir` as files are restored.

## Notes

- Matching is by subfolder name, so each pair is compared in isolation. A duplicate of a `keepDir/a` file sitting in `targetDir/b` is **not** found. Loose files directly in the top-level folders and hidden subfolders are also skipped.
- `mv -n` never overwrites. If the same relative path already exists in `tempDir`, that file is skipped.
- Deletes are permanent and do not go to the Trash. Prefer the move in step 5 when unsure.
- Swap the two paths in the jdupes calls if you want `targetDir` to be the one that is kept.


{% endraw %}
