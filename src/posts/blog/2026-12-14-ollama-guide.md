---
title: ollama guide
date: 2026-12-14
readSpeed: 150
tags:
  - ollama
  - ai
---

{% raw %}

Here is a reorganized version of the article. It moves prerequisites and setup upfront, groups related guidance together, repairs the truncated `perl` snippet in the reasoning-model section, and keeps the platform-specific adaptations clear without duplicating full scripts unnecessarily.

---

# Clipboard English Polisher with Ollama

Polish text on your clipboard using a local or remote Ollama model, replacing the clipboard contents with a clean, revised version.

## 1. Prerequisites and Model Setup

### Hardware sizing

* **RAM:** Roughly 8 GB for 7B–8B models, 16 GB for 13B, and 32 GB+ for 30B+ models.
* **Disk:** About 4–5 GB of storage for a 7B–8B model.
* **GPU:** Optional, but significantly faster. NVIDIA GPUs need current drivers (`nvidia-smi`); AMD GPUs use ROCm. Without a GPU, Ollama falls back to CPU execution.

### Install Ollama

**macOS:** Install Ollama via the menu bar app or Homebrew, then confirm `ollama` is in your `PATH` (the script also checks `/opt/homebrew/bin/ollama`).

**Linux:** Run the official installer script:

```bash
curl -fsSL https://ollama.com/install.sh | sh

```

On `systemd` distributions, this sets up a background service that starts automatically. Verify with:

```bash
ollama --version
systemctl status ollama

```

If your system does not use `systemd`—or if you use the macOS menu bar app—ensure Ollama is running (`ollama serve` if starting manually).

### Download and test a model

Pull a model suited for grammar and style polishing:

```bash
ollama pull llama3.1:8b

```

Other strong choices include `qwen2.5:7b` and `gemma2:9b`, or `llama3.2:3b` for lower-RAM machines. Browse more models at `[ollama.com/library](https://ollama.com/library)`.

Test it directly or with a one-off prompt:

```bash
ollama run llama3.1:8b

```

```bash
ollama run llama3.1:8b "Fix the grammar: me and him goes to store yesterday"

```

### Manage models

```bash
ollama list          # Show installed models
ollama rm <model>    # Delete a model
ollama ps            # Show models currently loaded in memory

```

---

## 2. Create the Clipboard Script (macOS)

Save the following script as `~/bin/polish.sh`:

```bash
#!/bin/bash
MODEL="llama3.1:8b"   # Change to a model you have available; run `ollama list` to check
OLLAMA="$(command -v ollama || echo /opt/homebrew/bin/ollama)"

TEXT="$(pbpaste)"
[ -z "$TEXT" ] && exit 1

PROMPT="Fix the grammar and spelling of the following text and polish it so it reads naturally and professionally. Keep the original meaning, tone, and formatting. Output ONLY one revised version, with no explanations, no quotes, and no preamble.

Text:
$TEXT"

RESULT="$("$OLLAMA" run "$MODEL" "$PROMPT" 2>/dev/null)"

if [ -n "$RESULT" ]; then
  printf "%s" "$RESULT" | pbcopy
  osascript -e 'display notification "Clipboard updated" with title "English Polisher"'
else
  osascript -e 'display notification "Failed. Is Ollama running?" with title "English Polisher"'
fi

```

Create `~/bin` if needed and make the script executable:

```bash
mkdir -p ~/bin
chmod +x ~/bin/polish.sh

```

---

## 3. Use and Trigger the Script

### Basic usage

1. Copy your text (`⌘C`).
2. Run `~/bin/polish.sh`.
3. Paste (`⌘V`) the polished text from your clipboard.

### Trigger with a hotkey (macOS)

**Built-in Shortcuts app:**

1. Open **Shortcuts** and create a new shortcut.
2. Add the **Run Shell Script** action and enter `~/bin/polish.sh` (or the full path, such as `/Users/yourname/bin/polish.sh`).
3. Open the shortcut's details (`ⓘ`) → **Add Keyboard Shortcut**, and assign a combination such as `⌃⌥P`.

Grant any requested permissions on first run under **System Settings → Privacy & Security**.

**Third-party launchers:** Raycast, Alfred, or Keyboard Maestro can bind a hotkey to run `~/bin/polish.sh`.

---

## 4. Adapting for Other Setups

### Linux desktop clipboard and notifications

The base script uses macOS commands (`pbpaste`, `pbcopy`, and `osascript`). On Linux, replace those calls:

* Read clipboard: `xclip -selection clipboard -o` (X11) or `wl-paste` (Wayland)
* Write clipboard: `xclip -selection clipboard` (X11) or `wl-copy` (Wayland)
* Notification: `notify-send "English Polisher" "Clipboard updated"`

On Debian/Ubuntu, install clipboard and notification utilities with:

