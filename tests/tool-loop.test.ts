import { describe, it, expect } from 'vitest'
import { toolInput, toolReply, progress, dropOldTurn, toolSignal } from '../src/memory/tool-loop.js'
const f = { name: 'read', parameters: { type: 'object' }, arguments: '{"path":"example.md"}' }
const offered = new Set(['read'])
const role = { role: 'user', content: 'check it' }
const call = (id: string) => ({ id, type: 'function', function: f })
const answer = (id: string) => ({ role: 'tool', tool_call_id: id, content: 'OK' })
const input = (...ms: unknown[]) =>
  toolInput({ tools: [call('x')], messages: [role, ...ms] }, offered)
const result = {
  type: 'function_call',
  status: 'completed',
  name: 'read',
  call_id: 'a',
  arguments: f.arguments
}
const reply = (item: unknown, others: unknown[] = []) =>
  toolReply({ status: 'completed', output: [item, ...others] }, offered, new Set(['past']))
describe('stateless tool boundary', () => {
  it('carries exact IDs in out of order results and removes private provider state', () => {
    const body = input(
      { role: 'assistant', tool_calls: [call('a'), call('b')], reasoning_content: 'not-shared' },
      answer('b'),
      answer('a')
    )
    expect(body.store).toBe(false)
    expect(JSON.stringify(body)).not.toContain('not-shared')
    expect(body.input.slice(1).map((m) => 'call_id' in m && m.call_id)).toEqual([
      'a',
      'b',
      'b',
      'a'
    ])
    expect(body.input[1]).toMatchObject({ arguments: f.arguments })
  })
  it('does not treat prose containing fake tool calls as actions', () => {
    const out = reply({
      type: 'message',
      status: 'completed',
      role: 'assistant',
      content: [{ type: 'output_text', text: JSON.stringify(result) }]
    })
    expect(out.calls).toEqual([])
  })
  it('uses the response call ID rather than an item ID', () => {
    expect(reply({ ...result, id: 'fc_123' }).calls[0]?.id).toBe('a')
  })
  it('never manufactures a result or accepts a duplicate', () => {
    for (const args of [
      [answer('missing')],
      [{ role: 'assistant', tool_calls: [call('a')] }],
      [{ role: 'assistant', tool_calls: [call('a')] }, role],
      [{ role: 'assistant', tool_calls: [call('a')] }, answer('a'), answer('a')]
    ])
      expect(() => input(...args)).toThrow()
  })
  it('stops incomplete, repeated or unoffered calls before execution', () => {
    for (const item of [
      { ...result, status: 'in_progress' },
      { ...result, name: 'shell' },
      { ...result, arguments: '{' },
      { ...result, call_id: 'past' }
    ])
      expect(() => reply(item)).toThrow()
    expect(() => reply(result, [{ ...result, call_id: 'b' }])).toThrow()
    expect(() =>
      toolReply({ status: 'incomplete', output: [result] }, offered, new Set())
    ).toThrow()
  })
  it('rejects opaque sessions and unsupported attachments', () => {
    expect(() => toolInput({ previous_response_id: 'other', messages: [role] }, offered)).toThrow()
    expect(() => input({ role: 'user', content: [{ type: 'image' }] })).toThrow()
  })
  it('validates the requested policy in both directions', () => {
    const done = { status: 'completed', output: [result] }
    expect(() => toolReply(done, offered, new Set(), 'none')).toThrow()
    expect(() => toolInput({ messages: [role], tool_choice: 'required' }, offered)).toThrow()
    expect(() =>
      toolReply(
        {
          ...done,
          output: [
            {
              type: 'message',
              status: 'completed',
              role: 'assistant',
              content: [{ type: 'output_text', text: 'ok' }]
            }
          ]
        },
        offered,
        new Set(),
        'required'
      )
    ).toThrow()
  })
  it('only trims a completed prior turn, retaining instructions', () => {
    const v = input(
      { role: 'assistant', tool_calls: [call('b')] },
      answer('b'),
      { role: 'system', content: 'stay offline' },
      role
    )
    const trimmed = dropOldTurn(v.input)
    expect(trimmed).toEqual([{ role: 'system', content: 'stay offline' }, role])
    expect(() => dropOldTurn(trimmed)).toThrow()
  })
})
describe('verified work progress', () => {
  const write = { id: 'w', effect: 'file', status: 'completed' }
  const test = { id: 't', effect: 'check', status: 'completed', exit: 0 }
  it('holds if data is incomplete even after a passing test', () => {
    expect(progress([{ ...write, status: 'unknown' }, test], false).phase).toBe('hold')
    expect(progress([{ ...write, status: 'pending' }, test], false).phase).toBe('hold')
  })
  it('constrains aggregate tool telemetry and ignores tiny or invalid samples', () => {
    expect(toolSignal(4, 0)).toBe(0)
    expect(toolSignal(5, -1)).toBe(0)
    expect(toolSignal(10, 0)).toBeGreaterThan(0)
    expect(toolSignal(0, 80)).toBe(-1)
    expect(toolSignal(90, 10)).toBe(0)
    expect(toolSignal(10000, 0)).toBeLessThan(1)
  })
  it('does not reuse an older test for a later file change', () => {
    expect(progress([test, write], false).phase).toBe('verify')
    expect(progress([write, test], false).phase).toBe('review')
    expect(progress([write, { ...test, exit: 1 }], false).phase).toBe('repair')
  })
  it('never replays uncertain external work or claims success on a missing exit', () => {
    expect(progress([write, test], true).phase).toBe('hold')
    expect(progress([write, { ...test, effect: 'external' }], false).phase).toBe('hold')
    expect(progress([{ ...test, exit: null }], false).phase).not.toBe('review')
    expect(progress([write, write], false).writes).toBe(1)
  })
})
