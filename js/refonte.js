/* ==========================================================================
   ESETEC, version personnelle
   Script unique, sans bibliotheque. Il gere le theme clair et sombre, le menu
   mobile, les apparitions au defilement, les compteurs, le filtre des filieres
   et deux ou trois details d'interface.
   ========================================================================== */

(function () {
  'use strict';

  var racine = document.documentElement;
  var reduireMouvement = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme clair / sombre ---------- */
  var CLE_THEME = 'esetec-theme';

  function appliquerTheme(nom) {
    if (nom === 'sombre') {
      racine.setAttribute('data-theme', 'sombre');
    } else {
      racine.removeAttribute('data-theme');
    }
    var bouton = document.querySelector('[data-bascule-theme]');
    if (bouton) {
      var sombre = nom === 'sombre';
      bouton.setAttribute('aria-pressed', sombre ? 'true' : 'false');
      bouton.setAttribute('aria-label', sombre ? 'Passer au theme clair' : 'Passer au theme sombre');
      bouton.setAttribute('title', sombre ? 'Theme clair' : 'Theme sombre');
    }
  }

  // On garde le choix du visiteur, sinon on suit le reglage du systeme.
  var themeEnregistre = null;
  try {
    themeEnregistre = localStorage.getItem(CLE_THEME);
  } catch (erreur) {
    themeEnregistre = null;
  }
  var themeSombreSysteme = window.matchMedia('(prefers-color-scheme: dark)').matches;
  appliquerTheme(themeEnregistre || (themeSombreSysteme ? 'sombre' : 'clair'));

  document.addEventListener('click', function (evenement) {
    var bouton = evenement.target.closest('[data-bascule-theme]');
    if (!bouton) return;
    var sombre = racine.getAttribute('data-theme') === 'sombre';
    var nouveau = sombre ? 'clair' : 'sombre';
    appliquerTheme(nouveau);
    try {
      localStorage.setItem(CLE_THEME, nouveau);
    } catch (erreur) {
      // navigation privee : le choix ne sera pas memorise, ce n'est pas grave
    }
  });

  /* ---------- En-tete collant et jauge de lecture ---------- */
  var entete = document.querySelector('[data-entete]');
  var jauge = document.querySelector('[data-jauge]');
  var remonter = document.querySelector('[data-remonter]');

  function surDefilement() {
    var y = window.scrollY || window.pageYOffset;
    if (entete) {
      entete.classList.toggle('est-colle', y > 12);
    }
    if (remonter) {
      remonter.classList.toggle('visible', y > 600);
    }
    if (jauge) {
      var hauteur = document.documentElement.scrollHeight - window.innerHeight;
      var part = hauteur > 0 ? (y / hauteur) * 100 : 0;
      jauge.style.width = Math.min(100, Math.max(0, part)) + '%';
    }
  }

  window.addEventListener('scroll', surDefilement, { passive: true });
  surDefilement();

  if (remonter) {
    remonter.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduireMouvement ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Restes du modele ----------
     Le script d'origine recree une fleche ronde en bas de page. Elle est
     cachee en CSS, on la retire aussi du document pour ne pas laisser un lien
     vide dans le parcours au clavier. */
  document.querySelectorAll('#ui-to-top, .ui-to-top').forEach(function (element) {
    element.remove();
  });

  /* ---------- Menu mobile ---------- */
  var tiroir = document.querySelector('[data-tiroir]');
  var voile = document.querySelector('[data-voile]');
  var boutonMenu = document.querySelector('[data-ouvrir-menu]');
  var boutonFermer = document.querySelector('[data-fermer-menu]');
  var dernierFocus = null;

  function ouvrirMenu() {
    if (!tiroir) return;
    dernierFocus = document.activeElement;
    tiroir.classList.add('ouvert');
    if (voile) voile.classList.add('ouvert');
    tiroir.removeAttribute('hidden');
    if (boutonMenu) boutonMenu.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    var premier = tiroir.querySelector('a, button');
    if (premier) premier.focus();
  }

  function fermerMenu() {
    if (!tiroir) return;
    tiroir.classList.remove('ouvert');
    if (voile) voile.classList.remove('ouvert');
    if (boutonMenu) boutonMenu.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (dernierFocus) dernierFocus.focus();
  }

  if (boutonMenu) boutonMenu.addEventListener('click', ouvrirMenu);
  if (boutonFermer) boutonFermer.addEventListener('click', fermerMenu);
  if (voile) voile.addEventListener('click', fermerMenu);

  document.addEventListener('keydown', function (evenement) {
    if (evenement.key === 'Escape' && tiroir && tiroir.classList.contains('ouvert')) {
      fermerMenu();
    }
  });

  /* ---------- Apparition au defilement ---------- */
  var elementsAReveler = document.querySelectorAll('.rv, [data-reveler]');

  if ('IntersectionObserver' in window && !reduireMouvement) {
    var observateur = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (entree) {
        if (entree.isIntersecting) {
          entree.target.classList.add('est-visible');
          observateur.unobserve(entree.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    elementsAReveler.forEach(function (element) {
      observateur.observe(element);
    });
  } else {
    elementsAReveler.forEach(function (element) {
      element.classList.add('est-visible');
    });
  }

  /* ---------- Compteurs ---------- */
  function animerCompteur(element) {
    var cible = parseInt(element.getAttribute('data-compteur'), 10);
    if (isNaN(cible)) return;
    var suffixe = element.getAttribute('data-suffixe') || '';
    var duree = 1400;
    var debut = null;

    function etape(horodatage) {
      if (!debut) debut = horodatage;
      var avancement = Math.min(1, (horodatage - debut) / duree);
      // depart lent, arrivée douce
      var adouci = 1 - Math.pow(1 - avancement, 3);
      var valeur = Math.round(cible * adouci);
      element.textContent = valeur + suffixe;
      if (avancement < 1) {
        requestAnimationFrame(etape);
      } else {
        element.textContent = cible + suffixe;
      }
    }

    requestAnimationFrame(etape);
  }

  var compteurs = document.querySelectorAll('[data-compteur]');

  if (compteurs.length && 'IntersectionObserver' in window && !reduireMouvement) {
    var observateurCompteurs = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (entree) {
        if (entree.isIntersecting) {
          animerCompteur(entree.target);
          observateurCompteurs.unobserve(entree.target);
        }
      });
    }, { threshold: 0.5 });

    compteurs.forEach(function (compteur) {
      observateurCompteurs.observe(compteur);
    });
  }

  /* ---------- Bandeau des partenaires ----------
     On double la liste pour que le defilement boucle sans trou. */
  var piste = document.querySelector('[data-piste]');
  if (piste) {
    var originaux = Array.prototype.slice.call(piste.children);
    originaux.forEach(function (element) {
      var copie = element.cloneNode(true);
      copie.setAttribute('aria-hidden', 'true');
      var lien = copie.querySelector('a');
      if (lien) lien.setAttribute('tabindex', '-1');
      piste.appendChild(copie);
    });
  }

  /* ---------- Filtre des filieres (page BTS) ---------- */
  var champRecherche = document.querySelector('[data-filiere-recherche]');
  var listeFilieres = document.querySelector('[data-filiere-liste]');
  var compteurFilieres = document.querySelector('[data-filiere-compte]');
  var messageVide = document.querySelector('[data-filiere-vide]');
  var segments = document.querySelectorAll('[data-filiere-filtre]');

  if (champRecherche && listeFilieres) {
    var filieres = Array.prototype.slice.call(listeFilieres.querySelectorAll('.filiere'));
    var filtreActif = 'toutes';

    // On enleve les accents et la casse pour que "genie" trouve "Génie".
    function normaliser(texte) {
      return texte
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    }

    function appliquerFiltre() {
      var terme = normaliser(champRecherche.value.trim());
      var visibles = 0;

      filieres.forEach(function (filiere) {
        var categorie = filiere.getAttribute('data-categorie') || '';
        var contenu = normaliser(filiere.getAttribute('data-recherche') || filiere.textContent);
        var correspondCategorie = filtreActif === 'toutes' || categorie === filtreActif;
        var correspondTexte = terme === '' || contenu.indexOf(terme) !== -1;
        var visible = correspondCategorie && correspondTexte;
        filiere.hidden = !visible;
        if (visible) visibles += 1;
      });

      if (compteurFilieres) {
        compteurFilieres.textContent = visibles + ' filière' + (visibles > 1 ? 's' : '') + ' affichée' + (visibles > 1 ? 's' : '');
      }
      if (messageVide) {
        messageVide.hidden = visibles !== 0;
      }
    }

    champRecherche.addEventListener('input', appliquerFiltre);

    segments.forEach(function (bouton) {
      bouton.addEventListener('click', function () {
        filtreActif = bouton.getAttribute('data-filiere-filtre');
        segments.forEach(function (autre) {
          autre.setAttribute('aria-pressed', autre === bouton ? 'true' : 'false');
        });
        appliquerFiltre();
      });
    });

    appliquerFiltre();
  }
})();
