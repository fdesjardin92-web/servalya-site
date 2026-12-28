/* Formulaire de demande de démo Servalya.
   Envoi par Web3Forms. Clé d'accès : à coller dans data-key du formulaire (id="demande").
   Tant que la clé n'est pas collée, le formulaire ouvre un e-mail prérempli vers contact@servalya.fr. */
(function () {
  var form = document.getElementById('demande');
  if (!form) return;
  var status = form.querySelector('.form-status');
  var offre = form.querySelector('[name="offre"]');
  var KEY = form.getAttribute('data-key') || '';
  var READY = KEY && KEY.indexOf('A_REMPLACER') === -1;

  // Un bouton « Démarrer avec Essentiel » etc. préremplit l'offre choisie.
  document.querySelectorAll('a[data-offre]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (offre) offre.value = a.getAttribute('data-offre');
    });
  });

  function say(msg, ok) {
    status.textContent = msg;
    status.className = 'form-status ' + (ok ? 'ok' : 'err');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var data = new FormData(form);
    if (data.get('botcheck')) return; // robot

    if (!READY) {
      say("Votre messagerie va s'ouvrir avec votre demande. Si rien ne s'ouvre, appelez le 01 59 13 05 09 ou écrivez à contact@servalya.fr.", true);
      var body = ['Nom : ' + data.get('nom'), 'Entreprise : ' + data.get('entreprise'),
        'Métier : ' + data.get('metier'), 'Offre : ' + data.get('offre'),
        'Téléphone : ' + data.get('telephone'), 'E-mail : ' + data.get('email'),
        '', data.get('message') || ''].join('\n');
      window.location.href = 'mailto:contact@servalya.fr?subject=' +
        encodeURIComponent('Demande de démo Servalya') + '&body=' + encodeURIComponent(body);
      return;
    }

    data.append('access_key', KEY);
    data.append('subject', 'Demande de démo Servalya – ' + data.get('entreprise'));
    data.append('from_name', 'Site servalya.fr');
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    say('Envoi en cours…', true);
    fetch('https://api.web3forms.com/submit', { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j.success) {
          form.reset();
          say('Merci, votre demande est bien reçue. Nous vous rappelons pour fixer la démo. Vous pouvez aussi ', true);
          var a = document.createElement('a');
          a.href = 'https://calendar.app.google/CxwLWUTQPHvNe3cs6';
          a.target = '_blank'; a.rel = 'noopener';
          a.textContent = 'choisir dès maintenant votre créneau';
          a.setAttribute('aria-label', 'Choisir votre créneau (nouvel onglet)');
          a.style.color = 'inherit';
          status.appendChild(a);
          status.appendChild(document.createTextNode('.'));
        } else { throw new Error(j.message || 'refus'); }
      })
      .catch(function () {
        say("L'envoi n'a pas abouti. Appelez le 01 59 13 05 09 ou écrivez à contact@servalya.fr.", false);
      })
      .finally(function () { btn.disabled = false; });
  });
})();
