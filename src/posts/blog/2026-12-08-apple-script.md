---
title: Apple script
date: 2026-12-08
readSpeed: 150
tags:
  - apple script
  - applescript
---

{% raw %}

```applescript

try
    mount volume "smb://server-address/ShareOne"
end try

try
    mount volume "smb://server-address/ShareTwo"
end try
```

```applescript

set driveList to {"smb://server-address/ShareOne", "smb://server-address/ShareTwo"}
repeat with driveName in driveList
try
    mount volume driveName
end try
end repeat
```

```applescript

set driveList to {"omv", "dockerhost"}

tell application "Finder"
	repeat with driveName in driveList
		if disk driveName exists then
			try
				eject disk driveName
			end try
		end if
	end repeat
end tell
```

{% endraw %}
