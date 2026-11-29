---
title: Windows powershell to check battery life
date: 2026-11-29
readSpeed: 150
tags:
  - battery
---

{% raw %}

```plain
while ($true) {
    $bat = Get-CimInstance -ClassName Win32_Battery
    $st  = Get-CimInstance -Namespace root\wmi -ClassName BatteryStatus
    $line = "{0} | Charge: {1}% | Draw: {2:N2} W" -f (Get-Date -Format "HH:mm:ss"), $bat.EstimatedChargeRemaining, ($st.DischargeRate / 1000)
    Write-Output $line
    Add-Content -Path "$HOME\battery-log.txt" -Value $line
    Start-Sleep -Seconds 60
}
```

{% endraw %}
