const defaults={
  "brand": "Teraby",
  "accent": "RePart",
  "title": "Teraby RePart | Custom 3D-printed replacement parts",
  "meta": "Get a quote for custom plastic knobs, clips, covers and enclosures. Designed and 3D printed to fit your item.",
  "logo": "",
  "banner": "",
  "alt": "Illustration of a broken plastic gear and its blue 3D-printed replacement",
  "label": "Custom 3D printing",
  "headline": "Broken part?",
  "highlight": "Get it remade.",
  "intro": "We design and 3D print replacement plastic parts for everyday items. Send a photo of yours to get a quote.",
  "before": "Broken",
  "after": "Remade",
  "nav1": "Catalogue",
  "nav2": "How it works",
  "nav3": "FAQs",
  "quote": "Get a quote",
  "cta": "Quote my part",
  "second": "How it works",
  "catalog": "Products & components",
  "search": "Search the catalogue",
  "note": "We check the fit, material and intended use before accepting a job.",
  "request": "Request quote",
  "process": "How it works",
  "faq": "Common questions",
  "footer": "© Teraby RePart",
  "footerAction": "Request a quote",
  "formTitle": "Get a quote",
  "formIntro": "Tell us what broke and where the part fits.",
  "phone": "",
  "email": "",
  "social": "",
  "color": "#115bea",
  "ink": "#0c1c35",
  "muted": "#485a72",
  "paper": "#ffffff",
  "hero": "#eaf3ff",
  "band": "#f3f7fd",
  "font": "Arial",
  "radius": "12",
  "showProcess": true,
  "showFaq": true,
  "showNotes": true,
  "showQuote": true,
  "showHero": true,
  "showCatalogue": true,
  "showPaid": false,
  "step0": "Send photos",
  "detail0": "Place the part beside a ruler. Show the front, back and where it fits, including any broken pieces.",
  "step1": "Review your quote",
  "detail1": "We check what’s possible and confirm measurements, price and timing with you before printing.",
  "step2": "Get your replacement",
  "detail2": "Once you approve, we model and print the part, check its dimensions and arrange handover with you.",
  "questions": [
    [
      "Can you make just one piece?",
      "Yes. Tell us the quantity you need, even if it’s only one."
    ],
    [
      "What if I’ve lost the original part?",
      "Share the product model, a photo of the mounting area and a matching part if you have one. We may need the item in person to measure the fit."
    ],
    [
      "How much will it cost?",
      "Price depends on design time, material, size and quantity. We’ll confirm any delivery cost and the total before you decide."
    ],
    [
      "Which parts do you decline?",
      "We only consider non-critical plastic parts. We decline structural, safety-critical, mains electrical, high-heat, pressure-bearing, medical and food-contact applications."
    ]
  ]
};
const githubPreview=location.hostname.endsWith('.github.io')||['localhost','127.0.0.1'].includes(location.hostname);
function httpsUrl(value){
  try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password&&url.href}catch{return false}
}
function payUrl(value){
  return httpsUrl(value)&&/^https:\/\/payhip\.com\/b\/[a-zA-Z0-9_-]+\/?$/.test(value)
}
function publicFile(value){
  return httpsUrl(value)||/^data:application\/octet-stream;base64,[A-Za-z0-9+/]+=*$/.test(value)
}
function normalize(data){
  const raw=Array.isArray(data)?{items:data}:data;
  const site=structuredClone(defaults);
  for(const key of Object.keys(site)){
    const value=raw.site?.[key];
    if(typeof value===typeof site[key]&&key!=='questions')site[key]=value
  }
  if(Array.isArray(raw.site?.questions))site.questions=raw.site.questions.filter(a=>Array.isArray(a)&&a.length===2&&a.every(x=>typeof x==='string'));
  return {items:validate(raw.items),site}
}
function applyTheme(s){
  const find=q=>document.querySelector(q),write=(q,value)=>find(q).textContent=value;
  document.title=s.title;find('meta[name=description]').content=s.meta;
  for(const key of ['color','ink','muted','paper','hero','band'])if(/^#[0-9a-f]{6}$/i.test(s[key]))document.body.style.setProperty('--'+key,s[key]);
  document.body.style.setProperty('--blue','var(--color)');
  document.body.style.setProperty('--curve',Math.min(32,Math.max(0,Number(s.radius)||0))+'px');
  document.body.style.fontFamily=s.font+', sans-serif';
  const brand=find('.brand'),icon=brand.querySelector('svg');
  brand.replaceChildren(icon,s.brand+' ',element('b',s.accent));
  const imageOK=v=>/^data:image\/(png|jpeg|webp);base64,/.test(v);
  if(imageOK(s.logo)){const logo=element('img');logo.alt='';logo.src=s.logo;icon.replaceWith(logo)}
  if(imageOK(s.banner)){find('.art img').src=s.banner;find('.art').classList.add('customArt')}
  find('.art img').alt=s.alt;
  for(const [q,k] of Object.entries({'nav a:nth-child(1)':'nav1','nav a:nth-child(2)':'nav2','nav a:nth-child(3)':'nav3','header .quote':'quote','.tag':'label','.copy p':'intro','.old':'before','.new':'after','.secondary':'second','#parts h2':'catalog','#parts .small':'note','#process h2':'process','#faq h2':'faq','footer strong':'footer','footer button':'footerAction','#title':'formTitle','form>p:first-child':'formIntro'}))write(q,s[k]);
  find('h1').replaceChildren(s.headline,element('br'),element('b',s.highlight));
  find('.actions .quote').lastChild.textContent=s.cta;
  find('.filters input').placeholder=s.search;
  document.querySelectorAll('#process article').forEach((a,i)=>{a.querySelector('h3').textContent=s['step'+i];a.querySelector('p').textContent=s['detail'+i]});
  find('#faq div').replaceChildren(...s.questions.map(([q,a])=>{const d=element('details');d.append(element('summary',q),element('p',a));return d}));
  for(const [key,q] of Object.entries({showProcess:'#process,[href="#process"]',showCatalogue:'#parts,[href="#parts"]',showFaq:'#faq,[href="#faq"]',showNotes:'.note',showHero:'.hero',showQuote:'.quote'})){
    document.querySelectorAll(q).forEach(e=>e.hidden=!s[key])
  }
  for(const [text,href] of [[s.email,/^[^\s@]+@[^\s@]+$/.test(s.email)&&'mailto:'+s.email],['Social',httpsUrl(s.social)]]){
    if(href){const a=element('a',text);a.href=href;find('footer button').before(a)}
  }
  window.catalogOnly=!s.showQuote;
  phone=s.phone.replace(/\D/g,'');active=/^[1-9]\d{7,14}$/.test(phone);renderPhotos();
}
