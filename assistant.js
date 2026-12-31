/* Assistante AK : recherche locale par intention et proximité de sens. */
(function () {
  'use strict';
  const STOP = new Set(('comment pourquoi quand quel quelle quels quelles est sont une des les la le de du dans sur avec pour par que qui quoi mon ma mes ton ta tes votre vos je tu nous vous ils elles peux peut faire avoir etre et ou au aux ce cela ca il elle on me se pas plus tres si y a un un estce jai j ai svp sil plait').split(/\s+/));

  // Chaque famille regroupe des mots différents qui expriment souvent la même idée.
  const GROUPS = {
    regles:'regle regles menstruation menstruations menstrue menstrues period periods sang saignement cycle rouge',
    retard:'retard retarde retardee absence absent manquer manque venir viennent attend attendre tard',
    grossesse:'enceinte grossesse grossesses tomber bebe enfant conception fecondation',
    rapport:'rapport rapports sexe sexuel sexuelle relation relations faire amour penetration premiere fois',
    ovulation:'ovulation ovuler ovule ovules liberation follicule',
    fertilite:'fertile fertilite fecondite fecond feconds fecondables dangereux risque risques',
    contraception:'contraception contraceptif contraceptive proteger protection prevenir eviter empecher pilule implant injection sterilet preservatif condom capote',
    urgence:'urgence urgent rapidement immediat maintenant lendemain apres',
    douleur:'douleur douleurs mal souffrir souffre crampe crampes ventre abdominal bas ventre',
    abondant:'abondant abondante abondants beaucoup enorme couler remplir serviette saigne fort hemorragie',
    pertes:'perte pertes blanche blanches secretion secretion vaginale vaginales liquide glaire',
    infection:'infection infections maladie mst ist contagion contagieux',
    demangeaison:'demangeaison demangeaisons gratte gratter irritation brulure picotement',
    odeur:'odeur sentir sent mauvais odorant',
    hygiene:'hygiene toilette laver savon douche intime vagin vaginal vulve',
    test:'test tester resultat positif negatif bandelette urine',
    symptome:'symptome symptomes signe signes nausee nausees sein seins fatigue vomissement',
    stress:'stress anxiete peur emotion inquiet inquietude',
    allaitement:'allaitement allaiter sein bebe',
    irregulier:'irregulier irreguliere irreguliers variable variables changer change changement different differente',
    duree:'duree long longtemps court courte combien jours',
    cycle:'cycle cycles menstruel menstruelle calendrier date dates',
    medecin:'medecin docteur sagefemme sage femme infirmier infirmiere centre sante hopital consulter consultation',
    application:'application appli app logiciel',
    connexion:'internet connexion reseau ligne horsligne offline wifi',
    donnees:'donnee donnees information informations historique enregistrer sauvegarder stocker stockage envoyer partage confidentialite prive',
    assistant:'assistante assistant question questions reponse reponses comprendre intelligence automatique',
    plante:'plante plantes tisane herbe traditionnel traditionnelle remede naturel',
    medicament:'medicament medicaments comprime traitement hormone',
    diagnostic:'diagnostic diagnostiquer maladie examen'
  };
  const synonym = Object.create(null);
  Object.entries(GROUPS).forEach(([concept, values]) => values.split(/\s+/).forEach(word => synonym[word] = concept));
  const PHRASES = [
    [/faire l amour|relation sexuelle|rapport sexuel|avoir des rapports/, 'rapport'],
    [/pilule du lendemain|contraception d urgence|rapport non protege|preservatif craque/, 'urgence'],
    [/pertes blanches|perte vaginale|liquide vaginal/, 'pertes'],
    [/mal au ventre|bas du ventre|ventre en bas/, 'douleur'],
    [/premiere fois|premier rapport/, 'rapport'],
    [/mes regles ne viennent pas|regles ne sont pas venues/, 'retard'],
    [/eviter une grossesse|ne pas tomber enceinte/, 'contraception']
  ];

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .replace(/[^a-z0-9]+/g,' ').trim();
  }
  function tokens(s) {
    return norm(s).split(/\s+/).filter(w => w.length > 1 && !STOP.has(w));
  }
  function concepts(s) {
    const n=norm(s), out=[];
    PHRASES.forEach(([re,c])=>{if(re.test(n))out.push(c);});
    tokens(n).forEach(w=>{ if(synonym[w]) out.push(synonym[w]); else out.push(w); });
    return [...new Set(out)];
  }
  function editDistance(a,b) {
    if(Math.abs(a.length-b.length)>1)return 2;
    let prev=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){
      const cur=[i];
      for(let j=1;j<=b.length;j++)cur[j]=Math.min(cur[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
      prev=cur;
    }
    return prev[b.length];
  }
  function similarity(a,b) {
    if(a===b)return 1;
    if(a.length>=4 && b.length>=4 && (a.startsWith(b)||b.startsWith(a)))return .82;
    if(a.length>=5 && b.length>=5 && editDistance(a,b)===1)return .72;
    return 0;
  }
  function init() {
    const input=document.getElementById('askInput'), button=document.getElementById('askButton');
    const box=document.getElementById('answerBox'), suggestions=document.getElementById('suggestions');
    if(!input||!button||!box||!suggestions)return;
    const all=Array.isArray(window.AK_FAQ)?window.AK_FAQ:[];
    // Les 75 questions de fond sont conservées; les variantes servent à reconnaître la formulation.
    const faq=all.filter(item=>item && typeof item.q==='string' && typeof item.a==='string');
    if(!faq.length){box.textContent='La bibliothèque ne peut pas être chargée. Fermez puis rouvrez l’application.';return;}

    function answer(item, confidence) {
      box.replaceChildren();
      const h=document.createElement('h3'); h.textContent='J’ai compris votre question : '+item.q;
      const p=document.createElement('p'); p.textContent=item.a;
      const note=document.createElement('p'); note.className='muted'; note.textContent='Réponse issue de la bibliothèque locale. '+(confidence?'Correspondance de sens : '+confidence+'.':'');
      box.append(h,p,note); suggestions.replaceChildren();
    }
    function search(raw) {
      const q=String(raw||'').trim();
      box.textContent='Recherche dans la bibliothèque…';
      if(!q){box.innerHTML='<p class="muted">Écrivez votre question. Je vais chercher ce que vous voulez réellement savoir.</p>';suggestions.replaceChildren();return;}
      const qWords=[...new Set(tokens(q))], qConcepts=concepts(q);
      const ranked=faq.map((item,index)=>{
        const targetText=(item.q||'')+' '+(item.k||'');
        const tWords=[...new Set(tokens(targetText))], tConcepts=concepts(targetText);
        let conceptHits=0;
        qConcepts.forEach(qc=>{if(tConcepts.includes(qc))conceptHits+=1;});
        let wordHits=0;
        qWords.forEach(qw=>{let best=0;tWords.forEach(tw=>best=Math.max(best,similarity(qw,tw)));wordHits+=best;});
        const cScore=conceptHits/Math.max(1,qConcepts.length);
        const wScore=wordHits/Math.max(1,qWords.length);
        const phrase=norm(item.q||'');
        const exact=phrase && norm(q).includes(phrase)?0.18:0;
        const score=Math.min(1,cScore*.68+wScore*.32+exact);
        return {item,index,score,coverage:Math.max(cScore,wScore),conceptHits};
      }).sort((a,b)=>b.score-a.score);
      const best=ranked[0], second=ranked[1];
      if(!best || best.score<.30 || best.coverage<.34){
        box.innerHTML='<h3>Je cherche le sens de votre question…</h3><p>Je ne trouve pas encore une réponse assez sûre. Essayez de préciser ce qui vous préoccupe. Je préfère vous le dire plutôt que de vous donner une mauvaise information.</p>';
        suggestions.replaceChildren();
        ranked.slice(0,3).forEach(r=>{if(r.score<.14)return;const b=document.createElement('button');b.type='button';b.textContent='Est-ce plutôt : '+r.item.q;b.addEventListener('click',()=>answer(r.item,'sélectionnée'));suggestions.appendChild(b);});
        return;
      }
      // Si deux intentions sont proches, demander une précision évite une réponse médicale hors sujet.
      if(second && best.score-second.score<.055 && best.conceptHits<2){
        box.innerHTML='<h3>Je veux être sûre d’avoir compris.</h3><p>Votre question peut avoir plusieurs sens. Choisissez la demande qui ressemble le plus à ce que vous voulez savoir :</p>';
        suggestions.replaceChildren();
        ranked.slice(0,3).forEach(r=>{const b=document.createElement('button');b.type='button';b.textContent=r.item.q;b.addEventListener('click',()=>answer(r.item,'sélectionnée'));suggestions.appendChild(b);});
        return;
      }
      answer(best.item,Math.round(best.score*100)+' %');
    }
    input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();search(input.value);}});
    button.type='button';
    // Délégation en capture : le bouton reste actif même si l'interface est réaffichée.
    document.addEventListener('click',event=>{
      const target=event.target && event.target.closest ? event.target.closest('#askButton') : null;
      if(!target)return;
      event.preventDefault();
      event.stopPropagation();
      search(input.value);
    },true);
    document.querySelector('[data-tab="assistant"]')?.addEventListener('click',()=>setTimeout(()=>input.focus(),80));
    box.innerHTML='<p class="muted">Assistante prête : elle analyse les mots, les synonymes et l’intention de votre question parmi '+faq.length+' sujets de référence. Elle fonctionne hors ligne.</p>';
    button.disabled=false;
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();