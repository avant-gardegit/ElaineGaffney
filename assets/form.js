(function(){
const form=document.getElementById('contactForm');if(!form)return;
const LINK_RE=/(https?:\/\/|hxxps?:|www\.|<a\s|href\s*=|\[url|\b[a-z0-9-]{2,}\s?(\.|\[\.\]|\(dot\)|\sdot\s)\s?(com|net|org|io|ie|co|uk|eu|de|ru|cn|xyz|top|info|biz|tech|app|dev|ly|me|link|click|shop|site|online|store|live|icu|vip|cc|tv|gl|gd)\b|bit\.ly|t\.me|wa\.me)/i;
const note=document.getElementById('formNote');
function say(t,c){note.textContent=t;note.style.color=c}
form.addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(form);
  const name=data.get('name').trim(),email=data.get('email').trim(),msg=data.get('message').trim();
  if(!name||!email||!msg){say('Please fill in your name, email and message.','#b3261e');return}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){say('Please enter a valid email address.','#b3261e');return}
  if(LINK_RE.test(name)||LINK_RE.test(msg)){say('Links aren’t allowed in messages. Please remove the link and describe it in words instead.','#b3261e');return}
  const subject='Website enquiry: '+data.get('topic');
  const body=['Name: '+name,'Reply email: '+email,'Subject: '+data.get('topic'),'','Message:',msg].join('\n');
  say('Your email app should open with this message. Please press Send there. If it doesn’t open, email elainegaffneyart@gmail.com directly.','#4a5a3c');
  window.location.href='mailto:elainegaffneyart@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
});

})();
