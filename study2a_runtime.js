/* Study 2a browser runtime. PsychoPy Builder exports study2a.js and runs this state machine per frame. */
(function () {
  'use strict';
  var EXPERIMENT_ID = 'tTgFBxDBEyJn';
  var PROTOCOL = 'study2a-psychojs-web-v1.0.0';
  var LEVELS = [1, 2, 3, 4];
  var LABEL = {1: '黑色', 2: '红色', 3: '蓝色', 4: '绿色'};
  var COLORS = {1: '#20242a', 2: '#a7222d', 3: '#214cae', 4: '#187247'};
  var ALPHABET = 'BCDFGHJKLMNPRSTVXZ'.split('');
  var NFC = [
    '我喜欢复杂的问题多于简单的问题。',
    '遇到需要动很多脑筋的事情，我喜欢由自己负责处理。',
    '对我来说思考不是有趣的事。',
    '比起肯定会考验思考能力的事，我更愿意做不太需要动脑的事。',
    '我会事先留意哪些情形可能需要深入思考，并尽量避开它们。',
    '花很长时间认真琢磨一件事，会给我带来满足感。',
    '我只会思考到足以解决眼前问题的程度。',
    '比起长期的计划，我更愿意思考日常的小事务。',
    '我喜欢那种一旦学会就不用费多少心思的任务。',
    '靠思考让自己跻身前列，这个想法很吸引我。',
    '我很享受为问题想出新办法的任务。',
    '学到新的思考方式并不会让我特别兴奋。',
    '我希望生活里有许多等着我解决的难题。',
    '用抽象的方式思考，对我很有吸引力。',
    '我更愿意做一项重要、有难度而且考验思考能力的任务，而不是一项有些重要却不怎么需要动脑的任务。',
    '完成一项很费脑力的任务后，我更多是松了一口气，少有满足感。',
    '一件事能奏效就够了，我不在意它是怎样奏效的，也不在意其中的原因。'
  ];
  var REVERSE = {3:1,4:1,5:1,7:1,8:1,9:1,12:1,16:1,17:1};
  var TLX = [
    ['mental_demand','心理需求','任务对你的思考、记忆和判断提出了多高的要求？','非常低','非常高'],
    ['physical_demand','身体需求','任务对你的身体活动（例如按键）提出了多高的要求？','非常低','非常高'],
    ['temporal_demand','时间压力','任务节奏让你感到多大的时间压力？','非常小','非常大'],
    ['performance','自评表现','你觉得自己完成得怎么样？','完成得非常好','完成得非常差'],
    ['effort','努力','为了达到刚才的表现，你付出了多少努力？','非常少','非常多'],
    ['frustration','挫败感','你感到多大程度的烦躁、受挫或压力？','非常低','非常高'],
    ['aversion','任务厌恶','你有多不喜欢刚才这个任务？','一点也不讨厌','非常讨厌']
  ];
  var STEPS = [125,63,33,15,8,5];
  var EQUAL = 250, FIXED = 500;
  var app = null;

  function shuffle(a) { for (var i=a.length-1;i>0;i--) { var j=Math.floor(Math.random()*(i+1)); var t=a[i];a[i]=a[j];a[j]=t; } return a; }
  function choose(a) { return a[Math.floor(Math.random()*a.length)]; }
  function esc(s) { return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function root() { return document.getElementById('study-ui'); }
  function render(title, body, buttons, extra) {
    var r=root(); if (!r) return;
    r.style.display='flex'; r.innerHTML='<main class="card"><h1>'+title+'</h1><section class="body">'+body+'</section>'+(extra||'')+'<div class="actions">'+buttons+'</div></main>';
  }
  function button(label, attr, cls) { return '<button class="'+(cls||'primary')+'" '+attr+'>'+label+'</button>'; }
  function on(id,fn) { var el=document.getElementById(id); if(el) el.addEventListener('click',fn); }
  function hideUI() { var r=root(); if(r) r.style.display='none'; }
  function page(title, body, label, next) {
    render(title,body,button(label,'id="go"'));
    on('go',function(){ app.pageFn=next; app.pageDone=true; });
  }
  function setNext(fn) { app.pageFn=fn; app.pageDone=false; }
  function newData(pid,phone) {
    var group=new URLSearchParams(window.location.search).get('g');
    return {protocol_version:PROTOCOL, experiment_id:EXPERIMENT_ID, group:group==='a'?'short_video_addiction':(group==='c'?'control':'invalid_group_parameter'), participant_id:pid, phone:phone,
      session_id:(window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now())+'_'+Math.random().toString(36).slice(2),
      started_at:new Date().toISOString(), status:'in_progress', nfc_version:'Kuang_2005_Cacioppo_items_1_17_Chinese_7point',
      nfc:[], understanding:[], nback:[], tlx:[], cad:[], cad_understanding:[], payout:null, stage_seconds:{},
      display:{fullscreen:!!document.fullscreenElement, user_agent:navigator.userAgent}};
  }
  function showWelcome() {
    var group=new URLSearchParams(window.location.search).get('g');
    if(group!=='a'&&group!=='c'){render('无法启动实验','当前实验链接缺少有效的组别参数。请使用研究者提供的实验链接。','');return;}
    page('实验 2a · 流程介绍','本实验约需 30 分钟。请在安静的环境中使用电脑独立完成。<br><br>你将填写日常思考习惯问卷，完成四种字母记忆任务并评价体验，然后进行任务选择。<br><br>每轮会显示两个任务和完成任务可获得的积分。所有选择结束后，程序会从动态积分阶段随机抽取一轮；你将完成该轮自己选中的任务，并按当时显示的积分获得相应比例的额外报酬。<br><br>正式任务中，每次出现字母时，请比较它与往前数相应位置的字母：如果相同，请按键盘上的 → 右方向键；如果不同，或前面还没有足够字母进行比较，请按键盘上的 ← 左方向键。请使用电脑键盘。','开始',function(){
      var p=document.documentElement.requestFullscreen?document.documentElement.requestFullscreen():Promise.resolve();
      Promise.resolve(p).catch(function(){}).then(showEntry);
    });
  }
  function showEntry() {
    render('请输入你的被试编号和本人手机号','',button('继续','id="entry-submit"'));
    var form=document.createElement('div'); form.className='entry-fields';
    form.innerHTML='<label>被试编号<input id="pid" autocomplete="off" required></label><label>手机号<input id="phone" type="tel" autocomplete="tel" required></label>';
    root().querySelector('.body').appendChild(form);
    on('entry-submit',function(){
      var pid=document.getElementById('pid').value.trim(), phone=document.getElementById('phone').value.trim();
      if(!pid || !/^\+?[0-9][0-9 -]{6,19}$/.test(phone)) { showEntryError('请填写被试编号，并检查手机号是否完整。'); return; }
      app.data=newData(pid,phone); app.started=performance.now(); app.stageStarted=performance.now();
      if(app.data.group==='invalid_group_parameter'){showEntryError('实验链接缺少组别参数，请通过研究者提供的专属链接进入。');return;}
    page('设备检查','请确认你正在使用电脑键盘，稍后会分别测试方向键。','继续',function(){ keyboardCheckLeft(); });
    });
  }
  function showEntryError(msg) { var b=root().querySelector('.body'); var e=document.createElement('p');e.className='error';e.textContent=msg;b.appendChild(e); }
  function keyboardCheckLeft() {
    render('设备检查','按键盘上的 <b>← 左方向键</b>。<p id="key-status" class="key-status">尚未检测到按键</p>',button('请先按 ←','id="left-ok" disabled'));
    var btn=document.getElementById('left-ok');
    function checkKey(e){
      if(e.key==='ArrowLeft'){
        e.preventDefault();
        document.removeEventListener('keydown',checkKey);
        var status=document.getElementById('key-status');
        if(status) status.textContent='已检测到 ← 左方向键';
        btn.disabled=false;
        btn.textContent='继续';
      }
    }
    document.addEventListener('keydown',checkKey);
    on('left-ok',keyboardCheckRight);
  }
  function keyboardCheckRight() {
    render('设备检查','现在按键盘上的 <b>→ 右方向键</b>。<p id="key-status" class="key-status">尚未检测到按键</p>',button('请先按 →','id="right-ok" disabled'));
    var btn=document.getElementById('right-ok');
    function checkKey(e){
      if(e.key==='ArrowRight'){
        e.preventDefault();
        document.removeEventListener('keydown',checkKey);
        var status=document.getElementById('key-status');
        if(status) status.textContent='已检测到 → 右方向键';
        btn.disabled=false;
        btn.textContent='继续';
      }
    }
    document.addEventListener('keydown',checkKey);
    on('right-ok',startNFC);
  }
  function startNFC() { app.data.stage_seconds.entry=Math.round(performance.now()-app.stageStarted)/1000; app.stageStarted=performance.now(); app.nfcIndex=0; page('日常思考习惯','请根据你平时的实际情况作答。<br>1 = 完全不符合，7 = 完全符合。','开始作答',function(){showNFCItem();}); }
  function showNFCItem() {
    if(app.nfcIndex>=NFC.length) { app.data.nfc_total=app.data.nfc.reduce(function(s,r){return s+r.scored;},0); app.data.stage_seconds.nfc=Math.round(performance.now()-app.stageStarted)/1000; app.levelIndex=0; startLevel(); return; }
    var i=app.nfcIndex;
    var buttons='<div class="scale">';
    for(var v=1;v<=7;v++) buttons+='<button class="scale-btn" data-value="'+v+'">'+v+'</button>';
    buttons+='</div><div class="scale-anchors"><span>1 = 完全不符合</span><span>7 = 完全符合</span></div>';
    render('日常思考习惯　'+(i+1)+' / 17','<p class="item">'+esc(NFC[i])+'</p>'+buttons,'');
    root().querySelectorAll('[data-value]').forEach(function(el){el.addEventListener('click',function(){
      var raw=Number(el.getAttribute('data-value')); app.data.nfc.push({item:i+1,raw:raw,scored:REVERSE[i+1]?8-raw:raw}); app.nfcIndex++;showNFCItem();
    });});
  }
  function startLevel() {
    if(app.levelIndex>=LEVELS.length) { app.data.stage_seconds.nback=Math.round(performance.now()-app.stageStarted)/1000; startCAD();return; }
    app.n=LEVELS[app.levelIndex]; app.ruleAttempt=0; showRuleInstruction();
  }
  function showRuleInstruction() {
    var n=app.n;
    page(LABEL[n]+'任务 · 规则理解','请判断当前字母与<strong class="accent">往前数 '+n+' 个位置</strong>的字母是否相同。<br><br><strong class="green">相同：按 → 右方向键</strong><br><strong class="red">不同：按 ← 左方向键</strong><br><strong class="red">前面还不够 '+n+' 个字母、无法比较：也按 ← 左方向键</strong><br><br>正式任务中，先出现“+”注视点，随后出现字母。<strong class="accent">只在字母出现时按键</strong>，并在字母消失前作答。','看示例',function(){showRuleExample(0);});
  }
  function makeExample(n,same) {
    var a=[];for(var i=0;i<n+2;i++) a.push(choose(ALPHABET)); var pos=a.length-1-n;
    if(same)a[a.length-1]=a[pos]; else if(a[a.length-1]===a[pos])a[a.length-1]=choose(ALPHABET.filter(function(x){return x!==a[pos];}));
    return {letters:a,pos:pos,same:same};
  }
  function showRuleExample(which) {
    if(which>=2) { formalInstruction();return; }
    var same=which===0, ex=makeExample(app.n,same), line=ex.letters.map(function(c,i){return i===ex.letters.length-1?'<b class="accent">【当前：'+c+'】</b>':(i+1)+'. '+c;}).join('　');
    var opts='<div class="choice-grid">';
    for(var p=1;p<ex.letters.length;p++)opts+=button('第 '+p+' 个','data-position="'+p+'"','choice');
    opts+='</div>';
    render(LABEL[app.n]+'任务 · 示例 '+(which+1),'<p>'+line+'</p><p>从当前字母往前数 '+app.n+' 个位置，应该比较第几个字母？</p>'+opts,'');
    root().querySelectorAll('[data-position]').forEach(function(btn){btn.addEventListener('click',function(){
      var pos=Number(btn.getAttribute('data-position'));
      if(pos!==ex.pos+1){app.data.understanding.push({n:app.n,example:which+1,step:'position',selected_position:pos,correct_position:ex.pos+1,passed:false});page('再看一个示例','从当前字母往前数 '+app.n+' 个位置，应比较第 '+(ex.pos+1)+' 个字母。','再试一次',function(){showRuleExample(which);});return;}
      app.data.understanding.push({n:app.n,example:which+1,step:'position',selected_position:pos,correct_position:ex.pos+1,passed:true});
      askExampleResponse(which,ex,line);
    });});
  }
  function askExampleResponse(which,ex,line){
    var opts='<div class="choice-grid">'+button('← 不同','data-answer="left"','choice')+button('相同 →','data-answer="right"','choice')+'</div>';
    render(LABEL[app.n]+'任务 · 示例 '+(which+1),'<p>'+line+'</p><p>请判断当前字母与目标位置的字母是否相同，并选择按键。</p>'+opts,'');
    root().querySelectorAll('[data-answer]').forEach(function(btn){btn.addEventListener('click',function(){
      var key=btn.getAttribute('data-answer'),correct=ex.same?'right':'left',passed=key===correct;
      app.data.understanding.push({n:app.n,example:which+1,step:'response',letters:ex.letters.join(''),target_position:ex.pos+1,key:key,correct_key:correct,passed:passed});
      if(passed)showRuleExample(which+1);else page('再看一个示例','两个字母'+(ex.same?'相同，应按→右方向键。':'不同，应按←左方向键。'),'再试一次',function(){showRuleExample(which);});
    });});
  }
  function formalInstruction() {
    page(LABEL[app.n]+'任务 · 正式任务规则','每个区块有 32 轮。每轮先显示“+”约 2 秒，随后显示一个字母约 1.5 秒。<br><br><strong class="accent">看到字母时立即判断并按键：</strong><br><strong class="green">如果当前字母与往前数 '+app.n+' 个位置的字母相同，请按键盘上的 → 右方向键。</strong><br><strong class="red">如果当前字母与往前数 '+app.n+' 个位置的字母不同，请按键盘上的 ← 左方向键。</strong><br><strong class="red">如果前面还没有足够字母进行比较，也请按键盘上的 ← 左方向键。</strong><br><br>请只在字母呈现期间按一次键，尽量又快又准确。','开始第 1 区块',function(){startBlock(app.n,1,'experience');});
  }
  function makeBlock(n) {
    var targetPos=shuffle(Array.from({length:32-n},function(_,i){return i+n;})).slice(0,8).sort(function(a,b){return a-b;});
    var set={};targetPos.forEach(function(x){set[x]=1;});var letters=[];
    for(var i=0;i<32;i++){var prev=i>=n?letters[i-n]:null; letters.push(set[i]?prev:choose(ALPHABET.filter(function(c){return c!==prev;})));}
    return letters.map(function(letter,i){var target=i>=n&&letter===letters[i-n];return {letter:letter,target:target,correct_key:target?'right':'left',prefix:i<n};});
  }
  function startBlock(n,block,stage) {
    hideUI();app.block={n:n,block:block,stage:stage,trials:makeBlock(n),index:0,rows:[],phase:'fix',phaseStart:null,response:null};
    app.block.rows=[];
  }
  function finishBlock(b) {
    var targets=b.rows.filter(function(r){return r.target;}), non=b.rows.filter(function(r){return !r.target;});
    var hit=targets.filter(function(r){return r.correct;}).length,rej=non.filter(function(r){return r.correct;}).length;
    app.data.nback=app.data.nback.concat(b.rows);
    if(b.stage==='payout') { app.data.payout.block_completed=true; app.data.status='completed'; app.data.stage_seconds.payout=Math.round(performance.now()-app.payoutStart)/1000; showCompletion();return; }
    page('本区块已完成','相同字母试次正确率：'+(100*hit/Math.max(1,targets.length)).toFixed(1)+'%<br>不同字母试次正确率：'+(100*rej/Math.max(1,non.length)).toFixed(1)+'%','继续',function(){
      if(b.block===1)startBlock(b.n,2,'experience'); else showTLX(b.n);
    });
  }
  function showTLX(n) {
    var html='<p>请评价刚才两个区块的体验。每项请选择 1–20 分：1 分表示最接近左侧描述，20 分表示最接近右侧描述。请选择最符合实际体验的分数。</p><div class="ratings">';
    TLX.forEach(function(item,i){html+='<div class="rating"><label>'+item[2]+'</label><div class="rating-anchors"><span>'+item[3]+'</span><span>'+item[4]+'</span></div><div class="rating-values">';for(var v=1;v<=20;v++)html+='<label><input type="radio" name="r'+i+'" value="'+v+'"><small>'+v+'</small></label>';html+='</div></div>';});html+='</div>';
    render(LABEL[n]+'任务评价',html,button('提交评价','id="tlx-submit"'));
    on('tlx-submit',function(){var scores={},ok=true;TLX.forEach(function(x,i){var e=root().querySelector('input[name="r'+i+'"]:checked');if(!e)ok=false;else scores[x[0]]=Number(e.value);});if(!ok){showEntryError('请完成全部 7 项评价。');return;}scores.n=n;app.data.tlx.push(scores);app.levelIndex++;startLevel();});
  }
  function startCAD() {
    app.data.stage_seconds.cad=0;app.cadStart=performance.now();
    page('任务选择','每轮会显示两个任务和完成每个任务可获得的积分。<br><br>请点击你更愿意接受的选项。选择结束后，程序会从动态积分阶段随机抽取一轮完成。你将完成该轮中自己选中的任务，并按当时显示的积分获得相应比例的额外报酬。','开始',function(){
      page('确认选择规则','如果程序抽中一轮，你需要完成哪一个任务？','',function(){});
      render('确认选择规则','如果程序抽中一轮，你需要完成哪一个任务？',button('当时自己选中的任务','data-under="selected"','choice')+button('该轮积分最高的任务','data-under="highest"','choice'));
      root().querySelectorAll('[data-under]').forEach(function(b){b.addEventListener('click',function(){var ok=b.getAttribute('data-under')==='selected';app.data.cad_understanding.push({passed:ok});if(ok)startEqualCAD();else page('再确认一下','抽中一轮后，你需要完成当时自己选择的任务。','明白了',startEqualCAD);});});
    });
  }
  function allPairs(){var a=[];for(var i=0;i<LEVELS.length;i++)for(var j=i+1;j<LEVELS.length;j++)a.push([LEVELS[i],LEVELS[j]]);return a;}
  function showOffer(phase,ordinal,left,right,lv,rv,done) {
    var labels=['<b>'+LABEL[left]+'任务</b><br>'+ (lv/100).toFixed(2)+' 积分','<b>'+LABEL[right]+'任务</b><br>'+ (rv/100).toFixed(2)+' 积分'];
    render((phase==='equal'?'等额积分选择':'动态积分选择')+'　'+ordinal,'请选择你更愿意接受的选项。','');
    var area=root().querySelector('.body');area.innerHTML+='<div class="choice-grid">'+button(labels[0],'data-pick="0"','choice')+button(labels[1],'data-pick="1"','choice')+'</div>';
    root().querySelectorAll('[data-pick]').forEach(function(b){b.addEventListener('click',function(){done(Number(b.getAttribute('data-pick')));});});
  }
  function recordOffer(phase,left,right,vals,idx,ordinal,extra) {
    var start=performance.now();showOffer(phase,ordinal,left,right,vals[0],vals[1],function(sel){
      var row={id:app.data.cad.length+1,phase:phase,left_n:left,right_n:right,left_cents:vals[0],right_cents:vals[1],selected_n:[left,right][sel],selected_cents:vals[sel],rt_ms:Math.round(performance.now()-start)};
      if(extra)Object.keys(extra).forEach(function(k){row[k]=extra[k];});app.data.cad.push(row);idx(row);
    });
  }
  function startEqualCAD() {
    app.equalPairs=shuffle(allPairs().concat(allPairs(),allPairs()));app.equalIndex=0;app.votes={};allPairs().forEach(function(p){app.votes[p.join('-')]={};app.votes[p.join('-')][p[0]]=0;app.votes[p.join('-')][p[1]]=0;});nextEqualCAD();
  }
  function nextEqualCAD() {
    if(app.equalIndex>=18){page('动态积分选择','接下来，两个任务对应的积分可能不同。请继续选择你更愿意接受的选项。','继续',startDynamicCAD);return;}
    var pair=app.equalPairs[app.equalIndex],ord=app.equalIndex+1,left=choose(pair),right=pair[0]===left?pair[1]:pair[0];
    recordOffer('equal',left,right,[EQUAL,EQUAL],function(row){app.votes[pair.join('-')][row.selected_n]++;app.equalIndex++;nextEqualCAD();},ord,{pair:pair});
  }
  function startDynamicCAD(){app.dynamicPairs=shuffle(allPairs());app.dynamicPairIndex=0;app.dynamicRows=[];app.byLevel={1:[],2:[],3:[],4:[]};nextDynamicPair();}
  function nextDynamicPair(){
    if(app.dynamicPairIndex>=6){app.data.pair_results=app.pairResults;app.data.global_sv={};LEVELS.forEach(function(n){var a=app.byLevel[n];app.data.global_sv[n]=a.reduce(function(s,x){return s+x;},0)/a.length;});var chosen=choose(app.dynamicRows);app.data.payout={drawn_choice_id:chosen.id,n:chosen.selected_n,shown_points:chosen.selected_cents/100,block_completed:false};app.data.stage_seconds.cad=Math.round(performance.now()-app.cadStart)/1000;app.payoutStart=performance.now();page('抽签结果','程序抽中了你选择【'+LABEL[chosen.selected_n]+'任务】的一轮，当时显示 '+(chosen.selected_cents/100).toFixed(2)+' 积分。<br><br>请完成该任务的一个区块。完成后，你将根据该积分获得额外报酬。','开始任务',function(){startBlock(chosen.selected_n,1,'payout');});return;}
    var pair=app.dynamicPairs[app.dynamicPairIndex],key=pair.join('-'),floating=app.votes[key][pair[0]]>=app.votes[key][pair[1]]?pair[0]:pair[1],fixed=pair[0]===floating?pair[1]:pair[0];
    app.dynamicState={pair:pair,floating:floating,fixed:fixed,stepIndex:0,value:EQUAL};nextDynamicOffer();
  }
  function nextDynamicOffer(){var d=app.dynamicState;if(d.stepIndex>=6){var sv=d.value/FIXED;app.pairResults.push({pair:d.pair,floating_n:d.floating,fixed_n:d.fixed,ip_points:d.value/100,floating_sv:1,fixed_sv:sv});app.byLevel[d.floating].push(1);app.byLevel[d.fixed].push(sv);app.dynamicPairIndex++;nextDynamicPair();return;}
    var left=choose(d.pair),right=left===d.pair[0]?d.pair[1]:d.pair[0],values=[left===d.floating?d.value:FIXED,right===d.floating?d.value:FIXED],round=d.stepIndex+1,ord=app.dynamicPairIndex*6+round;
    recordOffer('dynamic',left,right,values,function(row){var direction=row.selected_n===d.floating?-1:1;d.value=Math.max(0,Math.min(FIXED,d.value+direction*STEPS[d.stepIndex]));row.pair=d.pair;row.pair_index=app.dynamicPairIndex+1;row.round=round;row.floating_n=d.floating;row.fixed_n=d.fixed;row.step_cents=STEPS[d.stepIndex];row.updated_floating_cents=d.value;app.dynamicRows.push(row);d.stepIndex++;nextDynamicOffer();},ord,{pair:d.pair});
  }
  function showCompletion(){app.data.elapsed_seconds=Math.round((performance.now()-app.started)/1000);app.data.status='completed';submitData();}
  function submitData(){
    app.data.finished_at=new Date().toISOString();var filename='study2a_'+app.data.session_id+'.json';
    render('正在提交数据','请保持此页面打开，直到提交完成。','');
    fetch('https://pipe.jspsych.org/api/data/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({experimentID:EXPERIMENT_ID,filename:filename,data:JSON.stringify(app.data)})})
    .then(function(res){return res.json().then(function(body){if(!res.ok)throw new Error(body.message||body.error||('HTTP '+res.status));return body;});})
    .then(function(){page('实验已完成','数据已成功提交。谢谢你的参与。','结束',function(){try{document.exitFullscreen();}catch(e){};app.finished=true;window.study2aFinished=true;});})
    .catch(function(err){render('数据提交未完成','当前网络未确认数据已保存。请保持页面打开并重试。<br><small>'+esc(err.message)+'</small>',button('重试提交','id="retry"'));on('retry',submitData);});
  }
  function keyDown(e){
    if(e.repeat)return;
    if(app && app.block && app.block.phase==='letter' && app.block.phaseStart!==null && (e.key==='ArrowLeft'||e.key==='ArrowRight')){
      var now=performance.now(),rt=now-app.block.phaseStart;if(rt>=0&&rt<=1500&&app.block.response===null){app.block.response=e.key==='ArrowRight'?'right':'left';app.block.rt_ms=Math.round(rt);}e.preventDefault();
    }
  }
  function drawBlockFrame(){
    var b=app.block;if(!b)return;
    if(b.index>=b.trials.length){app.block=null;finishBlock(b);return;}
    var t=b.trials[b.index],stim=app.stim;
    if(b.phase==='fix'){
      stim.setText('+');stim.setColor(new app.util.Color('#20242a'));stim.draw();
      if(b.phaseStart===null)b.phaseStart=performance.now();
      else if(performance.now()-b.phaseStart>=2000){b.fixation_duration_ms=Math.round(performance.now()-b.phaseStart);b.phase='letter';b.phaseStart=null;b.response=null;b.rt_ms=null;}
    } else {
      stim.setText(t.letter);stim.setColor(new app.util.Color(COLORS[b.n]));stim.draw();
      if(b.phaseStart===null)b.phaseStart=performance.now();
      else if(performance.now()-b.phaseStart>=1500){
        var row={stage:b.stage,n:b.n,block:b.block,trial:b.index+1,letter:t.letter,target:t.target,prefix:t.prefix,correct_key:t.correct_key,key:b.response,omission:b.response===null,correct:b.response===t.correct_key,rt_ms:b.rt_ms,fixation_duration_ms:b.fixation_duration_ms,stimulus_duration_ms:Math.round(performance.now()-b.phaseStart)};
        b.rows.push(row);b.index++;b.phase='fix';b.phaseStart=null;
      }
    }
  }
  function frame(){
    if(!app)return;
    if(app.pageDone){app.pageDone=false;var f=app.pageFn;app.pageFn=null;if(f)f();}
    if(app.block)drawBlockFrame();else {app.stim.setText('');}
  }
  window.study2aInit=function(psychoJS,visual,util){
    app={psychoJS:psychoJS,visual:visual,util:util,pageDone:false,pageFn:null,levelIndex:0,pairResults:[]};
    window.study2aFinished=false;
    app.stim=new visual.TextStim({win:psychoJS.window,name:'study2aStimulus',text:'',font:'Arial',pos:[0,0],height:0.12,wrapWidth:1.4,units:'height',color:new util.Color('#20242a'),alignHoriz:'center',alignVert:'center',autoLog:false});
    document.addEventListener('keydown',keyDown);
    showWelcome();
  };
  window.study2aFrame=frame;
})();
