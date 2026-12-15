import type { IncomingMessage, ServerResponse } from 'node:http'
import type { HostConnectionService } from '@deepseek-ai/dsh-client-connection'

/** Public WebServer route surface used by the plugin. */
export interface WebRouteHost {
  register(route: {
    kind: 'exact' | 'prefix'
    path: string
    handler: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>
  }): () => void
}

/**
 * Connection's request-trust face. dsh 0.3.0-rc.2 retired the boolean-ish
 * `requestRejection` helper: the gate is now `admit`, which applies the same
 * Host/Origin fence and browser authentication and answers either the Peer it
 * speaks for or the status refusing the request.
 */
export type BrowserRequestGate = Pick<HostConnectionService, 'admit'>

/**
 * Raw WebServer routes do not inherit Connection's authentication fence, so
 * every route wraps the handler with an explicit gate. Missing/disposing
 * Connection is an assembly failure, never an invitation to expose workspace
 * state or accept plan mutations.
 */
export function authenticatedWebRoutes(
  server: WebRouteHost,
  connection: () => BrowserRequestGate | undefined,
): WebRouteHost {
  return {
    register(route) {
      return server.register({
        ...route,
        async handler(req, res) {
          const gate = connection()
          let rejection: 401 | 403 | 503 | undefined
          if (gate === undefined) {
            rejection = 503
          } else {
            const admission = gate.admit({
              headers: req.headers,
              ...req.method === undefined ? {} : { method: req.method },
              ...req.url === undefined ? {} : { url: req.url },
              ...req.socket === undefined ? {} : { socket: { destroyed: req.socket.destroyed } },
            })
            rejection = 'rejection' in admission ? admission.rejection : undefined
          }
          if (rejection !== undefined) {
            res.writeHead(rejection, {
              'content-type': 'application/json; charset=utf-8',
              'cache-control': 'no-store',
            })
            res.end(JSON.stringify({ error: rejection === 503 ? 'authentication unavailable'
              : rejection === 401 ? 'unauthorized' : 'forbidden' }))
            return
          }
          await route.handler(req, res)
        },
      })
    },
  }
}
