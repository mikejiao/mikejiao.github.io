import projects from "./projects/index.js";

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
};
