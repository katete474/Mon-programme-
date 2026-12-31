/* Assistante AK hors ligne : recherche automatique dans la bibliothèque locale. */
(function () {
  'use strict';

  function initAssistant() {
    const input = document.getElementById('askInput');
    const button = document.getElementById('askButton');
    const box = document.getElementById('answerBox');
    const suggestions = document.getElementById('suggestions');
    if (!input || !button || !box || !suggestions) return;

    const faq = Array.isArray(window.AK_FAQ) ? window.AK_FAQ : [];
    if (!faq.length) {
      box.textContent = "La bibliothèque de réponses n'a pas pu être chargée. Fermez puis rouvrez l'application.";
      button.disabled = true;
      return;
    }

    const stop = new Set([
      'comment','pourquoi','quand','quel','quelle','quels','quelles','est','sont',
      'une','des','les','la','le','de','du','dans','sur','avec','pour','par',
      'que','qui','quoi','mon','ma','mes','ton','ta','tes','votre','vos','je',
      'peux','peut','faire','avoir','etre','et','ou','au','aux','ce','cela',
      'ca','il','elle','on','me','se','pas','plus','tres','si','y','a','un',
      'une','dans','estce','jai','j ai','svp','sil','vous','plait'
    ]);

    const aliases = {
      regle:'regles', menstruation:'regles', menstruations:'regles', menstrue:'regles',
      period:'regles', periods:'regles', cyclemenstruel:'cycle',
      enceinte:'grossesse', tomber:'grossesse', bebe:'grossesse', gestation:'grossesse',
      ovuler:'ovulation', ovule:'ovulation', fertile:'fertilite', fecondite:'fertilite',
      fecondation:'grossesse', rapport:'sexuel', sexe:'sexuel', relation:'sexuel',
      preservatif:'contraception', condom:'contraception', pilule:'contraception',
      proteger:'contraception', protection:'contraception',
      retardee:'retard', retarde:'retard', absence:'retard', tard:'retard',
      douleur:'douleurs', mal:'douleurs', souffre:'douleurs',
      ventre:'ventre', basventre:'ventre', saigne:'saignement',
      sang:'saignement', pertes:'pertes', pertesblanches:'pertes',
      docteur:'medecin', sagefemme:'medecin', hopital:'soins',
      telephone:'appareil', mobile:'appareil', internet:'connexion',
      reseau:'connexion', horsligne:'connexion', aide:'assistance',
      application:'app', appli:'app', fonctionnement:'fonctionner',
      rapide:'rapidement', question:'question', reponse:'repondre'
    };

    function normalize(value) {
      return String(value || '').toLowerCase()
        .normalize('NFD').replace(/[\\u0300-\\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, ' ').trim();
    }

    function words(value) {
      return normalize(value).split(/\\s+/).filter(Boolean)
        .map(word => aliases[word] || word)
        .filter(word => word.length > 1 && !stop.has(word));
    }

    function similarity(a, b) {
      if (a === b) return 1;
      if (a.length >= 4 && b.length >= 4 && (a.startsWith(b) || b.startsWith(a))) return 0.82;
      if (a.length >= 5 && b.length >= 5 && (a.includes(b) || b.includes(a))) return 0.68;
      return 0;
    }

    function rankQuestion(question) {
      const queryWords = [...new Set(words(question))];
      if (!queryWords.length) return [];
      return faq.map((item, index) => {
        const targetWords = [...new Set(words((item.q || '') + ' ' + (item.k || '')))];
        let hits = 0;
        queryWords.forEach(qw => {
          let best = 0;
          targetWords.forEach(tw => { best = Math.max(best, similarity(qw, tw)); });
          hits += best;
        });
        const coverage = hits / queryWords.length;
        const precision = hits / Math.max(1, targetWords.length);
        const phrase = normalize(item.q || '');
        const exactPhrase = phrase && normalize(question).includes(phrase) ? 0.18 : 0;
        return { item, index, score: Math.min(1, coverage * 0.78 + precision * 0.22 + exactPhrase), coverage };
      }).sort((a, b) => b.score - a.score);
    }

    function renderAnswer(item) {
      box.replaceChildren();
      const heading = document.createElement('h3');
      heading.textContent = item.q || 'Réponse';
      const paragraph = document.createElement('p');
      paragraph.textContent = item.a || "Cette réponse n'est pas encore disponible.";
      box.append(heading, paragraph);
      suggestions.replaceChildren();
    }

    function renderSearch(question) {
      const q = question.trim();
      if (!q) {
        box.innerHTML = '<p class="muted">Écrivez votre question : la réponse apparaîtra automatiquement.</p>';
        suggestions.replaceChildren();
        return;
      }
      const results = rankQuestion(q);
      const best = results[0];
      if (!best || best.score < 0.20 || best.coverage < 0.34) {
        box.innerHTML = '<h3>Je cherche dans ma bibliothèque…</h3><p>Je ne trouve pas encore une réponse assez proche. Essayez avec les mots principaux de votre question.</p>';
        suggestions.replaceChildren();
        results.slice(0, 3).forEach(result => {
          if (result.score < 0.12) return;
          const choice = document.createElement('button');
          choice.type = 'button';
          choice.textContent = result.item.q;
          choice.addEventListener('click', () => renderAnswer(result.item));
          suggestions.appendChild(choice);
        });
        return;
      }

      // Répond directement dès que la bibliothèque identifie le sujet.
      if (best.coverage >= 0.45 || best.score >= 0.30) {
        renderAnswer(best.item);
      } else {
        box.innerHTML = '<h3>Voici le sujet le plus proche :</h3><p>Choisissez la question qui correspond à votre demande.</p>';
        suggestions.replaceChildren();
        results.slice(0, 3).forEach(result => {
          const choice = document.createElement('button');
          choice.type = 'button';
          choice.textContent = result.item.q;
          choice.addEventListener('click', () => renderAnswer(result.item));
          suggestions.appendChild(choice);
        });
      }
    }

    let timer = null;
    function automaticSearch() {
      clearTimeout(timer);
      timer = setTimeout(() => renderSearch(input.value), 180);
    }

    button.addEventListener('click', () => {
      clearTimeout(timer);
      renderSearch(input.value);
    });
    input.addEventListener('input', automaticSearch);
    input.addEventListener('search', automaticSearch);
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        clearTimeout(timer);
        renderSearch(input.value);
      }
    });

    document.querySelector('[data-tab="assistant"]')?.addEventListener('click', () => {
      setTimeout(() => input.focus(), 80);
    });

    box.innerHTML = '<p class="muted">Assistante prête : ' + faq.length + ' réponses disponibles hors ligne. Écrivez votre question.</p>';
    button.disabled = false;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAssistant, { once: true });
  } else {
    initAssistant();
  }
})();
