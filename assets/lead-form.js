// Lead forms on all pages. Sends the details to Michal Wolf's inbox through Web3Forms.
// The key is public by design: it can only send mail to the address it was created for.
// If it is emptied, the form says plainly that nothing was sent.
(function(){
  var ACCESS_KEY='d86d2679-371e-4113-b9a7-2d128298c0bd';
  var CALL='אפשר להתקשר אליי: <a href="tel:+972544872867" dir="ltr">054-4872867</a>';

  var form=document.getElementById('lead-form'), f=form.elements;
  var msg=form.querySelector('.form-msg'), button=form.querySelector('[type=submit]');

  // The header button leads here. Put the cursor in the name field, so the click is felt even
  // when the form is already on screen. Not on touch screens, where it would open the keyboard.
  function arrive(){
    if(matchMedia('(hover:hover)').matches)setTimeout(function(){f.name.focus({preventScroll:true})},50);
  }
  document.querySelectorAll('.header a[href="#contact"]').forEach(function(a){a.addEventListener('click',arrive)});
  if(location.hash==='#contact')arrive();

  // Hidden from people; only bots tick it.
  var trap=document.createElement('input');
  trap.type='checkbox';trap.name='botcheck';trap.hidden=true;trap.tabIndex=-1;
  form.appendChild(trap);

  // Message after sending: a toast at the bottom on desktop, under the header on phones
  // (at the bottom it would cover the submit button).
  var css=document.createElement('style');
  css.textContent=
    '.toast{position:fixed;z-index:60;bottom:32px;left:50%;transform:translateX(-50%);display:flex;align-items:flex-start;gap:16px;width:max-content;max-width:560px;padding:20px 20px 20px 12px;border-radius:16px;background:#fff;color:#4A1F2A;box-shadow:0 8px 28px rgba(30,10,16,.28);font-size:16px;line-height:24px;text-align:right}'+
    '.toast[hidden]{display:none}'+
    '.toast svg{flex:none;display:block}'+
    '.toast div{flex:1}'+
    '.toast strong{display:block;font-weight:700;font-size:18px;line-height:26px;margin-bottom:2px}'+
    '.toast a{font-weight:500;text-decoration:underline;text-underline-offset:3px}'+
    '.toast a:hover,.toast button:hover{color:#6A4650}'+
    '.toast button{flex:none;display:block;width:40px;height:40px;padding:0;border:0;background:none;color:inherit;cursor:pointer}'+
    '#lead-form input[aria-invalid="true"]{border:2px solid #C4402F}'+
    '#lead-form .fields input[aria-invalid="true"]{border-color:#E8694F}'+
    '.field-error{display:flex;align-items:flex-start;gap:6px;margin-top:-6px;padding-right:8px;font-size:16px;line-height:22px;color:#A8321F}'+
    '.field-error[hidden]{display:none}'+
    '.field-error svg{flex:none;margin-top:1px}'+
    '.fields .field-error{margin-top:6px;color:#F6B98E}'+ // home page: on bordeaux
    '@media(max-width:640px){.toast{top:84px;bottom:auto;left:16px;right:16px;transform:none;width:auto;max-width:none}}';
  document.head.appendChild(css);

  var OK='<svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#C9D3B4"/><path d="M12.5 20.5 18 26 28 15" stroke="#4A1F2A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'+
    '<div><strong>תודה שפנית אליי!</strong>הפרטים התקבלו, אחזור אלייך בקרוב.</div>';
  var FAIL='<svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#F6B98E"/><path d="M20 11.5V22" stroke="#4A1F2A" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="27.5" r="1.5" fill="#4A1F2A"/></svg>'+
    '<div><strong>משהו השתבש בדרך</strong>אפשר לנסות לשלוח שוב או לכתוב לי ישירות <a href="https://wa.me/972544872867" target="_blank" rel="noopener">בוואטסאפ</a>.</div>';
  var CLOSE='<button type="button" aria-label="סגירת ההודעה"><svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M14 14 26 26M26 14 14 26" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>';

  var live=document.createElement('div'), toast=document.createElement('div'), hideTimer;
  live.setAttribute('role','status');
  toast.className='toast';toast.hidden=true;
  live.appendChild(toast);document.body.appendChild(live);

  function hideToast(){clearTimeout(hideTimer);toast.hidden=true}
  // The thank-you closes by itself after 10 seconds, but not while someone is on it. An error stays until closed.
  function countDown(){clearTimeout(hideTimer);if(toast.dataset.ok)hideTimer=setTimeout(hideToast,10000)}
  function showToast(ok){
    toast.dataset.ok=ok?'1':'';
    toast.innerHTML=(ok?OK:FAIL)+CLOSE;
    toast.hidden=false;
    toast.querySelector('button').addEventListener('click',hideToast);
    countDown();
  }
  ['mouseenter','focusin'].forEach(function(t){toast.addEventListener(t,function(){clearTimeout(hideTimer)})});
  ['mouseleave','focusout'].forEach(function(t){toast.addEventListener(t,countDown)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')hideToast()});

  // Error under a field. An empty text clears it.
  function mark(input,text){
    var box=document.getElementById(input.id+'-error');
    if(!box){
      box=document.createElement('p');box.id=input.id+'-error';box.className='field-error';
      input.insertAdjacentElement('afterend',box);
      input.setAttribute('aria-describedby',box.id);
      input.addEventListener('input',function(){mark(input,'')});
    }
    input.setAttribute('aria-invalid',!!text);
    box.hidden=!text;
    box.innerHTML=text&&'<svg width="16" height="20" viewBox="0 0 16 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="10" r="7"/><path d="M8 6.5V10.5M8 13.2V13.3"/></svg><span>'+text+'</span>';
  }

  function chosen(name){
    return Array.prototype.filter.call(document.querySelectorAll('input[name="'+name+'"]'),function(i){return i.checked})
      .map(function(i){return i.value}).join(', ');
  }

  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(button.disabled)return;
    var name=f.name.value.trim(), phone=f.phone.value.replace(/[\s-]/g,'');
    var okPhone=/^(\+972|0)\d{8,9}$/.test(phone);
    mark(f.name,name?'':'יש להזין שם');
    mark(f.phone,okPhone?'':phone?'יש להזין מספר טלפון תקין':'יש להזין מספר טלפון');
    if(!name||!okPhone){(name?f.phone:f.name).focus();return}
    if(!ACCESS_KEY){msg.innerHTML='הטופס עדיין לא פעיל, והפרטים לא נשלחו. '+CALL;return}

    var page=/\/(index\.html)?$/.test(location.pathname)?'דף הבית':document.title.split(' · ')[0];
    var data={access_key:ACCESS_KEY,subject:'פנייה חדשה מהאתר: '+name,from_name:'מוכנים לכיתה א׳','שם':name,'טלפון':phone};
    if(chosen('interest'))data['מה מעניין']=chosen('interest');
    if(chosen('date'))data['מועד']=chosen('date');
    if(chosen('kind'))data['סוג הפנייה']=chosen('kind');
    data['עמוד']=page;
    if(trap.checked)data.botcheck=true;

    hideToast();
    button.disabled=true;
    msg.textContent='הפרטים בדרך…';
    var stop=window.AbortController&&new AbortController(), timer=setTimeout(function(){if(stop)stop.abort()},15000);
    fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data),signal:stop?stop.signal:undefined})
      .then(function(r){return r.json().then(function(j){if(!r.ok||!j.success)throw new Error(j.message)})})
      .then(function(){form.reset();showToast(true)},function(){showToast(false)})
      .then(function(){clearTimeout(timer);msg.textContent='';button.disabled=false});
  });
})();
