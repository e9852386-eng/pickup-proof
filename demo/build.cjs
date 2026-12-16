const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const cfg={output:path.resolve('out'),grokHome:path.resolve('empty'),agents:['box'],agentId:'box',scopes:{files:{roots:[path.resolve('cases')]},skills:{roots:[]},memory:{roots:[]},transcripts:{roots:[]}}}
fs.writeFileSync('box.json',JSON.stringify(cfg,null,2))
const old={cue:'F17',locale:'en',actor:'Ivy',line:'Last ferry.',approved:true}
const tests=[
 ['jetty',{},'KEEP','A reorder does not change the take.'],
 ['harbor',{line:'Final ferry.'},'RECORD','Only the English wording changed.'],
 ['lantern',{actor:'Kai'},'RECAST','Words match but the approved performer changed.'],
 ['anchor',{line:'  ',actor:'Kai'},'HOLD','A blank translation takes precedence over a new performer.'],
 ['fogbank',{approved:false,line:'Final ferry.'},'HOLD','Wait for script approval before booking studio time.'],
 ['tidepool',{cue:'F71'},'RECONCILE','Do not infer identity from matching dialogue. Confirm the ID mapping.'],
 ['breakwater',{locale:'fr',line:'Dernier ferry.'},'RECONCILE','Never use an English recording as a French baseline.'],
 ['sailcloth',{line:'Last ferry!'},'REVIEW','Punctuation alone may change delivery. A director must listen.']]
function verdict(a,b){
 if(a.cue!==b.cue||a.locale!==b.locale)return 'RECONCILE'
 if(!b.approved||!b.line.trim())return 'HOLD'
 if(a.actor!==b.actor)return 'RECAST'
 if(a.line===b.line)return 'KEEP'
 return a.line.replace(/[.!?]$/,'')===b.line.replace(/[.!?]$/,'')?'REVIEW':'RECORD'
}
for(const [key,change,want,reason] of tests){
 const next={...old,...change}
 assert.equal(verdict(old,next),want)
 fs.writeFileSync('cases/'+key+'.md',['# '+key+' recording decision','', 'Recorded '+JSON.stringify(old),'Proposed '+JSON.stringify(next),'Decision '+want+'. '+reason,''].join('\n'))
}
assert.deepEqual(fs.readdirSync('cases').sort(),tests.map(t=>t[0]+'.md').sort())
console.log('Eight cases passed')
