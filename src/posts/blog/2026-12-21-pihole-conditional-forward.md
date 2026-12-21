---
title: pihole conditional forward
date: 2026-12-21
readSpeed: 150
tags:
  - pihole
---

{% raw %}

### Edit `pihole.toml` on the Host (Persistent if Volume-Mapped)

If your Pi-hole config directory is bind-mounted to the Docker host:

1. Edit `pihole.toml` inside your mounted Pi-hole config directory (in-container path is `/etc/pihole/pihole.toml`):
```toml
[misc]
  dnsmasq_lines = [
    "server=/example.com/1.1.1.1"
  ]

```


2. Restart the Pi-hole container in Portainer.
* *Verification:* Check Pi-hole's **Query log** after running `dig @<PIHOLE_IP> example.com` from your Mac to confirm the query forwards to `1.1.1.1`.


{% endraw %}
