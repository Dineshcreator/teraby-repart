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
const photos=[], picker=$('#photos'), submit=$('#submitQuote'), review=$('#review');
function supportsFiles(){
  try{return !!(photos.length && navigator.share && navigator.canShare?.({files:photos.map(p=>p.file)}))}
  catch{return false}
}
function renderPhotos(){
  $('#thumbs').replaceChildren();
  for(const [i,photo] of photos.entries()){
    const item=document.createElement('div'), remove=document.createElement('button');
    remove.type='button';remove.textContent='×';
    remove.setAttribute('aria-label','Remove photo '+(i+1));
    remove.onclick=()=>{
      URL.revokeObjectURL(photo.url);
      photos.splice(i,1);$('#photoError').textContent='';renderPhotos();$('#pick').focus()
    };
    item.append(photo.img,remove);$('#thumbs').append(item)
  }
  $('#count').textContent=photos.length+' / 4';
  $('#pick').disabled=photos.length>=4;
  const share=supportsFiles();
  submit.textContent=share?'Share photos & quote':active?'Continue to WhatsApp':'Prepare request';
  $('#hint').textContent=share?
    'Choose WhatsApp, select the chat and tap Send. '+(active?'Teraby is +'+phone+'.':'Teraby’s number is not connected yet. You choose the recipient.'):
    (photos.length?'This browser can’t share these files. Attach the photos manually in WhatsApp. ':'')+
    (active?'The chat will open with your quote text.':'Teraby’s number is not connected yet. You can copy the request.');
}
$('#pick').onclick=()=>picker.click();
let generation=0;
modal.addEventListener('close',()=>{
  generation++;
  for(const p of photos)URL.revokeObjectURL(p.url);
  photos.length=0;picker.value='';submit.disabled=false;$('#photoError').textContent='';renderPhotos()
});
picker.onchange=async()=>{
  const batch=Array.from(picker.files), session=generation, errors=new Set();
  picker.value='';submit.disabled=true;$('#pick').disabled=true;
  $('#photoError').textContent='';
  for(const file of batch){
    if(photos.length>=4){errors.add('Remove a photo to add another.');break}
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)){errors.add('Please use JPG, PNG or WebP.');continue}
    if(file.size>5000000){errors.add('Each photo must be 5 MB or less.');continue}
    const url=URL.createObjectURL(file),img=new Image();
    img.alt=file.name;img.src=url;
    try{await img.decode()}catch{URL.revokeObjectURL(url);if(session!==generation)return;errors.add('Could not read a photo. Choose another image.');continue}
    if(session!==generation){URL.revokeObjectURL(url);return}
    photos.push({file,url,img})
  }
  $('#photoError').textContent=[...errors].join(' ');
  submit.disabled=false;renderPhotos()
};
renderPhotos();
form.onsubmit=async e=>{
  e.preventDefault();
  if(submit.disabled)return;
  const message=['Hi Teraby RePart, please quote for this replacement.','Part: '+$('#part').value.trim(),'Quantity: '+$('#qty').value,$('#info').value.trim(),photos.length?'Part photos: '+photos.length:''].filter(Boolean).join('\n');
  const link='https://wa.me/'+phone+'?text='+encodeURIComponent(message);
  const note=$('#review p'), share=supportsFiles(),session=generation;
  $('#msg').value=message;form.hidden=true;review.hidden=false;modal.scrollTop=0;
  $('#direct').hidden=!active;if(active)$('#direct').href=link;
  if(share){
    note.textContent='Choose WhatsApp and check the recipient before sending.';
    try{
      await navigator.share({files:photos.map(p=>p.file),text:message});
      if(session===generation)note.textContent='Check WhatsApp. If the quote text was left out, copy it below and send it in the same chat.'
    }catch(err){
      if(session===generation)note.textContent=err.name==='AbortError'?'Sharing cancelled. Select Edit details to try again.':'Sharing unavailable. Copy the quote and attach your photos in WhatsApp.'
    }
  }else{
    note.textContent=(active?'Check the WhatsApp chat before sending.':'Your quote is ready to copy. No message has been sent.')+(photos.length?' Attach your photos manually in WhatsApp.':'');
    if(active)window.open(link,'_blank','noopener,noreferrer')
  }
};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#msg').value);$('#status').textContent='Copied. Paste into WhatsApp.'}catch{$('#msg').select();$('#status').textContent='Select Copy on your device to copy the highlighted text.'}};
