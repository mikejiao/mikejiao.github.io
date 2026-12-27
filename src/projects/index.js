// Projects that have a backend. The key is the project's folder name in public/.
// Each one exports fetch(request, env, ctx) and answers /<key>/api/*.
// It may also export scheduled(event, env, ctx), which runs on the schedule in wrangler.jsonc.

import dandelion from "./dandelion/index.js";

export default { dandelion };
