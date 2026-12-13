import { describe, expect, it } from "vitest";
import { healthUrl, isFromThisHost, listenHostFor, notifyUrlOverride } from "./listenAddress.js";

describe("listenHostFor", () => {
    it("binds every interface when no address is configured", () => {
        expect(listenHostFor(true, undefined)).toBe("0.0.0.0");
    });

    it("binds the configured address", () => {
        expect(listenHostFor(true, "192.168.1.5")).toBe("192.168.1.5");
        expect(listenHostFor(true, "fd00::5")).toBe("fd00::5");
    });

    it("stays on loopback when only the health check is served", () => {
        expect(listenHostFor(false, undefined)).toBe("127.0.0.1");
        expect(listenHostFor(false, "192.168.1.5")).toBe("127.0.0.1");
    });
});

describe("healthUrl", () => {
    it("asks loopback for an unspecified address", () => {
        expect(healthUrl("0.0.0.0", 3001, false)).toBe("http://127.0.0.1:3001/api/health");
        expect(healthUrl("::", 3001, true)).toBe("https://127.0.0.1:3001/api/health");
    });

    it("asks the address that is bound", () => {
        expect(healthUrl("192.168.1.5", 4001, true)).toBe("https://192.168.1.5:4001/api/health");
        expect(healthUrl("127.0.0.1", 3001, false)).toBe("http://127.0.0.1:3001/api/health");
    });

    it("puts an IPv6 address in brackets", () => {
        expect(healthUrl("fd00::5", 3001, false)).toBe("http://[fd00::5]:3001/api/health");
    });
});

describe("notifyUrlOverride", () => {
    it("needs none while the script's default reaches the agent", () => {
        expect(notifyUrlOverride("0.0.0.0", 3011, false)).toBeUndefined();
        expect(notifyUrlOverride("::", 3011, false)).toBeUndefined();
        expect(notifyUrlOverride("127.0.0.1", 3011, false)).toBeUndefined();
        expect(notifyUrlOverride("::1", 3011, false)).toBeUndefined();
    });

    it("names the bound address otherwise", () => {
        expect(notifyUrlOverride("192.168.1.5", 3011, false)).toBe(
            "http://192.168.1.5:3011/api/keepalived/notify",
        );
        expect(notifyUrlOverride("fd00::5", 4011, true)).toBe(
            "https://[fd00::5]:4011/api/keepalived/notify",
        );
    });
});

describe("isFromThisHost", () => {
    it("accepts loopback", () => {
        expect(isFromThisHost("127.0.0.1", "127.0.0.1")).toBe(true);
        expect(isFromThisHost("::1", "::1")).toBe(true);
        expect(isFromThisHost("::ffff:127.0.0.1", "::ffff:127.0.0.1")).toBe(true);
    });

    it("accepts a connection from the address it arrived at", () => {
        expect(isFromThisHost("192.168.1.5", "192.168.1.5")).toBe(true);
        expect(isFromThisHost("::ffff:192.168.1.5", "192.168.1.5")).toBe(true);
        expect(isFromThisHost("fd00::5", "fd00::5")).toBe(true);
    });

    it("refuses another machine", () => {
        expect(isFromThisHost("192.168.1.9", "192.168.1.5")).toBe(false);
        expect(isFromThisHost("fd00::9", "fd00::5")).toBe(false);
    });

    it("refuses a socket without a peer", () => {
        expect(isFromThisHost(undefined, "192.168.1.5")).toBe(false);
        expect(isFromThisHost("192.168.1.5", undefined)).toBe(false);
    });
});
