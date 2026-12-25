---
title: zerotier join network
date: 2026-12-25
readSpeed: 150
tags:
  - zerotier
---

{% raw %}

To switch a Linux host from ZeroTier network A to network B, you join the new network first (so you don't drop remote access if you're SSH'd in over ZeroTier), authorize the node if network B is private, and then leave network A.

1. **Join Network B:** Requires sudo.
Run:

```bash
sudo zerotier-cli join NETWORK_B_ID

```

*Verification:* The command returns `200 join OK`.


2. **Authorize and check status:** Central UI + CLI.
If network B is private, open ZeroTier Central (`central.zerotier.com` or `my.zerotier.com`), find your Linux node under Members, and check **Auth**. Then verify membership:

```bash
sudo zerotier-cli listnetworks

```

*Verification:* `NETWORK_B_ID` appears with status `OK` and an assigned IP address (not `ACCESS_DENIED` or `REQUESTING_CONFIGURATION`).


3. **Leave Network A:** Disconnects old interface.
Once you can reach the machine over network B (or locally), disconnect from network A:

```bash
sudo zerotier-cli leave NETWORK_A_ID

```

*Verification:* The command returns `200 leave OK`, and `sudo zerotier-cli listnetworks` no longer lists `NETWORK_A_ID`.


### Quick Gotchas

* **Overlapping subnets:** If both networks use the same IP range (for example, `10.147.17.0/24`), keep the leave step quick or change one network's subnet in Central so routes don't collide.
* **Permissions errors:** If `zerotier-cli` reports a missing auth token, run with `sudo` or verify the `zerotier-one` daemon is running.
{% endraw %}
