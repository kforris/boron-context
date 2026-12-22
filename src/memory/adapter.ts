import type { Pool } from 'pg'
import { z } from 'zod'
import type { AdapterSearchInput, ContextAdapter } from '../core/context-adapter.js'
import type { Evidence } from '../core/contracts.js'
import { context, parse, write, type State } from './model.js'
import { read } from './store.js'

// Only an explicitly selected evidence excerpt crosses the PostgreSQL boundary.
// Avoid projecting arbitrary metadata, URIs, sessions or thread bodies.
export async function capture(pool: Pool, s: State, id: string) {
  const project = parse(z.uuid(), s.data.project)
  const key = parse(z.uuid(), id)
  const result = await pool.query<{ excerpt: string; updated_at: Date }>(
    'SELECT excerpt, updated_at FROM evidence WHERE project_id=$1::uuid AND id=$2::uuid',
    [project, key]
  )
  const row = result.rows[0]
  if (!row) throw new Error('Evidence unavailable in this project')
  if (s.data.entries.some((e) => e.id === key)) throw new Error('Already captured')
  return write(
    s,
    key,
    { kind: 'evidence', text: row.excerpt },
    'evidence.' + key,
    false,
    row.updated_at.toISOString()
  )
}

export class MemoryAdapter implements ContextAdapter {
  readonly layer = 'ontology' as const
  readonly name = 'Reviewed project memory'
  readonly supplemental = true
  readonly sourceType = 'ontology' as const
  constructor(private readonly root: string) {}
  async health() {
    return { ok: true, detail: 'Opt-in offline project archive' }
  }
  async search(input: AdapterSearchInput): Promise<Evidence[]> {
    const project = input.projectId
    if (!project || input.purpose === 'policy') return []
    const memory = context(await read(project, this.root))
    return memory.entries
      .sort((a, b) => b.updated.localeCompare(a.updated))
      .slice(0, input.limit)
      .map((e) => ({
        id: 'memory.' + e.id,
        projectId: project,
        layer: this.layer,
        title: 'Historical ' + e.content.kind + ' · ' + e.id,
        uri: 'boron://memory/' + project + '/' + e.id,
        excerpt: memory.policy + ' ' + JSON.stringify(e.content),
        updatedAt: e.updated,
        confidence: 0.6,
        authority: 0.3,
        metadata: {
          source: e.source,
          sourceState: e.sourceState,
          sourceAvailability: e.sourceAvailability,
          executionAuthorized: false
        }
      }))
  }
}
