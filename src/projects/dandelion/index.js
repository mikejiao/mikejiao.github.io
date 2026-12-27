// The live dandelion map. One Durable Object watches the sky for everybody, so visitors never touch the flight feeds.
//   feeds.js    where positions and routes come from, with their limits and terms
//   tracker.js  what counts as a landing or a takeoff (npm test)
//   watcher.js  one look at the sky, and what the page is told
import { DurableObject } from "cloudflare:workers";
import { tick, report } from "./watcher.js";

const EVERY = 30; // seconds between looks

export class DandelionSky extends DurableObject {
  async wake() {
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now());
  }
  async alarm() {
    // book the next look first, so an error in this one can't stop the clock
    await this.ctx.storage.setAlarm(Date.now() + EVERY * 1000);
    try {
      await tick(this.ctx.storage, Date.now() / 1000, this.env.ADSBLOL_KEY); // the key is optional
    } catch (error) {
      console.error("dandelion:", error);
    }
  }
  async flights(after) {
    await this.wake();
    return report(this.ctx.storage, Date.now() / 1000, after);
  }
}

const sky = (env) => env.DANDELION_SKY.get(env.DANDELION_SKY.idFromName("new-york"));

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/dandelion/api/flights") return Response.json({ error: "Not found" }, { status: 404 });
    if (request.method !== "GET") return Response.json({ error: "Method not allowed" }, { status: 405 });
    const j = await sky(env).flights(Math.max(0, parseInt(url.searchParams.get("after")) || 0));
    return Response.json(j, { status: j.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
  },
  // starts the watch after a deploy, and restarts it if it ever stops
  async scheduled(event, env) {
    await sky(env).wake();
  },
};
