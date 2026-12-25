const $=id=>document.getElementById(id), post=d=>window.webkit.messageHandlers.hall.postMessage(d)
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const pages=['研读','百宝阁','殿内陈设','治学录','存档'],activities={read:'阅读',listen:'听辨',think:'思考',write:'写作',check:'核查',discuss:'讨论',other:'其他'}
const pad=t=>String(t).padStart(2,'0'), clock=t=>[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(pad).join(':'),short=t=>t<60?t+' 秒':(t>=3600?Math.floor(t/3600)+' 小时 ':'')+Math.floor(t/60%60)+' 分'+(t%60?' '+t%60+' 秒':'')
const date=t=>new Date(t*1000).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}),uuid=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)
let S,tab='研读',filter='全部',book='题记',activity='read',photo='garden',base=0,toastId,busy=false,after,waitGrowth,version,editing=false
function toast(t){$('msg').textContent=t;clearTimeout(toastId);toastId=setTimeout(()=>$('msg').textContent='',4200)}
const btn=(label,f,c='line')=>'<button type="button" class="'+c+'" onclick="'+esc(f)+'">'+esc(label)+'</button>'
const art=(c,v=1,i=7)=>'<div class="art"><img alt="" style="opacity:'+(.34+i*.094)+'" src="museum/'+c+'.png"></div>'
function closeDialog(){viewerStop?.();if($('modal').open)$('modal').close();editing=false;if(waitGrowth)setTimeout(()=>{if(waitGrowth&&!editing)post({cmd:'refresh'})},0)}
function ask(title,body,done,ok='保存',no=()=>{}){
 closeDialog();editing=true;version=S?.rev;$('mt').textContent=title;$('fields').innerHTML=body;$('err').textContent='';$('ok').textContent=ok
 const cancel=()=>{closeDialog();no()}
 $('cancel').onclick=cancel;$('modal').oncancel=e=>{e.preventDefault();cancel()}
 $('form').onsubmit=e=>{e.preventDefault();try{done(Object.fromEntries(new FormData(e.target)))}catch(ex){$('err').textContent=ex.message}}
 $('modal').showModal()
}
function saveWenhua(actions,cb){
 if(busy)return
 if(editing&&version!==S.rev){$('err').textContent='记录刚刚有更新，请重新打开确认。';return}
 busy=true;after=cb
 post({cmd:'apply',request:{op:uuid(),project_id:S.project_id,expected_rev:S.rev,actions:Array.isArray(actions)?actions:[actions]}})
}
function receive(r){
 if(r.error){busy=false;after=null;let msg=({OVERLAP:'这段时间和已有记录重叠，请调整。',INVALID_TIME:'请检查起止时间与有效时长。',STALE:'记录有更新，请重新选择。',NEED_REVIEW:'请核对已有记录。',ALREADY_SETTLED:'这段已结算。'})[r.error]||r.error
 if($('modal').open)$('err').textContent=msg;else toast(msg);if(r.error==='STALE')post({cmd:'refresh'});return}
 if(r.fault){$('page').innerHTML='<h2>需要检查本机存档</h2><p>'+esc(r.fault)+'</p>'+backups(r.backups);if(!r.preview)return}
 if(r.state){
  const previous=S?.project_id===r.state.project_id?S:null
  let update=r.login||!S||S.rev!==r.state.rev||S.project_id!==r.state.project_id
  S=r.state;base=performance.now()
  if(r.ok){closeDialog();busy=false;let next=after;after=null;if(next)next()}
  if(update||r.ok||r.state.warning||tab==='存档')render()
  if(!S.quiet){
   const gains=[]
   if(previous&&S.xp>previous.xp){
    gains.push('经验 +'+(S.xp-previous.xp))
    if(rank(S.xp)>rank(previous.xp))gains.push('晋升为'+titles[rank(S.xp)])
   }
   if(r.login)gains.push('今日到殿 · 金子 +1 锭')
   else if(previous&&S.gold>previous.gold)gains.push('专注所得 · 金子 +'+(S.gold-previous.gold)+' 锭')
   if(r.reward?.length)gains.push('已入藏 · '+r.reward.slice(0,3).map(i=>items[displayCode({item:i.split('/')[0],variant:+i.split('/')[1]||1})][0]).join('、')+(r.reward.length>3?' 等 '+r.reward.length+' 件':''))
   if(gains.length)toast(gains.join('　'))
  }
  if(r.idle_pause)toast('10 分钟没有收到续时信号，已自动暂停。时间已保留，等你确认。')
  if(r.review){go(({span:'治学录',note:'治学录',question:'治学录',display:'殿内陈设',backup:'存档'})[r.review.target]);if(tab==='治学录'){book={span:'时间',note:'题记',question:'书签'}[r.review.target];render()}if(r.review.id)$(r.review.id)?.scrollIntoView({block:'center'})}
  if(r.growth)waitGrowth=r.growth
  if(waitGrowth&&!editing){let a=waitGrowth;waitGrowth=null
   const reply=allow=>{closeDialog();post({cmd:'growth',allow})}
   ask('把这次选择留下吗？','<p>'+esc(a.fact)+'</p><p>'+esc(a.value_text)+'</p><small>只在你确认后写入成长题记。</small>',()=>reply(true),'确认记录',()=>reply(false))}
 }
 if(r.preview)ask('核对恢复内容','<p>'+esc(r.name)+'</p>累计 '+short(r.preview.seconds)+' · '+r.preview.count+' 件时间藏品<p>恢复会替换当前记录，系统会先备份原档。'+(S&&S.project_id!==r.preview.project?'项目标识不同，请确认来源。':'')+'</p>',()=>{closeDialog();post({cmd:'restore',name:r.name})},'备份当前并恢复')
}
function go(t){tab=t;render();window.scrollTo(0,0)}
function render(){
 if(!S)return
 stopScene()
 $('nav').innerHTML=pages.map(t=>btn(t,"go('"+t+"')",t===tab?'active':'')).join('')
 $('page').innerHTML=(S.warning?'<p class="danger">'+esc(S.warning)+'</p>':'')+({'研读':home,'官阶':ledger,'治学录':journal,'百宝阁':library,'殿内陈设':room,'存档':settings}[tab])()
 tick()
 if(tab==='殿内陈设')loadScene()
}
function elapsed(){return S.running?S.running.elapsed+Math.floor((performance.now()-base)/1000):0}
function tick(){
 if(!S)return
 let t=elapsed(),pend=S.time.filter(x=>x.state==='pending').reduce((n,x)=>n+x.end_s-x.start_s,0)
 $('stamp').textContent=S.running?'● '+clock(t):'今日 · '+short(S.today)
 if(!$('clock'))return
 $('clock').textContent=clock(t)
 if(!$('making'))return
 let total=S.seconds+pend+t,n=Math.floor(total/1800),u=total%1800,c='T'+(1+n%90),v=1+Math.floor(n/90),phase=[60,300,600,900,1200,1500].filter(z=>u>=z).length+1
 let stage=[0,1,2,3,4,5,6,6.6][phase]
 if($('making').dataset.step!==n+'-'+phase){$('making').innerHTML=art(c,v,stage);$('making').dataset.step=n+'-'+phase}
 $('piece').textContent=items[c][0]+' · '+catalog[c].house
 $('done').style.width=((S.completed===n?S.remainder:0)/18)+'%'
 $('draft').style.width=((u-(S.completed===n?S.remainder:0))/18)+'%'
 $('progressText').textContent=short(u)+' / 30 分钟'+(pend+t?'　含待确认 '+short(pend+t):'')
}
setInterval(tick,1000)
const titles=['广业堂监生','修道堂监生','率性堂监生','学录','学正','助教','国子博士','国子司业','国子祭酒','帝师']
const threshold=i=>25*i*(i+3)/2, rank=xp=>titles.filter((_,i)=>xp>=threshold(i)).length-1
const ingot=`<svg width="35" height="30" viewBox="0 0 46 36" aria-hidden="true">
 <defs><linearGradient id="goldFace" x2="0" y2="1"><stop stop-color="#ffed9c"/><stop offset=".5" stop-color="#f6bd47"/><stop offset="1" stop-color="#c7791b"/></linearGradient></defs>
 <path d="M2 9Q23 16 44 9L38 23Q35 32 23 32T8 23Z" fill="url(#goldFace)" stroke="#ad651d"/>
 <path d="M2 9Q6 5 14 10Q23 14 32 10Q40 5 44 9Q39 22 23 22T2 9Z" fill="#d18521" stroke="#f9da78" stroke-width="2"/>
 <path d="M11 16C12 0 34 0 35 16Q23 22 11 16Z" fill="url(#goldFace)" stroke="#c98521"/>
 <path d="M16 11Q18 8 22 8M13 24Q16 27 21 27" fill="none" stroke="#fff4b7" stroke-width="2" stroke-linecap="round"/>
</svg>`
function rankBar(detail=false){
 const i=rank(S.xp),next=titles[i+1],need=threshold(i+1)-threshold(i),got=S.xp-threshold(i)
 return `<button class="rankBar" onclick="go('${detail?'研读':'官阶'}')">
 <span class="insignia serif">第${'一二三四五六七八九十'[i]}阶</span><strong class="serif">${titles[i]}</strong>
 <span class="xp"><span class="spread"><span>经验　${next?got+' / '+need:S.xp+' · 已满阶'}</span><span>${next?'距'+next+'还差 '+(need-got)+' 点':'学为人师'}</span></span><span class="progress"><i style="width:${next?got/need*100:100}%"></i></span></span>
 <span class="treasury">${ingot}金子 <b>${S.gold}</b> 锭</span><span class="ledgerLink">${detail?'返回研读':'官阶簿'} ›</span></button>`
}
function ledger(){
 const i=rank(S.xp)
 return rankBar(true)+`<div class="grid ledger">
 <div class="panel"><div class="spread"><h2>国子监官阶簿</h2><span class="success">累计 ${S.xp} 点经验</span></div>
 <table><thead><tr><th>等阶</th><th>称谓</th><th>升至此阶</th><th>累计经验</th></tr></thead><tbody>
 ${titles.map((title,j)=>`<tr class="${j===i?'current':''}"><td>${j+1}</td><td>${title}${j===i?'　<small>当前</small>':''}</td><td>${j?'+'+(threshold(j)-threshold(j-1)):'入学'}</td><td>${threshold(j)}</td></tr>`).join('')}
 </tbody></table><small>取材于《明史·选举志》《明史·职官志》。前三阶为监生升堂，帝师为荣誉称号，晋阶次序为文华殿设定。</small></div>
 <div><div class="panel"><h3>金库</h3><p class="spread">每日到殿 <strong>${S.visits} 锭</strong></p><p class="spread">专注所得 <strong>${Math.floor(S.seconds/3600)} 锭</strong></p>
 <div class="progress"><i style="width:${S.seconds%3600/36}%"></i></div><p class="success">距下一锭还差 ${short(3600-S.seconds%3600)}</p>
 <small>按本机日期，每天首次进入文华殿得一锭。已确认的专注时间跨天累计，每满一小时再得一锭。修正时间后，金子随之重算。</small></div>
 <div class="panel"><h3>如何积累经验</h3><p>ChatGPT 每代记一个完成的独立小任务，得 1 点经验。同一问题反复推敲，只计一次。</p><p>在治学录里可以查看明细。只有有效的代记计入经验，修订措辞不会重复得分。</p><small>手写题记和每半小时的研读藏品沿用原有规则。旧版已获得的藏品保留。</small></div></div></div>`
}
function home(){
 let r=S.running
 return rankBar()+'<div class="grid"><div class="hero"><img src="'+photo+'.png"><div class="plate">'+Object.entries({garden:'春庭',study:'书案',bloom:'海棠',beam:'檐下'}).map(([k,l])=>btn(l,"photo='"+k+"';render()",photo===k?'active':'')).join('')+btn('入殿 →',"go('殿内陈设')",'text')+'</div></div><div class="timer"><div class="spread"><small>'+(r?'正在'+activities[r.activity]:'今日研读')+'</small><small>已确认 '+short(S.today)+'</small></div><div id="clock" class="clock"></div><div>'+(r?'<p>'+(r.chat_timer?'聊天计时中 · 10 分钟无续时信号自动暂停':'读、听、思考，都算这段投入。')+'</p>':'<div class="types">'+Object.entries(activities).map(([k,l])=>btn(l,"activity='"+k+"';render()",k===activity?'chosen':'')).join('')+'</div>')+'</div><div class="actions">'+(r?btn('暂停',"saveWenhua({action:'pause',span_id:S.running.id})")+btn('收工结算','endSession()','start'):btn(S.pending?'继续研读':'开始研读',"saveWenhua({action:'start',activity})",'start')+btn('补记','manual()'))+'</div>'+(S.pending?btn(S.pending+' 段待确认 · 查看','settle()',''):'')+'</div></div>'+
 '<div class="grid"><div class="panel craft">'+(S.show_progress?'<div id="making"></div><div><div class="kicker">工坊　·　制作预览</div><h3 id="piece"></h3><div class="progress"><i id="done"></i><b id="draft"></b></div><small id="progressText"></small><p class="muted">分次投入也保留进度。收工后按确认时间入藏。</p></div>':'<div><h3>安静研读</h3><p>制作进度已隐藏。暂停后随时可以接着做。</p></div>')+'</div><div class="panel"><div class="spread"><div class="kicker">上次的书签</div>'+btn('编辑','bookmark()','text')+'</div><p>'+esc(S.next_step||'想停下时，可以给下次的自己留一句话。')+'</p><div class="spread"><small>'+S.open_count+' 条待查</small>'+btn('记下一件事','record()','primary')+'</div></div></div>'+
 '<div class="spread"><span class="muted">本机存档　·　累计 '+short(S.seconds)+'　·　'+(S.quiet?'安静模式':'已开启入藏提示')+'</span>'+btn('联动与存档',"go('存档')",'text')+'</div>'
}
const opt=(o,a)=>Object.entries(o).map(([k,l])=>'<option value="'+esc(k)+'" '+(a===k?'selected':'')+'>'+esc(l)+'</option>').join('')
function manual(){
 let d=new Date(Date.now()-new Date().getTimezoneOffset()*60000)
 const field=(k,t)=>'<label>'+t+'<input name="'+k+'" type="datetime-local" step="1" required value="'+new Date(+d-(k==='l'?1800000:0)).toISOString().slice(0,19)+'"></label>'
 ask('补记一次投入','<label>内容<select name="a">'+opt(activities,activity)+'</select></label>'+field('l','开始')+field('h','结束')+deduct,f=>saveWenhua({action:'backfill',activity:f.a,start_s:+new Date(f.l)/1000,end_s:+new Date(f.h)/1000,used_s:(new Date(f.h)-new Date(f.l))/1000-Math.round(f.d*60)}),'确认有效时间')
}
const deduct='<label>扣除离开的分钟数<input type="number" min="0" step="any" name="d" value="0" required></label>'
function endSession(){if(!S)return;if(S.running){let id=S.running.id;saveWenhua({action:'finish',span_id:id},()=>S.time.some(x=>x.id===id)&&settle(id))}else if(S.pending)settle()}
function settle(id){
 const rows=S.time.filter(r=>r.state==='pending')
 ask('确认这段投入',rows.map(r=>'<label><input type="checkbox" name="ids" value="'+r.id+'" '+(id===r.id?'checked':'')+'> '+date(r.start_s)+' · '+activities[r.activity]+' · '+short(r.end_s-r.start_s)+'</label>').join('')+deduct+'<small>只选择实际投入的时段。若有多段，先从最新一段扣除。取消后仍可稍后确认。</small>',f=>{
 let span_ids=new FormData($('form')).getAll('ids');if(!span_ids.length)throw Error('请勾选要确认的时段')
 saveWenhua({action:'confirm',span_ids,deduct_s:Math.round(f.d*60)})},'确认入账')
}
function adjust(i){
 let r=S.time[i];ask('修正时间','<p>这段最长 '+short(r.end_s-r.start_s)+'。改为 0 会作废该段。专注金子会按修正后的总时长重算。已赠藏品保留，重复跨过同一门槛不会再发一次。</p><label>实际投入秒数<input name="u" type="number" min="0" max="'+(r.end_s-r.start_s)+'" value="'+(r.used_s??r.end_s-r.start_s)+'" required></label>',f=>saveWenhua({action:'adjust',id:r.id,used_s:+f.u}),'确认更正')
}
function bookmark(){
 ask('下一次从这里开始','<label>书签<input maxlength="120" name="step" value="'+esc(S.next_step)+'"></label><label>待核查的问题，每行一条<textarea name="q" rows="3"></textarea></label>',f=>saveWenhua({action:'bookmark',next_step:f.step.trim(),add:f.q.split('\n').map(x=>x.trim()).filter(Boolean)}))
}
const statusLabel={valid:'当时已确认',revisit:'待复核',superseded:'已被修订'}
function record(i){
 let n=S.notes[i],options=Object.fromEntries(Object.entries(items).filter(([c])=>!c.startsWith('W')&&!c.startsWith('T')&&(S.growth_enabled||!c.startsWith('G'))).map(([c,t])=>[c,group[c[0]]+' · '+t[2]]))
 ask(n?'修订题记':'记下一件事',n?'<label>当前状态<select name="status">'+opt(statusLabel,n.status)+'</select></label>':'<label>值得记下的选择<select name="code">'+opt(options)+'</select></label>','')
 $('fields').innerHTML+='<label>做过的事情<textarea name="fact" required maxlength="100">'+esc(n?.fact||'')+'</textarea></label><label>这件事对你有什么意义？<textarea required name="value" maxlength="100">'+esc(n?.value_text||'')+'</textarea></label><small>只写想留下的部分。成长题记仅在你选择保存后记录。</small>'
 $('ok').textContent='确认保存'
 $('form').onsubmit=e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.target));saveWenhua({...n?{action:'revise',id:n.id,status:f.status}:{action:'record',code:f.code,fact_key:uuid(),origin:'user'},fact:f.fact.trim(),value_text:f.value.trim()})}
}
function removeEntry(id){
 ask('删除这条记录？','<p>删除有效的代记会扣回相应经验。若藏品仅由此题记解锁，也会一并收起。已导出存档及 ChatGPT 中的消息不受影响。</p><label><input type="checkbox" name="clear"> 同时清空下一步书签</label><small>如要清除旧备份，请在存档页选择清理。</small>',f=>saveWenhua({action:'delete',id,clear_step:!!f.clear}),'确认删除')
}
function noteLabel(n){
 if(n.award==='item')return statusLabel[n.status]
 return 'ChatGPT 代记'+(n.status==='valid'?' · 经验 +1':' · '+statusLabel[n.status])
}
function journal(){
 let tabs=['题记','时间','书签']
 return '<div class="spread title"><h2>治学录</h2><div>'+btn('补记时间','manual()')+' '+btn('记下题记','record()','primary')+'</div></div><div class="tags">'+tabs.map(t=>btn(t,"book='"+t+"';render()",book===t?'active':'')).join('')+'</div>'+
 (book==='题记'?S.notes.map((n,i)=>'<div class="list" id="'+n.id+'"><div class="spread"><strong>'+(n.award==='xp'?'':items[n.code][0]+' · ')+items[n.code][2]+'</strong><small>'+date(n.created_s)+'　'+noteLabel(n)+'</small></div><p>'+esc(n.fact)+'</p><p class="success">'+esc(n.value_text)+'</p>'+btn('修订','record('+i+')','text')+btn('删除',"removeEntry('"+n.id+"')",'danger')+'</div>').join('')||'<div class="panel">在已连接的聊天里说「启动文华殿」，ChatGPT 就可以在这里替你记下研究过程和成果。</div>':
 book==='时间'?'<div class="spread"><p>累计已确认 '+short(S.seconds)+'</p>'+(S.pending?btn('合并确认','settle()','primary'):'')+'</div>'+S.time.map((r,i)=>'<div id="'+r.id+'" class="list spread"><strong>'+activities[r.activity]+' · '+date(r.start_s)+'</strong><small>'+({running:'计时中',pending:'待确认',confirmed:'已确认'})[r.state]+'　'+short(r.used_s??r.end_s-r.start_s)+'</small><div>'+(r.state==='pending'?btn('确认',"settle('"+r.id+"')",'primary'):'')+(r.state!=='running'?btn('修正','adjust('+i+')','text'):'')+'</div></div>').join(''):
 '<div class="panel"><h3>下一步</h3><p>'+esc(S.next_step||'尚未留下书签')+'</p>'+btn('编辑书签或添加问题','bookmark()')+'</div>'+S.questions.map(q=>'<div id="'+q.id+'" class="list spread"><p>'+esc(q.body)+'</p><div>'+btn('已解决',"saveWenhua({action:'bookmark',resolve:['"+q.id+"']})",'text')+btn('删除',"removeEntry('"+q.id+"')",'danger')+'</div></div>').join(''))
}
let region='中国',query='',shelf=0
function owned(c){
 let b=baseCode(c)
 return b[0]==='T'?S.collection.filter(t=>(t.n-1)%90+1===+b.slice(1)).map(t=>({v:Math.ceil(t.n/6),text:date(t.granted_s)+' · 认真投入满第 '+t.n+' 个半小时'})):S.notes.filter(n=>n.code===b&&n.award!=='xp').map(n=>({v:1,text:date(n.created_s)+' · '+noteLabel(n)+'　'+n.fact+'　'+n.value_text}))
}
function inspect(c){
 let a=items[c],d=catalog[c],rows=owned(c),old=S.display.find(r=>r.slot===a[3]),cat=baseCode(c)[0],foreign=c[0]==='W'
 let what=rows.length?'已入藏 · '+group[cat]:'解锁条件 · '+('QR'.includes(cat)?'手写题记 · ':'')+a[2]
 let source='<a href="'+esc(d.url)+'">查看出处 ↗</a>'
 ask(a[0],'<div id="viewbox"><div><div id="turntable"><img src="museum/'+c+'.png" alt=""></div><small id="viewerTip">拖动旋转　·　滚动缩放</small></div><div><div class="kicker">'+d.place+'</div><h3>'+d.age+'</h3><p>'+d.house+'</p><p>'+d.detail+'</p>'+source+'<p class="success">'+what+'</p><small>'+a[1]+'　·　'+(old?'当前是'+items[displayCode(old)][0]:'空位')+'</small><p><small>据馆藏资料制作的三维示意，展陈比例有调整。'+(foreign?'中外馆共用解锁进度。':'')+'</small></p></div></div>'+rows.map(t=>'<p class="list">'+esc(t.text)+'</p>').join(''),()=>{
  if(!rows.length)return closeDialog()
  saveWenhua({action:'place',slot:a[3],item:foreign?c:keyFor(c),variant:foreign?1:rows[0].v},()=>{view=a[3];tab='殿内陈设';window.scrollTo(0,0)})
 },rows.length?'摆到'+a[1]:'知道了')
 startViewer(c)
}
function selectGallery(k){
 region=k;query='';shelf=0;filter='全部';render()
}
function galleryPage(n){
 shelf=n;$('exhibits').innerHTML=galleryCards();window.scrollTo(0,0)
}
function galleryCards(){
 const list=Object.keys(catalog).filter(c=>(region==='世界')===(c[0]==='W')&&(filter==='全部'||(filter==='已入藏'?owned(c).length:filter===baseCode(c)[0]))&&[catalog[c].name,catalog[c].house,catalog[c].age,catalog[c].place].join('').includes(query.trim()))
 let max=Math.ceil(list.length/12)
 shelf=Math.min(shelf,Math.max(0,max-1))
 if(!list.length)return '<div class="panel">这里暂时没有匹配的藏品。'+btn('查看全部',"selectGallery(region)",'text')+'</div>'
 const pager=max>1?'<div class="actions pager">'+Array.from({length:max},(_,i)=>btn(String(i+1),'galleryPage('+i+')',shelf===i?'primary':'')).join('')+'</div>':''
 return '<div class="spread"><small>共 '+list.length+' 件　·　点选任一件可旋转细看</small>'+pager+'</div><div class="cards">'+list.slice(shelf*12,shelf*12+12).map(c=>{
  let d=catalog[c],has=owned(c).length,where=S.display.some(a=>displayCode(a)===c)
  return '<button type="button" class="exhibit" onclick="inspect(\''+c+'\')">'+art(c)+'<span class="caption"><small>'+(region==='世界'?d.place:d.house)+'</small><strong class="serif">'+d.name+'</strong><small>'+d.age+'</small><span class="'+(has?'success':'muted')+'">'+(where?'已摆放 · '+items[c][1]:has?'已入藏 · 可摆放':('QR'.includes(baseCode(c)[0])?'手写题记 · ':'')+items[c][2])+'</span></span></button>'
 }).join('')+'</div>'+pager
}
function library(){
 return '<div class="spread title"><div class="actions"><h2>百宝阁</h2>'+['中国','世界'].map((r,i)=>btn(r+'　'+(i?16:100),"selectGallery('"+r+"')",r===region?'primary':'line')).join('')+'</div><input type="search" id="find" value="'+esc(query)+'" placeholder="搜索器名、年代、馆名或地区" oninput="query=this.value;shelf=0;$(\'exhibits\').innerHTML=galleryCards()"></div><div class="tags">'+['全部','已入藏','T','Q','R','G'].map(k=>btn(group[k]||k,"filter='"+k+"';shelf=0;render()",k===filter?'active':'')).join('')+'</div><div id="exhibits">'+galleryCards()+'</div>'
}
function change(k){
 let found=Object.keys(items).filter(c=>items[c][3]===k&&owned(c).length)
 if(!found.length)return toast('这里还没有可摆放的藏品，可以先在百宝阁里欣赏。')
 ask('布置'+slots[k],found.map(c=>'<div class="spread option">'+art(c)+'<div><h3>'+items[c][0]+'</h3><small>'+catalog[c].house+'</small></div>'+btn('选择',"inspect('"+c+"')")+'</div>').join(''),closeDialog,'返回')
}
function room(){
 return '<div class="spread title"><h2>殿内陈设</h2><div class="actions">'+['room','study','garden'].map((k,i)=>btn(['殿内','书案','月台'][i],"setView('"+k+"')")).join('')+'</div></div><div id="stage"></div><small id="sceneInfo">正在布置文华殿…</small><div class="set">'+Object.entries(slots).map(([k,l])=>{
  let a=S.display.find(i=>i.slot===k),c=a&&displayCode(a)
  return '<div class="item"><div class="spread"><strong>'+l+'</strong>'+btn('近看',"setView('"+k+"')",'text')+'</div>'+(c?btn(items[c][0],"inspect('"+c+"')",'inspect'):'<p class="muted">留白</p>')+btn(a?'替换':'选藏品',"change('"+k+"')")+(a?btn('收起',"saveWenhua({action:'place',slot:'"+k+"'})",'text'):'')+'</div>'}).join('')+'</div>'
}
function backups(names){return '<div class="actions">'+btn('导入存档',"post({cmd:'import'})")+btn('打开备份目录',"post({cmd:'files'})")+'</div>'+names.map((f,i)=>'<div class="list spread"><p>'+esc(f)+'</p><button class="line" data-file="'+esc(f)+'" onclick="post({cmd:\'preview\',name:this.dataset.file})">核对并恢复</button></div>').join('')}
function settings(){
 return '<div class="spread title"><h2>存档与偏好</h2>'+btn('手动备份',"post({cmd:'export'})",'primary')+'</div><div class="grid"><div class="panel"><h3>陪伴方式</h3><small>右键点桌面上的大橘，摸摸它、说说卡住的心情，或回看一条研究题记。连续研读每满 10 分钟，大橘会从 112 句里随机说一句，15 秒后收起。</small>'+[['quiet','安静模式，收起奖励提示和大橘的主动气泡'],['show_progress','显示制作预览'],['growth_enabled','允许本人确认成长题记']].map(([k,l])=>'<label><input type="checkbox" '+(S[k]?'checked':'')+' onchange="saveWenhua({action:\''+(k==='quiet'?'quiet':'set')+'\','+(k==='quiet'?'':"key:'"+k+"',")+'enabled:this.checked})"> '+l+'</label>').join('')+'</div><div class="panel"><h3>ChatGPT 桌面联动</h3><p>① 将文华殿移到「应用程序」并重新打开。</p><p>② 在 ChatGPT 设置的 MCP servers 里添加 STDIO 服务，名称填 wenhua。将下方复制的路径粘贴到 Command，参数留空，保存并重启。</p>'+btn('复制连接路径',"post({cmd:'copyLink'})",'primary')+'<p>③ 在支持工具的聊天中说「启动文华殿」，看到计时开始再研读。只想计时可加「这次只计时」。</p><small>允许调用后，ChatGPT 可读写本机研读记录。代记可修订或删除，同一段同一问题合记一次。确认后才结算。可在 MCP 设置停用。</small></div></div><h3>本机备份</h3><p>每日首次修改自动备份，保留最近 7 个活动日。手动备份可在目录中复制到其他设备。备份含个人题记，请妥善保管。</p>'+backups(S.backups)+btn('创建新快照并清理旧备份',"ask('清除本机旧备份？','先保存当前数据，再删除本应用内的旧快照，包括导入副本。外部复制件不受影响。',()=>{closeDialog();post({cmd:'purge'})},'确认清理')",'danger')
}
