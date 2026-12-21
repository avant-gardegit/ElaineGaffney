(function(){
const form=document.getElementById('contactForm');if(!form)return;
const LINK_RE=/(https?:\/\/|hxxps?:|www\.|<a\s|href\s*=|\[url|\b[a-z0-9-]{2,}\s?(\.|\[\.\]|\(dot\)|\sdot\s)\s?(com|net|org|io|ie|co|uk|eu|de|ru|cn|xyz|top|info|biz|tech|app|dev|ly|me|link|click|shop|site|online|store|live|icu|vip|cc|tv|gl|gd)\b|bit\.ly|t\.me|wa\.me)/i;
const note=document.getElementById('formNote'),sendBtn=form.querySelector('button[type=submit]');
function say(t,c){note.textContent=t;note.style.color=c}
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(sendBtn.disabled||form.hidden)return;
  const data=new FormData(form);
  const name=data.get('name').trim(),email=data.get('email').trim(),msg=data.get('message').trim();
  if(!name||!email||!msg){say('Please fill in your name, email and message.','#b3261e');return}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){say('Please enter a valid email address.','#b3261e');return}
  if(LINK_RE.test(name)||LINK_RE.test(msg)){say('Links aren’t allowed in messages. Please remove the link and describe it in words instead.','#b3261e');return}
  data.set('name',name);
  data.set('email',email);
  data.set('message',msg);
  sendBtn.disabled=true;say('Sending…','#6a645c');
  try{
    const response=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(data).toString()});
    if(response.status===429){say('This network has reached the limit of three messages per hour. Please try again later.','#b3261e');return}
    if(!response.ok)throw new Error(response.status);
    const focusWasInForm=form.contains(document.activeElement);
    form.reset();
    form.hidden=true;
    say('Thank you. Your message was submitted.','#4a5a3c');
    if(focusWasInForm)note.focus();
    setTimeout(()=>{form.hidden=false},4000);
  }catch{
    say('Sorry, that didn’t send. Please try again in a little while.','#b3261e');
  }finally{sendBtn.disabled=false}
});

})();
