---
title: Applescript
date: 2026-11-22
readSpeed: 150
tags:
  - post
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

{% endraw %}
