---
title: ssh without a password
date: 2026-12-24
readSpeed: 150
tags:
  - ssh
---

{% raw %}

1. **Generate an Ed25519 key pair on macOS:**
Open **Terminal** on your Mac and create a key pair:

```bash
ssh-keygen -t ed25519 -C "The comment"

```
The command is shown in the public key file locally and in the remote key file on the server.

Enter a file name prefix to store the keys  (e.g. `~/.ssh/servername_ed25519`). Setting a passphrase is recommended unless you are using other platform and need the key to be used not on macOS—you can store it in the macOS Keychain so you don't retype it on every login.


2. **Copy the public key to Debian:**
Install `ssh-copy-id` if you don't have it (`brew install ssh-copy-id`), then append your public key to `~/.ssh/authorized_keys` on the Debian host (replace user and host with the actual user and host IP as appropriate.

```bash
ssh-copy-id -i ~/.ssh/servername_ed25519.pub user@host

```

You'll enter your password one last time. If `ssh-copy-id` isn't available, run:

```bash
cat ~/.ssh/servername_ed25519.pub | ssh user@debian-host "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"

```


Optional: **Store the passphrase in macOS Keychain:** (if user set a passphrase)
Add or update `~/.ssh/config` on your Mac so SSH automatically uses the key and macOS Keychain:

```sshconfig
Host debian-host
    HostName 192.168.1.50
    User your_debian_user
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
    UseKeychain yes
    AddKeysToAgent yes

```

3. **Then load the key once:**

```bash
ssh-add --apple-use-keychain ~/.ssh/servername_ed25519

```


4. **Verify passwordless login:** Keep a second session open if you later disable passwords.
Test with:

```bash
ssh host

```

Once key login works reliably, you can harden `/etc/ssh/sshd_config` on Debian (`PubkeyAuthentication yes`, and optionally `PasswordAuthentication no` after confirming root/sudo access). Reload with `sudo systemctl reload ssh`.


---

### Troubleshooting & Notes

* **Permission errors:** SSH silently or loudly rejects keys if permissions are too loose. On Debian, `~/.ssh` should be `700` and `~/.ssh/authorized_keys` `600`; on macOS, `~/.ssh` should be `700` and `id_ed25519` `600`.
* **Debian `sshd` drops:** If you still get prompted for a password, run `ssh -vvv debian-host` to see whether the server skipped your key or rejected it due to `AuthorizedKeysFile` / `sshd_config.d` overrides.
* **True SSH certificates (CA-signed):** If you actually meant an OpenSSH user certificate signed by a Certificate Authority (rather than a key pair), you still generate a key pair, have your CA sign `id_ed25519.pub` into `id_ed25519-cert.pub`, and configure `TrustedUserCAKeys` on Debian.
{% endraw %}
