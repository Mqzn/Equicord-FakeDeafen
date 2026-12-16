/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { UserAreaButton, UserAreaRenderProps } from "@api/UserArea";
import definePlugin, { OptionType } from "@utils/types";
import { MediaEngineStore, useStateFromStores } from "@webpack/common";

let enabled = false;

// Discord recomputes the voice state it reports on every MediaEngineStore change,
// and sends it if it differs. This also rerenders the button.
const refresh = () => MediaEngineStore.emitChange();

const settings = definePluginSettings({
    fakeMute: {
        type: OptionType.BOOLEAN,
        default: true,
        description: "Appear muted to others while fake deafen is on.",
        onChange: refresh
    },
    fakeDeafen: {
        type: OptionType.BOOLEAN,
        default: true,
        description: "Appear deafened to others while fake deafen is on.",
        onChange: refresh
    },
    showButton: {
        type: OptionType.BOOLEAN,
        default: true,
        description: "Show the fake deafen button next to your mic and deafen buttons."
    },
    enableKeybind: {
        type: OptionType.BOOLEAN,
        default: true,
        description: "Toggle fake deafen with Ctrl+Shift+Q while Discord is focused."
    }
});

function toggle() {
    enabled = !enabled;
    refresh();
}

function onKeyDown(e: KeyboardEvent) {
    if (!settings.store.enableKeybind || e.repeat || !e.ctrlKey || !e.shiftKey || e.altKey || e.code !== "KeyQ") return;

    e.preventDefault();
    toggle();
}

function Icon({ className }: { className?: string; }) {
    return (
        <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill={enabled ? "var(--status-danger)" : "currentColor"}>
            <path d="M12 3a9 9 0 0 0-9 9v6a3 3 0 0 0 3 3h2v-8H5v-1a7 7 0 0 1 14 0v1h-3v8h2a3 3 0 0 0 3-3v-6a9 9 0 0 0-9-9Z" />
            <text x="12" y="17" textAnchor="middle" fontSize="11" fontWeight="bold">?</text>
        </svg>
    );
}

function FakeDeafenButton({ nameplate, iconForeground, hideTooltips }: UserAreaRenderProps) {
    const { showButton } = settings.use(["showButton"]);
    const active = useStateFromStores([MediaEngineStore], () => enabled);

    if (!showButton) return null;

    return (
        <UserAreaButton
            tooltipText={hideTooltips ? void 0 : active ? "Disable Fake Deafen" : "Enable Fake Deafen"}
            icon={<Icon className={active ? void 0 : iconForeground} />}
            role="switch"
            aria-label="Fake Deafen"
            aria-checked={active}
            redGlow={active}
            plated={nameplate != null}
            onClick={toggle}
        />
    );
}

export default definePlugin({
    name: "FakeDeafen",
    description: "Appear muted and deafened to others while you can still hear and speak.",
    tags: ["Voice"],
    authors: [{ name: "Mazen", id: 0n }],
    dependencies: ["UserAreaAPI"],
    settings,

    userAreaButton: {
        icon: Icon,
        render: FakeDeafenButton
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

    isFakeMuted: () => enabled && settings.store.fakeMute,
    isFakeDeafened: () => enabled && settings.store.fakeDeafen,

    start() {
        document.addEventListener("keydown", onKeyDown);
    },

    stop() {
        document.removeEventListener("keydown", onKeyDown);
        enabled = false;
        refresh();
    }
});
