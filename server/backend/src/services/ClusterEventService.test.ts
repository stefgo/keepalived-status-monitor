import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { VrrpState } from "@kasm/shared";

/**
 * The real evaluation on the real tables, with the clock, the connections and the readings
 * under control. Agents answer a request for a reading at once, as they do.
 */
const net = vi.hoisted(() => ({
    connected: new Set<string>(),
    onConnection: [] as ((id: string) => void)[],
    onReading: [] as ((id: string) => void)[],
    states: new Map<string, string>(),
    readAt: new Map<string, string>(),
}));
interface Recorded {
    kind: string;
    data: { incident?: { health: string | null } };
}
const events = vi.hoisted(() => [] as Recorded[]);

vi.mock("../config/AppConfig.js", () => ({ appConfig: {} }));
vi.mock("../core/Database.js", async () => {
    const { migratedMemoryDatabase } = await import("../testing/memoryDatabase.js");
    return { default: await migratedMemoryDatabase() };
});
vi.mock("../repositories/ClientRepository.js", () => ({
    ClientRepository: { findAll: () => [...net.states.keys()].map((id) => ({ id, hostname: `lb-${id}` })) },
}));
vi.mock("./ActivityService.js", () => ({
    ActivityService: { record: (event: Recorded) => events.push(event) },
}));
vi.mock("./ProxyService.js", () => ({
    ProxyService: {
        getConnectedClientIds: () => [...net.connected],
        onConnectionChange: (listener: (id: string) => void) => net.onConnection.push(listener),
        sendFireAndForget: (id: string) => {
            if (!net.connected.has(id)) throw new Error("offline");
            setTimeout(() => read(id), 500);
        },
    },
}));
vi.mock("./KeepalivedStateService.js", async () => {
    const { buildVrrpClusters } = await import("@kasm/shared");
    const all = () =>
        [...net.states].map(([clientId, state]) => ({
            clientId,
            running: true,
            collectedAt: "",
            receivedAt: net.readAt.get(clientId) ?? "",
            instances: [{ name: "VI_1", state: state as VrrpState, vrid: 51, vips: ["10.0.0.10/24"] }],
            syncGroups: [],
        }));
    return {
        KeepalivedStateService: {
            getAll: all,
            getClusters: () => buildVrrpClusters(all(), net.connected, () => null),
            onReadingStored: (listener: (id: string) => void) => net.onReading.push(listener),
        },
    };
});

const { ClusterEventService } = await import("./ClusterEventService.js");
const { default: db } = await import("../core/Database.js");

function read(id: string, state = net.states.get(id)!): void {
    net.states.set(id, state);
    net.readAt.set(id, new Date().toISOString());
    net.onReading.forEach((listener) => listener(id));
}
function disconnect(id: string): void {
    net.connected.delete(id);
    net.onConnection.forEach((listener) => listener(id));
}
const seconds = (n: number) => vi.advanceTimersByTimeAsync(n * 1000);
const kinds = () => events.map((event) => event.kind);
const incidents = () =>
    events.filter((e) => e.kind.startsWith("vrrp.incident")).map((e) => [e.kind.slice(14), e.data.incident?.health]);

/** A cluster that has been confirmed as it is, with every agent connected. */
async function settled(states: Record<string, VrrpState>): Promise<void> {
    for (const [id, state] of Object.entries(states)) {
        net.states.set(id, state);
        net.connected.add(id);
    }
    ClusterEventService.start();
    for (const id of Object.keys(states)) read(id);
    await seconds(10);
    events.length = 0;
}

let day = Date.parse("2026-01-01T00:00:00Z");

beforeEach(() => {
    // A day later each time: ReadingRequests remembers when it last asked a client.
    vi.useFakeTimers({ now: (day += 86_400_000) });
    db.exec("DELETE FROM vrrp_cluster");
    for (const part of [net.connected, net.states, net.readAt]) part.clear();
    net.onConnection.length = net.onReading.length = events.length = 0;
});

afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
});

describe("ClusterEventService", () => {
    it("reports an ordinary failover as a new master, and no incident", async () => {
        await settled({ a: "MASTER", b: "BACKUP" });
        read("b", "MASTER");
        await seconds(1);
        read("a", "BACKUP");
        await seconds(60);
        expect(kinds()).toEqual(["vrrp.master_changed"]);
    });

    it("reports a real split brain and its end", async () => {
        await settled({ a: "MASTER", b: "BACKUP" });
        read("b", "MASTER");
        await seconds(10);
        expect(incidents()).toEqual([["opened", "split-brain"]]);
        read("b", "BACKUP");
        await seconds(10);
        expect(incidents()).toEqual([["opened", "split-brain"], ["resolved", "ok"]]);
    });

    it("reports a lost master although a former one is away since", async () => {
        await settled({ a: "MASTER", b: "BACKUP", c: "BACKUP" });
        disconnect("a");
        read("b", "MASTER");
        await seconds(10);
        expect(kinds()).toEqual(["vrrp.master_changed"]);
        read("b", "FAULT");
        read("c", "FAULT");
        await seconds(10);
        expect(kinds()).toContain("vrrp.master_lost");
        expect(incidents()).toEqual([["opened", "no-master"]]);
    });

    it("reports the hosts it sees while the master away may still be serving", async () => {
        await settled({ a: "MASTER", b: "BACKUP" });
        disconnect("a");
        await seconds(60);
        expect(kinds()).toEqual([]);
        read("b", "FAULT");
        await seconds(10);
        expect(kinds()).toEqual(["vrrp.incident_opened"]);
        expect(incidents()).toEqual([["opened", "degraded"]]);
    });

    it.each([3, 6])("reports a lasting split brain although a third host flaps every %i s", async (every) => {
        await settled({ a: "MASTER", b: "BACKUP", c: "BACKUP" });
        read("b", "MASTER");
        for (let t = 0; t < 30; t += every) {
            read("c", (t / every) % 2 ? "BACKUP" : "FAULT");
            await seconds(every);
        }
        expect(kinds()).toContain("vrrp.split_brain");
        expect(incidents()[0]).toEqual(["opened", "split-brain"]);
    });

    it("does not report a finding that goes away before it was confirmed", async () => {
        await settled({ a: "MASTER", b: "BACKUP" });
        read("b", "FAULT");
        await seconds(2);
        read("b", "BACKUP");
        await seconds(60);
        expect(kinds()).toEqual([]);
    });

    it("reports a cluster whose hosts do not come back after a restart of the server", async () => {
        net.states.set("a", "MASTER");
        net.states.set("b", "BACKUP");
        ClusterEventService.start();
        await seconds(59);
        expect(kinds()).toEqual([]);
        await seconds(65);
        expect(incidents()).toEqual([["opened", "unreachable"]]);
    });
});
