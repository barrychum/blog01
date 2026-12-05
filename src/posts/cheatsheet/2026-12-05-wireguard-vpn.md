---
title: Wireguard VPN
date: 2026-12-05
readSpeed: 150
tags:
  - wireguard
---

{% raw %}


Here is the complete procedure, updated with what we found during troubleshooting. It's written for Ubuntu 24 minimal, with or without Docker/Portainer. Run everything as root (`sudo -i`) in **one shell session**, because later steps reuse the `PORT` and `IF` variables.

## Overview

| Item | Value |
| --- | --- |
| Tunnel network | 10.8.0.0/24 (server 10.8.0.1, UTR 10.8.0.2) |
| WireGuard port | UDP 443 (gets through most hotel and public Wi-Fi) |
| Server config | `/etc/wireguard/wg0.conf` |
| Service | `wg-quick@wg0` |

## 1. Install prerequisites

```plain
apt update
apt install -y wireguard wireguard-tools iptables iproute2 tcpdump

```

I left out `ufw`. On Oracle Cloud images the firewall is managed with iptables rules, and mixing ufw into that causes conflicts. The INPUT rule in step 6 does the same job.

## 2. Confirm the kernel supports WireGuard

```plain
modprobe wireguard && echo OK

```

If it errors:

```plain
apt install -y linux-modules-extra-$(uname -r)
reboot

```

If that package doesn't exist, run `apt install -y linux-image-generic` and reboot.

## 3. Enable IP forwarding

```plain
echo "net.ipv4.ip_forward=1" > /etc/sysctl.d/99-wg.conf
sysctl --system
sysctl net.ipv4.ip_forward

```

The last command should print `= 1`.

## 4. Pick the port and interface

```plain
PORT=443
IF=$(ip route show default | awk '{print $5}')
echo $IF
ss -ulpn | grep ":$PORT "

```

- `$IF` should print your real interface (yours is `ens3`).
- If `ss` prints anything, UDP 443 is in use. Set `PORT=51820` and re-check. Portainer uses TCP, so it won't conflict.

## 5. Generate keys

```plain
cd /etc/wireguard && umask 077
wg genkey | tee server.key | wg pubkey > server.pub
wg genkey | tee utr.key | wg pubkey > utr.pub
wg genpsk > utr.psk

```

## 6. Create the server config

```plain
cat > /etc/wireguard/wg0.conf <<EOF
[Interface]
Address = 10.8.0.1/24
ListenPort = $PORT
PrivateKey = $(cat server.key)
PostUp = iptables -I INPUT 1 -p udp --dport $PORT -j ACCEPT; iptables -I FORWARD 1 -i wg0 -o $IF -j ACCEPT; iptables -I FORWARD 1 -i $IF -o wg0 -m state --state RELATED,ESTABLISHED -j ACCEPT; iptables -I FORWARD 1 -i wg0 -d 169.254.169.254 -j DROP; iptables -t nat -A POSTROUTING -s 10.8.0.0/24 -o $IF -j MASQUERADE
PostDown = iptables -D INPUT -p udp --dport $PORT -j ACCEPT; iptables -D FORWARD -i wg0 -o $IF -j ACCEPT; iptables -D FORWARD -i $IF -o wg0 -m state --state RELATED,ESTABLISHED -j ACCEPT; iptables -D FORWARD -i wg0 -d 169.254.169.254 -j DROP; iptables -t nat -D POSTROUTING -s 10.8.0.0/24 -o $IF -j MASQUERADE

[Peer]
PublicKey = $(cat utr.pub)
PresharedKey = $(cat utr.psk)
AllowedIPs = 10.8.0.2/32
EOF
chmod 600 wg0.conf

```

What each rule does:

- **INPUT rule:** lets the WireGuard handshake through the host firewall. Oracle's Ubuntu images end the INPUT chain with a `REJECT`, so without this rule the tunnel never connects.
- **FORWARD rules:** inserted at position 1 so they run ahead of Docker's chains and any default REJECT.
- **169.254.169.254 DROP:** stops tunnel clients from reaching the cloud metadata service.
- **MASQUERADE:** NATs tunnel traffic out through the VM's public IP.

