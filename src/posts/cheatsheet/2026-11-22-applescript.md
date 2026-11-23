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

**set** browserList **to** {"Firefox", "Safari", "Google Chrome", "Brave Browser", "Microsoft Edge", "Arc"}
**set** closedAny **to** _false_

**tell** _application_ "System Events"
	**set** runningProcesses **to** name **of** **every** _application process_
**end** **tell**

**repeat** **with** bName **in** browserList
	**if** runningProcesses **contains** bName **then**
		**try**
			**tell** _application_ bName **to** **quit**
			**set** closedAny **to** _true_
		**end** **try**
	**end** **if**
**end** **repeat**

**if** closedAny **then**
	**delay** 2
**end** **if**

**tell** _application_ "System Events" **to** **sleep**

sudo pmset -c hibernatemode 25
sudo pmset -c standby 1
sudo pmset -c standbydelaylow 60
sudo pmset -c standbydelayhigh 60

sudo pmset -c powernap 0

{% endraw %}
