/* Skript hotového webu: menu, kalkulačka, rezervácia, formuláre.
   Je to čistý JavaScript v texte, lebo sa vkladá do stiahnutého súboru.
   Ovláda sa cez data atribúty, žiadny text sa z neho nevkladá ako HTML. */
export const SKRIPT = String.raw`
window.dnabsWeb=function(){
  var K=window.DNABS_K||{},T=K.t||{};
  var $=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var el=function(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  var peniaze=function(n,m){var s=Math.round(n).toLocaleString(K.lokal||'sk-SK');return m==='€'||m==='Kč'?s+' '+m:m+s};

  $('.w-burger').forEach(function(b){b.onclick=function(){var o=document.body.classList.toggle('w-menu');b.setAttribute('aria-expanded',o)}});
  $('.w-nav a').forEach(function(a){a.addEventListener('click',function(){document.body.classList.remove('w-menu')})});

  if(K.anim&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    document.documentElement.classList.add('w-anim');
    var io=new IntersectionObserver(function(z){z.forEach(function(e){if(e.isIntersecting){e.target.classList.add('w-vidno');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'});
    $('.w-odkry').forEach(function(e){io.observe(e)});
  }

  function posli(form,predmet,udaje){
    var h=form.querySelector('.w-hlaska'),v=function(n){var i=form.querySelector('[name='+n+']');return i?i.value.trim():''};
    var povedz=function(t,zle){h.textContent=t;h.className='w-hlaska'+(zle?' w-zle':' w-ok')};
    var d={meno:v('meno'),telefon:v('telefon'),email:v('email'),sprava:v('sprava')};
    if(!d.meno||(!d.telefon&&!d.email)){povedz(T.vyplnte,1);return}
    if(v('firma_web'))return;
    for(var k in udaje)d[k]=udaje[k];
    if(K.ukazka){povedz(T.ukazka);return}
    if(K.url){
      fetch(K.url,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(Object.assign({predmet:predmet},d))})
        .then(function(r){if(!r.ok)throw 0;form.reset();povedz(T.dakujeme)}).catch(function(){povedz(T.chyba,1)});
      return}
    var telo=Object.keys(d).filter(function(k){return d[k]}).map(function(k){return (T[k]||k)+': '+d[k]}).join('\n');
    location.href='mailto:'+encodeURIComponent(K.email||'')+'?subject='+encodeURIComponent(predmet)+'&body='+encodeURIComponent(telo);
    povedz(T.mailApp);
  }
  $('form.w-form').forEach(function(f){if(f.dataset.vlastny)return;f.onsubmit=function(e){e.preventDefault();var d={};if(window.dnabsCena)d.cena=window.dnabsCena;posli(f,K.nazov||'',d)}});

  $('[data-kalk]').forEach(function(b){
    var k=JSON.parse(b.dataset.kalk),m=b.querySelector('input[type=range]'),c=b.querySelector('.w-mnoz'),v=b.querySelector('.w-suma');
    var pocitaj=function(){
      var typ=b.querySelector('input[type=radio]:checked'),n=+m.value,s=k.zaklad+n*(typ?+typ.value:0),popis=[typ?typ.dataset.n:'',n+' '+k.jednotka];
      $('input[type=checkbox]:checked',b).forEach(function(x){s+=(+x.value)*(x.dataset.j?n:1);popis.push(x.dataset.n)});
      s=Math.max(s,k.minCena);
      var r=k.rozptyl/100,z=s>=100?5:1,od=Math.round(s*(1-r)/z)*z,az=Math.round(s*(1+r)/z)*z;
      c.textContent=n+' '+k.jednotka;
      var text=r&&od!==az?(k.mena==='€'||k.mena==='Kč'?od.toLocaleString(K.lokal)+' – '+peniaze(az,k.mena):peniaze(od,k.mena)+' – '+peniaze(az,k.mena)):peniaze(s,k.mena);
      v.textContent=text;m.style.setProperty('--p',((n-m.min)/((m.max-m.min)||1)*100)+'%');
      b._text=popis.filter(Boolean).join(', ')+' = '+text;
    };
    b.addEventListener('input',pocitaj);pocitaj();
    b.querySelector('.w-kalkBtn').addEventListener('click',function(e){
      window.dnabsCena=b._text;
      var s=document.querySelector('#kontakt textarea');
      if(s){s.value=b._text;}
      else if(K.telefon){e.preventDefault();location.href='tel:'+K.telefon}
    });
  });

  $('.w-premena').forEach(function(b){var i=b.querySelector('input');i.oninput=function(){b.style.setProperty('--x',i.value+'%')}});
  $('.w-zalozky button').forEach(function(b){b.onclick=function(){var o=b.closest('.w-menu-obal');
    $('.w-zalozky button',o).forEach(function(q){q.setAttribute('aria-pressed',q===b)});
    $('[data-g]',o).forEach(function(q){q.hidden=q.dataset.g!==b.dataset.sk})}});
  $('[data-tovar]').forEach(function(a){a.addEventListener('click',function(){var s=document.querySelector('#kontakt textarea');if(s)s.value=a.dataset.tovar})});

  $('[data-rez]').forEach(function(f){
    var r=JSON.parse(f.dataset.rez),dni=f.querySelector('.w-dni'),casy=f.querySelector('.w-casy'),den='',cas='',btn;
    var min=function(t){var x=t.split(':');return +x[0]*60+(+x[1]||0)};
    var dva=function(n){return (n<10?'0':'')+n};
    function ukaz(d,h){
      casy.textContent='';cas='';var x=h.split('-'),teraz=new Date();
      for(var t=min(x[0]);t+r.trvanie<=min(x[1]);t+=r.trvanie){
        if(d.toDateString()===teraz.toDateString()&&t<teraz.getHours()*60+teraz.getMinutes()+60)continue;
        var c=el('button','w-cas',dva(Math.floor(t/60))+':'+dva(t%60));c.type='button';
        c.onclick=function(){cas=this.textContent;$('.w-cas',casy).forEach(function(q){q.setAttribute('aria-pressed',q.textContent===cas)})};casy.appendChild(c)}
      if(!casy.childNodes.length)casy.appendChild(el('p','w-tlm',T.zatvorene));
    }
    dni.textContent='';
    for(var i=0,n=0;n<r.dni&&i<90;i++){
      var d=new Date();d.setDate(d.getDate()+i);var h=r.hodiny[(d.getDay()+6)%7];if(!h)continue;n++;
      btn=el('button','w-den');btn.type='button';
      btn.appendChild(el('span','',d.toLocaleDateString(K.lokal,{weekday:'short'})));btn.appendChild(el('b','',String(d.getDate())));btn.appendChild(el('span','',d.toLocaleDateString(K.lokal,{month:'short'})));
      (function(d,h,btn){btn.onclick=function(){den=d.toLocaleDateString(K.lokal,{weekday:'long',day:'numeric',month:'long'});$('.w-den',dni).forEach(function(q){q.setAttribute('aria-pressed',q===btn)});ukaz(d,h)};if(n===1)btn.onclick()})(d,h,btn);
      dni.appendChild(btn);
    }
    if(dni.firstChild)dni.firstChild.setAttribute('aria-pressed','true');
    f.onsubmit=function(e){e.preventDefault();
      if(!den||!cas){var q=f.querySelector('.w-hlaska');q.textContent=T.vyberTermin;q.className='w-hlaska w-zle';return}
      var s=f.querySelector('select');posli(f,(K.nazov||'')+' – '+den+' '+cas,{sluzba:s?s.value:'',den:den,cas:cas})};
  });
};
window.dnabsWeb();
`;

