const $=s=>document.querySelector(s), modal=$('dialog'),form=$('form'),phone=WHATSAPP_NUMBER.replace(/\D/g,''),active=/^[1-9]\d{7,14}$/.test(phone);
function edit(){form.hidden=false;$('#review').hidden=true;$('#status').textContent=''}
function openQuote(name=''){edit();if(name)$('#part').value=name;modal.showModal();$('#part').focus()}
document.querySelectorAll('.quote').forEach(btn=>btn.onclick=()=>openQuote());
['Control knob','Cable clip','Battery cover','Electronics enclosure'].forEach((name,i)=>{
const btn=document.createElement('button');btn.className='card';btn.innerHTML='<img alt="" src="part'+i+'.webp"><span aria-hidden="true">+</span>'+name;
btn.setAttribute('aria-label','Request quote for '+name);btn.onclick=()=>openQuote(name);$('#parts .grid').append(btn)
});
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')};
$('#close').onclick=()=>modal.close();$('#edit').onclick=edit;
$('#hint').textContent=active?'Attach photos beside a ruler in WhatsApp after the chat opens.':'Direct chat is not connected yet. You can prepare and copy your request here.';
$('#submitQuote').textContent=active?'Continue to WhatsApp':'Prepare request';
form.onsubmit=e=>{
e.preventDefault();
const message=['Hi Teraby RePart, please quote for this replacement.','Part: '+$('#part').value.trim(),'Quantity: '+$('#qty').value,$('#info').value.trim(),'I can share photos and measurements.'].filter(Boolean).join('\n');
$('#msg').value=message;form.hidden=true;$('#review').hidden=false;
if(active){$('#review p').textContent='Attach photos in WhatsApp and press Send. If the chat didn’t open, copy your request or try again.';window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer')}
};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#msg').value);$('#status').textContent='Copied. Include photos with your message.'}catch{$('#msg').select();$('#status').textContent='Select Copy on your device to copy the highlighted text.'}};
