import test from 'node:test'
import assert from 'node:assert/strict'
import ask from '../netlify/functions/ask.mjs'

const request = questions => new Request('https://example.com/api/mini-nick', {
  method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({questions})
})

test('validates input, grounds replies and handles provider errors without disclosing secrets', async t => {
  delete process.env.OPENAI_API_KEY
  assert.equal((await ask(request(['Who is Nickson?']))).status,503)
  assert.equal((await ask(request(['x'.repeat(501)]))).status,400)
  assert.equal((await ask(request(Array(5).fill('question')))).status,400)
  process.env.OPENAI_API_KEY = 'mock-key'
  let sent
  const mock = t.mock.method(globalThis,'fetch', async (url, options) => {
    sent = {url, headers:options.headers, body:JSON.parse(options.body)}
    return Response.json({output:[{type:'reasoning'},{type:'message',content:[{type:'output_text',text:'Test answer'}]}]})
  })
  const response = await ask(request(['Who is Nickson?','Where does he study?']))
  assert.deepEqual(await response.json(),{answer:'Test answer'})
  assert.equal(sent.url,'https://api.openai.com/v1/responses')
  assert.equal(sent.headers.Authorization,'Bearer mock-key')
  assert.equal(sent.body.store,false)
  assert.equal(sent.body.input.length,2)
  assert.match(sent.body.instructions,/7\.87/)
  assert.match(sent.body.instructions,/SkyGuard/)
  mock.mock.mockImplementation(async()=>new Response('private error',{status:429}))
  const error = await ask(request(['skills']))
  assert.equal(error.status,429)
  assert.deepEqual(await error.json(),{reason:'busy'})
  mock.mock.mockImplementation(async()=>Response.json({error:{code:'insufficient_quota',message:'private'}},{status:429}))
  assert.deepEqual(await (await ask(request(['skills']))).json(),{reason:'quota'})
})
