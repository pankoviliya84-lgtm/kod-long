import {it,expect} from 'vitest'
import {PRACTICES} from '../data/practices'
import {research} from '../data/research'
import {SUPPLEMENTS} from '../data/supplements'
import {groups,additional,motion,zones} from '../data/training'
import {emptyState,parseState} from '../lib/store'
it('для каждой карточки есть материал и ссылка',()=>{
 expect(new Set(SUPPLEMENTS.map(c=>c.slug)).size).toBe(16)
 for(const c of SUPPLEMENTS){
  expect(c.whatIsNotProven.length).toBeGreaterThan(20)
  expect(research[c.slug][6]).toMatch(/^(https:|[0-9]+)/)
  for(const entry of research[c.slug].slice(2,6)) expect(String(entry).length).toBeGreaterThan(40)
 }
})
it('у каждого нового движения есть три кадра и три подсказки',()=>{
 expect(groups.length).toBe(20);expect(additional.length).toBe(16)
 additional.forEach((x,i)=>{expect(x.steps.length).toBe(3);expect(motion[i].length).toBe(3);expect(zones[i].length).toBe(3)})
})
it('сохраняет новые практики и все упражнения',()=>{
 expect(PRACTICES.length).toBe(8)
 const state={...emptyState(),moves:groups.map((_,i)=>'2026-12-18:'+i),practices:PRACTICES.map(x=>({date:'2026-12-18',practiceId:x.id,seconds:60,completed:true}))}
 expect(parseState(state)).toEqual(state)
})
