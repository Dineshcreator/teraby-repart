const draftKey='teraby-repart.catalog.v1';
const categories=['Product','Component','Digital'];
function validate(list){
  if(!Array.isArray(list)||list.some(p=>!p||typeof p.name!=='string'||!p.name.trim()||p.name.length>90||!categories.includes(p.type)||(p.type==='Digital'&&(p.delivery==='free'?!publicFile(p.url):!payUrl(p.url)))||typeof p.description!=='string'||p.description.length>300||typeof p.price!=='string'||(p.price!==''&&!/^\d{1,8}(\.\d{1,2})?$/.test(p.price))||typeof p.image!=='string'||! /^(part[0-3]\.webp|data:image\/(jpeg|webp);base64,[A-Za-z0-9+/]+=*)$/.test(p.image)))throw Error('Invalid catalogue. Check the file and try again.');
  return list;
}
async function loadCatalog(){
  const res=await fetch('catalog.json',{cache:'no-store'});
  if(!res.ok)throw Error('Could not load the catalogue. Refresh and try again.');
  window.remoteRevision=res.headers.get('X-Revision');return normalize(await res.json());
}
function priceLabel(p){return p.price===''?'On request':'₹'+Number(p.price).toLocaleString('en-IN',{maximumFractionDigits:2})}
function element(tag,text,cls){
  const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e
}
function photo(p){const img=element('img');img.src=p.image;img.alt=p.name;return img}
function storefront({items,site}){
  applyTheme(site);
  const box=document.querySelector('#parts'),grid=box.querySelector('.grid'),filter=box.querySelector('select'),query=box.querySelector('input');
  function draw(){
    grid.replaceChildren();
    for(const item of items){
      if(filter.value&&filter.value!==item.type)continue;
      if(!(item.name+' '+item.description).toLowerCase().includes(query.value.trim().toLowerCase()))continue;
      const digital=item.type==='Digital',free=digital&&item.delivery==='free',buy=digital&&!free&&site.showPaid&&!githubPreview;
      const card=element(free||buy?'a':'button',null,'product');
      const action=digital?(free?'Download file':buy?'Buy on Payhip':'Checkout unavailable'):site.showQuote?site.request:'';
      card.append(photo(item),element('small',(digital?'Digital download':item.type)+(item.example?' · Example':'')),element('strong',item.name),element('p',item.description),element('b',free?'Free':priceLabel(item)));
      if(digital&&item.licence)card.append(element('small',item.licence));
      if(action)card.append(element('span',action));
      if(buy||free){
        card.href=item.url;card.rel='noopener noreferrer';card.target='_blank';
        if(free)card.download=item.filename||'';
      }else if(digital||!site.showQuote)card.disabled=true;
      else card.onclick=()=>openQuote(item.name);
      grid.append(card)
    }
    if(!grid.children.length)grid.append(element('p',items.length?'No matches. Try another search or category.':'Ask us about a custom part.'))
  }
  filter.onchange=query.oninput=draw;draw()
}
if(document.querySelector('#parts')){
  (async()=>{
    const draft=location.search==='?preview=draft'&&JSON.parse(localStorage.getItem(draftKey));
    if(draft){
      const bar=element('div','Local preview · Only visible in this browser. ','draftBar');
      const link=element('a','Return to dashboard');link.href='admin.html';bar.append(link);document.body.prepend(bar);
      storefront(normalize(draft))
    }else storefront(await loadCatalog())
  })().catch(()=>document.querySelector('#parts .grid').textContent='Could not load the catalogue. Refresh to retry.')
}
