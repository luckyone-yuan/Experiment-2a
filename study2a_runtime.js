/* Experiment 2a — loaded by study2a.js */
(() => {
  'use strict';
  const ID = 'tTgFBxDBEyJn', API = 'https://pipe.jspsych.org/api/data/';
  const PREFIX = 'study2a:' + ID + ':';
  const taskName = n => `${n}-back`;
  const letters = [...'BCDFGHJKLMNPRSTVXZ'];
  const pairs = [[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]];
  const steps = [125,63,33,15,8,5];
  const items = [
    '比起简单的问题，我更喜欢复杂的问题。',
    '遇到很费脑筋的事，我喜欢自己负责。',
    '对我来说思考不是有趣的事。',
    '比起很考验思考能力的事，我更愿意做不太费脑筋的事。',
    '我会提前留意哪些事可能需要深入思考，然后尽量避开这些事。',
    '花很长时间认真琢磨一件事，会给我带来满足感。',
    '我会思考眼前的问题，直到想出解决它的办法。',
    '比起长期的计划，我更愿意思考日常的小事务。',
    '我喜欢那种一旦学会就不用费多少心思的任务。',
    '靠思考让自己跻身前列，这个想法很吸引我。',
    '我喜欢为解决问题想出新办法。',
    '学到新的思考方式并不会让我特别兴奋。',
    '我希望生活中有许多需要我动脑筋去解决的难题。',
    '我喜欢用抽象的方式思考问题。',
    '我更愿意做一项重要、有难度而且考验思考能力的任务，而不是一项有些重要却不怎么需要动脑的任务。',
    '完成一项很费脑力的任务后，我更多是松了一口气，少有满足感。',
    '只要一个办法管用就行，我不在意它是怎么起作用的，也不在意它为什么管用。'
  ];
  const reverse = new Set([3,4,5,7,8,9,12,16,17]);
  const ratings = [
    ['mental_demand','任务对你的思考、记忆和判断提出了多高的要求？','非常低','非常高'],
    ['physical_demand','刚才的任务对你的身体动作（比如按键）要求有多高？','非常低','非常高'],
    ['temporal_demand','任务节奏让你感到多大的时间压力？','非常小','非常大'],
    ['performance','你觉得自己完成得怎么样？','完成得非常好','完成得非常差'],
    ['effort','为了达到刚才的表现，你付出了多少努力？','非常少','非常多'],
    ['frustration','你感到多大程度的烦躁、受挫或压力？','非常低','非常高'],
    ['aversion','你有多不喜欢刚才这个任务？','一点也不讨厌','非常讨厌']
  ];
  const now = () => performance.now(), iso = () => new Date().toISOString();
  const pick = a => a[Math.floor(Math.random()*a.length)];
  function shuffle(a) {
    a = [...a];
    for (let i=a.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  let ui, glyph, data, block, confirmed=false, busy=false, revision=0, sent=0;
  let localOK=true, timer, started;
  const $ = s => ui.querySelector(s);
  const key = () => PREFIX + data.session_id;
  function save() {
    if (!data || confirmed) return;
    data.save_revision=++revision;
    data.saved_at=iso();
    try { localStorage.setItem(key(),JSON.stringify(data)); localOK=true; }
    catch (_) { localOK=false; }
  }
  async function upload(d) {
    const final=d.status==='completed';
    const tag=final?'final':'checkpoint_'+String(d.save_revision||0).padStart(5,'0');
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),15000);
    try {
      const res=await fetch(API,{method:'POST',signal:controller.signal,
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({experimentID:ID,filename:`study2a_${d.session_id}_${tag}.json`,
          data:JSON.stringify({...d,trial_type:final?'final':'checkpoint'})})});
      const body=await res.json();
      if (!res.ok || body.error || body.success===false)
        throw Error(body.message || body.error || `HTTP ${res.status}`);
    } finally { clearTimeout(timeout); }
  }
  async function checkpoint() {
    if (!data || confirmed || busy || data.status==='completed' || sent===revision) return;
    busy=true;
    const version=revision;
    try { await upload(data); sent=version; } catch (_) {} finally { busy=false; }
  }
  function screen(title,html='') {
    glyph.hidden=true; ui.style.display='flex';
    ui.innerHTML=`<main class="card"><h1>${title}</h1><section class="body">${html}</section>
      <div class="actions"></div></main>`;
  }
  function choice(labels,container=$('.actions'),buttonClass='primary') {
    return new Promise(resolve=>labels.forEach((label,i)=>{
      const b=document.createElement('button'); b.className=buttonClass; b.textContent=label;
      if(buttonClass==='scale-btn') b.style.cssText='width:100%;min-width:0;padding:0';
      b.onclick=()=>{container.querySelectorAll('button').forEach(x=>x.disabled=true); resolve(i);};
      container.appendChild(b);
    }));
  }
  async function page(title,html,label='继续') {
    screen(title,html); await choice([label]);
  }
  async function recover(group) {
    let keys;
    try { keys=Object.keys(localStorage).filter(k=>k.startsWith(PREFIX)||k==='study2a_unsent_draft_v1'); }
    catch (_) { return; }
    for (const k of keys) {
      const raw=localStorage.getItem(k); let d;
      try { const record=JSON.parse(raw); d=record.data||record; } catch (_) { continue; }
      if (!d || d.group!==group || !d.session_id) continue;
      screen('发现本机保存的记录','可以补交上次的记录，或保留记录并开始新实验。');
      if (await choice(['补交记录','保留记录并开始新实验'])===1) return false;
      try {
        await upload(d);
        if(localStorage.getItem(k)===raw) localStorage.removeItem(k);
        if (d.status === 'completed') {
          await page('实验已完成','数据已提交。谢谢你的参与。','结束');
        } else {
          await page('部分记录已提交','上次已完成部分的记录已提交。你上次未完成整个实验。','结束');
        }
        return true;
      } catch (_) { await page('尚未确认提交','原记录仍保存在本浏览器，请稍后重新打开链接补交。','结束'); return true; }
    }
  }
  async function entry(group) {
    screen('实验 2a · 流程介绍','请使用电脑键盘，在安静的环境中独立完成。实验约需 30 分钟。你将填写一份问卷，体验1-back、2-back、3-back 和 4-back 四种字母任务、评价体验，再选择任务并完成随机抽中的一轮。');
    await choice(['开始']);
    try { if(!document.fullscreenElement) await document.documentElement.requestFullscreen(); } catch (_) {}
    screen('请输入被试编号和本人手机号',`<form class="entry-fields" style="width:min(90%,28rem);margin:auto">
      <label>被试编号<input name="pid" required pattern=".*\\S.*"></label>
      <label>手机号<input name="phone" type="tel" required pattern="1[0-9]{10}" title="请填写11位手机号"></label>
      <button class="primary">继续</button></form>`);
    const form=$('form');
    await new Promise(r=>form.onsubmit=e=>{e.preventDefault();r();});
    data={protocol_version:'study2a-web-v3',experiment_id:ID,session_id:crypto.randomUUID(),
      participant_id:form.elements.pid.value.trim(),phone:form.elements.phone.value.trim(),group,
      started_at:iso(),status:'in_progress',stage_seconds:{},display:{fullscreen:!!document.fullscreenElement,
      user_agent:navigator.userAgent},task_labels:[1,2,3,4].map(taskName),stimulus_renderer:'native-text-cross-large-v4',nfc_version:'Kuang_2005_items_1_17_7point_wording_rev1',
      nfc:[],understanding:[],nback:[],tlx:[],cad:[],pair_results:[],payout:null};
    started=now(); save(); void checkpoint();
    timer=setInterval(checkpoint,60000);
    for (const [code,label] of [['ArrowLeft','← 左方向键'],['ArrowRight','→ 右方向键']]) {
      screen('设备检查',`请按键盘上的 <b>${label}</b>。`);
      await waitForArrow([code]);
    }
    data.stage_seconds.entry=(now()-started)/1000;
  }
  function showNfcItem(i) {
    screen(`日常思考习惯　${i+1} / 17`,`<p class="item" style="font-size:clamp(18px,2.1vw,24px);font-weight:700">${items[i]}</p>
      <div style="max-width:426px;margin:1.5em auto">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:15px">
          <span>1 = 完全不符合</span><span>7 = 完全符合</span></div>
        <div class="scale" style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:clamp(2px,1vw,8px);margin:0"></div>
      </div>`);
  }
  async function nfc() {
    const start=now();
    await page('日常思考习惯','接下来有 17 句话。请根据你平时的情况，判断每句话与你有多符合。<strong>1 表示完全不符合，7 表示完全符合。</strong>请用鼠标点击最符合你情况的数字，点击后会自动进入下一题。','开始作答');
    for (let i=0;i<items.length;i++) {
      showNfcItem(i);
      const raw=1+await choice([1,2,3,4,5,6,7],$('.scale'),'scale-btn');
      data.nfc.push({item:i+1,raw,scored:reverse.has(i+1)?8-raw:raw}); save();
    }
    data.nfc_total=data.nfc.reduce((sum,x)=>sum+x.scored,0);
    data.stage_seconds.nfc=(now()-start)/1000; save();
  }
  const rule=n=>`本任务是 <strong>${taskName(n)}</strong>。请将当前字母与<strong>往前数 ${n} 个位置</strong>的字母比较。<br>
    <b class="green">相同，请按键盘上的【→ 右方向键】。</b><br>
    <b class="red">不同，或前面不足 ${n} 个字母，请按【← 左方向键】。</b>`;
  function waitForArrow(allowed = ['ArrowLeft','ArrowRight']) {
    return new Promise(resolve => {
      function onKey(event) {
        if (event.repeat || !allowed.includes(event.key)) return;
        event.preventDefault();
        document.removeEventListener('keydown', onKey);
        resolve(event.key);
      }
      document.addEventListener('keydown', onKey);
    });
  }
  async function understand(n) {
    const opening = n === 1 ? '第 1 个字母出现时，请' : `前 ${n} 个字母出现时，每次都要`;
    const demo = `${opening}按【← 左方向键】，同时记住看到的字母。<br>
      <strong>从第 ${n+1} 个字母开始，才需要比较。</strong>
      第 ${n+1} 个和第 1 个比，第 ${n+2} 个和第 2 个比，依此类推。`;
    await page(taskName(n)+' · 规则理解',rule(n)+`<p>${demo}</p>先看两个例子。每次先用鼠标选位置，再用键盘判断是否相同。`,'看示例');

    const conditions = shuffle([true, false]);
    let lastPassedPosition = null;
    for (const [index, same] of conditions.entries()) {
      const title = `${taskName(n)} · 示例 ${index+1} / 2`;
      let lastAttempt = null;
      while (true) {
        const positions = [1,2,3].filter(pos => pos !== lastPassedPosition && pos !== lastAttempt);
        const position = pick(positions);
        lastAttempt = position;
        const seq = Array.from({length:n+position}, () => pick(letters));
        const compare = seq[position-1];
        seq[seq.length-1] = same ? compare : pick(letters.filter(c => c !== compare));
        const line = seq.map((c,i) => i === seq.length-1 ? `<b>【当前：${c}】</b>` : `${i+1}. ${c}`).join('　');
        const base = {n,example:index+1,match:same,letters:seq.join('')};
        screen(title,line+'<p>请用鼠标点选要和当前字母比较的位置。</p>');
        const actions = $('.actions');
        actions.classList.add('study2a-positions');
        const selected = 1 + await choice(seq.slice(0,-1).map((_,i) => `第 ${i+1} 个`),actions);
        data.understanding.push({...base,step:'position',selected_position:selected,correct_position:position,passed:selected===position});
        save();
        if (selected !== position) {
          await page('再试一次',`从当前字母往前数 ${n} 个位置，是第 ${position} 个字母。`);
          continue;
        }
        screen(title,line+'<p><strong>现在请用键盘作答。</strong><br>两个字母相同，按【→ 右方向键】。<br>两个字母不同，按【← 左方向键】。</p>');
        const response = await waitForArrow();
        const right = response === 'ArrowRight';
        const passed = right === same;
        data.understanding.push({...base,step:'response',target_position:position,key:right?'right':'left',
          correct_key:same?'right':'left',passed});
        save();
        if (passed) {
          lastPassedPosition = position;
          break;
        }
        await page('再试一次',same?'两个字母相同，请按【→ 右方向键】。':'两个字母不同，请按【← 左方向键】。');
      }
    }
  }
  function runBlock(n,num,stage) {
    const targets=new Set(shuffle(Array.from({length:32-n},(_,i)=>i+n)).slice(0,8));
    const seq=[];
    for(let i=0;i<32;i++) seq.push(targets.has(i)?seq[i-n]:pick(letters.filter(c=>c!==seq[i-n])));
    ui.style.display='none'; glyph.textContent=''; glyph.hidden=false;
    return new Promise(resolve=>{
      block={n,num,stage,seq,i:0,phase:'start',start:0,response:null,rt:null,resolve,rows:[]};
    });
  }
  // PsychoJS 每帧调用。只在刺激切换时改写屏幕文字。
  function frame() {
    const b=block; if(!b) return;
    const t=now(), elapsed=t-b.start;
    if(b.phase==='start'){
      glyph.textContent=''; glyph.setAttribute('data-fix',''); b.start=t; b.phase='fix'; return;
    }
    if(b.phase==='fix' && elapsed>=2000){
      glyph.removeAttribute('data-fix'); glyph.textContent=b.seq[b.i]; b.fix=Math.round(elapsed); b.start=t;
      b.phase='letter'; b.response=null; b.rt=null; return;
    }
    if(b.phase!=='letter'||elapsed<1500) return;
    const target=b.i>=b.n && b.seq[b.i]===b.seq[b.i-b.n], expected=target?'right':'left';
    const row={stage:b.stage,n:b.n,block:b.num,trial:b.i+1,letter:b.seq[b.i],target,
      prefix:b.i<b.n,correct_key:expected,key:b.response,correct:b.response===expected,
      omission:b.response===null,rt_ms:b.rt,fixation_duration_ms:b.fix,stimulus_duration_ms:Math.round(elapsed)};
    b.rows.push(row); data.nback.push(row); ++b.i;
    if(b.i===32){glyph.hidden=true; block=null; save(); b.resolve(b.rows);return;}
    glyph.textContent=''; glyph.setAttribute('data-fix',''); b.phase='fix'; b.start=t; save();
  }
  function press(e) {
    if(!block || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const rt=now()-block.start;
    if(block.phase==='letter' && !e.repeat && block.response===null && rt<=1500){
      block.response=e.key==='ArrowRight'?'right':'left'; block.rt=Math.round(rt);
    }
  }
  async function rate(n) {
    screen(taskName(n)+' · 任务评价','请评价刚才两个区块的体验。每题的 1 分对应左端说明，20 分对应右端说明。');
    const form=document.createElement('form'); $('.body').append(form);
    const scores={n}; data.tlx_draft=scores;
    for(const [field,q,low,high] of ratings){
      const section=document.createElement('section');
      section.style.cssText='text-align:left;margin:1em 0;overflow-x:auto';
      const hint = field === 'performance'
        ? '<p><strong>1 分表示完成得非常好，20 分表示完成得非常差。</strong></p>' : '';
      section.innerHTML=`<strong>${q}</strong>${hint}<div style="display:grid;grid-template-columns:repeat(20,minmax(1.7em,1fr));min-width:40em;padding:0 2em;font-size:.72em;text-align:center">
        <span style="grid-column:1;justify-self:center;white-space:nowrap">${low}</span>
        <span style="grid-column:20;justify-self:center;white-space:nowrap">${high}</span>
        ${Array.from({length:20},(_,i)=>`<label style="grid-row:2;display:grid;justify-items:center">
        <input type="radio" required name="${field}" value="${i+1}">${i+1}</label>`).join('')}</div>`;
      form.append(section);
    }
    form.onchange=e=>{scores[e.target.name]=Number(e.target.value);save();};
    const submit=document.createElement('button'); submit.className='primary'; submit.textContent='提交评价';form.append(submit);
    await new Promise(r=>form.onsubmit=e=>{e.preventDefault();r();});
    data.tlx.push(scores); delete data.tlx_draft; save();
  }
  async function experience() {
    const start=now();
    for(const n of [1,2,3,4]){
      await understand(n);
      await page(taskName(n)+' · 正式任务规则',
        '每个区块有 32 轮。先看中央的“+”约 2 秒。<b>字母出现时立即判断，在字母消失前按一次键</b>（约 1.5 秒）。<br><br>'+rule(n),`开始 ${taskName(n)} 第 1 区块`);
      for(const num of [1,2]){
        const rows=await runBlock(n,num,'experience');
        const acc=target=>{const a=rows.filter(x=>x.target===target);return (100*a.filter(x=>x.correct).length/a.length).toFixed(1)+'%';};
        await page(taskName(n)+' · 本区块已完成',`相同字母试次正确率：${acc(true)}<br>不同字母试次正确率：${acc(false)}`,num===1?`开始 ${taskName(n)} 第 2 区块`:'评价任务');
      }
      await rate(n);
    }
    data.stage_seconds.nback=(now()-start)/1000;
  }
  async function offer(phase,pair,values,ordinal){
    const order=shuffle(pair);
    screen(`${phase==='equal'?'等额':'动态'}积分选择　${ordinal} / ${phase==='equal'?18:36}`,'任务名称中的数字表示要往前数几位。请选择你更愿意接受的选项。');
    const start=now(), selected=order[await choice(order.map(n=>`${taskName(n)}　${(values[n]/100).toFixed(2)} 积分`))];
    const row={id:data.cad.length+1,phase,pair,left_n:order[0],right_n:order[1],
      left_cents:values[order[0]],right_cents:values[order[1]],selected_n:selected,
      selected_cents:values[selected],rt_ms:Math.round(now()-start)};
    data.cad.push(row); return row;
  }
  async function cad(){
    const start=now();
    await page('随机抽取与额外报酬说明','每次会出现两个任务和各自对应的积分。请点击你更愿意做的那一项。<br><br>前 18 次选择中，两个任务的积分相同；后 36 次选择中，积分可能不同。全部选完后，会从<strong>后 36 次选择中随机抽取一次</strong>任务完成。<br><br>完成此次任务的积分会影响最终的报酬结算，积分越高额外报酬越高。','开始任务选择');
    let ord=0;
    for(const p of shuffle([...pairs,...pairs,...pairs])){
      await offer('equal',p,{[p[0]]:250,[p[1]]:250},++ord);save();
    }
    await page('动态积分选择','接下来，两个任务对应的积分可能不同。请继续选择你更愿意接受的选项。');
    ord=0;
    for(const p of shuffle(pairs)){
      const votes=data.cad.filter(x=>x.phase==='equal'&&x.pair===p&&x.selected_n===p[0]).length;
      const floating=votes>=2?p[0]:p[1], fixed=p.find(n=>n!==floating);
      let value=250;
      for(let i=0;i<steps.length;i++){
        const row=await offer('dynamic',p,{[floating]:value,[fixed]:500},++ord);
        value=Math.max(0,Math.min(500,value+(row.selected_n===floating?-1:1)*steps[i]));
        Object.assign(row,{pair_index:data.pair_results.length+1,round:i+1,floating_n:floating,
          fixed_n:fixed,step_cents:steps[i],updated_floating_cents:value});save();
      }
      data.pair_results.push({pair:p,floating_n:floating,fixed_n:fixed,ip_points:value/100,floating_sv:1,fixed_sv:value/500});
    }
    data.global_sv={};
    for(const n of [1,2,3,4]){
      const a=data.pair_results.filter(x=>x.pair.includes(n));
      data.global_sv[n]=a.reduce((s,x)=>s+(x.floating_n===n?1:x.fixed_sv),0)/a.length;
    }
    const draw=pick(data.cad.filter(x=>x.phase==='dynamic'));
    const payout=data.payout={drawn_choice_id:draw.id,n:draw.selected_n,shown_points:draw.selected_cents/100,block_completed:false};
    data.stage_seconds.cad=(now()-start)/1000;save();
    const payoutStart=now();
    await page('抽签结果',`抽中的是你选择的【${taskName(payout.n)}】，当时显示 ${payout.shown_points.toFixed(2)} 积分。接下来，请完成一组 32 个字母。`,'开始任务');
    await runBlock(payout.n,1,'payout'); payout.block_completed=true;
    data.stage_seconds.payout=(now()-payoutStart)/1000;
  }
  async function main(){
    const g=new URLSearchParams(location.search).get('g');
    if(!['a','c'].includes(g)){screen('无法启动实验','请使用研究者提供的完整实验链接。');return;}
    const group=g==='a'?'short_video_addiction':'control';
    if(await recover(group)){window.study2aFinished=true;return;} await entry(group);await nfc();await experience();await cad();
    clearInterval(timer);data.status='completed';data.finished_at=iso();
    data.elapsed_seconds=Math.round((now()-started)/1000);save();
    while(!confirmed){
      screen('正在提交数据','请保持页面打开，直到显示提交结果。');
      try{await upload(data);confirmed=true;}
      catch(e){
        screen('提交尚未确认',localOK?'已在本浏览器保留完整记录，可恢复网络后重试。':'本地备份不可用，请保持页面打开并重试。');
        const msg=document.createElement('small');msg.textContent=e.message;$('.body').append(msg);
        await choice(['重试提交']);
      }
    }
    try{localStorage.removeItem(key());}catch(_){}
    await page('实验已完成','服务器已确认收到数据。谢谢你的参与。','结束');
    if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
    window.study2aFinished=true;
  }
  window.study2aFrame=frame;
  window.study2aInit=function(){
    if(ui)return;
    window.study2aFinished=false;ui=document.getElementById('study-ui');
    glyph=document.createElement('div');
    glyph.style.cssText='position:fixed;inset:0;z-index:10000;pointer-events:none;text-align:center;align-content:center;color:#000;background:#fff;color:#000;font-family:inherit;font-size:clamp(76px,9.5vh,108px);font-weight:800;line-height:1;text-shadow:none;filter:none;';
    glyph.hidden=true;document.body.append(glyph);
    // Use native text for letters and two solid, centered strokes for fixation.
    const css=document.createElement('style');
    css.textContent='.actions.study2a-positions{flex-wrap:wrap}.actions.study2a-positions button{min-width:5em}'+
      '#study2a-glyph:not([hidden]){display:grid;place-items:center}'+
      '#study2a-glyph[data-fix]::before,#study2a-glyph[data-fix]::after{content:"";grid-area:1/1;background:#000}'+
      '#study2a-glyph[data-fix]::before{width:52px;height:8px}'+
      '#study2a-glyph[data-fix]::after{width:8px;height:52px}';
    glyph.id='study2a-glyph';document.head.append(css);
    document.addEventListener('keydown',press);
    window.addEventListener('online',checkpoint);
    window.addEventListener('pagehide',save);
    document.addEventListener('visibilitychange',()=>{if(document.hidden){save();void checkpoint();}});
    main().catch(e=>{
      save();screen('实验遇到问题','请联系研究者，并提供以下错误信息。');
      const msg=document.createElement('p');msg.textContent=e.message;$('.body').append(msg);
    });
  };
})();
