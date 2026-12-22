import { readFile } from 'node:fs/promises'
import { MemoryAdapter } from './memory/adapter.js'
import { resolve } from 'node:path'
import { HttpContextAdapter } from './adapters/http-adapter.js'
import { CodebaseMemoryAdapter } from './adapters/codebase-memory-adapter.js'
import { LocalWikiAdapter } from './adapters/local-wiki-adapter.js'
import { ProjectMarkdownAdapter } from './adapters/project-markdown-adapter.js'
import { ContextResolver } from './core/resolver.js'
import { loadConfig } from './config.js'
import { migrateDatabase } from './db/migrate.js'
import { PostgresActivityRepository } from './db/activity-repository.js'
import { PostgresCodexThreadRepository } from './db/codex-thread-repository.js'
import { PostgresInspectorRepository } from './db/inspector-repository.js'
import {
  PostgresLayerEvidenceAdapter,
  PostgresOntologyRepository
} from './db/ontology-repository.js'
import { createPool, loadDatabaseConfig } from './db/pool.js'
import { startGateway, type RunningGateway } from './gateway/server.js'
import { loadOrCreateToken } from './platform/token.js'
import { startCodebaseMemoryGraph } from './platform/codebase-memory-sidecar.js'

export async function startRuntime(env: NodeJS.ProcessEnv = process.env): Promise<{
  readonly gateway: RunningGateway
  close(): Promise<void>
}> {
  const config = loadConfig(env)
  const pool = createPool(loadDatabaseConfig(env))
  const codebaseMemoryGraph = await startCodebaseMemoryGraph({
    command: config.codebaseMemoryCommand,
    url: config.codebaseMemoryGraphUrl
  })
  const ontology = new PostgresOntologyRepository(pool)
  const activity = new PostgresActivityRepository(pool)
  const codexThreads = new PostgresCodexThreadRepository(pool)
  const inspector = new PostgresInspectorRepository(pool, config.openWikiRoot)
  const adapters = [
    ontology,
    ...(env.BORON_MEMORY_HOME ? [new MemoryAdapter(env.BORON_MEMORY_HOME)] : []),
    new CodebaseMemoryAdapter(config.codebaseMemoryGraphUrl),
    new PostgresLayerEvidenceAdapter(ontology, 'codebase'),
    new ProjectMarkdownAdapter((projectId) => ontology.registeredProjectRoots(projectId)),
    new LocalWikiAdapter(config.openWikiRoot),
    new PostgresLayerEvidenceAdapter(ontology, 'wiki'),
    ...(config.codebaseMemoryUrl
      ? [
          new HttpContextAdapter({
            layer: 'codebase',
            name: 'Codebase Memory',
            baseUrl: config.codebaseMemoryUrl,
            ...(env.BORON_CODEBASE_MEMORY_TOKEN ? { token: env.BORON_CODEBASE_MEMORY_TOKEN } : {})
          })
        ]
      : []),
    ...(config.openWikiUrl
      ? [
          new HttpContextAdapter({
            layer: 'wiki',
            name: 'OpenWiki',
            baseUrl: config.openWikiUrl,
            ...(env.BORON_OPENWIKI_TOKEN ? { token: env.BORON_OPENWIKI_TOKEN } : {})
          })
        ]
      : [])
  ]
  const resolver = new ContextResolver({ adapters, projects: ontology })
  const token = env.BORON_DAEMON_TOKEN ?? (await loadOrCreateToken(config.tokenPath))
  const gateway = await startGateway({
    host: config.host,
    port: config.port,
    token,
    resolver,
    activity,
    codexThreads,
    inspector,
    codebaseMemoryGraphUrl: config.codebaseMemoryGraphUrl,
    adapters,
    databaseHealth: () => ontology.health(),
    version: await packageVersion()
  })
  await activity.expireStaleSessions()
  const sessionSweep = setInterval(
    () => void activity.expireStaleSessions().catch(() => {}),
    config.sessionSweepIntervalMs
  )
  sessionSweep.unref()
  return {
    gateway,
    close: async () => {
      clearInterval(sessionSweep)
      await gateway.close()
      await codebaseMemoryGraph.close()
      await pool.end()
    }
  }
}

export async function migrateRuntimeDatabase(env: NodeJS.ProcessEnv = process.env): Promise<void> {
  const pool = createPool(loadDatabaseConfig(env))
  try {
    await migrateDatabase(pool)
  } finally {
    await pool.end()
  }
}

async function packageVersion(): Promise<string> {
  const packageJson = JSON.parse(
    await readFile(resolve(process.cwd(), 'package.json'), 'utf8')
  ) as { version?: unknown }
  return typeof packageJson.version === 'string' ? packageJson.version : '0.0.0'
}
