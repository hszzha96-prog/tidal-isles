// Keep the v1 wire format. Never use an unverified local record as a backup.
export const saveKey='tidal-isles.v1',prevKey=saveKey+'.previous',prefKey='tidal-isles.pref.1'

export function readPrefs(store,defaults){
 const pref={...defaults}
 try{
  const obj=JSON.parse(store().getItem(prefKey))
  for(const k of Object.keys(defaults)){
   if(typeof obj?.[k]!==typeof defaults[k])continue
   if(k==='speed'&&![0,1,3].includes(obj[k]))continue
   if(k==='night'&&!['auto','day','night'].includes(obj[k]))continue
   pref[k]=obj[k]
  }
 }catch{}
 return pref
}

export function progressStore(store,restore){
 let expected=null,verified=null,status='',notice=''
 function decode(raw){
  if(raw===null)return null
  try{return restore(JSON.parse(raw))}catch{return null}
 }
 function load(){
  try{
   const storage=store()
   expected=storage.getItem(saveKey)
   const current=decode(expected)
   if(current){verified=expected;return current}
   const previous=storage.getItem(prevKey),backup=decode(previous)
   if(backup){
    verified=previous
    notice='已从上次备份恢复，最近一次操作可能未保留。'
    return backup
   }
   if(expected!==null||previous!==null)status='本机存档无法读取，已保留原记录。当前为临时对局，请导入存档或明确开启新局。'
  }catch{status='浏览器不允许读取进度。请在设置中手动导出存档。'}
  return null
 }
 function commit(obj,replace=false){
  if(status&&!replace)return false
  try{
   const storage=store()
   const changed=storage.getItem(saveKey)!==expected
   if(changed&&!replace){
    status='其他窗口已更新存档。此窗口暂停自动保存，请先导出，再刷新读取最新进度。'
    return false
   }
   const raw=JSON.stringify(obj)
   // A new game or confirmed import is a deliberate replacement.
   // Avoid carrying an unrelated previous game into its recovery slot.
   const backup=replace||changed||verified===null?raw:verified
   storage.setItem(saveKey,raw)
   expected=verified=raw
   status=''
   try{storage.setItem(prevKey,backup);notice=''}
   catch{notice='当前进度已保存，备用存档写入失败。请手动导出。'}
   return true
  }catch{
   status='本机无法自动存档，请在设置中导出进度。'
   return false
  }
 }
 return {load,commit,get status(){return status},get notice(){return notice}}
}
