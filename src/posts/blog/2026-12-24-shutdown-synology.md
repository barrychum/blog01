---
title: shutdown synology
date: 2026-12-24
readSpeed: 150
tags:
  - ssh
  - synology
---

{% raw %}

# Shut down a Synology NAS over SSH without a password

Run from a Mac against a NAS at `192.168.38.49`, logging in as `admin`.

## 1. Enable user home on the NAS

In DSM: **Control Panel > User & Group > Advanced > Enable user home service**.

## 2. Create an SSH key on the Mac

```bash
ssh-keygen -t ed25519
```

Accept the default location (`~/.ssh/id_ed25519`). If the file already exists, answer `n` and use that key. An empty passphrase suits unattended scripts, but anyone who gets the private key can then log in.

## 3. Copy the public key to the NAS

This asks for the password one last time.

```bash
ssh-copy-id admin@192.168.38.49
```

## 4. Fix permissions on the NAS

```bash
ssh admin@192.168.38.49 'chmod 755 ~; chmod 700 ~/.ssh; chmod 600 ~/.ssh/authorized_keys'
```

Test the login:

```bash
ssh admin@192.168.38.49
```

## 5. Allow `poweroff` without a sudo password

Run once (asks for your password):

```bash
ssh -t admin@192.168.38.49 "echo 'admin ALL=(root) NOPASSWD: /sbin/poweroff' | sudo tee /etc/sudoers.d/poweroff >/dev/null && sudo chmod 440 /etc/sudoers.d/poweroff"
```

Copy it exactly: a syntax error in a sudoers file can break `sudo`.

Check the rule without shutting down:

```bash
ssh admin@192.168.38.49 'sudo -n -l'
```

## 6. Shut down the NAS

**This takes effect immediately, with no confirmation.**

```bash
ssh admin@192.168.38.49 'sudo -n /sbin/poweroff'
```

Script version:

```bash
#!/bin/bash
ssh -o ConnectTimeout=5 -o BatchMode=yes admin@192.168.38.49 'sudo -n /sbin/poweroff'
```

## Hide the post-quantum warning (optional)

The warning means the NAS did not offer a post-quantum key exchange. The connection is still encrypted. To hide it for this NAS only, add to `~/.ssh/config`:

```
Host 192.168.38.49
    WarnWeakCrypto no-pq-kex
```

See https://openssh.com/pq.html

## Troubleshooting

| Problem | Fix |
|---|---|
| `Must be root` | Use `sudo -n /sbin/poweroff` |
| `sudo: a password is required` | Repeat step 5 (a DSM update may remove the rule) |

{% endraw %}
