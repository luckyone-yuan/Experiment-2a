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
  // Wording used by records created before the v3 questionnaire.
  const previousItems = {
    "0": "我喜欢复杂的问题多于简单的问题。",
    "1": "遇到需要动很多脑筋的事情，我喜欢由自己负责处理。",
    "3": "比起肯定会考验思考能力的事，我更愿意做不太需要动脑的事。",
    "4": "我会事先留意哪些情形可能需要深入思考，并尽量避开它们。",
    "6": "我只会思考到足以解决眼前问题的程度。",
    "10": "我很享受为问题想出新办法的任务。",
    "12": "我希望生活里有许多等着我解决的难题。",
    "13": "用抽象的方式思考，对我很有吸引力。",
    "16": "一件事能奏效就够了，我不在意它是怎样奏效的，也不在意其中的原因。"
};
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
  let localOK=true, timer, timedStage=null, lastTick=0, closed=false;
  function changeStage(stage) {
    if (timedStage) {
      const seconds=(now()-lastTick)/1000;
      data.stage_seconds[timedStage]=(data.stage_seconds[timedStage] || 0)+seconds;
      data.active_seconds+=seconds;
    }
    lastTick=now();
    timedStage=stage;
  }
  const $ = s => ui.querySelector(s);
  const key = () => PREFIX + data.session_id;
  function save() {
    if (!data || confirmed || closed) return;
    changeStage(timedStage);
    data.save_revision=++revision;
    data.saved_at=iso();
    try { localStorage.setItem(key(),JSON.stringify(data)); localOK=true; }
    catch (_) { localOK=false; }
  }
  function participantFilenameId(value) {
    // Keep readable IDs while removing path separators and filename control characters.
    return String(value ?? '').trim().replace(/[^\p{L}\p{N}_-]/gu,'_').slice(0,32) || 'unknown-id';
  }
  async function upload(d, reason) {
    const final=d.status==='completed';
    let tag=final?'final':'checkpoint_'+String(d.save_revision||0).padStart(5,'0');
    // A lost acknowledgement can leave the previous filename occupied on the server.
    if (reason) tag+='_'+reason+'_'+crypto.randomUUID();
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),15000);
    try {
      const res=await fetch(API,{method:'POST',signal:controller.signal,
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({experimentID:ID,filename:`${participantFilenameId(d.participant_id)}_study2a_${d.session_id}_${tag}.json`,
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
  function localRecords() {
    let keys;
    try { keys=Object.keys(localStorage); } catch (_) { return []; }
    const records=new Map();
    for (const k of keys.filter(k=>k.startsWith(PREFIX)||k==='study2a_unsent_draft_v1')) {
      try {
        const raw=localStorage.getItem(k), wrapper=JSON.parse(raw), d=wrapper.data||wrapper;
        if (!d.session_id || (d.experiment_id && d.experiment_id!==ID)) continue;
        const previous=records.get(d.session_id);
        const copies=previous ? previous.copies : [];
        copies.push({k,raw});
        if (!previous || (d.save_revision||0)>=(previous.d.save_revision||0))
          records.set(d.session_id,{d,copies});
      } catch (_) { /* A damaged draft must not hide other recoverable sessions. */ }
    }
    return [...records.values()].sort((a,b)=>String(b.d.saved_at||b.d.started_at).localeCompare(String(a.d.saved_at||a.d.started_at)));
  }
  function removeCopies(copies) {
    for (const {k,raw} of copies) {
      if (localStorage.getItem(k)===raw) localStorage.removeItem(k);
    }
  }
  async function fullscreen() {
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen(); } catch (_) {}
  }
  async function recover() {
    const records=localRecords();
    if (!records.length) return 'new';
    let record=records[0];
    if (records.length>1) {
      screen('请选择你的记录','这台电脑上有多次实验记录。请按被试编号和开始时间选择。');
      const i=await choice(records.map(({d})=>`编号 ${d.participant_id} · ${new Date(d.started_at).toLocaleString('zh-CN')}`));
      record=records[i];
    }
    const {d,copies}=record, complete=d.status==='completed';
    while (true) {
      screen(complete?'上次已完成，数据待提交':'发现上次未完成的实验',complete
        ?'补交成功后可以结束，也可以提交后从头开始一次新实验。'
        :'继续作答会保留上次的进度。若从头开始，程序会先提交上次已完成的部分，再建立一份新记录。');
      const index=await choice([complete?'补交完整记录并结束':'继续上次实验','提交上次记录，从头开始']);
      if (!complete && index===0) {
        await fullscreen();
        startSession(d);
        data.resumptions.push({at:iso(),previous_revision:revision});
        save();
        if (localOK) removeCopies(copies.filter(({k})=>k!==key()));
        return 'continue';
      }
      screen('正在提交上次记录','请保持页面打开，直到提交完成。');
      try {
        await upload(index===1&&!complete ? {...d,close_reason:'restarted'} : d, index===1?'restart':'recovery');
      } catch (_) {
        await page('上次记录尚未提交','记录仍保存在本浏览器。请检查网络后重试。','返回选择');
        continue;
      }
      removeCopies(copies);
      if (index===1) return 'new';
      await page('实验已完成','数据已提交。谢谢你的参与。','结束');
      return 'done';
    }
  }
  function startSession(record) {
    data=record;
    revision=data.save_revision||0;
    data.stage_seconds ||= {};
    data.progress ||= {};
    data.resumptions ||= [];
    data.interrupted_blocks ||= [];
    data.resume_schema=1;
    data.instructions_version='letter-selection-feedback-v2';
    if (data.active_seconds==null) {
      const legacyMs=Date.parse(data.saved_at)-Date.parse(data.started_at);
      data.active_seconds=Number.isFinite(legacyMs)?Math.max(0,legacyMs/1000):0;
    }
    lastTick=now();
    timer=setInterval(checkpoint,60000);
  }
  async function entry() {
    screen('实验 2a · 流程介绍','请使用电脑键盘，在安静的环境中独立完成。实验约需 30 分钟。你将填写一份问卷，体验1-back、2-back、3-back 和 4-back 四种字母任务、评价体验，再选择任务并完成随机抽中的一轮。');
    await choice(['开始']);
    await fullscreen();
    screen('请输入被试编号和本人手机号',`<form class="entry-fields" style="width:min(90%,28rem);margin:auto">
      <label>被试编号<input name="pid" required pattern=".*\\S.*"></label>
      <label>手机号<input name="phone" type="tel" required pattern="1[0-9]{10}" title="请填写11位手机号"></label>
      <button class="primary">继续</button></form>`);
    const form=$('form');
    await new Promise(r=>form.onsubmit=e=>{e.preventDefault();r();});
    startSession({protocol_version:'study2a-web-v4-resume',experiment_id:ID,session_id:crypto.randomUUID(),
      participant_id:form.elements.pid.value.trim(),phone:form.elements.phone.value.trim(),group:null,group_assignment:'match_by_participant_id_after_collection',
      started_at:iso(),status:'in_progress',stage_seconds:{},display:{fullscreen:!!document.fullscreenElement,
      user_agent:navigator.userAgent},task_labels:[1,2,3,4].map(taskName),stimulus_renderer:'native-text-cross-large-v4',nfc_version:'Kuang_2005_items_1_17_7point_wording_rev1',
      nfc:[],understanding:[],nback:[],tlx:[],cad:[],pair_results:[],payout:null});
    data.progress.device_keys=0;
    changeStage('entry');
    save(); void checkpoint();
  }
  async function equipment() {
    const progress=data.progress;
    if (progress.device_keys===2 || data.nfc.length || data.nback.length || data.cad.length ||
        (progress.device_keys==null && data.stage_seconds.entry>0)) return;
    changeStage('entry');
    const checks=[['ArrowLeft','← 左方向键'],['ArrowRight','→ 右方向键']];
    for (let i=progress.device_keys||0;i<checks.length;i++) {
      const [code,label]=checks[i];
      screen('设备检查',`请按键盘上的 <b>${label}</b>。`);
      await waitForArrow([code]);
      progress.device_keys=i+1; save();
    }
  }
  function showNfcItem(i) {
    const item=data.nfc_version==='Kuang_2005_Cacioppo_items_1_17_Chinese_7point' ? (previousItems[i]||items[i]) : items[i];
    screen(`日常思考习惯　${i+1} / 17`,`<p class="item" style="font-size:clamp(18px,2.1vw,24px);font-weight:700">${item}</p>
      <div style="max-width:426px;margin:1.5em auto">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:15px">
          <span>1 = 完全不符合</span><span>7 = 完全符合</span></div>
        <div class="scale" style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:clamp(2px,1vw,8px);margin:0"></div>
      </div>`);
  }
  async function nfc() {
    if (data.nfc.length>=items.length && data.nfc_total!=null) return;
    changeStage('nfc');
    if (!data.progress.nfc_intro && !data.nfc.length) {
      await page('日常思考习惯','接下来有 17 句话。请根据你平时的情况，判断每句话与你有多符合。<strong>1 表示完全不符合，7 表示完全符合。</strong>请用鼠标点击最符合你情况的数字，点击后会自动进入下一题。','开始作答');
      data.progress.nfc_intro=true; save();
    }
    for (let i=data.nfc.length;i<items.length;i++) {
      showNfcItem(i);
      const raw=1+await choice([1,2,3,4,5,6,7],$('.scale'),'scale-btn');
      data.nfc.push({item:i+1,raw,scored:reverse.has(i+1)?8-raw:raw}); save();
    }
    data.nfc_total=data.nfc.reduce((sum,x)=>sum+x.scored,0);
    save();
  }
  const keyRules = '<b class="green">相同，按【→ 右方向键】。</b><br><b class="red">不同，按【← 左方向键】。</b>';
  const formalRules = (n, withExamples=false) => `<div class="study2a-rules">
    <section><h2>任务规则</h2>
      <p>屏幕中央会先出现“+”，接着出现一个字母，然后再次出现“+”，再出现下一个字母，依次进行。</p>
      <p>每次<strong>字母出现</strong>时，请判断<strong class="red">当前字母</strong>与<strong class="red">往前数第 ${n} 个字母</strong>是否相同。</p>
    </section>
    <section><h2>按键说明</h2>
      <div class="study2a-key-guide">
        <div class="red"><strong>不同</strong><span class="study2a-key-arrow">←</span><strong>按左方向键</strong></div>
        <div class="green"><strong>相同</strong><span class="study2a-key-arrow">→</span><strong>按右方向键</strong></div>
      </div>
    </section>
    <section><h2>注意事项</h2><ul>
      <li>看到“+”时，请注视屏幕中央，等待字母出现，<strong>不要按键</strong>。</li>
      <li>每个字母显示 <strong>1.5 秒</strong>。请在字母出现后尽快判断，<strong>在字母消失前按一次键</strong>。</li>
      <li>最开始的 <strong>${n} 个字母</strong>，每次都按<strong>【← 左方向键】</strong>，同时记住它们。</li>
      <li>从第 <strong>${n+1} 个字母</strong>开始比较：第 <strong>${n+1}</strong> 个和第 <strong>1</strong> 个比，第 <strong>${n+2}</strong> 个和第 <strong>2</strong> 个比，依此类推。<strong>往前数时，只数字母，不数“+”。</strong></li>
    </ul></section>
    ${withExamples ? `<section><h2>示例说明</h2>
      <p>接下来有两个示例，帮助你熟悉规则：</p>
      <ol><li><strong>先用鼠标选择字母：</strong>点击需要与当前字母比较的那个字母。</li>
      <li><strong>再用方向键判断：</strong>两者相同按<strong>【→】</strong>，不同按<strong>【←】</strong>。</li></ol>
      <p>每一步作答后，都会告诉你是否正确。</p>
    </section>` : ''}</div>`;
  function exampleScreen(title, seq, instruction, selectedPosition=null) {
    const previous=selectedPosition===null ? '' : seq.slice(0,-1).map((letter,i)=>
      `<span class="study2a-letter${i===selectedPosition-1?' study2a-selected':''}">${letter}</span>`).join('');
    screen(title,`<p>下面是一段按从左到右的顺序出现的字母，红框内的是当前字母。</p>
      <div class="study2a-example-scroll"><div class="study2a-example-row">
        <div class="study2a-example-options">${previous}</div>
        <span class="study2a-letter study2a-current">${seq.at(-1)}<span class="study2a-current-label">当前字母</span></span>
      </div></div><p>${instruction}</p>`);
  }
  async function exampleFeedback(n) {
    const pending=data.progress.example;
    if (pending?.n!==n || !pending.feedback) return;
    const {kind,passed,selected}=pending.feedback;
    const seq=[...pending.letters], target=seq[pending.position-1];
    const verdict=passed?'回答正确':'回答错误';
    const detail=kind==='position'
      ? `从当前字母往前数第 ${n} 个字母，是从左边数第 ${pending.position} 个字母“${target}”。`
      : `当前字母“${seq.at(-1)}”与需要比较的字母“${target}”${pending.match?'相同':'不同'}，应按【${pending.match?'→ 右方向键':'← 左方向键'}】。`;
    exampleScreen(`${taskName(n)} · 示例 ${pending.index+1} / 2`,seq,
      `<strong class="${passed?'green':'red'}">${verdict}</strong><br>${detail}`,
      kind==='position'?selected:pending.position);
    await choice([passed?(kind==='position'?'继续判断相同或不同':pending.index===0?'进入下一个示例':'查看正式任务规则'):'再试一次']);
    delete pending.feedback;
    if (pending.step==='done' || pending.step==='retry') delete data.progress.example;
    save();
  }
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
    await exampleFeedback(n);
    const attempts=data.understanding.filter(row=>row.n===n);
    const passed=attempts.filter(row=>row.step==='response' && row.passed);
    if (passed.length>=2) return;
    if (data.progress.rule_n!==n && !attempts.length) {
      await page(taskName(n)+' · 任务说明',formalRules(n,true),'开始示例');
    }
    data.progress.rule_n=n;
    const first=attempts.find(row=>row.example===1);
    let firstMatch=data.progress.example?.index===0 ? data.progress.example.match : undefined;
    if (first) firstMatch=first.match ?? (first.letters ? first.letters.at(-1)===first.letters[first.letters.length-1-n] : true);
    if (firstMatch==null) firstMatch=pick([true,false]);
    let lastPassedPosition=passed.at(-1)?.target_position;
    for (let index=passed.length;index<2;index++) {
      const same=index===0?firstMatch:!firstMatch, title=`${taskName(n)} · 示例 ${index+1} / 2`;
      let lastAttempt=null;
      while (true) {
        let pending=data.progress.example;
        if (!pending || pending.n!==n || pending.index!==index) {
          const previous=data.understanding.at(-1);
          if (previous?.n===n && previous.example===index+1 && previous.step==='position' && previous.passed && previous.letters) {
            pending={n,index,position:previous.correct_position,letters:previous.letters,match:same,step:'response'};
          } else {
            const candidates=[1,2,3].filter(pos=>pos!==lastPassedPosition && pos!==lastAttempt);
            const position=pick(candidates), seq=Array.from({length:n+position},()=>pick(letters));
            const compare=seq[position-1];
            seq[seq.length-1]=same ? compare : pick(letters.filter(c=>c!==compare));
            pending={n,index,position,letters:seq.join(''),match:same,step:'position'};
          }
          data.progress.example=pending; save();
        }
        const {position}=pending, seq=[...pending.letters];
        lastAttempt=position;
        const base = {n,example:index+1,match:pending.match,letters:pending.letters};
        if (pending.step==='position') {
          exampleScreen(title,seq,`这是 ${taskName(n)}。请从当前字母往前数<strong>第 ${n} 个字母</strong>，<strong>用鼠标点击它</strong>。`);
          const selected = 1 + await choice(seq.slice(0,-1),$('.study2a-example-options'),'study2a-letter study2a-letter-option');
          data.understanding.push({...base,step:'position',selected_position:selected,correct_position:position,passed:selected===position});
          pending.step=selected===position?'response':'retry';
          pending.feedback={kind:'position',passed:selected===position,selected};
          save();
          await exampleFeedback(n);
          if (selected!==position) continue;
        }
        exampleScreen(title,seq,`请判断<strong>当前字母</strong>与<strong>往前数第 ${n} 个字母</strong>是否相同，并<strong>用键盘作答</strong>。<br><br>${keyRules}`,position);
        const response = await waitForArrow();
        const right = response === 'ArrowRight';
        const passed = right === pending.match;
        data.understanding.push({...base,step:'response',target_position:position,key:right?'right':'left',
          correct_key:pending.match?'right':'left',passed});
        pending.step=passed?'done':'retry';
        pending.feedback={kind:'response',passed};
        save();
        await exampleFeedback(n);
        if (passed) {
          lastPassedPosition = position;
          break;
        }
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
    const scores=data.tlx_draft?.n===n ? data.tlx_draft : {n}; data.tlx_draft=scores; save();
    for(const [field,q,low,high] of ratings){
      const section=document.createElement('section');
      section.style.cssText='text-align:left;margin:1em 0;overflow-x:auto';
      const hint = field === 'performance'
        ? '<p style="font-size:.72em"><strong>1 分表示完成得非常好，20 分表示完成得非常差。</strong></p>' : '';
      section.innerHTML=`<strong>${q}</strong>${hint}<div style="display:grid;grid-template-columns:repeat(20,minmax(1.7em,1fr));min-width:40em;padding:0 2em;font-size:.72em;text-align:center">
        <span style="grid-column:1;justify-self:center;white-space:nowrap">${low}</span>
        <span style="grid-column:20;justify-self:center;white-space:nowrap">${high}</span>
        ${Array.from({length:20},(_,i)=>`<label style="grid-row:2;display:grid;justify-items:center">
        <input type="radio" required name="${field}" value="${i+1}" ${scores[field]===i+1?'checked':''}>${i+1}</label>`).join('')}</div>`;
      form.append(section);
    }
    form.onchange=e=>{scores[e.target.name]=Number(e.target.value);save();};
    const submit=document.createElement('button'); submit.className='primary'; submit.textContent='提交评价';form.append(submit);
    await new Promise(r=>form.onsubmit=e=>{e.preventDefault();r();});
    data.tlx.push(scores); delete data.tlx_draft; save();
  }
  function blockRows(n,num,stage) {
    return data.nback.filter(row=>row.n===n && row.block===num && row.stage===stage);
  }
  async function completeBlock(n,num,stage) {
    const rows=blockRows(n,num,stage);
    if (rows.length===32) return rows;
    const id=`${stage}/${n}/${num}`;
    if (rows.length || data.progress.active_block===id) {
      await page(taskName(n)+' · 继续实验','这一组字母上次没有做完。为了让你记住前面的字母，请从本组第 1 个字母重新开始。之前做完的组已经保留。','重新开始这一组');
      if (rows.length) {
        data.interrupted_blocks.push({n,block:num,stage,archived_at:iso(),rows});
        data.nback=data.nback.filter(row=>!(row.n===n && row.block===num && row.stage===stage));
      }
    }
    data.progress.active_block=id;
    save();
    const complete=await runBlock(n,num,stage);
    delete data.progress.active_block; save();
    return complete;
  }
  async function experience() {
    if (data.tlx.length>=4) return;
    changeStage('nback');
    const feedback=data.progress.feedback ||= {};
    for (const n of [1,2,3,4]) {
      if (data.tlx.some(row=>row.n===n)) continue;
      const began=data.nback.some(row=>row.n===n && row.stage==='experience');
      if (!began && data.progress.rules_ready!==n) {
        await understand(n);
        await page(taskName(n)+' · 正式任务规则',
          formalRules(n),`开始 ${taskName(n)} 第 1 区块`);
        data.progress.rules_ready=n; save();
      }
      for (const num of [1,2]) {
        const rows=await completeBlock(n,num,'experience');
        if (feedback[n]>=num || data.tlx_draft?.n===n || (num===1 && blockRows(n,2,'experience').length)) continue;
        const acc=target=>{const a=rows.filter(x=>x.target===target);return (100*a.filter(x=>x.correct).length/a.length).toFixed(1)+'%';};
        await page(taskName(n)+' · 本区块已完成',`相同字母试次正确率：${acc(true)}<br>不同字母试次正确率：${acc(false)}`,num===1?`开始 ${taskName(n)} 第 2 区块`:'评价任务');
        feedback[n]=num; save();
      }
      await rate(n);
    }
  }
  async function offer(phase,pair,values,ordinal){
    const pending=data.progress.offer;
    const order=pending?.phase===phase && pending.ordinal===ordinal ? pending.order : shuffle(pair);
    data.progress.offer={phase,ordinal,order}; save();
    screen(`${phase==='equal'?'等额':'动态'}积分选择　${ordinal} / ${phase==='equal'?18:36}`,'任务名称中的数字表示要往前数几位。请选择你更愿意接受的选项。');
    $('.actions').classList.add('study2a-cad-options');
    const start=now(), selected=order[await choice(order.map(n=>`${taskName(n)}　${(values[n]/100).toFixed(2)} 积分`),$('.actions'),'primary study2a-cad-choice')];
    const row={id:data.cad.length+1,phase,pair,left_n:order[0],right_n:order[1],
      left_cents:values[order[0]],right_cents:values[order[1]],selected_n:selected,
      selected_cents:values[selected],rt_ms:Math.round(now()-start)};
    data.cad.push(row); delete data.progress.offer; return row;
  }
  const samePair=(a,b)=>a[0]===b[0] && a[1]===b[1];
  function makePlan() {
    // Previous versions saved answers but not the unshown part of the schedule.
    const equal=data.cad.filter(r=>r.phase==='equal').map(r=>r.pair || [r.left_n,r.right_n].sort((a,b)=>a-b));
    const dynamic=[];
    for (const row of data.cad.filter(r=>r.phase==='dynamic')) {
      if (!dynamic.some(p=>samePair(p,row.pair))) dynamic.push(row.pair);
    }
    const remaining=pairs.flatMap(p=>Array(3-equal.filter(q=>samePair(p,q)).length).fill(p));
    return {equal:equal.concat(shuffle(remaining)),dynamic:dynamic.concat(shuffle(pairs.filter(p=>!dynamic.some(q=>samePair(p,q)))))};
  }
  async function cad() {
    if (!data.payout) changeStage('cad');
    const progress=data.progress;
    const plan=data.cad_plan ||= makePlan();
    if (!data.cad.length && !progress.cad_intro) {
      await page('随机抽取与额外报酬说明','每次会出现<strong>两个任务</strong>和<strong>各自对应的积分</strong>。请<strong>点击</strong>你<strong>更愿意做的那一项</strong>。<br><br>前 18 次选择中，两个任务的积分相同；后 36 次选择中，积分可能不同。全部选完后，会从<strong>后 36 次选择中随机抽取一次</strong>任务完成。<br><br>完成此次任务的积分会影响最终的报酬结算，积分越高额外报酬越高。','开始任务选择');
      progress.cad_intro=true; save();
    }
    const equal=data.cad.filter(r=>r.phase==='equal');
    for (let i=equal.length;i<plan.equal.length;i++) {
      const p=plan.equal[i];
      equal.push(await offer('equal',p,{[p[0]]:250,[p[1]]:250},i+1)); save();
    }
    const dynamic=data.cad.filter(r=>r.phase==='dynamic');
    if (!dynamic.length && !progress.dynamic_intro) {
      await page('动态积分选择','接下来，两个任务对应的积分可能不同。请继续选择你更愿意接受的选项。');
      progress.dynamic_intro=true; save();
    }
    data.pair_results=[];
    for (const [index,p] of plan.dynamic.entries()) {
      const votes=equal.filter(r=>p.includes(r.left_n) && p.includes(r.right_n) && r.selected_n===p[0]).length;
      const floating=votes>=2?p[0]:p[1], fixed=p.find(n=>n!==floating);
      let value=250;
      for (let i=0;i<steps.length;i++) {
        const offset=index*steps.length+i;
        let row=dynamic[offset];
        if (row) { value=row.updated_floating_cents; continue; }
        row=await offer('dynamic',p,{[floating]:value,[fixed]:500},offset+1);
        value=Math.max(0,Math.min(500,value+(row.selected_n===floating?-1:1)*steps[i]));
        Object.assign(row,{pair_index:index+1,round:i+1,floating_n:floating,fixed_n:fixed,step_cents:steps[i],updated_floating_cents:value});
        dynamic.push(row); save();
      }
      data.pair_results.push({pair:p,floating_n:floating,fixed_n:fixed,ip_points:value/100,floating_sv:1,fixed_sv:value/500});
    }
    data.global_sv={};
    for(const n of [1,2,3,4]){
      const a=data.pair_results.filter(x=>x.pair.includes(n));
      data.global_sv[n]=a.reduce((s,x)=>s+(x.floating_n===n?1:x.fixed_sv),0)/a.length;
    }
    if (!data.payout) {
      const draw=pick(dynamic);
      data.payout={drawn_choice_id:draw.id,n:draw.selected_n,shown_points:draw.selected_cents/100,block_completed:false};
      save();
    }
    const payout=data.payout;
    changeStage('payout');
    if (blockRows(payout.n,1,'payout').length!==32) {
      if (!progress.payout_started && !blockRows(payout.n,1,'payout').length) {
        await page('抽签结果',`抽中的是你选择的【${taskName(payout.n)}】，当时显示 ${payout.shown_points.toFixed(2)} 积分。接下来，请完成一组 32 个字母。`,'开始任务');
        progress.payout_started=true; save();
      }
      await completeBlock(payout.n,1,'payout');
    }
    payout.block_completed=true;
  }
  async function conduct() {
    const action=await recover();
    if (action==='done') { window.study2aFinished=true; return; }
    if (action==='new') await entry();
    await equipment(); await nfc(); await experience(); await cad();
    clearInterval(timer);changeStage(null);data.status='completed';data.finished_at=iso();
    data.elapsed_seconds=Math.round(data.active_seconds);save();
    let retry=false;
    while(!confirmed){
      screen('正在提交数据','请保持页面打开，直到显示提交结果。');
      try{await upload(data,retry?'retry':undefined);confirmed=true;}
      catch(e){
        retry=true;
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
  async function main() {
    // All participants use the same entry; grouping is matched offline by participant_id.
    if (!navigator.locks) {await conduct();return;}
    // Include legacy locks so a page opened with the previous version cannot run concurrently.
    const lockNames=['all-participants','short_video_addiction','control'].map(name=>PREFIX+name);
    async function withSessionLock(index=0) {
      if (index===lockNames.length) {await conduct();return true;}
      return navigator.locks.request(lockNames[index],{ifAvailable:true},async lock=>
        lock ? withSessionLock(index+1) : false);
    }
    while (!window.study2aFinished) {
      if (await withSessionLock()) return;
      await page('实验已在其他标签页打开','请回到原来的实验页面。若要在此继续，请先关闭原页面。','重新检查');
    }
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
    css.textContent=`
      .study2a-rules{text-align:left}
      .study2a-rules section+section{margin-top:1.25em}
      .study2a-rules h2{font-size:1.05em;font-weight:700;line-height:1.5;margin:0 0 .45em}
      .study2a-rules p{margin:.45em 0}
      .study2a-rules ul,.study2a-rules ol{margin:.45em 0;padding-left:1.5em}
      .study2a-rules li+li{margin-top:.35em}
      .study2a-key-guide{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;max-width:620px;margin:.6em auto;text-align:center}
      .study2a-key-guide>div{display:flex;flex-direction:column;align-items:center;gap:.2em}
      .study2a-key-arrow{font-size:clamp(36px,4vw,48px);font-weight:800;line-height:1.2}
      .study2a-example-scroll{overflow-x:auto;margin:32px 0}
      .study2a-example-row,.study2a-example-options{display:flex;align-items:center;gap:clamp(8px,1.4vw,16px)}
      .study2a-example-row{width:max-content;min-width:100%;justify-content:center;padding:4px 4px 38px}
      .study2a-letter{display:grid;place-items:center;flex-shrink:0;width:clamp(54px,6vw,80px);height:clamp(64px,7vw,90px);padding:0;border:2px solid #9b9fa8;border-radius:10px;background:#f0f1f3;color:#111;font-family:inherit;font-size:clamp(28px,4vw,44px);font-weight:700;line-height:1.2}
      .study2a-letter-option{cursor:pointer;background:#e5f1ff;border-color:#4788d1}
      .study2a-letter-option:hover,.study2a-letter-option:focus-visible{background:#d2e7ff;outline:3px solid #205e9b;outline-offset:2px}
      .study2a-selected{background:#cfe5ff;border-color:#1765c1;box-shadow:inset 0 0 0 2px #1765c1}
      .study2a-current{position:relative;background:#ffe5e7;border-color:#b4232f;box-shadow:inset 0 0 0 2px #b4232f}
      .study2a-current-label{position:absolute;top:calc(100% + 10px);left:50%;transform:translateX(-50%);white-space:nowrap;font-size:clamp(14px,1.7vw,18px);font-weight:700;color:#b4232f}
      .study2a-cad-options{flex-wrap:wrap;gap:20px}
      .study2a-cad-choice{font-family:inherit;font-size:clamp(24px,2.6vw,32px);font-weight:700;line-height:1.5;min-height:96px;min-width:min(290px,100%);max-width:100%;padding:20px 24px}
    `+
      '#study2a-glyph:not([hidden]){display:grid;place-items:center}'+
      '#study2a-glyph[data-fix]::before,#study2a-glyph[data-fix]::after{content:"";grid-area:1/1;background:#000}'+
      '#study2a-glyph[data-fix]::before{width:52px;height:8px}'+
      '#study2a-glyph[data-fix]::after{width:8px;height:52px}';
    glyph.id='study2a-glyph';document.head.append(css);
    document.addEventListener('keydown',press);
    window.addEventListener('online',checkpoint);
    window.addEventListener('pagehide',()=>{save();closed=true;});
    window.addEventListener('pageshow',e=>{if(e.persisted) location.reload();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){save();void checkpoint();}});
    main().catch(e=>{
      save();screen('实验遇到问题','请联系研究者，并提供以下错误信息。');
      const msg=document.createElement('p');msg.textContent=e.message;$('.body').append(msg);
    });
  };
})();


