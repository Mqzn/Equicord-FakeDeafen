/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { UserAreaButton, UserAreaRenderProps } from "@api/UserArea";
import definePlugin from "@utils/types";
import { MediaEngineStore, SelectedChannelStore, showToast, useStateFromStores } from "@webpack/common";

type Mode = "mute" | "deafen";

let mode: Mode | null = null;

function setMode(newMode: Mode | null) {
    if (mode === newMode) return;
    mode = newMode;
    // Discord recomputes the voice state it reports on every MediaEngineStore change,
    // and sends it if it differs. This also rerenders our button.
    MediaEngineStore.emitChange();
}

function toggle(target: Mode) {
    if (mode === target) return setMode(null);
    if (!SelectedChannelStore.getVoiceChannelId())
        return showToast({ text: "Join a voice channel first" });

    setMode(target);
}

function onVoiceChannelChange() {
    // Don't carry a fake mute into the next call, where you may forget your mic is live
    if (mode && !SelectedChannelStore.getVoiceChannelId()) setMode(null);
}

function onKeyDown(e: KeyboardEvent) {
    // AltGr reports itself as Ctrl+Alt on Windows, so typing with it must not trigger the hotkeys
    if (!e.ctrlKey || !e.altKey || e.shiftKey || e.metaKey || e.repeat || e.getModifierState("AltGraph")) return;

    if (e.code === "KeyM") toggle("mute");
    else if (e.code === "KeyD") toggle("deafen");
    else return;

    e.preventDefault();
}

function Icon({ className }: { className?: string; }) {
    return (
        <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill={mode ? "var(--status-danger)" : "currentColor"}>
            {mode === "deafen"
                ? <path d="M12 3a9 9 0 0 0-9 9v6a3 3 0 0 0 3 3h2v-8H5v-1a7 7 0 0 1 14 0v1h-3v8h2a3 3 0 0 0 3-3v-6a9 9 0 0 0-9-9Z" />
                : <path d="M12 2a4 4 0 0 0-4 4v5a4 4 0 0 0 8 0V6a4 4 0 0 0-4-4Zm-7 9a1 1 0 0 1 2 0 5 5 0 0 0 10 0 1 1 0 1 1 2 0 7 7 0 0 1-6 6.93V20h2a1 1 0 1 1 0 2H9a1 1 0 1 1 0-2h2v-2.07A7 7 0 0 1 5 11Z" />
            }
            <text x="24" y="9" textAnchor="end" fontSize="11" fontWeight="bold">?</text>
        </svg>
    );
}

function FakeMuteDeafenButton({ nameplate, iconForeground, hideTooltips }: UserAreaRenderProps) {
    const current = useStateFromStores([MediaEngineStore], () => mode);

    return (
        <UserAreaButton
            tooltipText={hideTooltips ? void 0 : current ? `Stop Fake ${current === "mute" ? "Mute" : "Deafen"}` : "Fake Mute (right click: Fake Deafen)"}
            icon={<Icon className={current ? void 0 : iconForeground} />}
            role="switch"
            aria-checked={current !== null}
            redGlow={current !== null}
            plated={nameplate != null}
            onClick={() => current ? setMode(null) : toggle("mute")}
            onContextMenu={() => toggle("deafen")}
        />
    );
}

export default definePlugin({
    name: "FakeDeafen",
    description: "Look muted or deafened to others while you still hear and talk. Use the button next to your mic, Ctrl+Alt+M (mute) or Ctrl+Alt+D (deafen). Turns off when you leave voice.",
    tags: ["Voice"],
    authors: [{ name: "Mazen", id: 0n }],
    dependencies: ["UserAreaAPI"],

    userAreaButton: {
        icon: Icon,
        render: FakeMuteDeafenButton
    },

    patches: [
        {
            // The voice state Discord reports to the server
            find: 'displayName="GatewayConnectionStore"',
            replacement: {
                match: /(getNextState\(\i\)\{let\{guildId:\i,channelId:\i\}=\i;return\{.{0,40}?)selfMute:(.{0,20}?\.isSelfMute\(\)),selfDeaf:(.{0,20}?\.isSelfDeaf\(\))/,
                replace: "$1selfMute:$self.isFakeMuted()||$2,selfDeaf:$self.isFakeDeafened()||$3"
            }
        },
        {
            // Discord draws your own voice state from your real mic state instead of the server's answer
            find: ".getSessionId(),selfMute:",
            replacement: {
                match: /selfMute:(.{0,20}?\.isSelfMute\(\)\|\|.{0,20}?\.isSelfMutedTemporarily\(\)),selfDeaf:(.{0,20}?\.isSelfDeaf\(\))/,
                replace: "selfMute:$self.isFakeMuted()||$1,selfDeaf:$self.isFakeDeafened()||$2"
            }
        }
    ],

    // Really deafened users are always shown as muted too
    isFakeMuted: () => mode !== null,
    isFakeDeafened: () => mode === "deafen",

    start() {
        document.addEventListener("keydown", onKeyDown);
        SelectedChannelStore.addChangeListener(onVoiceChannelChange);
    },

    stop() {
        document.removeEventListener("keydown", onKeyDown);
        SelectedChannelStore.removeChangeListener(onVoiceChannelChange);
        setMode(null);
    }
});
