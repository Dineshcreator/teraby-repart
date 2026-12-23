const $=id=>document.getElementById(id);
let site=structuredClone(defaults),items=[],base='',group='All',editing=-1,image='',conflict=false,job=0;
const state=$('state'),editor=$('editor');
function render(){
  const list=$('items');list.replaceChildren();
  const q=$('search').value.trim().toLowerCase();
  const n=items.filter(p=>p.type==='Product').length;
  $('counts').textContent=n+' products · '+items.filter(p=>p.type==='Component').length+' components · '+items.filter(p=>p.type==='Digital').length+' digital';
  items.forEach((p,i)=>{
    if(group!=='All'&&group!==(p.type==='Digital'?'Digital files':p.type+'s')||!(p.name+' '+p.description).toLowerCase().includes(q))return;
    const row=element('article',null,'item'),detail=element('div'),buttons=element('div',null,'actions');
    detail.append(element('strong',p.name),element('p',p.type+(p.example?' · Example':'')),element('p',p.description));
    const edit=element('button','Edit','link'),remove=element('button','Delete','link delete');
    edit.onclick=()=>openItem(i);
    remove.onclick=()=>{if(confirm('Remove '+p.name+' from this draft?'))save(items.filter((_,j)=>i!==j))};
    buttons.append(edit,remove);row.append(photo(p),detail,element('b',p.delivery==="free"?"Free":priceLabel(p)),buttons);list.append(row)
  });
  if(!list.children.length)list.append(element('p',items.length?'No matching items.':'Select Add item to start your catalogue.'));
}
function saved(){
  const draft=JSON.parse(localStorage.getItem(draftKey));
  if(draft)validate(draft.items);
  return draft
}
async function fingerprint(data){
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data)));
  return Array.from(new Uint8Array(hash)).join('-')
}
async function start(reset=false){
  try{
    const live=await loadCatalog();base=await fingerprint(live);
    if(reset)localStorage.removeItem(draftKey);
    const draft=saved();
    const pending=draft&&JSON.stringify(live)!==JSON.stringify(normalize(draft));
    if(draft&&!pending)localStorage.removeItem(draftKey);
    ({items,site}=pending?normalize(draft):live);
    conflict=pending&&draft.base!==base;
    if(conflict)base=draft.base;
    state.textContent=conflict?'Live catalogue changed. Review your draft before replacing it.':pending?'Unpublished draft on this device':'Showing live website';
    $('preview').hidden=!pending;$('publish').disabled=!pending;$('add').disabled=false;
    render();setupPanels()
  }catch{state.textContent='Cannot load catalogue or browser storage. Allow site storage and refresh.'}
  $('reset').disabled=false
}
function save(next,nextSite=site){
  try{
    validate(next);
    localStorage.setItem(draftKey,JSON.stringify({base,items:next,site:nextSite}))
  }catch{
    const message='Could not save. Check browser storage or use smaller photos.';
    if(editor.open)$('error').textContent=message;else {state.textContent=message;$('notice').textContent=message}
    return false
  }
  site=nextSite;items=next;state.textContent=conflict?'Live catalogue changed. Review before publishing.':'Draft saved on this device';
  $('preview').hidden=false;$('publish').disabled=false;render();return true
}
function openItem(index){
  editing=index;const item=items[index];$('entry').reset();
  $('title').textContent=item?'Edit item':'Add item';$('error').textContent='';
  $('save').disabled=false;
  for(const field of ['name','type','price','description'])$(field).value=item?item[field]:field==='type'?'Product':'';
  image=item?.image||'';$('picture').hidden=!image;
  if(image)$('picture').src=image;
  prepareDigital(item);editor.showModal();$('name').focus()
}
$('add').onclick=()=>openItem(-1);
$('cancel').onclick=()=>editor.close();
editor.onclose=()=>{job++};
$('image').onchange=async()=>{
  const f=$('image').files[0];if(!f)return;
  const current=++job;$('save').disabled=true;$('error').textContent='';
  try{
    if(!['image/png','image/webp','image/jpeg'].includes(f.type)||f.size>10000000)throw Error();
    const bitmap=await createImageBitmap(f);
    if(current!==job){bitmap.close();return}
    const scale=Math.min(1,800/Math.max(bitmap.width,bitmap.height)),canvas=element('canvas');
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
    image=canvas.toDataURL('image/jpeg',.8);
    $('picture').src=image;$('picture').hidden=false
  }catch{if(current===job){$('error').textContent='Photo not changed. Choose a valid JPG, PNG or WebP up to 10 MB.';$('image').value=''}}
  finally{if(current===job)$('save').disabled=false}
};
$('entry').onsubmit=async e=>{
  e.preventDefault();if($('save').disabled)return;
  if(!image){$('error').textContent='Please add an item photo.';return}
  const next=[...items],p={name:$('name').value.trim(),type:$('type').value,description:$('description').value.trim(),price:$('price').value,image};
  if(p.type==='Digital'){
    const current=job;
    try{await attachDigital(p)}catch(err){$('error').textContent=err.message;return}
    if(current!==job||!editor.open)return
  }
  if(items[editing]?.example&&image===items[editing].image)p.example=true;
  if(editing<0)next.unshift(p);else next[editing]=p;
  if(save(next)){editor.close();panel('Catalogue');$('search').value='';$('tabs').firstElementChild.click()}
};
$('search').oninput=render;
for(const tab of $('tabs').children)tab.onclick=()=>{
  group=tab.textContent;
  for(const t of $('tabs').children)t.setAttribute('aria-pressed',String(t===tab));
  render()
};
$('reset').onclick=()=>{if(confirm('Discard your local edits and reload the published catalogue?'))start(true)};
$('publish').onclick=async()=>{
  $('instructions').showModal();$('download').disabled=true;$('warning').textContent='Checking for newer changes…';
  try{
    const live=await loadCatalog();
    if(await fingerprint(live)===await fingerprint({items,site})){$('warning').textContent='This catalogue is already live. Refresh the dashboard.';return}
    $('warning').textContent=await fingerprint(live)!==base?'The live catalogue has changed. Compare it with your draft before replacing the file.':'';
    $('download').disabled=false
  }catch{$('warning').textContent='Cannot verify the live version. Check your connection and retry.'}
};
$('done').onclick=()=>$('instructions').close();
$('download').onclick=()=>{
  const link=element('a');link.href=URL.createObjectURL(new Blob([JSON.stringify({items,site},null,2)],{type:'application/json'}));
  link.download='catalog.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
};

