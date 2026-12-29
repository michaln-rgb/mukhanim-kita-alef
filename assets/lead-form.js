// Lead forms on all pages. Sends the details to Michal Wolf's inbox through Web3Forms.
// The key is public by design: it can only send mail to the address it was created for.
// If it is emptied, the form says plainly that nothing was sent.
(function(){
  var ACCESS_KEY='d86d2679-371e-4113-b9a7-2d128298c0bd';
  var CALL='אפשר להתקשר אליי: <a href="tel:+972544872867" dir="ltr">054-4872867</a>';

  var form=document.getElementById('lead-form'), f=form.elements;
  var msg=form.querySelector('.form-msg'), button=form.querySelector('[type=submit]');

  // Hidden from people; only bots tick it.
  var trap=document.createElement('input');
  trap.type='checkbox';trap.name='botcheck';trap.hidden=true;trap.tabIndex=-1;
  form.appendChild(trap);

  function chosen(name){
    return Array.prototype.filter.call(document.querySelectorAll('input[name="'+name+'"]'),function(i){return i.checked})
      .map(function(i){return i.value}).join(', ');
  }

  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(button.disabled)return;
    var name=f.name.value.trim(), phone=f.phone.value.replace(/[\s-]/g,'');
    var okPhone=/^(\+972|0)\d{8,9}$/.test(phone);
    f.name.setAttribute('aria-invalid',!name);
    f.phone.setAttribute('aria-invalid',!okPhone);
    if(!name){msg.textContent='נשמח לדעת איך קוראים לכם';f.name.focus();return}
    if(!okPhone){msg.textContent='נראה שמספר הטלפון לא מלא';f.phone.focus();return}
    if(!ACCESS_KEY){msg.innerHTML='הטופס עדיין לא פעיל, והפרטים לא נשלחו. '+CALL;return}

    var page=/\/(index\.html)?$/.test(location.pathname)?'דף הבית':document.title.split(' · ')[0];
    var data={access_key:ACCESS_KEY,subject:'פנייה חדשה מהאתר: '+name,from_name:'מוכנים לכיתה א׳','שם':name,'טלפון':phone};
    if(chosen('interest'))data['מה מעניין']=chosen('interest');
    if(chosen('date'))data['מועד']=chosen('date');
    if(chosen('kind'))data['סוג הפנייה']=chosen('kind');
    data['עמוד']=page;
    if(trap.checked)data.botcheck=true;

    button.disabled=true;
    msg.textContent='הפרטים בדרך…';
    var stop=window.AbortController&&new AbortController(), timer=setTimeout(function(){if(stop)stop.abort()},15000);
    fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data),signal:stop?stop.signal:undefined})
      .then(function(r){return r.json().then(function(j){if(!r.ok||!j.success)throw new Error(j.message)})})
      .then(function(){
        form.reset();
        if(form.querySelector('.thanks')){msg.textContent='';form.classList.add('sent')}
        else msg.innerHTML='תודה! קיבלתי את הפרטים ואחזור אליכם בהקדם.<br>מיכל';
      })
      .catch(function(){msg.innerHTML='משהו השתבש, והפרטים לא נשלחו. אפשר לנסות שוב, או '+CALL.replace('אפשר ','')})
      .then(function(){clearTimeout(timer);button.disabled=false});
  });
})();
