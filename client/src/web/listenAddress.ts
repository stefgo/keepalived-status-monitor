/**
 * Where the agent's web server listens, and what follows from it for the health check and
 * the notify script. Pure, so that the rules can be tested without a socket.
 */

/** The addresses that mean "every interface" rather than one of them. */
const UNSPECIFIED = new Set(["0.0.0.0", "::"]);

/** Whether an address is loopback, v4 or v6. */
function isLoopbackAddress(ip: string): boolean {
    return ip === "::1" || /^127\./.test(ip);
}

/**
 * The address to bind. Without a page, the notify endpoint or the outbound routes nothing is
 * meant for another machine, and the health route answers only this host anyway -- so the
 * socket stays on loopback whatever `listenHost` says. Otherwise the configured address, or
 * every interface when there is none.
 */
export function listenHostFor(reachable: boolean, configured: string | undefined): string {
    if (!reachable) return "127.0.0.1";
    return configured ?? "0.0.0.0";
}

/**
 * The agent's own URL for a path, as something on this host reaches it. An unspecified
 * address is reached over loopback; a particular one only over itself, since nothing else is
 * bound. IPv6 goes in brackets.
 */
function localUrl(host: string, port: number, tls: boolean, path: string): string {
    const target = UNSPECIFIED.has(host) ? "127.0.0.1" : host.includes(":") ? `[${host}]` : host;
    return `${tls ? "https" : "http"}://${target}:${port}${path}`;
}

/** The URL the container's probe asks. */
export function healthUrl(host: string, port: number, tls: boolean): string {
    return localUrl(host, port, tls, "/api/health");
}

/**
 * The URL the notify script has to call when its default, `http://127.0.0.1:<port>`, does not
 * reach this agent -- because it is bound to an address that is neither every interface nor
 * loopback. Undefined while the default does reach it.
 */
export function notifyUrlOverride(host: string, port: number, tls: boolean): string | undefined {
    if (UNSPECIFIED.has(host) || isLoopbackAddress(host)) return undefined;
    return localUrl(host, port, tls, "/api/keepalived/notify");
}

/** An IPv4 address as a dual-stack socket reports it, without its `::ffff:` prefix. */
function unmapped(ip: string): string {
    return ip.toLowerCase().startsWith("::ffff:") && ip.includes(".") ? ip.slice(7) : ip;
}

/**
 * Whether a connection comes from this host: over loopback, or to an address of this host
 * from that same address -- which is how the probe arrives when the agent is bound to one
 * address that is not loopback. Another machine cannot complete a TCP handshake from an
 * address the agent itself holds: the answer to its SYN would go to the agent.
 */
export function isFromThisHost(
    remote: string | undefined,
    local: string | undefined,
): boolean {
    if (!remote) return false;
    const peer = unmapped(remote);
    if (isLoopbackAddress(peer)) return true;
    return local !== undefined && peer === unmapped(local);
}
