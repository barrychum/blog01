---
title: Update namecheap ddns
date: 2026-12-06
readSpeed: 150
tags:
  - ddns
---

{% raw %}

```
#!/usr/bin/env bash
set -euo pipefail

HOST="hostname"
DOMAIN="mydomain.com"
IP_FILE="/tmp/public_ip.txt"  # intentionally in /tmp: cleared on reboot to force an update
PASSWORD_FILE="${DDNS_PASSWORD_FILE:-/root/ddnspass}"  # chmod 600

CURL_OPTS=(-4 -fsS --max-time 15 --retry 2)

# Load password (env var wins, else file)
if [[ -n "${DDNS_PASSWORD:-}" ]]; then
  PASSWORD="$DDNS_PASSWORD"
elif [[ -r "$PASSWORD_FILE" ]]; then
  PASSWORD="$(<"$PASSWORD_FILE")"
else
  echo "No password found (set DDNS_PASSWORD or create $PASSWORD_FILE)" >&2
  exit 1
fi

is_ipv4() {
  local ip=$1 o
  local -a octets
  [[ $ip =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]] || return 1
  IFS=. read -ra octets <<< "$ip"
  for o in "${octets[@]}"; do (( 10#$o <= 255 )) || return 1; done
}

CURRENT_IP=""
for url in https://ifconfig.me/ip https://api.ipify.org https://icanhazip.com; do
  candidate="$(curl "${CURL_OPTS[@]}" "$url" 2>/dev/null | tr -d '[:space:]' || true)"
  if is_ipv4 "$candidate"; then
    CURRENT_IP="$candidate"
    break
  fi
done

if [[ -z "$CURRENT_IP" ]]; then
  echo "Failed to determine a valid public IPv4 address" >&2
  exit 1
fi

PREVIOUS_IP=""
[[ -f "$IP_FILE" ]] && PREVIOUS_IP="$(<"$IP_FILE")"

if [[ "$CURRENT_IP" == "$PREVIOUS_IP" ]]; then
  exit 0
fi

# Feed the URL via stdin config so the password isn't visible in `ps`
RESPONSE="$(curl "${CURL_OPTS[@]}" -G --config - <<EOF
url = "https://dynamicdns.park-your-domain.com/update"
data-urlencode = "host=${HOST}"
data-urlencode = "domain=${DOMAIN}"
data-urlencode = "password=${PASSWORD}"
data-urlencode = "ip=${CURRENT_IP}"
EOF
)"

# Namecheap returns 200 even on errors; check the XML
if grep -q '<ErrCount>0</ErrCount>' <<< "$RESPONSE"; then
  printf '%s\n' "$CURRENT_IP" > "$IP_FILE"
  echo "Updated ${HOST}.${DOMAIN} to ${CURRENT_IP}"
else
  echo "Namecheap update failed:" >&2
  grep -o '<Err[0-9]*>[^<]*' <<< "$RESPONSE" >&2 || echo "$RESPONSE" >&2
  exit 1
fi
```

{% endraw %}
