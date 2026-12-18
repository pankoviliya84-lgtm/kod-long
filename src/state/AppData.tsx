import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import bridge from '@vkontakte/vk-bridge';
import {
  AppState,
  emptyState,
  parseState,
  serializeState,
  type HabitWeek,
} from '../lib/store';
import {
  STORAGE_KEY,
  LocalStorageAdapter,


  type BridgeSend,
} from '../lib/storage';
import { todayKey } from '../lib/dates';

export interface AppDataContextValue {
  ready: boolean;
  state: AppState;
  today: string;
  storageMode: 'vk' | 'local';
  storageNotice: string | null;
  saveError: string | null;
  update: (fn: (state: AppState) => AppState) => void;
  replaceState: (state: AppState) => void;
  resolveConflict:(useCloud:boolean)=>void;
  resetAll: () => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

const bridgeSend: BridgeSend = async (method, params) => {
  if (method === 'VKWebAppStorageGet') {
    return bridge.send('VKWebAppStorageGet', params as { keys: string[] });
  }
  if (method === 'VKWebAppStorageSet') {
    return bridge.send('VKWebAppStorageSet', params as { key: string; value: string });
  }
  throw new Error(`Неизвестный метод хранилища: ${method}`);
};

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(emptyState);
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState(todayKey);
  const [storageMode, setStorageMode] = useState<'vk' | 'local'>('local');
  const [storageNotice, setStorageNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const resolveRef=useRef<(useCloud:boolean)=>void>(()=>{});
  const resolveConflict=useCallback((useCloud:boolean)=>resolveRef.current(useCloud),[]);
  const committed = useRef<AppState | null>(null);
  const write = useRef<((s:AppState)=>void) | null>(null);
  useEffect(()=>{
    let closed=false, busy=false, dirty=false, blocked=false;
    let base:string|null=null;
    const vk=bridge.isEmbedded();
    const uid=new URLSearchParams(location.search).get('vk_user_id');
    const key=vk?'kl2_'+(uid||'unknown'):STORAGE_KEY;
    const remoteKey='kod_long_v2';
    const local=(()=>{try{return new LocalStorageAdapter(window.localStorage)}catch{return null}})();
    const send:BridgeSend=async(method,params)=>{
      let timeout:ReturnType<typeof setTimeout>|undefined;
      try{return await Promise.race([bridgeSend(method,params),new Promise<never>((_,reject)=>{timeout=setTimeout(()=>reject(Error('timeout')),5500)})])}
      finally{clearTimeout(timeout)}
    };
    const encode=(s:AppState)=>{
      const week=(w:HabitWeek)=>[w.habitId,w.startDate,w.marks.map(m=>m.slice(5))];
      return JSON.stringify({...s,packed:2,history:s.history.map(week),sleep:s.sleep.map(x=>[x.date,x.bedtime,x.quality]),practices:s.practices.map(x=>[x.date,x.practiceId,x.seconds,+x.completed])})
    };
    const decode=(v:string|null)=>{
      if(!v)return emptyState();
      const obj=JSON.parse(v);
      if(obj.packed===2){
        obj.history=obj.history.map(([habitId,startDate,marks]:[string,string,string[]])=>({habitId,startDate,marks:marks.map(m=>String(+startDate.slice(0,4)+Number(m<startDate.slice(5)))+'-'+m)}));
        obj.sleep=obj.sleep.map(([date,bedtime,quality]:string[])=>({date,bedtime,quality}));
        obj.practices=obj.practices.map(([date,practiceId,seconds,done]:string[])=>({date,practiceId,seconds,completed:Boolean(done)}));
      }
      const result=parseState(obj);if(!result)throw Error('invalid');return result
    };
    async function read(k:string){
      const response=await send('VKWebAppStorageGet',{keys:[k]}) as {keys:{key:string,value:string}[]};
      const found=response.keys.find(x=>x.key===k);
      if(!found && response.keys.length===0)throw Error('empty response');
      if(!found || typeof found.value!=='string')throw Error('missing response');
      return found.value||null
    }
    const cache=async(s:AppState)=>{
      if(!local || (vk&&!uid))return;
      await local.set(key,serializeState(s)).catch(()=>setSaveError('Локальная копия недоступна.'));
    };
    let latest:AppState|null=null;
    let initialized=false;
    const pendingKey=key+'_pending';
    async function restorePending(){
      const pending=uid?await local?.get(pendingKey).catch(()=>null):null;
      if(pending&&!dirty){
        const entry=JSON.parse(pending);base=entry.base;latest=decode(entry.value);dirty=true;
        committed.current=latest;setState(latest)
      }
    }
    async function sync(){
      if(busy||closed||blocked||!vk)return;
      busy=true;
      try{
        const cloud=await read(remoteKey);
        if(closed)return;
        if(!initialized){
          await restorePending();
          if(!cloud && !dirty && committed.current && uid && await local?.get(key).catch(()=>null)){
            latest=committed.current;dirty=true;
          }
          if(!dirty&&!cloud){
            const legacy=await read(STORAGE_KEY).catch(()=>null);
            if(legacy){
              latest=decode(legacy);dirty=true;committed.current=latest;setState(latest);await cache(latest)
            }
          }
        }
        if(dirty && cloud!==base && cloud!==encode(latest!)){
          blocked=true;
          resolveRef.current=(useCloud)=>{
            if(!blocked)return;
            if(useCloud){
              try{
                const chosen=decode(cloud);
                committed.current=chosen;setState(chosen);dirty=false;void cache(chosen);
                if(uid)void local?.remove(pendingKey).catch(()=>{});
              }catch{setSaveError('Записи ВК повреждены. Экспортируйте местные данные и обратитесь в поддержку.');return}
            }
            base=cloud;blocked=false;initialized=true;setSaveError(null);void sync()
          }
          setSaveError('Есть изменения на другом устройстве. Сохраните местные записи через экспорт в профиле. Для выбора версии откройте профиль.');
          setStorageMode('local');return
        }
        if(!dirty && (!initialized||cloud!==base)){
          const value=decode(cloud);base=cloud;committed.current=value;setState(value);await cache(value)
        }
        initialized=true;
        while(dirty && latest && !closed){
          const snapshot:AppState=latest;
          const value=encode(snapshot);
          if(value.length>4096)throw Error('limit');
          const result=await send('VKWebAppStorageSet',{key:remoteKey,value}) as {result:boolean};
          if(!result.result)throw Error('write');
          base=value;
          dirty=latest!==snapshot;
          if(uid && local){
            if(!dirty)await local.remove(key+'_pending').catch(()=>{});
            else await local.set(key+'_pending',JSON.stringify({base,value:encode(latest)})).catch(()=>{});
          }
        }
        setStorageMode('vk');setStorageNotice(null);setSaveError(null)
      }catch{
        setStorageMode('local');setStorageNotice('Связь с хранилищем ВК не установлена. Повторим автоматически. Проверьте статус в профиле.');
        if(!committed.current){
          try{await restorePending()}catch{blocked=true;setSaveError('Ошибка проверки незавершённых изменений. Запись в ВК остановлена.')}
          if(committed.current)return;
          const cached=uid?await local?.get(key).catch(()=>null):null;
          try{committed.current=decode(cached||null)}catch{committed.current=emptyState()}
          setState(committed.current)
        }
      }finally{
        if(!committed.current&&latest){committed.current=latest;setState(latest)}
        busy=false;if(!closed)setReady(true)
      }
    }
    write.current=(s)=>{
      void cache(s);
      if(!vk){if(!local)setSaveError('Браузер запретил сохранение.');return}
      latest=s;dirty=true;
      if(uid)void local?.set(key+'_pending',JSON.stringify({base,value:encode(s)})).catch(()=>setSaveError('Локальная копия недоступна.'));
      void sync()
    };
    if(vk)void sync();
    else{
      (async()=>{
        try{committed.current=decode(await local?.get(key)||null);setState(committed.current)}
        catch{setSaveError('Не удалось прочитать данные браузера.');blocked=true;write.current=null}
        setStorageNotice('Вне ВК записи доступны только в этом браузере.');setReady(true)
      })()
    }
    const refresh=()=>{if(!document.hidden)void sync()};
    const interval=setInterval(refresh,30000);
    window.addEventListener('focus',refresh);window.addEventListener('online',refresh);document.addEventListener('visibilitychange',refresh);
    return ()=>{closed=true;clearInterval(interval);window.removeEventListener('focus',refresh);window.removeEventListener('online',refresh);document.removeEventListener('visibilitychange',refresh)}
  },[]);
  useEffect(()=>{
    if(ready&&committed.current!==state){committed.current=state;write.current?.(state)}
  },[state,ready]);

  useEffect(() => {
    const refresh = () => setToday(todayKey());
    const interval = setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const update = useCallback((fn: (state: AppState) => AppState) => {
    setState((current) => fn(current));
  }, []);

  const replaceState = useCallback((next: AppState) => {
    setState(next);
  }, []);

  const resetAll = useCallback(() => {
    setState(emptyState());
  }, []);

  const value = useMemo<AppDataContextValue>(
    () => ({
      ready,
      state,
      today,
      storageMode,
      storageNotice,
      saveError,
      update,
      replaceState,
      resetAll,resolveConflict,
    }),
    [ready, state, today, storageMode, storageNotice, saveError, update, replaceState, resetAll,resolveConflict],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData должен вызываться внутри AppDataProvider');
  }
  return context;
}
