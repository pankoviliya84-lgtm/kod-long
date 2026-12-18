import {SUPPLEMENTS} from '../data/supplements'
import {PRACTICES} from '../data/practices'
import {describe,expect,it,vi} from 'vitest'
import {renderHook,act,waitFor} from '@testing-library/react'
import {AppDataProvider,useAppData} from '../state/AppData'
import {emptyState} from '../lib/store'
import {STORAGE_KEY} from '../lib/storage'
const mock=vi.hoisted(()=>({send:vi.fn(),mobile:false}))
vi.mock('@vkontakte/vk-bridge',()=>({default:{isEmbedded:()=>true,isWebView:()=>mock.mobile,send:mock.send}}))
function app(){return renderHook(()=>useAppData(),{wrapper:AppDataProvider})}
function setup(){
 const data:Record<string,string>={}
 mock.send.mockReset().mockImplementation(async(method,{keys,key,value})=>{
   if(method==='VKWebAppStorageGet')return {keys:[{key:keys[0],value:data[keys[0]]||''}]}
   data[key]=value;return {result:true}
 })
 return data
}
describe('VK Bridge',()=>{
 it('web iframe ↔ mobile, включая дневники и избранное',async()=>{
 const data=setup();mock.mobile=false;const web=app()
 await waitFor(()=>expect(web.result.current.storageMode).toBe('vk'))
 expect(data.kod_long_v2).toBeUndefined()
 act(()=>web.result.current.update(s=>({...s,moves:['2026-12-18:1'],favorites:['iron'],practices:[{date:'2026-12-18',practiceId:'own-rhythm',seconds:60,completed:true}],history:[{habitId:'walk10',startDate:'2025-12-31',marks:['2026-01-01']}]})))
 await waitFor(()=>expect(data.kod_long_v2).toContain('iron'))
 mock.mobile=true;const phone=app()
 await waitFor(()=>expect(phone.result.current.ready).toBe(true))
 expect(phone.result.current.state).toEqual(web.result.current.state)
 act(()=>phone.result.current.update(s=>({...s,favorites:[],sound:true})))
 await waitFor(()=>expect(data.kod_long_v2).toContain('"sound":true'))
 act(()=>{window.dispatchEvent(new Event('focus'))})
 await waitFor(()=>expect(web.result.current.state.sound).toBe(true))
 expect(web.result.current.state.favorites).toEqual([])
 })
 it('при сбое чтения нет записи пустого состояния',async()=>{
 const data=setup();data.kod_long_v2=JSON.stringify({...emptyState(),favorites:['iron']})
 mock.send.mockRejectedValueOnce(Error('offline'))
 const a=app();await waitFor(()=>expect(a.result.current.ready).toBe(true))
 expect(mock.send).toHaveBeenCalledTimes(1)
 act(()=>{window.dispatchEvent(new Event('online'))})
 await waitFor(()=>expect(a.result.current.state.favorites).toEqual(['iron']))
 })
 it('перенос старых облачных записей и конфликт',async()=>{
 const data=setup();data[STORAGE_KEY]=JSON.stringify({...emptyState(),favorites:['magnesium']})
 const a=app();await waitFor(()=>expect(a.result.current.ready).toBe(true))
 expect(data.kod_long_v2).toContain('magnesium')
 data.kod_long_v2=JSON.stringify({...emptyState(),favorites:['iron']})
 act(()=>a.result.current.update(s=>({...s,animation:false})))
 await waitFor(()=>expect(a.result.current.saveError).toContain('Есть изменения'))
 expect(data.kod_long_v2).toContain('iron')
 act(()=>a.result.current.resolveConflict(true))
 await waitFor(()=>expect(a.result.current.state.favorites).toEqual(['iron']))
 })
})
it('полный журнал помещается в одну запись и читается на втором устройстве',async()=>{
 const data=setup(),a=app();await waitFor(()=>expect(a.result.current.ready).toBe(true))
 const week={habitId:'breathe2' as const,startDate:'2026-01-01',marks:Array.from({length:7},(_,i)=>'2026-01-0'+(i+1))}
 const favorites=SUPPLEMENTS.map(item=>item.slug)
 const full={...emptyState(),history:Array(8).fill(week),currentWeek:week,practices:Array(21).fill({date:'2026-12-01',practiceId:'calm-exhale',seconds:300,completed:true}),sleep:Array(21).fill({date:'2026-12-01',bedtime:'22:30',quality:'mixed'}),moves:Array.from({length:30},(_,i)=>'2026-12-'+String(i+1).padStart(2,'0')+':19'),favorites,recent:favorites.slice(0,7),saved:[...Array.from({length:20},(_,i)=>'move'+i),...PRACTICES.map(item=>item.id)],sound:true,duration:5}
 act(()=>a.result.current.replaceState(full))
 await waitFor(()=>expect(data.kod_long_v2).toBeTruthy())
 expect(data.kod_long_v2.length).toBeLessThanOrEqual(4096)
 const b=app();await waitFor(()=>expect(b.result.current.ready).toBe(true))
 expect(b.result.current.state).toEqual(full)
})
