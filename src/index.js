import projects from "./projects/index.js";

export { DandelionSky } from "./projects/dandelion/index.js";

export default {
  async fetch(request, env, ctx) {
    const [, name, area] = new URL(request.url).pathname.split("/");
    const project = area === "api" && Object.hasOwn(projects, name) ? projects[name] : null;
    if (!project) return env.ASSETS.fetch(request);

    try {
      return await project.fetch(request, env, ctx);
    } catch (error) {
      console.error(`${name}:`, error);
      return Response.json({ error: "Something went wrong" }, { status: 500 });
    }
  },

  async scheduled(event, env, ctx) {
    await Promise.all(Object.values(projects).map((project) => project.scheduled?.(event, env, ctx)));
  },
};
