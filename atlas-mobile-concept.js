(()=>{
const screen=document.querySelector('#mobile-screen');if(!screen)return;
const phone=screen.closest('.mobile-phone');phone.lang='en';phone.setAttribute('translate','no');
let view='photos', selected=new Set(),place='',date='',note='',draftView='photos',visits=[],active=null;
let photos=[{name:'City walk',url:'assets/little-atlas/city-walk-sample.jpg'},{name:'Lunch stop',url:'assets/little-atlas/lunch-stop-sample.jpg'},{name:'Evening view',url:'assets/little-atlas/evening-view-sample.jpg'}];
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const art=p=>p.url?`<img src="${p.url}" alt="${esc(p.name)}">`:`<span class="photo-art ${p.art}" aria-hidden="true"></span>`;
function keep(){place=screen.querySelector('#visit-place')?.value??place;date=screen.querySelector('#visit-date')?.value??date;note=screen.querySelector('#visit-note')?.value??note;}
const button=(action,label,cls='')=>`<button type="button" class="${cls}" data-mobile="${action}">${label}</button>`;
function fresh(){selected=new Set();place='';date='';note='';active=null;view='photos';}
function render(){
 const steps={photos:1,details:2,story:3};document.querySelector('#mobile-progress').textContent=steps[view]?`${steps[view]} of 3`:'My visits';
 let body='',footer='';
 if(view==='photos'){
 body=`<h4>Select photos</h4><p>Choose moments for one visit.</p><label class="photo-import">Choose from your device<input type="file" id="photo-upload" accept="image/*" multiple></label><p class="sample-label">Or try these sample images</p><div class="sample-photos">${photos.map((p,i)=>`<button type="button" class="sample-photo" data-photo="${i}" aria-pressed="${selected.has(i)}" aria-label="${esc(p.name)}"><span class="photo-preview">${art(p)}<span class="photo-check">${selected.has(i)?'✓':''}</span></span><span class="photo-name">${esc(p.name)}</span></button>`).join('')}</div>`;
 footer=`<p class="selection-count" role="status">${selected.size} selected</p><button type="button" data-mobile="details" ${selected.size?'':'disabled'}>Continue${selected.size?' · '+selected.size:''}</button>`;
 }else if(view==='details'){
 body=`${button('photos','‹ Photos','mobile-back')}<h4>Visit details</h4><p>Add what you know. You can fill in the rest later.</p><div class="selected-strip">${[...selected].map(i=>`<span>${art(photos[i])}</span>`).join('')}</div><label for="visit-place">Place <span>Optional</span></label><input id="visit-place" value="${esc(place)}" placeholder="City or place" autocomplete="off"><label for="visit-date">Date <span>Optional</span></label><input id="visit-date" type="date" value="${esc(date)}"><small>No date or location has been read from your photos.</small>`;
 footer=button('story','Continue');
 }else if(view==='story'){
 body=`${button('details','‹ Details','mobile-back')}<h4>Keep the story</h4><p>A small detail you might otherwise forget.</p><label for="visit-note">Note <span>Optional</span></label><textarea id="visit-note" rows="5" placeholder="Who were you with? What made it memorable?">${esc(note)}</textarea><small>No story yet? Save now and add it later.</small>`;
 footer=button('save',active===null?'Save visit':'Save changes');
 }else if(view==='saved'){
 const v=visits[active];body=`<div class="save-confirm"><span aria-hidden="true">✓</span><h4>Visit saved</h4><p>${esc(v.place)||'Untitled visit'} · ${v.photos.length} photo${v.photos.length===1?'':'s'}</p></div><div class="saved-photo">${art(v.photos[0])}</div><p class="demo-note">Saved in this demo while the page stays open.</p>`;footer=button('library','View my visits');
 }else if(view==='library'){
 body=`<h4>My visits</h4><p>Find a moment you have saved.</p><label class="search-label" for="visit-search">Search visits</label><input id="visit-search" type="search" placeholder="Search place or story"><div id="visit-results">${cards('')}</div>`;footer=(active===null&&selected.size?button('resume','Resume draft','mobile-back'):'')+button('new','＋ Add a visit');
 }else if(view==='visit'){
 const v=visits[active];body=`${button('library','‹ My visits','mobile-back')}<h4>${esc(v.place)||'Untitled visit'}</h4><p>${esc(v.date)||'No date added'}</p><div class="saved-photo">${art(v.photos[0])}</div><p>${esc(v.note)||'No story added yet.'}</p><small>${v.photos.length} photo${v.photos.length===1?'':'s'}</small>`;footer=button('edit','Edit visit');
 }else{
 body=`<h4>Draft kept</h4><p>Your photo selection and details are still here.</p>`;footer=button('resume','Resume draft');
 }
 screen.innerHTML=`<div class="mobile-content">${body}</div><div class="mobile-bottom">${footer}</div>`;
 phone.querySelector('.mobile-library').hidden=view==='paused';
}
function cards(q){const matches=visits.map((v,i)=>({v,i})).filter(({v})=>(v.place+' '+v.note+' '+v.date).toLowerCase().includes(q.toLowerCase()));return matches.length?matches.map(({v,i})=>`<button type="button" class="visit-card" data-visit="${i}"><span class="visit-thumb">${art(v.photos[0])}</span><span><strong>${esc(v.place)||'Untitled visit'}</strong><small>${esc(v.date)||'No date'} · ${v.photos.length} photos</small></span><span aria-hidden="true">›</span></button>`).join(''):`<p class="empty-visits">${visits.length?'No matching visits. Try another place or word.':'Your saved visits will appear here. Add your first moment below.'}</p>`;}
phone.querySelector('header').insertAdjacentHTML('beforebegin','<div class="iphone-status" aria-hidden="true"><span>9:41</span><span class="dynamic-island"></span><span>▮▮▮ ▰</span></div>');
phone.querySelector('header').insertAdjacentHTML('afterend','<nav class="mobile-app-nav" aria-label="Archive navigation"><button type="button" class="mobile-library">My visits</button><span>Travel archive</span></nav>');
phone.insertAdjacentHTML('beforeend','<div class="home-indicator" aria-hidden="true"></div>');
phone.querySelector('.mobile-library').onclick=()=>{keep();if(['photos','details','story'].includes(view))draftView=view;view='library';render();};
screen.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;keep();if(b.dataset.photo!==undefined){const i=+b.dataset.photo;selected.has(i)?selected.delete(i):selected.add(i);render();return;}if(b.dataset.visit!==undefined){active=+b.dataset.visit;view='visit';}else{const action=b.dataset.mobile;if(action==='new'){fresh();}else if(action==='save'){const v={place,date,note,photos:[...selected].map(i=>photos[i])};if(active===null){visits.push(v);active=visits.length-1;}else visits[active]=v;view='saved';}else if(action==='edit'){const v=visits[active];place=v.place;date=v.date;note=v.note;selected=new Set(v.photos.map(p=>photos.indexOf(p)));view='details';}else if(action==='resume'){view=draftView;}else view=action;}render();const h=screen.querySelector('h4');h?.setAttribute('tabindex','-1');h?.focus({preventScroll:true});});
screen.addEventListener('input',e=>{if(e.target.id==='visit-search')screen.querySelector('#visit-results').innerHTML=cards(e.target.value);});
screen.addEventListener('change',e=>{if(e.target.id!=='photo-upload')return;for(const f of e.target.files){if(!f.type.startsWith('image/'))continue;photos.push({name:f.name,url:URL.createObjectURL(f)});selected.add(photos.length-1);}render();});
document.querySelector('#mobile-interrupt').onclick=()=>{keep();if(['photos','details','story'].includes(view))draftView=view;view='paused';render();document.querySelector('#mobile-demo-feedback').textContent='Draft kept in this page. Resume when ready.';};
document.querySelector('#mobile-reset').onclick=()=>{fresh();render();document.querySelector('#mobile-demo-feedback').textContent='New capture started. Saved demo visits are still in My visits.';};render();
})();
