'use strict';
// Отчёт по датам: HTML собирается здесь, PDF делает системная печать Android.
let rep=null;
const repDays=(from,to)=>{const a=[];for(let d=from;d<=to&&a.length<367;d=shift(d,1))a.push(d);return a};
const repInit=n=>{const to=iso(new Date());rep={from:shift(to,1-n),to,lang:rep?.lang||LANG(),note:rep?.note||'',foods:rep?.foods??true,meds:rep?.meds??true}};
function reportScreen(){
  if(!rep)repInit(14);
  return `<h1>Отчёт</h1>
  <div class="row">${[7,14,30,90].map(n=>`<button style="flex:1" class="${rep.to===iso(new Date())&&rep.from===shift(rep.to,1-n)?'p':''}" onclick="repRead();repInit(${n});render()">${n} дн.</button>`).join('')}</div>
  <div class="card" style="margin-top:10px"><label>С даты</label><input type="date" id="r_from" value="${rep.from}"><label>По дату</label><input type="date" id="r_to" value="${rep.to}">
  <label>Язык отчёта</label><select id="r_lang">${[['ru','Русский'],['et','Eesti'],['en','English']].map(([v,n])=>`<option class="raw" value="${v}" ${rep.lang===v?'selected':''}>${n}</option>`).join('')}</select>
  <label>Имя (необязательно)</label><input id="r_name" value="${esc(S.patient||'')}">
  <label>Комментарий (необязательно)</label><textarea id="r_note" rows="3">${esc(rep.note)}</textarea>
  <label class="row check"><span style="flex:1">Список съеденного по дням</span><input type="checkbox" id="r_foods" ${rep.foods?'checked':''}></label>
  <label class="row check"><span style="flex:1">Лекарства и витамины</span><input type="checkbox" id="r_meds" ${rep.meds?'checked':''}></label></div>
  <button class="p" style="width:100%" onclick="makeReport()">Сохранить PDF</button>
  <div class="m" style="margin-top:8px">На следующем экране нажми «Печать / PDF».</div>`}
function repRead(){if(!$('#r_from'))return;Object.assign(rep,{from:$('#r_from').value,to:$('#r_to').value,lang:$('#r_lang').value,note:$('#r_note').value.trim(),foods:$('#r_foods').checked,meds:$('#r_meds').checked});S.patient=$('#r_name').value.trim();save()}
function makeReport(){
  repRead();const{from,to}=rep;
  if(!from||!to||from>to)return alert('Проверь даты');
  if(repDays(from,to).length>366)return alert('Период не больше года');
  if(!repDays(from,to).some(d=>day(d).food.length||S.weights[d]))return alert('За эти дни нет записей');
  const html=reportHtml(rep),name='report_'+from+'_'+to;
  if(window.Android&&Android.printReport)Android.printReport(html,name);else alert('Доступно только в приложении')}

