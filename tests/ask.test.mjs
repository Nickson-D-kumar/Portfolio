import test from 'node:test'
import assert from 'node:assert/strict'
import ask from '../netlify/functions/ask.mjs'

const request = questions => new Request('https://example.com/api/mini-nick', {
  method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({questions})
})

test('validates input, grounds replies and handles provider errors without disclosing secrets', async t => {
  delete process.env.GEMINI_API_KEY
  assert.equal((await ask(request(['Who is Nickson?']))).status,503)
  assert.equal((await ask(request(['x'.repeat(501)]))).status,400)
  assert.equal((await ask(request(Array(5).fill('question')))).status,400)
  process.env.GEMINI_API_KEY = 'mock-key'
  let sent
  const mock = t.mock.method(globalThis,'fetch', async (url, options) => {
    sent = {url, headers:options.headers, body:JSON.parse(options.body)}
    return Response.json({candidates:[{content:{parts:[{thought:true,text:'private'},{text:'Test answer'}]}}]})
  })
  const response = await ask(request(['Who is Nickson?','Where does he study?']))
  assert.deepEqual(await response.json(),{answer:'Test answer'})
  assert.equal(sent.url,'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent')
  assert.equal(sent.headers['x-goog-api-key'],'mock-key')
  assert(!JSON.stringify(sent.body).includes('mock-key'))
  assert.equal(sent.body.contents[0].parts.length,2)
  assert.match(sent.body.systemInstruction.parts[0].text,/7\.87/)
  assert.match(sent.body.systemInstruction.parts[0].text,/SkyGuard/)
  await ask(new Request('https://example.com/api/mini-nick',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({questions:['Skills?'],interview:true})}))
  assert.match(sent.body.systemInstruction.parts[0].text,/Interview mode/)
  const match=job=>ask(new Request('https://example.com/api/mini-nick',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({job})}))
  assert.equal((await match('React and Node.js')).status,200)
  assert.match(sent.body.systemInstruction.parts[0].text,/job description/)
  assert.equal((await match('x'.repeat(4001))).status,400)
  mock.mock.mockImplementation(async()=>new Response('private error',{status:429}))
  const error = await ask(request(['skills']))
  assert.equal(error.status,429)
  assert.deepEqual(await error.json(),{reason:'busy'})
  mock.mock.mockImplementation(async()=>Response.json({error:{details:[{violations:[{quotaId:'GenerateRequestsPerDayPerProjectPerModel-FreeTier'}]}],message:'private'}},{status:429}))
  assert.deepEqual(await (await ask(request(['skills']))).json(),{reason:'quota'})
})