/* Pomocník editora v náhľade: označovanie sekcií, písanie priamo do webu.
   Náhľad beží v izolovanom ráme bez prístupu k dnabs.online, s editorom
   sa rozpráva len správami. */
export const SKRIPT_EDITORA = String.raw`
(function(){
  var posli=function(o){parent.postMessage(Object.assign({zdroj:'dnabs-nahlad'},o),'*')};
  var pise=null,vybrana='',nad=null,vypnute=false;
  var prvok=function(c){var e=document.createElement('div');e.className=c;e.setAttribute('data-nastroj','');document.body.appendChild(e);return e};
  var tl=function(k,n,popis,f){var b=document.createElement('button');b.type='button';b.textContent=n;b.title=popis;b.setAttribute('aria-label',popis);b.onmousedown=function(e){e.preventDefault()};b.onclick=f;k.appendChild(b);return b};
  /* Lišta sekcie: posun, kópia, skrytie. */
  var ls=prvok('e-lista'),akcia=function(a){return function(){posli({typ:'sekcia',id:nad,akcia:a})}};
  tl(ls,'↑','Posunúť vyššie',akcia('hore'));tl(ls,'↓','Posunúť nižšie',akcia('dole'));tl(ls,'Zdvojiť','Spraviť kópiu',akcia('kopia'));tl(ls,'Skryť','Skryť alebo ukázať sekciu',akcia('skryt'));
  var plus=prvok('e-plus');tl(plus,'+ Pridať sekciu sem','Pridať sekciu pod túto',akcia('pridat'));
  /* Lišta textu: zvýraznenie, písmo, hotovo. */
  var lt=prvok('e-lista e-text');
  var zv=tl(lt,'Zvýrazniť slovo','Označ slovo a klikni',function(){var v=String(getSelection()).trim();if(!pise)return;if(!v){zv.textContent='Najprv označ slovo';setTimeout(function(){zv.textContent='Zvýrazniť slovo'},1800);return}document.execCommand('insertText',false,/^\*.*\*$/.test(v)?v.slice(1,-1):'*'+v.replace(/\*/g,'')+'*')});
  tl(lt,'Zmeniť písmo','Otvoriť výber písma',function(){if(pise)pise.blur();posli({typ:'karta',karta:'styl'})});tl(lt,'Hotovo','Ukončiť písanie',function(){if(pise)pise.blur()});
  function umiestni(){
    if(vypnute){ls.style.display=plus.style.display=lt.style.display='none';return}
    var s=nad&&document.querySelector('[data-s="'+nad+'"]');
    ls.style.display=plus.style.display=s&&!pise?'flex':'none';
    if(s){var q=s.getBoundingClientRect();ls.style.top=Math.max(8,Math.min(q.bottom-60,Math.max(q.top,0)+10))+'px';plus.style.top=(q.bottom-22)+'px';if(q.bottom>innerHeight+10)plus.style.display='none'}
    lt.style.display=pise?'flex':'none';
    if(pise){var p=pise.getBoundingClientRect(),w=lt.offsetWidth;zv.style.display=pise.closest('h1,h2')?'':'none';lt.style.top=(p.top>70?p.top-58:p.bottom+12)+'px';lt.style.left=Math.max(8,Math.min(innerWidth-w-8,p.left))+'px';lt.style.right='auto'}
  }
  document.addEventListener('mouseover',function(e){if(vypnute||e.target.closest('[data-nastroj]'))return;var s=e.target.closest('[data-s]');nad=s?s.dataset.s:nad;umiestni()});
  document.documentElement.addEventListener('mouseleave',function(){nad=null;umiestni()});
  addEventListener('scroll',umiestni,{passive:true});addEventListener('resize',umiestni);
  /* Fotka pretiahnutá z počítača. */
  var ciel=null,zrus=function(){if(ciel)ciel.classList.remove('e-ciel');ciel=null};
  document.addEventListener('dragover',function(e){if(vypnute)return;e.preventDefault();var t=e.target.closest('[data-obr]')||((e.target.closest('[data-s]')||document).querySelector('[data-obr]'));if(t!==ciel){zrus();ciel=t;if(t)t.classList.add('e-ciel')}});
  document.addEventListener('dragleave',function(e){if(!e.relatedTarget)zrus()});
  document.addEventListener('drop',function(e){if(vypnute)return;e.preventDefault();var f=Array.prototype.slice.call(e.dataTransfer.files||[]);if(ciel&&f.length)posli({typ:'subory',cesta:ciel.dataset.obr,subory:f});else if(f.length)posli({typ:'bezfotky'});zrus()});
  function oznac(){Array.prototype.forEach.call(document.querySelectorAll('[data-s]'),function(s){s.classList.toggle('e-vybrana',s.dataset.s===vybrana)})}
  document.addEventListener('click',function(e){
    if(e.target.closest('[data-nastroj]'))return;
    var t=e.target.closest('[data-e]'),o=e.target.closest('[data-obr]'),s=e.target.closest('[data-s]'),a=e.target.closest('a');
    if(a)e.preventDefault();
    if(a&&!t&&(a.getAttribute('href')||'').charAt(0)==='#'){var c=document.getElementById(a.getAttribute('href').slice(1));if(c)c.scrollIntoView({behavior:'smooth'})}
    /* Pri prezeraní ako zákazník sa web správa ako hotový web: odkazy
       fungujú, ale nič sa nedá prepísať ani označiť. */
    if(vypnute)return;
    if(t&&e.target.closest('button,summary,label'))e.preventDefault();
    if(o&&!t){posli({typ:'obrazok',cesta:o.dataset.obr})}
    if(t&&t!==pise){t.setAttribute('contenteditable','plaintext-only');if(t.contentEditable!=='plaintext-only')t.setAttribute('contenteditable','true');if(t.dataset.zdroj!=null){t.textContent=t.dataset.zdroj;delete t.dataset.zdroj}t.focus();pise=t;umiestni()}
    if(s)nad=s.dataset.s;umiestni();
    if(s&&s.dataset.s!==vybrana){vybrana=s.dataset.s;oznac();posli({typ:'vyber',id:vybrana})}
  },true);
  document.addEventListener('input',function(e){if(e.target===pise)umiestni();if(e.target===pise)posli({typ:'text',cesta:pise.dataset.e,hodnota:pise.innerText.replace(/\n{3,}/g,'\n\n')})});
  document.addEventListener('focusout',function(e){if(e.target===pise){pise.removeAttribute('contenteditable');pise=null;umiestni();posli({typ:'dopisane'})}});
  document.addEventListener('keydown',function(e){
    if(pise&&(e.key==='Escape'||(e.key==='Enter'&&!pise.hasAttribute('data-viac')))){e.preventDefault();pise.blur();return}
    if(!pise&&(e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){e.preventDefault();posli({typ:'klaves',spat:e.key.toLowerCase()==='z'&&!e.shiftKey})}});
  document.addEventListener('paste',function(e){if(!pise)return;e.preventDefault();document.execCommand('insertText',false,(e.clipboardData||window.clipboardData).getData('text/plain'))});
  document.addEventListener('submit',function(e){e.preventDefault()},true);
  window.addEventListener('message',function(e){
    if(e.source!==parent||!e.data||e.data.ciel!=='dnabs-nahlad')return;var d=e.data;
    if(d.typ==='obnov'){
      var y=scrollY;document.getElementById('w-css').textContent=d.css;var pl=document.getElementById('w-pisma');if(pl.getAttribute('href')!==d.pisma)pl.setAttribute('href',d.pisma);
      document.body.className=d.trieda+' w-hotovo';document.getElementById('w-telo').innerHTML=d.telo;window.DNABS_K=d.k;window.dnabsWeb();scrollTo(0,y);oznac();umiestni()}
    if(d.typ==='nastroje'){vypnute=!!d.vypni;if(vypnute&&pise)pise.blur();umiestni()}
    if(d.typ==='vyber'){vybrana=d.id;oznac();var s=document.querySelector('[data-s="'+d.id+'"]');if(s&&d.posun)s.scrollIntoView({behavior:'smooth',block:'start'})}
  });
  posli({typ:'pripraveny'});
})();
`;