const RT={
ru:{title:'Дневник питания и веса',patient:'Имя',period:'Период',made:'Составлен',sex:'Пол',m:'мужской',f:'женский',age:'Возраст',height:'Рост',cm:'см',kg:'кг',bmi:'ИМТ',target:'Желаемый вес',norm:'Текущая норма в приложении',kcal:'ккал',p:'Белки',fat:'Жиры',c:'Углеводы',g:'г',summary:'Сводка',logged:'Дней с записями о еде',avg:'В среднем за день (по дням с записями)',share:'доля энергии',weight:'Вес',first:'в начале',last:'в конце',change:'изменение',water:'Вода',l:'л',steps:'Шаги (дни с данными часов)',sport:'Расход на активность (записанный)',other:'Дополнительно (только по продуктам с данными)',coverage:'данные есть у {a} из {b} записей',daily:'По дням',date:'Дата',w:'Вес, кг',st:'Шаги',foods:'Что съедено',food:'Продукт',amount:'Вес, г',meals:['Завтрак','Обед','Ужин','Перекусы'],total:'Итого за день',meds:'Лекарства и витамины',dose:'Дозировка',time:'Приём',taken:'Отмечено',of:'из',note:'Комментарий',disc:'Данные внесены пользователем самостоятельно. Калорийность и состав рассчитаны приблизительно (базы продуктов, этикетки, оценка ИИ по фото или голосу). Отчёт не является медицинским документом.',missing:'— нет данных; суммы могут быть занижены.'},
et:{title:'Toitumis- ja kaalupäevik',patient:'Nimi',period:'Periood',made:'Koostatud',sex:'Sugu',m:'mees',f:'naine',age:'Vanus',height:'Pikkus',cm:'cm',kg:'kg',bmi:'KMI',target:'Soovitud kaal',norm:'Rakenduse praegune päevanorm',kcal:'kcal',p:'Valgud',fat:'Rasvad',c:'Süsivesikud',g:'g',summary:'Kokkuvõte',logged:'Päevi toidu sissekannetega',avg:'Keskmiselt päevas (sissekannetega päevad)',share:'osakaal energiast',weight:'Kaal',first:'alguses',last:'lõpus',change:'muutus',water:'Vesi',l:'l',steps:'Sammud (kella andmetega päevad)',sport:'Liikumise energiakulu (sisestatud)',other:'Täiendavalt (ainult andmetega toiduainete põhjal)',coverage:'andmed on {a} sissekandel {b}-st',daily:'Päevade kaupa',date:'Kuupäev',w:'Kaal, kg',st:'Sammud',foods:'Söödud toit',food:'Toiduaine',amount:'Kogus, g',meals:['Hommikusöök','Lõunasöök','Õhtusöök','Vahepalad'],total:'Päev kokku',meds:'Ravimid ja vitamiinid',dose:'Annus',time:'Sagedus',taken:'Märgitud',of:'/',note:'Kommentaar',disc:'Andmed on sisestanud kasutaja ise. Kalorid ja koostis on ligikaudsed (toiduandmebaasid, pakendiinfo, tehisaru hinnang foto või hääle põhjal). Aruanne ei ole meditsiiniline dokument.',missing:'— andmed puuduvad; summad võivad olla tegelikust väiksemad.'},
en:{title:'Food and weight diary',patient:'Name',period:'Period',made:'Created',sex:'Sex',m:'male',f:'female',age:'Age',height:'Height',cm:'cm',kg:'kg',bmi:'BMI',target:'Target weight',norm:'Current daily target in the app',kcal:'kcal',p:'Protein',fat:'Fat',c:'Carbs',g:'g',summary:'Summary',logged:'Days with food logged',avg:'Daily average (logged days only)',share:'share of energy',weight:'Weight',first:'start',last:'end',change:'change',water:'Water',l:'L',steps:'Steps (days with watch data)',sport:'Activity energy (as logged)',other:'Additional (only foods that have the data)',coverage:'data available for {a} of {b} entries',daily:'Day by day',date:'Date',w:'Weight, kg',st:'Steps',foods:'Food eaten',food:'Food',amount:'Grams',meals:['Breakfast','Lunch','Dinner','Snacks'],total:'Day total',meds:'Medicines and vitamins',dose:'Dose',time:'Schedule',taken:'Ticked',of:'of',note:'Comment',disc:'Data was entered by the user. Calories and nutrients are approximate (food databases, labels, AI estimates from photo or voice). This report is not a medical record.',missing:'— no data; totals may be underestimated.'}};