```bash
sudo apt install xclip libnotify-bin

```

### Reasoning models (Qwen3, DeepSeek-R1, GPT-OSS)

Reasoning models are often slower and unnecessary for polishing prose—non-reasoning models like `llama3.1:8b`, `qwen2.5:7b`, or `gemma2:9b` are typically faster and cleaner.

If you use a reasoning model, update how `RESULT` is captured to disable thinking where supported and strip any `<think>...</think>` blocks plus leading/trailing whitespace:

```bash
#!/bin/bash
MODEL="qwen3:8b"   # Your model; run `ollama list` to verify availability
OLLAMA="$(command -v ollama || echo /opt/homebrew/bin/ollama)"

TEXT="$(pbpaste)"
[ -z "$TEXT" ] && exit 1

PROMPT="Fix the grammar and spelling of the following text and polish it so it reads naturally and professionally. Keep the original meaning, tone, and formatting. Output ONLY one revised version, with no explanations, no quotes, and no preamble.

Text:
$TEXT"

RESULT="$("$OLLAMA" run "$MODEL" --think=false --hidethinking "$PROMPT" 2>/dev/null \
  | perl -0pe 's/<think>.*?<\/think>//gs; s/^\s+|\s+$//g')"

if [ -n "$RESULT" ]; then
  printf "%s" "$RESULT" | pbcopy
  osascript -e 'display notification "Clipboard updated" with title "English Polisher"'
else
  osascript -e 'display notification "Failed. Is Ollama running?" with title "English Polisher"'
fi

```

If your Ollama build rejects `--think=false` or `--hidethinking` with an unknown flag error, upgrade Ollama or remove those flags and rely on the `perl` filter.

### Remote Ollama (Docker host)

1. **Start Ollama on the Docker host** (omit `--gpus=all` if running without an NVIDIA GPU):
```bash
docker run -d --gpus=all -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama
docker exec -it ollama ollama pull llama3.1:8b

```


2. **Verify network access** from your client machine:
```bash
curl http://DOCKER_HOST_IP:11434/api/tags

```


3. **Connect your script:**
* **CLI shortcut:** Add `export OLLAMA_HOST="[http://192.168.1.50:11434](http://192.168.1.50:11434)"` near the top of your script to route `ollama` CLI calls to the remote host.
* **Direct HTTP API (no local `ollama` binary needed):** Requires `jq` (`brew install jq`):



```bash
#!/bin/bash
HOST="http://192.168.1.50:11434"   # Your Docker host's IP or hostname
MODEL="llama3.1:8b"                 # A model installed on that remote host

TEXT="$(pbpaste)"
[ -z "$TEXT" ] && exit 1

PROMPT="Fix the grammar and spelling of the following text and polish it so it reads naturally and professionally. Keep the original meaning, tone, and formatting. Output ONLY one revised version, with no explanations, no quotes, and no preamble.

Text:
$TEXT"

RESULT="$(jq -n --arg model "$MODEL" --arg prompt "$PROMPT" \
    '{model:$model, prompt:$prompt, stream:false, think:false}' \
  | curl -s --max-time 120 "$HOST/api/generate" -d @- \
  | jq -r '.response // empty' \
  | perl -0pe 's/<think>.*?<\/think>//gs; s/^\s+|\s+$//g')"

if [ -n "$RESULT" ]; then
  printf "%s" "$RESULT" | pbcopy
  osascript -e 'display notification "Clipboard updated" with title "English Polisher"'
else
  osascript -e 'display notification "Failed. Is the Ollama host reachable?" with title "English Polisher"'
fi

```

*(Note: In the original draft, the `perl` pattern in both the reasoning-model and remote-API snippets had its `<think>` tag mangled/truncated.)*

---

## 5. Tuning and Troubleshooting

* **Unwanted intro chatter:** Smaller models occasionally add phrases like `"Here's the revised text:"`. Switch to a stronger model (`llama3.1:8b`, `qwen2.5:7b`, `gemma2:9b`) or tighten the prompt (for example, add `"Do not add any introduction"`).
* **Customizing tone:** Adjust `PROMPT` to fit your workflow, such as `"polish for a friendly email"` or `"make it concise."`
* **Cold-start latency:** The first request after an idle period can take longer while the model loads into memory. For HTTP API calls, you can add `"keep_alive":"30m"` to the JSON payload to keep the model loaded longer.
* **API `think` field errors:** If an older Ollama version errors on `"think":false` for a non-reasoning model, remove `"think":false` from the JSON object.
* **Security and firewall:** Keep port `11434` open only on trusted local networks or VPNs (such as Tailscale or WireGuard). Ollama has no built-in authentication—do not expose port `11434` directly to the public internet without a reverse proxy and authentication.

{% endraw %}
