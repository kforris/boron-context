import { context, type State } from './model.js'

function escape(x: string) {
  return x
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
export function renderReview(state: State) {
  const memory = context(state)
  const cards = memory.entries
    .map((e) => {
      const c = e.content
      if (c.kind === 'deleted') return ''
      const body =
        c.kind === 'task'
          ? '<h2>' +
            escape(c.goal) +
            '</h2><p>' +
            escape(c.progress) +
            '</p><p class="next">Next &nbsp; ' +
            escape(c.next) +
            '</p>' +
            c.questions.map((q) => '<p>' + escape(q) + '</p>').join('') +
            c.actions
              .map(
                (a) =>
                  '<div class="action"><strong>' +
                  escape(a.tool) +
                  '</strong> <code>' +
                  escape(a.result) +
                  '</code> <small>' +
                  escape(a.receipt ?? 'Check original service before proceeding') +
                  '</small></div>'
              )
              .join('')
          : '<p>' + escape(c.text) + '</p>'
      return (
        '<article><div class="top">' +
        escape(c.kind) +
        ' &nbsp; / &nbsp; ' +
        escape(e.id) +
        '</div>' +
        body +
        '<details><summary>Record details</summary><p>Source ' +
        escape(e.source) +
        ' · ' +
        escape(e.updated) +
        ' · Verify at source</p></details></article>'
      )
    })
    .join('')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';base-uri 'none';form-action 'none'">
 <title>Boron · ${escape(memory.project)}</title>
 <style>*{box-sizing:border-box}body{margin:0;background:#f4f5f0;color:#1b322e;font:16px/1.6 system-ui;overflow-wrap:anywhere}main{max-width:820px;margin:auto;padding:6vh 18px}header,.top{font:600 12px monospace;letter-spacing:.1em;text-transform:uppercase;color:#2a6758}header{border-bottom:1px solid #bdcfc6;padding-bottom:18px}h1{font:500 42px Georgia;margin:30px 0 8px}h2{margin:10px 0;font-size:22px}article{border:1px solid #d2ddd7;background:white;border-radius:16px;margin:22px 0;padding:24px}.next{border-left:3px solid #388876;padding:8px 15px;background:#eef6f2}.action{border-top:1px solid #eee;padding:12px 0}code{color:#814912;background:#ffefd9;padding:4px 7px;border-radius:6px}small{display:block}summary{cursor:pointer;color:#42685d}details{margin-top:12px;font-size:14px}</style></head>
 <body><main><header>Boron Context &nbsp; / &nbsp; Private snapshot</header><h1>${escape(memory.project)}</h1>
 <p>${memory.entries.length} reviewed records · Read only. Verify receipts before taking any action.</p>
 ${cards || '<article>No reviewed records in this project.</article>'}</main></body></html>`
}
