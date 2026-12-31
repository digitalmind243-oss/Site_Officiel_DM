/* Membres : les <li class="tm-person"> de la section #team sont la source unique.
   Ajouter un membre = copier un bloc ; la grille blanche et les deux rangées qui défilent (partie bleue du bas) suivent. */
(()=>{
const persons=[...document.querySelectorAll('.tm-person')];
const photos=root=>root.querySelectorAll('img[data-photo]').forEach(im=>{const t=new Image();t.onload=()=>{im.src=t.src};t.src=im.dataset.photo});
photos(document);
const wrap=document.querySelector('[data-team-rows]');if(!wrap||!persons.length)return;
const tpl=persons.map(p=>{const li=document.createElement('li');li.className='tm-card';
 li.innerHTML='<div class="tm-avatar"><img width="112" height="112" loading="lazy" alt=""></div><h3 class="tm-name"></h3><p class="tm-role"></p><p class="tm-bio"></p><ul class="tm-tags"></ul>';
 const src=p.querySelector('img'),im=li.querySelector('img');im.src=src.getAttribute('src');im.alt=src.alt;if(src.dataset.photo)im.dataset.photo=src.dataset.photo;
 li.querySelector('.tm-name').textContent=p.querySelector('.tm-person__name').textContent;
 li.querySelector('.tm-role').textContent=p.querySelector('.tm-person__role').textContent;
 li.querySelector('.tm-bio').textContent=p.querySelector('.tm-person__bio').textContent;
 p.querySelectorAll('.tm-tags li').forEach(t=>li.querySelector('.tm-tags').appendChild(t.cloneNode(true)));return li});
const rows=[...wrap.querySelectorAll('.dm-track')],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,speed=[46,38];
function build(){rows.forEach((tr,i)=>{const items=i%2?[...tpl].reverse():tpl;tr.replaceChildren(...items.map(c=>c.cloneNode(true)));
 if(!reduced){const vw=innerWidth*1.15;let n=0;while(tr.scrollWidth<vw&&n++<12)items.forEach(c=>tr.appendChild(c.cloneNode(true)));
  const half=tr.scrollWidth;[...tr.children].forEach(c=>{const k=c.cloneNode(true);k.setAttribute('aria-hidden','true');tr.appendChild(k)});
  tr.style.setProperty('--dur',Math.round(half/speed[i%2])+'s');tr.style.animationDelay='-'+Math.round(half/speed[i%2]*(i?.35:0))+'s'}
 photos(tr)});}
build();let w=innerWidth,t;addEventListener('resize',()=>{if(innerWidth===w)return;w=innerWidth;clearTimeout(t);t=setTimeout(build,250)});
})();
