import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";
import { handle } from "./handler";
export const dynamic = "force-dynamic";
async function dispatch(req) {
  const user =
    (await getChatGPTUser()) ||
    (import.meta.env.DEV
      ? {
          userId: "dev",
          email: "local@example.com",
          fullName: "Workspace admin",
        }
      : null);
  return handle(req, user, env);
}
export async function GET(req) {
  return dispatch(req);
}
export async function POST(req) {
  return dispatch(req);
}
