import { createMcpHandler, withMcpAuth } from "mcp-handler"
import { registerChiyuTools } from "@/lib/mcp/tools"
import { verifyKey } from "@/lib/mcp/keys"

export const maxDuration = 60
export const dynamic = "force-dynamic"

const handler = createMcpHandler(
  (server) => registerChiyuTools(server),
  { serverInfo: { name: "chiyu-social", version: "1.0.0" } },
  { basePath: "/api", maxDuration: 60, disableSse: true }
)

// Every request needs a valid Chiyu MCP key (Settings > Account > Claude connection).
const authHandler = withMcpAuth(
  handler,
  async (_req, bearerToken) => {
    const verified = await verifyKey(bearerToken)
    if (!verified) return undefined
    return {
      token: bearerToken!,
      clientId: verified.uid,
      scopes: verified.scope === "write" ? ["read", "write"] : ["read"],
      extra: { uid: verified.uid, keyId: verified.keyId },
    }
  },
  { required: true }
)

export { authHandler as GET, authHandler as POST, authHandler as DELETE }