## 7. Open the port in the cloud firewall

The VM can't receive the traffic until the cloud provider allows it. On Oracle Cloud:

1. Go to **Networking → Virtual Cloud Networks →** your VCN **→ Security Lists** (or the instance's Network Security Group).
2. Add an **Ingress Rule**: Source CIDR `0.0.0.0/0`, protocol **UDP**, destination port **443**.

On other providers, add the equivalent inbound UDP rule in the security group or firewall.

## 8. Start the server

```plain
systemctl enable --now wg-quick@wg0
wg show
iptables -S INPUT | head -3

```

The first INPUT line should be `-A INPUT -p udp -m udp --dport 443 -j ACCEPT`.

## 9. Create the UTR client config

Replace `YOUR_PUBLIC_IP` with the VM's **public** IP (not the 10.x private address):

```plain
cat > /etc/wireguard/utr.conf <<EOF
[Interface]
PrivateKey = $(cat utr.key)
Address = 10.8.0.2/32
DNS = 1.1.1.1

[Peer]
PublicKey = $(cat server.pub)
PresharedKey = $(cat utr.psk)
Endpoint = YOUR_PUBLIC_IP:$PORT
AllowedIPs = 0.0.0.0/0
PersistentKeepalive = 25
EOF
cat utr.conf

```

Copy the output into a `.conf` file on your phone or laptop. It contains secrets, so keep it private.

## 10. Add it to the UTR

1. In the UniFi app or web UI, go to **Settings → VPN**.
2. Add a **WireGuard client** and import the `.conf` (or paste the values).
3. Enable it, and turn on any kill switch option if offered.

If your firmware doesn't support a preshared key, remove the `PresharedKey` line from both the UTR config and the server's `[Peer]` section, then run `systemctl restart wg-quick@wg0`.

## 11. Test

1. Connect your device to the UTR's Wi-Fi.
2. On the VM, run `wg show`. You should see a `latest handshake` and transfer counters.
3. A "what is my IP" site should show the VM's public IP.

## 12. Verify it survives a reboot

```plain
reboot

```

After logging back in:

```plain
wg show
iptables -S INPUT | head -3

```

The tunnel should come back on its own, with the UDP 443 rule at the top of INPUT.

## 13. Clean up

Only after the UTR is connected and working:

```plain
shred -u /etc/wireguard/utr.key /etc/wireguard/utr.psk /etc/wireguard/utr.conf

```

Keep a copy of the `.conf` somewhere safe first if you want a backup, since you can't recover it afterwards. To add more devices later, generate a new keypair for each and add a `[Peer]` block with a unique IP (10.8.0.3, 10.8.0.4, and so on).

## Optional hardening

- Use SSH keys only (`PasswordAuthentication no`) and install `fail2ban`.
- Run `apt install -y unattended-upgrades` for automatic security patches.
- Reserve a static public IP so the endpoint never changes.
- Remember that Docker-published ports bypass host firewall rules. Only publish ports you need, or bind them to localhost (`-p 127.0.0.1:PORT:PORT`).

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| `Unknown device type` on start | Kernel module missing, so redo step 2. |
| `iptables: command not found` | Redo step 1. |
| `tcpdump -ni any udp port 443` shows nothing when the UTR connects | The cloud firewall is blocking it (step 7), or the endpoint IP or port in the UTR is wrong. |
| Packets show in tcpdump but no handshake in `wg show` | Either the INPUT rule is missing (`iptables -S INPUT`), or the keys or PSK don't match. Keep the `PublicKey`/`PresharedKey` values paired correctly on both sides and watch for stray spaces. |
| Handshake but no internet | Check `sysctl net.ipv4.ip_forward` returns 1, that `$IF` matched the real interface, and that `iptables -S FORWARD \| head` shows your rules at the top. |
| Stalls on some sites | Add `MTU = 1380` to the client's `[Interface]` section. |
| Variables empty in a new shell | `wg0.conf` already has the values baked in, so this only matters if you re-run steps 6 or 9. |

If you'd like this as a downloadable file (Markdown or Word) for your documentation, I can create one.

{% endraw %}
