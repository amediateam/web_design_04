import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {detailSequence} from '../src/features/journey/react/state-contracts.ts';
const data=JSON.parse(await readFile('src/data/journey.json','utf8'));
test('typed detail sequence includes every recovered screen once in original graph order',()=>{const entries=detailSequence(data);assert.equal(entries.length,23);assert.equal(new Set(entries.map(x=>x.node.id)).size,23);assert.equal(entries.filter(x=>x.depth===0).length,11);assert.equal(entries.filter(x=>x.depth===1).length,12);assert.equal(entries[0].node.id,'welcome');assert.equal(entries[1].node.id,'google-inflight');});
test('component ownership registry accounts for every requested component',async()=>{const rows=JSON.parse(await readFile('recovery/v4/component-migration-registry.json','utf8'));assert.equal(rows.length,15);assert.equal(new Set(rows.map(x=>x.component)).size,15);assert(rows.every(x=>x.owner&&x.delegated));});
