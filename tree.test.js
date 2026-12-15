import test from 'node:test'
import assert from 'node:assert/strict'
import {build,trace,sample} from './tree.js'
test('search agrees with inclusive linear scan',()=>{
 for(let a=-3;a<=40;a++)for(let b=a;b<=40;b++){
 const f=trace(sample,[a,b],0).at(-1)
 for(const [l,h] of sample) assert.equal(f.colors[[l,h]]===2,l<=b&&h>=a)
 }
})
test('insert, duplicate, delete, max and empty tree',()=>{
 const edit=(t,p,m)=>trace(t,p,m).at(-1).items
 const t=edit(sample,[12,45],1)
 assert.equal(build(t).max,45)
 assert.equal(edit(t,[12,45],1).length,8)
 assert.equal(build(edit(t,[12,45],2)).max,36)
 assert.deepEqual(edit([[1,1]],[1,1],2),[])
 assert.equal(trace([],[-2,1],0).at(-1).msg,'0 overlapping intervals found.')
})
