/* Moteur local de rapprochement des questions : aucune connexion réseau. */
(function(){
const input=document.getElementById('askInput'),button=document.getElementById('askButton'),box=document.getElementById('answerBox'),suggestions=document.getElementById('suggestions');
if(!input||!button||!box||!Array.isArray(window.AK_FAQ))return;
const synonyms={
"regles":"menstruation","menstruation":"regles","menstruel":"cycle","enceinte":"grossesse","tomber":"grossesse","bebe":"grossesse","ovuler":"ovulation","fertile":"fertilite","fecond":"fertilite","rapport":"sexuel","sexe":"sexuel","proteger":"contraception","protection":"contraception","preservatif":"contraception","retardee":"retard","retard":"absence","douleur":"douleurs","mal":"douleurs","journee":"jour","telephone":"appareil","internet":"connexion","reseau":"connexion","aide":"assistance","application":"app"};
const stop=new Set(["comment","pourquoi","quand","quel","quelle","quels","quelles","est","sont","une","des","les","la","le","de","du","dans","sur","avec","pour","par","que","qui","quoi","mon","ma","mes","ton","votre","vos","je","peux","peut","faire","avoir","etre","et","ou","au","aux","ce","cela","ca","il","elle","on","me","se","pas","plus","tres","si","y","a"]);
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\b\w{1,2}\b/g,' ').replace(/\s+/g,' ').trim()}
function tokens(s){return norm(s).split(' ').filter(w=>w&&!stop.has(w)).map(w=>synonyms[w]||w)}
function score(query,item){const q=tokens(query),target=tokens(item.q+' '+(item.k||''));if(!q.length)return 0;const set=new Set(target);let hits=0;for(const w of new Set(q)){if(set.has(w))hits+=1;else if([...set].some(t=>t.length>4&&(t.includes(w)||w.includes(t))))hits+=.55;}const coverage=hits/new Set(q).size;const precision=hits/Math.max(1,new Set(target).size);return coverage*.78+precision*.22}
function search(q){return window.AK_FAQ.map((item,index)=>({item,index,score:score(q,item)})).sort((a,b)=>b.score-a.score)}
function show(q){const found=search(q);const best=found[0];if(!q.trim()){box.innerHTML='<p>Écrivez une question pour commencer.</p>';suggestions.innerHTML='';return}
if(!best||best.score<.25){box.innerHTML='<h3>Je n’ai pas trouvé de réponse assez proche.</h3><p>Essayez avec quelques mots plus simples, par exemple « retard des règles », « période fertile » ou « contraception ».</p>';suggestions.innerHTML='';return}
if(best.score<.39){box.innerHTML='<h3>Votre question ressemble à :</h3><p><strong>'+best.item.q+'</strong></p><p>Est-ce bien ce que vous voulez savoir ? Choisissez cette question ci-dessous pour afficher la réponse.</p>';suggestions.innerHTML='';[...found.slice(0,3)].forEach(r=>{const b=document.createElement('button');b.type='button';b.textContent=r.item.q;b.onclick=()=>answer(r.item);suggestions.appendChild(b)});return}
answer(best.item);
const alternatives=found.slice(1,4).filter(x=>x.score>=Math.max(.32,best.score*.72));suggestions.innerHTML='';if(alternatives.length){const label=document.createElement('p');label.className='muted';label.textContent='Autres sujets proches :';suggestions.appendChild(label);alternatives.forEach(r=>{const b=document.createElement('button');b.type='button';b.textContent=r.item.q;b.onclick=()=>answer(r.item);suggestions.appendChild(b)})}
}
function answer(item){box.innerHTML='';const h=document.createElement('h3');h.textContent=item.q;const p=document.createElement('p');p.textContent=item.a;box.append(h,p);suggestions.innerHTML=''}
button.addEventListener('click',()=>show(input.value));input.addEventListener('keydown',e=>{if(e.key==='Enter')show(input.value)});
document.querySelector('[data-tab="assistant"]')?.addEventListener('click',()=>setTimeout(()=>input.focus(),80));
})();
