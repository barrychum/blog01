---
title: applescript to sleep
date: 2026-11-22
readSpeed: 150
tags:
  - cheatsheet
  - applescript
  - sleep
---

{% raw %}
```
set browserList to {"Firefox", "Safari", "Google Chrome", "Brave Browser", "Microsoft Edge", "Arc"}
set closedAny to false

tell application "System Events"
	set runningProcesses to name of every application process
end tell

repeat with bName in browserList
	if runningProcesses contains bName then
		try
			tell application bName to quit
			set closedAny to true
		end try
	end if
end repeat

if closedAny then
	delay 2
end if

tell application "System Events" to sleep
```

Disable wake settings in sleep
```

pmset -g

sudo pmset -a tcpkeepalive 0
sudo pmset -a hibernatemode 25
sudo pmset -a standby 1
sudo pmset -a standbydelaylow 600
sudo pmset -a standbydelayhigh 600

```


{% endraw %}
