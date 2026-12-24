---
title: Add wireguard client
date: 2026-12-24
readSpeed: 150
tags:
  - wireguard
---

{% raw %}

Here's how to add a Wireguard client on a Linux VM.

## Check the existing setup

```bash
sudo -i                          # the remaining commands assume root
wg show                          # running interface, port, peers, last handshake
ls -l /etc/wireguard/            # config files, usually wg0.conf
cat /etc/wireguard/wg0.conf      # server config (contains the private key, so don't share it)
```


## Add a client manually

In `wg0.conf`, note the server's subnet (`Address`), the `ListenPort` and the IPs already used in each `[Peer]`. The example below assumes `10.8.0.0/24` with `10.8.0.3` free, so change these to match yours.

**1. Generate keys**

```bash
cd /etc/wireguard
umask 077
wg genkey | tee client2.key | wg pubkey > client2.pub
wg genpsk > client2.psk
```

**2. Add the peer to the server**

```bash
cp wg0.conf wg0.conf.bak
wg set wg0 peer "$(cat client2.pub)" preshared-key client2.psk allowed-ips 10.0.0.3/32
```

Then make it permanent. If `wg0.conf` contains `SaveConfig = true`, run `wg-quick save wg0`. Otherwise, add this to the file:

```ini
[Peer]
# client2
PublicKey = <contents of client2.pub>
PresharedKey = <contents of client2.psk>
AllowedIPs = 10.8.0.3/32
```

**3. Create the client config** (`client2.conf`)

```ini
[Interface]
PrivateKey = <contents of client2.key>
Address = 10.8.0.3/32
DNS = 1.1.1.1

[Peer]
PublicKey = <output of: wg show wg0 public-key>
PresharedKey = <contents of client2.psk>
Endpoint = <VM public IP>:<ListenPort>
AllowedIPs = 0.0.0.0/0
PersistentKeepalive = 25
```

`0.0.0.0/0` sends all IPv4 traffic through the VPN. To reach only the VPN network, use `10.0.0.0/24` instead.

**4. Load it on the device**

Import the file into the WireGuard app, or for a phone, show a QR code (install `qrencode` first):

```bash
qrencode -t ansiutf8 < client2.conf
```

After connecting, `wg show` on the server should list a recent handshake for the new peer. You shouldn't need any new Oracle firewall rules if your existing client already works.

Remove the client private key and pre-shared key.  (client2.key, client2.psk)

{% endraw %}
