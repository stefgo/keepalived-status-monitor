import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import type { ClientRow } from "../repositories/ClientRepository.js";

/**
 * The agent's end of the socket. `answers` decides what it does with a connection: `auth`
 * completes the handshake, `refuse` closes before it, `silent` never even opens.
 */
const agent = vi.hoisted(() => ({ sockets: [] as { close(code?: number): void }[], answers: "auth" as "auth" | "refuse" | "silent" }));
const registered = vi.hoisted(() => new Map<string, { close(code?: number, reason?: string): void }>());

vi.mock("ws", async () => {
    const { EventEmitter } = await import("node:events");
    class FakeSocket extends EventEmitter {
        CONNECTING = 0;
        OPEN = 1;
        CLOSING = 2;
        readyState = 0;
        constructor() {
            super();
            agent.sockets.push(this);
            if (agent.answers === "silent") return;
            setTimeout(() => {
                if (this.readyState !== 0) return;
                this.readyState = 1;
                this.emit("open");
                setTimeout(() => {
                    if (agent.answers === "refuse") return this.close();
                    const payload = { hostname: "host", version: "1.0.0", capabilities: [], timezone: "Europe/Berlin" };
                    this.emit("message", Buffer.from(JSON.stringify({ type: "AUTH", payload })));
                }, 5);
            }, 5);
        }
        send() {}
        ping() {
            this.emit("pong");
        }
        terminate() {
            this.close();
        }
        close() {
            if (this.readyState >= 2) return;
            this.readyState = 2;
            // Like the real one: the close arrives later, when a successor may be up already.
            setTimeout(() => {
                this.readyState = 3;
                this.emit("close", 1000, Buffer.from(""));
            }, 20);
        }
    }
    return { default: FakeSocket, WebSocket: FakeSocket };
});
vi.mock("../config/AppConfig.js", () => ({ appConfig: { security: {} }, secretKeyPersisted: () => true }));
vi.mock("../repositories/ClientRepository.js", () => ({
    ClientRepository: {
        findById: () => client,
        outboundAuthToken: () => "token",
        updateAuthSuccess: vi.fn(),
        updateLastSeen: vi.fn(),
    },
}));
vi.mock("./ProxyService.js", () => ({
    ProxyService: {
        getClientSocket: (id: string) => registered.get(id),
        registerClient: (id: string, socket: { close(code?: number, reason?: string): void }) => {
            registered.get(id)?.close(4000, "Replaced by new connection");
            registered.set(id, socket);
        },
        unregisterClient: (id: string, socket: unknown) => registered.get(id) === socket && registered.delete(id),
        broadcastClientUpdate: vi.fn(),
    },
}));
vi.mock("../controllers/websocket/AgentMessageRouter.js", () => ({ routeAgentMessage: vi.fn() }));
vi.mock("./ActivityService.js", () => ({ ActivityService: { record: vi.fn() } }));
vi.mock("./KeepalivedStateService.js", () => ({ KeepalivedStateService: {} }));
vi.mock("./AuthService.js", () => ({ AuthService: {} }));

const client = { id: "c1", connection_mode: "outbound", outbound_target_address: "10.0.0.5:3001", auth_token: "x" } as unknown as ClientRow;
const { ClientConnector } = await import("./ClientConnector.js");

const MINUTE = 60_000;

describe("ClientConnector", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        agent.sockets.length = 0;
        agent.answers = "auth";
    });

    afterEach(() => {
        ClientConnector.disconnectClient("c1");
        registered.clear();
        vi.clearAllTimers();
        vi.useRealTimers();
    });

    it("holds one connection", async () => {
        const connected = ClientConnector.connectClient(client);
        await vi.advanceTimersByTimeAsync(10 * MINUTE);
        await expect(connected).resolves.toBe(true);
        expect(agent.sockets).toHaveLength(1);
    });

    it("dials once more, and not for ever, when the address of a connected client changes", async () => {
        void ClientConnector.connectClient(client);
        await vi.advanceTimersByTimeAsync(MINUTE);

        // What ClientController does with a new address.
        const socket = registered.get("c1")!;
        socket.close(4000, "Target address changed");
        registered.delete("c1");
        ClientConnector.disconnectClient("c1");
        void ClientConnector.connectOrRegister(client);
        await vi.advanceTimersByTimeAsync(10 * MINUTE);

        expect(agent.sockets).toHaveLength(2);
        expect(registered.get("c1")).toBe(agent.sockets[1]);
    });

    it("gives up the dial under way when it is told to dial again", async () => {
        agent.answers = "silent";
        void ClientConnector.connectClient(client);
        await vi.advanceTimersByTimeAsync(1000);
        agent.answers = "auth";
        void ClientConnector.connectClient(client);
        await vi.advanceTimersByTimeAsync(10 * MINUTE);

        expect(agent.sockets).toHaveLength(2);
        expect(registered.get("c1")).toBe(agent.sockets[1]);
    });

    it("comes back after a connection that broke", async () => {
        void ClientConnector.connectClient(client);
        await vi.advanceTimersByTimeAsync(MINUTE);
        agent.sockets[0].close();
        await vi.advanceTimersByTimeAsync(6000);

        expect(agent.sockets).toHaveLength(2);
        expect(registered.get("c1")).toBe(agent.sockets[1]);
    });

    it("keeps trying an agent that closes before the handshake, at growing intervals", async () => {
        agent.answers = "refuse";
        void ClientConnector.connectClient(client);
        // At 0, 5, 15, 45 and 105 seconds.
        await vi.advanceTimersByTimeAsync(2 * MINUTE);
        expect(agent.sockets).toHaveLength(5);

        agent.answers = "auth";
        await vi.advanceTimersByTimeAsync(MINUTE);
        expect(registered.has("c1")).toBe(true);
    });

    it("keeps trying an agent that does not answer", async () => {
        agent.answers = "silent";
        void ClientConnector.connectClient(client);
        await vi.advanceTimersByTimeAsync(20_000);
        expect(agent.sockets.length).toBeGreaterThan(1);
    });

    it("does not dial a client again that it was told to let go of", async () => {
        void ClientConnector.connectClient(client);
        await vi.advanceTimersByTimeAsync(MINUTE);
        ClientConnector.disconnectClient("c1");
        agent.sockets[0].close();
        await vi.advanceTimersByTimeAsync(10 * MINUTE);
        expect(agent.sockets).toHaveLength(1);
    });
});
