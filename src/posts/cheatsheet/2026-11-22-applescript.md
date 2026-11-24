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

Change sleep to hibernate
```
sudo pmset -c hibernatemode 25
sudo pmset -c standby 1
sudo pmset -c standbydelaylow 60
sudo pmset -c standbydelayhigh 60

sudo pmset -c powernap 0
```


```

bash
sudo pmset -c hibernatemode 3
sudo pmset -c standby 1
sudo pmset -c standbydelaylow 10800
sudo pmset -c standbydelayhigh 86400

(or sudo pmset -a restoredefaults to reset everything).

If the goal is minimal power draw while "asleep", add:

bash
sudo pmset -c womp 0
sudo pmset -c tcpkeepalive 0
sudo pmset -c networkoversleep 0
sudo pmset -c proximitywake 0
```

{% endraw %}