function reportHtml(o){
  const T=RT[o.lang]||RT.ru,P=S.profile,days=repDays(o.from,o.to),eaten=days.filter(d=>day(d).food.length),all=eaten.flatMap(d=>day(d).food),n=eaten.length;
  const date=d=>d.split('-').reverse().join('.'),f1=v=>(Math.round(v*10)/10).toString(),dash=v=>v==null?'–':v;
  const dict={et:ET,en:ENG}[o.lang],food=name=>dict&&BASE.some(b=>b.n===name)?dict[name]||name:name;
  const t=sum(all),av=k=>n?t[k]/n:0,energy=4*t.p+9*t.f+4*t.c,pct=(v,m)=>energy?Math.round(v*m/energy*100)+'%':'–';
  const weights=days.filter(d=>S.weights[d]).map(d=>[d,S.weights[d]]),w0=weights[0],w1=weights.at(-1),wNow=w1?w1[1]:lastWeight(),g=goals();
  const avgOf=(list)=>list.length?Math.round(list.reduce((a,b)=>a+b,0)/list.length):null;
  const water=avgOf(days.filter(d=>day(d).water).map(d=>day(d).water*250)),steps=avgOf(days.filter(d=>day(d).steps!=null).map(d=>day(d).steps));
  const sport=days.reduce((s,d)=>s+day(d).sport.reduce((a,x)=>a+x.k,0),0);
  const table=(head,rows,cls='')=>`<table class="${cls}"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const kv=rows=>`<table class="kv">${rows.filter(Boolean).map(([k,v])=>`<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table>`;
  const extra=[['Клетчатка',{ru:'Клетчатка',et:'Kiudained',en:'Fibre'}],['Сахара',{ru:'Сахара',et:'Suhkrud',en:'Sugars'}],['Насыщенные жиры',{ru:'Насыщенные жиры',et:'Küllastunud rasvhapped',en:'Saturated fat'}],['Соль',{ru:'Соль',et:'Sool',en:'Salt'}]]
    .map(([key,names])=>{const have=all.filter(e=>e.x&&e.x[key]);if(!have.length)return null;const v=have.reduce((s,e)=>s+e.x[key][0]*e.g/100,0)/n;
      return[names[o.lang],`${f1(v)} ${o.lang==='ru'?esc(have[0].x[key][1]):esc(({'г':'g','мг':'mg','мкг':'µg'})[have[0].x[key][1]]||have[0].x[key][1])} <small>(${T.coverage.replace('{a}',have.length).replace('{b}',all.length)})</small>`]}).filter(Boolean);
  let unknown=false;
  const macro=(e,k)=>{if(e.known?.[k]===false){unknown=true;return'—'}return f1(e[k]*e.g/100)};
  const daily=days.filter(d=>day(d).food.length||S.weights[d]).map(d=>{const x=day(d),s=sum(x.food),has=x.food.length;return[date(d),has?Math.round(s.k):'–',has?f1(s.p):'–',has?f1(s.f):'–',has?f1(s.c):'–',x.water?f1(x.water*.25):'–',dash(x.steps),dash(S.weights[d])]});
  const detail=!o.foods?'':eaten.map(d=>{const x=day(d),s=sum(x.food);let rows='';
    T.meals.forEach((m,i)=>{const items=x.food.filter(e=>e.meal===i);if(!items.length)return;const ms=sum(items);
      rows+=`<tr class="meal"><td>${m}</td><td></td><td>${Math.round(ms.k)}</td><td>${f1(ms.p)}</td><td>${f1(ms.f)}</td><td>${f1(ms.c)}</td></tr>`;
      items.forEach(e=>rows+=`<tr><td>${esc(food(e.n))}</td><td>${Math.round(e.g)}</td><td>${e.known?.k===false?'—':Math.round(e.k*e.g/100)}</td><td>${macro(e,'p')}</td><td>${macro(e,'f')}</td><td>${macro(e,'c')}</td></tr>`)});
    return `<h3>${date(d)}</h3><table class="food"><thead><tr><th>${T.food}</th><th>${T.amount}</th><th>${T.kcal}</th><th>${T.p}</th><th>${T.fat}</th><th>${T.c}</th></tr></thead><tbody>${rows}<tr class="meal"><td>${T.total}</td><td></td><td>${Math.round(s.k)}</td><td>${f1(s.p)}</td><td>${f1(s.f)}</td><td>${f1(s.c)}</td></tr></tbody></table>`}).join('');
  const medList=o.meds?meds():[];
  return `<!doctype html><html lang="${o.lang}"><head><meta charset="utf-8"><style>
@page{size:A4;margin:14mm}body{font:10.5pt sans-serif;color:#111;margin:0}h1{font-size:17pt;margin:0 0 4px}h2{font-size:12.5pt;margin:16px 0 6px;border-bottom:1.5px solid #333;padding-bottom:3px}h3{font-size:10.5pt;margin:10px 0 3px;page-break-after:avoid}
table{width:100%;border-collapse:collapse;font-size:9.5pt}th,td{border:1px solid #bbb;padding:3px 5px;text-align:right}th{background:#eee}td:first-child,th:first-child{text-align:left}tr{page-break-inside:avoid}thead{display:table-header-group}
.kv td{border:0;border-bottom:1px solid #ddd;text-align:left;width:50%}.meal td{font-weight:bold;background:#f6f6f6}.food td:first-child{width:46%}small{color:#555}.disc{margin-top:14px;font-size:8.5pt;color:#444}</style></head><body>
<h1>${T.title}</h1>
${kv([S.patient&&[T.patient,esc(S.patient)],[T.period,date(o.from)+' – '+date(o.to)],[T.made,date(iso(new Date()))],[T.sex,P.sex==='m'?T.m:T.f],[T.age,P.age],[T.height,P.height+' '+T.cm],[T.bmi,(wNow/(P.height/100)**2).toFixed(1)],P.target&&[T.target,P.target+' '+T.kg],[T.norm,`${g.k} ${T.kcal}; ${T.p} ${g.p} ${T.g}, ${T.fat} ${g.f} ${T.g}, ${T.c} ${g.c} ${T.g}`]])}
${o.note?`<h2>${T.note}</h2><div style="white-space:pre-wrap">${esc(o.note)}</div>`:''}
<h2>${T.summary}</h2>
${kv([[T.logged,n+' / '+days.length],w0&&[T.weight,w0===w1?`${w0[1]} ${T.kg} (${date(w0[0])})`:`${T.first} ${w0[1]} ${T.kg} (${date(w0[0])}), ${T.last} ${w1[1]} ${T.kg} (${date(w1[0])}); ${T.change} ${w1[1]-w0[1]>0?'+':''}${f1(w1[1]-w0[1])} ${T.kg}`],water!=null&&[T.water,f1(water/1000)+' '+T.l],steps!=null&&[T.steps,steps],sport&&[T.sport,Math.round(sport/days.length)+' '+T.kcal]])}
${n?`<h3>${T.avg}</h3>`+table(['',T.kcal,T.p+', '+T.g,T.fat+', '+T.g,T.c+', '+T.g],[[T.avg.split(' (')[0],Math.round(av('k')),f1(av('p')),f1(av('f')),f1(av('c'))],[T.share,'100%',pct(t.p,4),pct(t.f,9),pct(t.c,4)]]):''}
${extra.length?`<h3>${T.other}</h3>`+kv(extra):''}
<h2>${T.daily}</h2>${table([T.date,T.kcal,T.p,T.fat,T.c,T.water+', '+T.l,T.st,T.w],daily)}
${medList.length?`<h2>${T.meds}</h2>`+table([T.meds,T.dose,T.time,T.taken],medList.map(m=>{const t=days.filter(d=>(day(d).meds||{})[m.id]);return[esc(m.n),esc(m.dose||''),[medWhen(m,o.lang),esc(m.time||'')].filter(Boolean).join(', ')||DAILY[o.lang],isWeekly(m)?t.map(date).join(', ')||'–':t.length+' '+T.of+' '+days.length]})):''}
${detail?`<h2>${T.foods}</h2>${detail}`:''}
<div class="disc">${T.disc}${unknown?'<br>'+T.missing:''}</div></body></html>`}

for(const[ru,et,en]of [['Отчёт','Aruanne','Report'],['📄 Отчёт (PDF)','📄 Aruanne (PDF)','📄 Report (PDF)'],['7 дн.','7 p.','7 d'],['14 дн.','14 p.','14 d'],['30 дн.','30 p.','30 d'],['90 дн.','90 p.','90 d'],['С даты','Alates','From'],['По дату','Kuni','To'],['Язык отчёта','Aruande keel','Report language'],['Имя (необязательно)','Nimi (valikuline)','Name (optional)'],['Комментарий (необязательно)','Kommentaar (valikuline)','Comment (optional)'],['Как часто','Kui tihti','How often'],['Добавь то, что принимаешь','Lisa, mida võtad','Add what you take'],['Список съеденного по дням','Söödud toit päevade kaupa','List of food by day'],['Сохранить PDF','Salvesta PDF','Save PDF'],['На следующем экране нажми «Печать / PDF».','Vajuta järgmisel ekraanil „Prindi / PDF“.','On the next screen tap “Print / PDF”.'],['Проверь даты','Kontrolli kuupäevi','Check the dates'],['Период не больше года','Periood kuni üks aasta','The period can be one year at most'],['За эти дни нет записей','Nendel päevadel sissekanded puuduvad','No entries for these days'],['Не получилось открыть печать','Printimist ei õnnestunud avada','Could not open printing']]){ET[ru]=et;ENG[ru]=en}
