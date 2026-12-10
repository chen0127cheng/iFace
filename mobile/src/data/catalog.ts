/**
 * Bundled question banks.
 *
 * Every JSON file under `public/questions/<category>/` in the web repo is copied into
 * `src/data/questions/<category>/` by `scripts/syncQuestions.mjs`, so Metro can bundle it.
 * The app therefore ships fully offline: no fetch, no service worker, no first-run download.
 */

export interface BuiltinCategory {
  /** Display name — must match a key in the web app's DEFAULT_CATEGORY_MAP. */
  category: string
  /** Metro requires static `require` calls, so we cannot derive these from a glob. */
  files: readonly { path: string; load: () => unknown }[]
}

const frontend = {
  js: require('./questions/frontend/js.json'),
  react: require('./questions/frontend/react.json'),
  vue: require('./questions/frontend/vue.json'),
  css: require('./questions/frontend/css.json'),
  typescript: require('./questions/frontend/typescript.json'),
  network: require('./questions/frontend/network.json'),
  performance: require('./questions/frontend/performance.json'),
  algorithm: require('./questions/frontend/algorithm.json'),
  project: require('./questions/frontend/project.json'),
}

const golang = {
  basics: require('./questions/golang/basics.json'),
  concurrency: require('./questions/golang/concurrency.json'),
  memory: require('./questions/golang/memory.json'),
  engineering: require('./questions/golang/engineering.json'),
  web: require('./questions/golang/web.json'),
}

const aiAgent = {
  llm: require('./questions/ai-agent/llm.json'),
  prompt: require('./questions/ai-agent/prompt.json'),
  agent: require('./questions/ai-agent/agent.json'),
  rag: require('./questions/ai-agent/rag.json'),
  tools: require('./questions/ai-agent/tools.json'),
  evaluation: require('./questions/ai-agent/evaluation.json'),
  engineering: require('./questions/ai-agent/engineering.json'),
  application: require('./questions/ai-agent/application.json'),
}

const java = {
  basics: require('./questions/java/basics.json'),
  concurrency: require('./questions/java/concurrency.json'),
  jvm: require('./questions/java/jvm.json'),
  spring: require('./questions/java/spring.json'),
  network: require('./questions/java/network.json'),
  mysql: require('./questions/java/mysql.json'),
  redis: require('./questions/java/redis.json'),
}

const moduleOf = (o: Record<string, unknown>) => o as unknown

export const BUILTIN_CATEGORIES: readonly BuiltinCategory[] = [
  {
    category: '前端',
    files: [
      { path: 'frontend/js.json', load: () => frontend.js },
      { path: 'frontend/react.json', load: () => frontend.react },
      { path: 'frontend/vue.json', load: () => frontend.vue },
      { path: 'frontend/css.json', load: () => frontend.css },
      { path: 'frontend/typescript.json', load: () => frontend.typescript },
      { path: 'frontend/network.json', load: () => frontend.network },
      { path: 'frontend/performance.json', load: () => frontend.performance },
      { path: 'frontend/algorithm.json', load: () => frontend.algorithm },
      { path: 'frontend/project.json', load: () => frontend.project },
    ],
  },
  {
    category: 'Golang',
    files: [
      { path: 'golang/basics.json', load: () => golang.basics },
      { path: 'golang/concurrency.json', load: () => golang.concurrency },
      { path: 'golang/memory.json', load: () => golang.memory },
      { path: 'golang/engineering.json', load: () => golang.engineering },
      { path: 'golang/web.json', load: () => golang.web },
    ],
  },
  {
    category: 'AI Agent',
    files: [
      { path: 'ai-agent/llm.json', load: () => aiAgent.llm },
      { path: 'ai-agent/prompt.json', load: () => aiAgent.prompt },
      { path: 'ai-agent/agent.json', load: () => aiAgent.agent },
      { path: 'ai-agent/rag.json', load: () => aiAgent.rag },
      { path: 'ai-agent/tools.json', load: () => aiAgent.tools },
      { path: 'ai-agent/evaluation.json', load: () => aiAgent.evaluation },
      { path: 'ai-agent/engineering.json', load: () => aiAgent.engineering },
      { path: 'ai-agent/application.json', load: () => aiAgent.application },
    ],
  },
  {
    category: 'Java',
    files: [
      { path: 'java/basics.json', load: () => java.basics },
      { path: 'java/concurrency.json', load: () => java.concurrency },
      { path: 'java/jvm.json', load: () => java.jvm },
      { path: 'java/spring.json', load: () => java.spring },
      { path: 'java/network.json', load: () => java.network },
      { path: 'java/mysql.json', load: () => java.mysql },
      { path: 'java/redis.json', load: () => java.redis },
    ],
  },
]

export { moduleOf }
