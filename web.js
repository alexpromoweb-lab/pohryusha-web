'use strict';
// Browser version: the same interface the Android shell provides, done with web APIs.
(()=>{
  async function giveFile(text,name){
    const file=new File([text],name,{type:'application/json'});
    try{
      if(navigator.canShare&&navigator.canShare({files:[file]}))await navigator.share({files:[file]});
      else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
      onSaved(true);
    }catch(e){if(e.name!=='AbortError')onSaved(false)}
  }
  // The report is shown over the app in its own style scope and printed from there.
  function showReport(html,name){
    const doc=new DOMParser().parseFromString(html,'text/html'),host=document.createElement('div');host.id='printRoot';
    const css=doc.querySelector('style').textContent.replace(/@page\{[^}]*\}/,'').replace(/\bbody\{/,'.sheet{');
    const root=host.attachShadow({mode:'open'});
    root.innerHTML=`<style>:host{position:fixed;inset:0;z-index:100;overflow:auto;background:#fff;color:#111;padding:env(safe-area-inset-top) 12px 40px}${css}
      .bar{position:sticky;top:0;display:flex;gap:8px;padding:10px 0;background:#fff}.bar button{flex:1;font:600 15px sans-serif;padding:12px;border:1px solid #bbb;border-radius:10px;background:#f4f5fa;color:#111}
      .sheet{overflow-x:auto}@media print{:host{position:static;overflow:visible;padding:0}.bar{display:none}.sheet{overflow:visible}}</style>
      <div class="bar"><button id="print"></button><button id="close"></button></div><div class="sheet">${doc.body.innerHTML}</div>`;
    root.getElementById('print').textContent=tr('Печать / PDF');root.getElementById('close').textContent=tr('Закрыть');
    const old=document.title;document.title=name;
    root.getElementById('print').onclick=()=>window.print();
    root.getElementById('close').onclick=()=>{host.remove();document.title=old};
    document.body.appendChild(host);
  }
  window.Android={
    reminders:()=>{},takeOff:()=>false,
    saveFile:giveFile,
    printReport:showReport,
    share:text=>navigator.share?navigator.share({text}).catch(()=>{}):prompt('',text),
    voice:()=>{const t=prompt(tr('Что съели? Можно продиктовать микрофоном на клавиатуре'));if(t)onVoice(t)},
    health:()=>alert(tr('В веб-версии часы и весы не подключаются. Вес введи вручную.'))
  };
  addEventListener('DOMContentLoaded',()=>{
    for(const[ru,et,en]of[
      ['Что съели? Можно продиктовать микрофоном на клавиатуре','Mida sõid? Võid dikteerida klaviatuuri mikrofoniga','What did you eat? You can dictate with the keyboard microphone'],
      ['В веб-версии часы и весы не подключаются. Вес введи вручную.','Veebiversioonis ei saa kella ja kaalu ühendada. Sisesta kaal käsitsi.','The web version cannot connect watches or scales. Enter your weight by hand.'],
      ['Печать / PDF','Prindi / PDF','Print / PDF'],['Закрыть','Sulge','Close'],['‹ Назад','‹ Tagasi','‹ Back']]){ET[ru]=et;ENG[ru]=en}
    // What only the phone app can do is hidden.
    const style=document.createElement('style');
    style.textContent='[onclick*="remindScreen"],[onclick="syncHealth()"]{display:none!important}@media print{body>*:not(#printRoot){display:none!important}body{padding:0!important;margin:0!important;background:#fff!important}}';
    document.head.appendChild(style);
    const ff=document.createElement('style');ff.textContent=REP_FONT.replace(/body,table\{[^}]*\}$/,'');document.head.appendChild(ff);
    for(const list of Object.values(HELP))for(let i=list.length-1;i>=0;i--)if(/Xiaomi|Напоминани|Meeldetulet|Reminder/i.test(list[i][0]))list.splice(i,1);
    const back=document.createElement('button');back.id='webBack';back.className='p';
    back.style.cssText='position:fixed;left:12px;bottom:calc(74px + env(safe-area-inset-bottom));z-index:20;width:auto;margin:0;box-shadow:0 2px 10px #0005';
    back.onclick=()=>goBack();document.body.appendChild(back);
    const draw=render;
    render=function(){draw.apply(this,arguments);back.textContent=tr('‹ Назад');back.style.display=stack.length?'':'none'};
    render();
  });
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
