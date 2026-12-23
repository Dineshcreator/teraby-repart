function digitalMode(){
  const show=$('type').value==='Digital',paid=$('delivery').value==='paid';
  $('digital').hidden=!show;$('paid').hidden=!paid;$('free').hidden=paid;
  $('checkout').disabled=!show||!paid;$('fileLink').disabled=$('file').disabled=!show||paid;
  $('price').disabled=show&&!paid;
  $('price').required=show&&paid;
  if(show&&!paid)$('price').value='0'
}
function prepareDigital(p){
  $('delivery').value=p?.delivery||'paid';
  $('checkout').value=p?.delivery==='paid'?p.url:'';
  $('fileLink').value=p?.delivery==='free'&&httpsUrl(p.url)?p.url:'';
  $('fileLabel').textContent=p?.filename||'';
  $('licence').value=p?.licence||'';digitalMode()
}
$('type').onchange=$('delivery').onchange=digitalMode;
$('file').onchange=()=>{if($('file').files.length)$('fileLink').value=''};
async function attachDigital(p){
  p.delivery=$('delivery').value;p.licence=$('licence').value.trim();
  if(p.delivery==='paid'){
    p.url=$('checkout').value.trim();
    if(!payUrl(p.url)||!(Number(p.price)>0))throw Error('Enter a positive price and a public https://payhip.com/b/… product link.');
    return
  }
  p.price='0';
  const file=$('file').files[0],old=items[editing];
  if($('fileLink').value){
    p.url=$('fileLink').value.trim();
    if(!httpsUrl(p.url))throw Error('Enter a public HTTPS address.')
  }else if(file){
    if(!/\.(stl|zip)$/i.test(file.name)||file.size>1000000||!file.size)throw Error('Choose a non-empty STL or ZIP up to 1 MB, or provide a public link.');
    p.filename=file.name;
    p.url=await new Promise((resolve,reject)=>{
      const r=new FileReader();r.onload=()=>resolve('data:application/octet-stream;base64,'+r.result.split(',')[1]);r.onerror=()=>reject(Error('Cannot read file.'));r.readAsDataURL(file)
    })
  }else if(old?.delivery==='free'&&old.filename){
    p.filename=old.filename;p.url=old.url
  }else throw Error('Choose a free file or enter a public link.')
}
const panels={
  Catalogue:{},
  'Brand & home':{brand:'Brand name',accent:'Highlighted name',logo:'Logo',label:'Intro label',headline:'Headline',highlight:'Highlighted line',intro:'Introduction',banner:'Main home image',alt:'Image description',showNotes:'Show image labels',before:'Left label',after:'Right label',cta:'Main button',second:'Secondary button',showHero:'Show homepage banner'},
  Appearance:{color:'Button and accent',ink:'Headings',muted:'Body text',paper:'Page background',hero:'Banner background',band:'Section background',font:'Typeface',radius:'Corner radius (px)'},
  'Menu & sections':{nav1:'Catalogue menu',nav2:'Process menu',nav3:'FAQ menu',showCatalogue:'Show catalogue',catalog:'Catalogue heading',search:'Search prompt',request:'Item quote button',note:'Catalogue note',showProcess:'Show process',process:'Process heading',step0:'Step 1',detail0:'Step 1 details',step1:'Step 2',detail1:'Step 2 details',step2:'Step 3',detail2:'Step 3 details',showFaq:'Show frequently asked questions',faq:'FAQ heading',questions:'Questions and answers'},
  'Contact & sales':{phone:'Business WhatsApp including country code',email:'Public email',social:'Social profile URL',showQuote:'Show quote buttons',quote:'Header button',formTitle:'Quote form title',formIntro:'Quote instructions',footerAction:'Footer button',footer:'Footer text',showPaid:'Enable Payhip checkout on commercial hosting'},
  'Search results':{title:'Browser tab title',meta:'Search description'}
};
let activePanel='Catalogue',changed=false,temp,uploads=0;
function setupPanels(){
  $('panels').replaceChildren();
  for(const key of Object.keys(panels)){
    const b=element('button',key);
    b.onclick=()=>{if(!changed||confirm('Discard unsaved field changes?'))panel(key)};
    $('panels').append(b)
  }
  panel(activePanel)
}
function questionRow(q='',a=''){
  const row=element('div',null,'question'),question=element('input'),answer=element('textarea'),del=element('button','Remove','link delete');
  question.placeholder='Question';answer.placeholder='Answer';question.required=answer.required=true;question.value=q;answer.value=a;
  question.maxLength=140;answer.maxLength=600;del.type='button';del.onclick=()=>{row.remove();changed=true};
  row.append(question,answer,del);$('questions').append(row)
}
function panel(key){
  changed=false;activePanel=key;temp=structuredClone(site);
  $('fields').replaceChildren();$('notice').textContent='';
  $('inventory').hidden=key!=='Catalogue';$('custom').hidden=key==='Catalogue';
  for(const b of $('panels').children){b.setAttribute('aria-pressed',String(b.textContent===key));b.disabled=uploads>0}
  if(key==='Catalogue')return;
  $('fields').append(element('h2',key));
  for(const [k,title] of Object.entries(panels[key])){
    const label=element('label',title),value=site[k];$('fields').append(label);
    if(k==='questions'){
      const div=element('div');div.id='questions';$('fields').append(div);value.forEach(pair=>questionRow(...pair));
      const b=element('button','+ Add question','link');b.type='button';b.onclick=()=>{questionRow();changed=true};$('fields').append(b);continue
    }
    const input=element(k==='font'?'select':/^(intro|detail.|meta|note|formIntro)$/.test(k)?'textarea':'input');
    label.append(input);input.id='setting-'+k;
    if(k==='logo'||k==='banner'){
      input.type='file';input.accept='image/png,image/jpeg,image/webp';
      const preview=element('img',null,'sample'),reset=element('button','Restore original','link');
      reset.type='button';reset.onclick=()=>{input.value='';temp[k]='';preview.hidden=true;changed=true};
      preview.hidden=!value;if(value)preview.src=value;
      $('fields').append(preview,reset);
      input.onchange=async()=>{
        const f=input.files[0];if(!f)return;
        uploads++;input.disabled=reset.disabled=$('apply').disabled=$('undo').disabled=true;
        for(const b of $('panels').children)b.disabled=true;
        try{
          if(f.size>10000000||!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error();
          const bitmap=await createImageBitmap(f),canvas=element('canvas');
          const scale=Math.min(1,(k==='logo'?360:1550)/Math.max(bitmap.width,bitmap.height));
          canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
          canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
          preview.src=temp[k]=canvas.toDataURL('image/webp',.87);preview.hidden=false;
          $('notice').textContent='Image ready. Save your draft to preview it.'
        }catch{$('notice').textContent='Choose a JPG, PNG or WebP up to 10 MB.'}
        finally{uploads--;input.disabled=reset.disabled=false;$('apply').disabled=$('undo').disabled=uploads>0;for(const b of $('panels').children)b.disabled=uploads>0}
      };continue
    }
    if(typeof value==='boolean'){input.type='checkbox';input.checked=value;label.className='check'}
    else{
      if(k==='font')for(const font of ['Arial','Georgia','Verdana','Trebuchet MS','Tahoma','system-ui'])input.append(new Option(font,font));
      else if(/^#[0-9a-f]{6}$/i.test(defaults[k]))input.type='color';
      else if(k==='radius'){input.type='number';input.min=0;input.max=32}
      else if(k==='phone'){input.type='tel';input.pattern='[+]?[1-9][0-9]{7,14}';input.placeholder='91 followed by your 10-digit number'}
      else if(k==='email')input.type='email';
      else if(k==='social'){input.type='url';input.pattern='https://.+'}
      else {input.maxLength=input.tagName==='TEXTAREA'?600:100;input.required=!['accent','highlight','label','before','after','note'].includes(k)}
      input.value=value
    }
    if(k==='showPaid')$('fields').append(element('p','GitHub Pages previews paid items only. On a commercial host, a Buy on Payhip link opens the product page. Payhip controls pricing, payment and delivery.'))
  }
}
$('custom').oninput=()=>{changed=true;$('notice').textContent='Unsaved changes'};
$('undo').onclick=()=>panel(activePanel);
$('custom').onsubmit=e=>{
  e.preventDefault();if(uploads)return;
  for(const key of Object.keys(panels[activePanel])){
    if(key==='questions'){temp.questions=Array.from(document.querySelectorAll('.question'),row=>[row.querySelector('input').value,row.querySelector('textarea').value]);continue}
    const field=$('setting-'+key);if(field.type==='file')continue;
    temp[key]=field.type==='checkbox'?field.checked:field.value.trim()
  }
  if(save(items,structuredClone(temp))){changed=false;$('notice').textContent='Draft saved. Select Preview draft to check your changes.'}
};
window.addEventListener('beforeunload',e=>{if(changed){e.preventDefault();e.returnValue=''}});
$('publish').addEventListener('click',e=>{if(changed||uploads){e.stopImmediatePropagation();alert('Save your section before publishing.')}},true);
$('add').addEventListener('click',e=>{if(changed||uploads){e.stopImmediatePropagation();alert('Save your section before adding an item.')}},true);
start();
const owner=document.querySelector('meta[name="owner-key"]');
if(owner){
  document.querySelector('main>p').textContent='Owner session · Saves go to this browser. Publish to update catalog.json on GitHub.';
  document.querySelector('header .row>a:last-child').href='https://dineshcreator.github.io/teraby-repart/';
  const push=element('button','Publish to GitHub');
  $('instructions').querySelector('ol').before(push);
  push.onclick=async()=>{
    push.disabled=true;
    try{
      const live=await loadCatalog(),revision=window.remoteRevision;
      if(!revision||await fingerprint(live)!==base)throw Error('The live data changed. Check GitHub and reload before publishing.');
      if(!confirm('Publish the entire draft to Dineshcreator/teraby-repart on main? All included files will be public.'))return;
      const data={items,site};
      const result=await fetch('/publish',{method:'POST',headers:{'Content-Type':'application/json','X-Owner':owner.content},body:JSON.stringify({sha:revision,data})});
      if(!result.ok)throw Error('Could not publish. Check your GitHub sign-in and the latest version before retrying.');
      $('warning').textContent='Published to GitHub. Allow time for Pages to rebuild.';
      $('download').disabled=true;await start()
    }catch(e){$('warning').textContent=e.message}
    finally{push.disabled=false}
  }
}else{
  const link=element('a','Set up direct publishing on Windows');
  link.href='https://github.com/Dineshcreator/teraby-repart/tree/main/owner';link.target='_blank';link.rel='noopener';
  $('instructions').append(link)
}
