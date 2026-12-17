# FakeDeafen for Equicord

An [Equicord](https://github.com/Equicord/Equicord) plugin that makes you look muted or deafened to others in voice while you still hear and talk.

| | Fake mute | Fake deafen |
|---|---|---|
| Button next to your mic | Left click | Right click |
| Keyboard, while Discord is focused | Ctrl+Alt+M | Ctrl+Alt+D |

- The button turns red while either one is on. Click it to stop, or press the same keys again.
- Fake deafen also shows you as muted, like a real deafen.
- You see the fake status on yourself too.
- Join a voice channel first. It stays on when you move to another channel and turns off when you leave voice.

> [!WARNING]
> Your real mic state does not change. If you were unmuted, people still hear you while you look muted.

## Which Equicord do I install?

**Install the one you build from source.** Equicord's docs say custom plugins [require building Equicord from source](https://docs.equicord.org/installing/custom-plugin/#before-you-start), so the ready-made downloads cannot load this plugin.

| Type on Equicord's pages | Works with this plugin? |
|---|---|
| **[Building from Source](https://docs.equicord.org/installing/#building-from-source)**, used in the normal Discord app | ✅ **Yes, pick this one** |
| **Building from Source**, used in [Equibop](https://github.com/Equicord/Equibop/releases) (Equicord's own Discord app) | ✅ Yes, if you already use Equibop |
| Equilotl, the GUI or CLI installer from the [download page](https://equicord.org/download) | ❌ No, not on its own |
| Equibop as downloaded, without your own build | ❌ No |
| Browser extension | ❌ Not covered here |
| Equidroid (Android) | ❌ No |

Already installed Equicord with Equilotl? Follow the same steps. Step 5 switches Discord to your own build.

## Setup

> [!IMPORTANT]
> Use a normal terminal, not one opened as administrator. Equicord warns that an admin terminal will break the install.

### 1. Install the tools

1. [Git](https://git-scm.com/downloads)
2. [Node.js LTS](https://nodejs.org/en/download/), version 22 or newer
3. pnpm 12. Once Node.js is installed, run:

   ```sh
   npm i -g pnpm@12
   ```

Open a new terminal and check that all three print a version:

```sh
git --version
node --version
pnpm --version
```

pnpm must be 12 or newer. Version 11 stops with `Cannot parse the "eslint:peer" selector`.

### 2. Download Equicord

Go to a folder you will keep, such as Documents. Discord loads Equicord from here, so do not move or delete it later.

```sh
cd Documents
git clone https://github.com/Equicord/Equicord
cd Equicord
pnpm install --frozen-lockfile
```

### 3. Add this plugin

Still inside the `Equicord` folder:

```sh
git clone https://github.com/Mqzn/Equicord-FakeDeafen src/userplugins/fakeDeafen
```

`src/userplugins/fakeDeafen/index.tsx` should now exist.

### 4. Build

```sh
pnpm build
```

### 5. Put it in Discord

**Normal Discord app:**

1. Close Discord completely, including its tray icon.
2. Run `pnpm inject`.
3. Choose your Discord install and patch it. If you use Vencord, this replaces it.
4. Open Discord.

**Equibop:**

1. Open Equibop and go to the **Equibop Settings** category.
2. Scroll to the bottom and click **Open Developer Settings**.
3. Under **Equicord Location**, press **Change** and select the `dist` folder inside your `Equicord` folder.
4. Close Equibop completely and open it again.

### 6. Turn on the plugin

1. Open the **Plugins** page in Equicord's settings.
2. Search for **FakeDeafen** and enable it.
3. Restart when it asks.

The microphone button with a small **?** is now next to your mic and deafen buttons.

These steps follow Equicord's own guides: [Building from Source](https://docs.equicord.org/installing/#building-from-source) and [Installing Custom Plugins](https://docs.equicord.org/installing/custom-plugin/).

## Update

From the `Equicord` folder:

```sh
git pull
git -C src/userplugins/fakeDeafen pull
pnpm install --frozen-lockfile
pnpm build
```

Then restart Discord.

## Remove

Delete `src/userplugins/fakeDeafen`, run `pnpm build` and restart Discord. To remove Equicord itself from the normal Discord app, close Discord and run `pnpm uninject`.

## Problems

| Problem | Try |
|---|---|
| FakeDeafen is not in the plugin list | Make sure you [built from source](#which-equicord-do-i-install). Check that `src/userplugins/fakeDeafen/index.tsx` exists, run `pnpm build` again and restart Discord |
| The button does nothing, or others do not see you muted or deafened | Restart Discord after enabling the plugin. If it still fails, a Discord update may have broken it: [open an issue](https://github.com/Mqzn/Equicord-FakeDeafen/issues) |
| `pnpm inject` says "Something went wrong" | [Equicord's FAQ](https://docs.equicord.org/faq/#something-went-wrong-please-check-the-logs-above) says Windows Defender is usually blocking its installer |
| The button is missing | Check that FakeDeafen is enabled, then restart Discord |
| Nothing happens and it says "Join a voice channel first" | Join a voice channel, then turn it on |

## Good to know

Client mods are against Discord's Terms of Service. Use this at your own risk.

## License

[GPL-3.0-or-later](LICENSE), like Equicord.
