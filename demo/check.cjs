const cp=require('node:child_process'),fs=require('node:fs'),assert=require('node:assert/strict')
const server=cp.spawn(process.execPath,['../node_modules/@knolo/mcp/bin/knolo-mcp.mjs','--config',require('node:path').resolve('out/knolo-mcp.json')],{stdio:['pipe','pipe','inherit']})
server.on('exit',code=>{clearTimeout(timer);if(code)process.exitCode=code});const timer=setTimeout(()=>{server.kill();process.exitCode=1},15000)
function send(id,method,params){server.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n')}
const cases=fs.readdirSync('cases').map(f=>f.slice(0,-3)).sort()
assert.equal(cases.length,8)
let current=0
function query(){send(2+current,'tools/call',{name:'knolo_search',arguments:{query:cases[current]}})}
send(1,'initialize',{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'pickup-proof',version:'1'}})
require('node:readline').createInterface({input:server.stdout}).on('line',line=>{
 const r=JSON.parse(line)
 if(r.id===1){send(undefined,'notifications/initialized',{});query();return}
 assert.equal(r.id,current+2)
 const key=cases[current],data=JSON.parse(r.result.content[0].text)
 const hit=data.hits[0],source=fs.readFileSync('cases/'+key+'.md','utf8').trim()
 assert.ok(hit.excerpt.includes(source),key)
 assert.match(hit.receiptId,/^qr_[a-f0-9]+$/)
 console.log(key,hit.receiptId)
 if(++current<cases.length){query();return}
 clearTimeout(timer);server.stdin.end()
 const cli=(...args)=>cp.execFileSync(process.execPath,['../node_modules/@knolo/cli/bin/knolo.mjs','receipt',...args],{encoding:'utf8'})
 cli('export',hit.receiptId,'--config','out/knolo-mcp.json','--out','out/proof.json','--redact')
 const verify=cli('verify','out/proof.json','--pack','out/files.v5')
 console.log(verify.slice(0,200))
 fs.writeFileSync('out/verify.txt',verify)
 cli('cite','out/proof.json','--pack','out/files.v5','--out','out/cite.json')
})
