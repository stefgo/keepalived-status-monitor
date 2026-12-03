import { describe, expect, it } from "vitest";
import { AgentConfigSchema } from "./schemas.js";

describe("AgentConfigSchema listenHost", () => {
    it("is absent by default", () => {
        expect(AgentConfigSchema.parse({}).listenHost).toBeUndefined();
    });

    it("takes an IPv4 or IPv6 address", () => {
        expect(AgentConfigSchema.parse({ listenHost: "192.168.1.5" }).listenHost).toBe("192.168.1.5");
        expect(AgentConfigSchema.parse({ listenHost: "fd00::5" }).listenHost).toBe("fd00::5");
    });

    it("refuses a host name", () => {
        const parsed = AgentConfigSchema.safeParse({ listenHost: "keepalived-a" });
        expect(parsed.error?.issues.map((issue) => issue.path)).toEqual([["listenHost"]]);
    });
});
