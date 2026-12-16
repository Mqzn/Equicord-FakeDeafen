# FakeDeafen for Equicord

An [Equicord](https://github.com/Equicord/Equicord) plugin that makes you appear muted and deafened to others in voice while you can still hear and speak.

- **Button** next to your mic and deafen buttons. It turns red while fake deafen is on.
- **Ctrl+Shift+Q** does the same while Discord is focused.
- Choose whether others see you muted, deafened or both.

> [!WARNING]
> Your real mic state does not change. If you were unmuted, people still hear you while you look muted.

## Setup

Equicord can only load custom plugins when you build it from source, so the normal installer version will not work.

### 1. Install the tools

- [Git](https://git-scm.com/downloads)
- [Node.js](https://nodejs.org) 22 or newer
- [pnpm](https://pnpm.io/installation) 12

Check your pnpm version with `pnpm -v`. With pnpm 11, installing fails with `Cannot parse the "eslint:peer" selector`. Either update pnpm, or write `npx pnpm@12.28.0` wherever the steps below say `pnpm`.

### 2. Download Equicord

```sh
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

### 4. Build and inject

```sh
pnpm build
```

Close Discord completely, including its tray icon, then run:

```sh
pnpm inject
```

Pick your Discord install if it asks. If you use Vencord, this replaces it.

Keep the `Equicord` folder where it is: Discord loads the plugin from there.

### 5. Turn it on

1. Open Discord and go to **Settings → Equicord → Plugins**.
2. Search for **FakeDeafen** and enable it.
3. Restart Discord when it asks.

The headphones button is now next to your mic and deafen buttons.

## Settings

| Setting | Default | What it does |
|---|---|---|
| Fake Mute | on | Appear muted while fake deafen is on |
| Fake Deafen | on | Appear deafened while fake deafen is on |
| Show Button | on | Show the button next to mic and deafen |
| Enable Keybind | on | Toggle with Ctrl+Shift+Q |

Fake deafen stays on between calls until you toggle it off or restart Discord.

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

Delete `src/userplugins/fakeDeafen`, run `pnpm build` and restart Discord. To remove Equicord itself, close Discord and run `pnpm uninject`.

## Problems

| Problem | Try |
|---|---|
| FakeDeafen is not in the plugin list | Check that `src/userplugins/fakeDeafen/index.tsx` exists, run `pnpm build` again and restart Discord |
| The button does nothing, or others do not see you deafened | Restart Discord after enabling the plugin. If it still fails, a Discord update may have broken it: [open an issue](https://github.com/Mqzn/Equicord-FakeDeafen/issues) |
| The button is missing | Check that **Show Button** is on in the plugin's settings |

## Good to know

Client mods are against Discord's Terms of Service. Use this at your own risk.

Based on the behaviour of [Vencord-FakeDeafen](https://github.com/hyyven/Vencord-FakeDeafen) by hyyven.

## License

[GPL-3.0-or-later](LICENSE), like Equicord.
