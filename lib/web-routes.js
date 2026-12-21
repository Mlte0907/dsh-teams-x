/**
 * Raw WebServer routes do not inherit Connection's authentication fence on
 * older hosts (0.3.0-rc.2), so every route wraps the handler with an explicit
 * gate. On 0.3.0-rc.4+, `dsh-web-server` authorizes before invoking the route
 * and passes the admitted `peer` as the third handler argument; reusing it
 * avoids redundant `admit()` calls and catches unexpected throws so the host
 * does not turn them into a bare HTTP 400.
 */
export function authenticatedWebRoutes(server, connection, onError) {
    return {
        register(route) {
            return server.register({
                ...route,
                async handler(req, res, peer) {
                    if (peer === undefined) {
                        const gate = connection();
                        let rejection;
                        if (gate === undefined) {
                            rejection = 503;
                        }
                        else {
                            try {
                                const admission = gate.admit({
                                    headers: req.headers,
                                    ...req.method === undefined ? {} : { method: req.method },
                                    ...req.url === undefined ? {} : { url: req.url },
                                    ...req.socket === undefined ? {} : { socket: { destroyed: req.socket.destroyed } },
                                });
                                rejection = 'rejection' in admission ? admission.rejection : undefined;
                            }
                            catch (error) {
                                onError?.(error);
                                rejection = 503;
                            }
                        }
                        if (rejection !== undefined) {
                            res.writeHead(rejection, {
                                'content-type': 'application/json; charset=utf-8',
                                'cache-control': 'no-store',
                            });
                            res.end(JSON.stringify({ error: rejection === 503 ? 'authentication unavailable'
                                    : rejection === 401 ? 'unauthorized' : 'forbidden' }));
                            return;
                        }
                    }
                    try {
                        await route.handler(req, res, peer);
                    }
                    catch (error) {
                        onError?.(error);
                        if (!res.headersSent) {
                            res.writeHead(500, {
                                'content-type': 'application/json; charset=utf-8',
                                'cache-control': 'no-store',
                            });
                            res.end(JSON.stringify({ error: 'internal route error' }));
                        }
                    }
                },
            });
        },
    };
}
