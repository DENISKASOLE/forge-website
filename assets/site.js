(function(){
  var items=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    items.forEach(function(el){el.classList.add('in');});
  } else {
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:0.06});
    items.forEach(function(el){io.observe(el);});
  }

  var WA='https://wa.me/971567088638?text=';

  // mobile menu
  var burger=document.querySelector('.burger'), drawer=document.getElementById('drawer');
  function menu(open){drawer.classList.toggle('open',open);burger.setAttribute('aria-expanded',open);burger.setAttribute('aria-label',open?'Close menu':'Open menu');}
  burger.addEventListener('click',function(){menu(!drawer.classList.contains('open'));});
  drawer.addEventListener('click',function(e){if(e.target.closest('a'))menu(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&drawer.classList.contains('open')){menu(false);burger.focus();}});

  // package and goal buttons preselect the form
  var f=document.getElementById('enquiry-form');
  if(f){
  document.addEventListener('click',function(e){
    var a=e.target.closest('[data-pick],[data-goal]'); if(!a)return;
    if(a.dataset.pick){f.elements.plan.value=a.dataset.pick;document.getElementById('f-more').open=true;planText();}
    if(a.dataset.goal){var r=f.querySelector('input[name=goal][value="'+a.dataset.goal+'"]');if(r)r.checked=true;}
  });

  // only in-person sessions start with a free one, so the heading and button follow the plan
  function online(){return f.elements.plan.value.indexOf('Online')===0;}
  function planText(){
    var o=online();
    document.getElementById('enq-title').textContent=o?'Start online coaching.':'Book your free first session.';
    document.getElementById('enq-lead').textContent=o?'I write your training and nutrition plan, review your check-ins and form videos, and update the plan as you go.':'We talk about your goal, I look at how you move, and you decide afterwards if you want to continue.';
  }
  f.elements.plan.addEventListener('change',planText);
  // a service page preselects its own service
  var dp=document.querySelector('[data-default-plan]');
  if(dp){f.elements.plan.value=dp.dataset.defaultPlan;planText();}

  // form opens WhatsApp with the details filled in. Same tab, because in-app browsers block new ones.
  var ferr=document.getElementById('f-err');
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var el=f.elements, name=el.name.value.trim(), area=el.area.value.trim(), msg=el.msg.value.trim();
    ferr.textContent=name?'':'Please add your name so I know who is writing.';
    el.name.setAttribute('aria-invalid',!name);
    if(!name){el.name.focus();return;}
    var lines=[online()?"Hi Denis, I'd like to start online coaching.":"Hi Denis, I'd like to book my free first session.",'Name: '+name];
    if(area) lines.push('Area: '+area);
    if(el.goal.value) lines.push('Goal: '+el.goal.value);
    if(el.when.value.trim()) lines.push('Best times: '+el.when.value.trim());
    if(el.plan.selectedIndex) lines.push('Interested in: '+el.plan.value);
    if(msg) lines.push('About me: '+msg);
    document.dispatchEvent(new Event('enquiry-sent'));
    location.href=WA+encodeURIComponent(lines.join('\n'));
  });
  }

  // solo or buddy prices
  var tg=document.getElementById('buddy-toggle'); if(tg){ tg.hidden=false;
  tg.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b)return;
    var duo=b.dataset.mode==='duo';
    tg.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
    document.querySelectorAll('#tiers .card').forEach(function(c){
      c.querySelector('.amt').textContent=duo?c.dataset.duo:c.dataset.solo;
      c.querySelector('.per').textContent=duo?c.dataset.duoper:c.dataset.per;
      c.querySelector('[data-pick]').dataset.pick=(duo?'Buddy package, ':'Private coaching, ')+c.dataset.n+' sessions';
    });
    document.getElementById('tier-status').textContent=duo?'Showing prices for two people':'Showing prices for one person';
  });

  }

  // calorie and macro estimate (Mifflin-St Jeor)
  var cf=document.getElementById('calc-form'), out=document.getElementById('calc-out'), cerr=document.getElementById('calc-err');
  if(cf){
  cf.addEventListener('input',function(){out.hidden=true;});
  cf.addEventListener('submit',function(e){
    e.preventDefault(); cerr.textContent='';
    var bad=[cf.elements.age,cf.elements.height,cf.elements.weight].filter(function(i){var ok=i.checkValidity();i.setAttribute('aria-invalid',!ok);return !ok;})[0];
    if(bad){out.hidden=true;cerr.textContent='Please check your '+bad.name+'. It should be between '+bad.min+' and '+bad.max+'.';bad.focus();return;}
    var male=cf.elements.sex.value==='m', w=+cf.elements.weight.value, h=+cf.elements.height.value, aim=cf.elements.aim.value, m2=h*h/10000;
    var keep=(10*w+6.25*h-5*cf.elements.age.value+(male?5:-161))*cf.elements.activity.value, floor=male?1500:1200;
    var bmi=w/m2, note='Use this as a starting point for two weeks, then adjust to what the scale and your energy tell you.', kcal=keep, stop='';
    if(bmi<18.5){stop='Your weight is low for your height. Please speak to your doctor before you change how you eat.';}
    else if(aim==='Lose fat'){
      if(bmi<20){note='You are already light for your height, so this shows calories to maintain your weight. Building strength is a better goal for you right now.';}
      else{
        kcal=keep*0.8;
        if(kcal<floor&&keep>=floor+100){kcal=floor;note='I kept this at a sensible minimum, so your progress will be steady. '+note;}
      }
    }else if(aim==='Build muscle'){kcal=keep*1.08;}
    kcal=Math.round(kcal/10)*10;
    if(!stop&&(kcal<floor||kcal>4500)) stop='Your numbers need a closer look than a calculator can give. Message me and we will go through them together.';
    var send=document.getElementById('r-send');
    document.getElementById('r-nums').hidden=!!stop;
    document.getElementById('r-note').textContent=stop||note;
    document.getElementById('r-label').textContent=stop?'Message me':'Send me these numbers';
    if(stop){send.href=WA+encodeURIComponent("Hi Denis, I used the calculator on your website and I'd like your help with my nutrition.\nGoal: "+aim);}
    else{
      var p=Math.round(1.8*Math.min(w,27*m2)), fat=Math.round(kcal*0.28/9), c=Math.max(0,Math.round((kcal-p*4-fat*9)/4));
      document.getElementById('r-kcal').textContent=kcal.toLocaleString('en-US');
      document.getElementById('r-p').textContent=p+'g';
      document.getElementById('r-f').textContent=fat+'g';
      document.getElementById('r-c').textContent=c+'g';
      send.href=WA+encodeURIComponent("Hi Denis, I used the calculator on your website.\nGoal: "+aim+'\nEstimate: '+kcal+' calories, '+p+'g protein, '+fat+'g fats, '+c+"g carbs.\nI'd like to talk about coaching.");
    }
    out.hidden=false; out.focus({preventScroll:true}); out.scrollIntoView({block:'nearest'});
  });
  }

  // phone booking bar: shows after the top of the page, hides at the form
  var bar=document.getElementById('mbar'), top=document.querySelector('.hero,.phero'), enq=document.getElementById('enquire');
  if('IntersectionObserver' in window&&(top||!enq)){
    var vis={top:!!top};
    var bo=new IntersectionObserver(function(es){es.forEach(function(x){vis[x.target===enq?'enq':'top']=x.isIntersecting;});bar.classList.toggle('show',!vis.top&&!vis.enq);});
    if(top) bo.observe(top);
    if(enq) bo.observe(enq);
  }

  // Google Analytics: only when an ID is set in src/site.json, and only after the visitor accepts
  var ga=document.documentElement.dataset.ga;
  if(ga){
    var KEY='analytics-choice', choice=null;
    try{choice=localStorage.getItem(KEY);}catch(e){}
    var load=function(){
      if(window.gtag)return;
      window.dataLayer=window.dataLayer||[]; window.gtag=function(){dataLayer.push(arguments);};
      gtag('js',new Date()); gtag('config',ga);
      var t=document.createElement('script'); t.async=true; t.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ga); document.head.appendChild(t);
    };
    var ask=function(){
      if(document.querySelector('.consent'))return;
      var d=document.createElement('section'); d.className='consent'; d.setAttribute('aria-label','Cookie choice');
      d.innerHTML='<p>Can I use Google Analytics cookies to see which pages people read? <a href="/privacy">Privacy</a></p><div><button type="button" class="btn" data-v="no">No thanks</button><button type="button" class="btn" data-v="yes">Accept</button></div>';
      d.addEventListener('click',function(e){
        var b=e.target.closest('[data-v]'); if(!b)return;
        var had=choice==='yes'; choice=b.dataset.v;
        try{localStorage.setItem(KEY,choice);}catch(x){}
        d.remove();
        if(choice==='yes') load();
        else if(had){
          document.cookie.split(';').forEach(function(c){var n=c.split('=')[0].trim();if(n.indexOf('_ga')===0){[location.hostname,'.'+location.hostname.replace(/^www\./,'')].forEach(function(h){document.cookie=n+'=;Max-Age=0;path=/;domain='+h;});}});
          location.reload();
        }
      });
      document.body.appendChild(d);
    };
    if(choice==='yes') load(); else if(choice!=='no') ask();
    document.getElementById('cookie-settings').addEventListener('click',ask);
    // counts taps on WhatsApp and phone links as enquiries
    document.addEventListener('click',function(e){
      var a=e.target.closest('a[href^="https://wa.me"],a[href^="tel:"]');
      if(a&&window.gtag) gtag('event','generate_lead',{method:a.protocol==='tel:'?'phone':'whatsapp'});
    });
    document.addEventListener('enquiry-sent',function(){if(window.gtag) gtag('event','generate_lead',{method:'booking form',transport_type:'beacon'});});
  }
})();
