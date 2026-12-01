/* Assistant pas à pas Net'Offres : une question par écran, barre de progression, retour, glissement + fondu.
   Utilisation : Assistant(document.getElementById("assistant"), { etapes: [...], fin: {...} })
   Chaque étape : { id, titre, aide, type: "unique" | "multiple" | "libre", options: [{valeur, libelle, detail}],
                    rendu(conteneur, etat, suivant) pour "libre", valide(etat) -> bool, saute(etat) -> bool } */
(function () {
  var REDUIT = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DUREE = REDUIT ? 0 : 250;

  function el(tag, classe, texte) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte != null) e.textContent = texte;
    return e;
  }

  window.Assistant = function (racine, config) {
    var etat = {}, index = 0, enCours = false;
    var etapes = config.etapes;

    racine.innerHTML = "";
    racine.classList.add("assistant");
    var haut = el("div", "assistant-haut");
    var retour = el("button", "assistant-retour", "← Retour");
    retour.type = "button";
    var progres = el("div", "assistant-progres");
    var barre = el("div", "assistant-barre");
    progres.appendChild(barre);
    progres.setAttribute("role", "progressbar");
    progres.setAttribute("aria-valuemin", "0");
    progres.setAttribute("aria-valuemax", "100");
    var compteur = el("span", "assistant-compteur");
    haut.appendChild(retour);
    haut.appendChild(progres);
    haut.appendChild(compteur);
    var scene = el("div", "assistant-scene");
    scene.setAttribute("aria-live", "polite");
    racine.appendChild(haut);
    racine.appendChild(scene);

    function visibles() { return etapes.filter(function (e) { return !(e.saute && e.saute(etat)); }); }

    function majHaut() {
      var v = visibles(), i = v.indexOf(etapes[index]);
      var pct = Math.round(((i + 1) / v.length) * 100);
      barre.style.width = pct + "%";
      progres.setAttribute("aria-valuenow", String(pct));
      compteur.textContent = (i + 1) + " / " + v.length;
      retour.style.visibility = i > 0 ? "visible" : "hidden";
    }

    function ecran(etape) {
      var e = el("section", "assistant-ecran");
      e.appendChild(el("h2", "assistant-titre", etape.titre));
      if (etape.aide) e.appendChild(el("p", "assistant-aide", etape.aide));
      var bouton;
      if (etape.type === "unique" || etape.type === "multiple") {
        var grille = el("div", "assistant-cartes" + (etape.colonnes === 1 ? " une-colonne" : ""));
        var choisis = etape.type === "multiple" ? (etat[etape.id] || []).slice() : null;
        var options = typeof etape.options === "function" ? etape.options(etat) : etape.options;
        options.forEach(function (o) {
          if (o.separation) { grille.appendChild(el("p", "assistant-separation", o.separation)); return; }
          var c = el("button", "assistant-carte" + (o.mise ? " " + o.mise : ""));
          c.type = "button";
          c.dataset.valeur = o.valeur;
          if (o.badge) c.appendChild(el("span", "carte-badge", o.badge));
          c.appendChild(el("span", "carte-libelle", o.libelle));
          if (o.detail) c.appendChild(el("span", "carte-detail", o.detail));
          if (o.prix) c.appendChild(el("span", "carte-prix", o.prix));
          var actif = etape.type === "multiple" ? choisis.indexOf(o.valeur) >= 0 : etat[etape.id] === o.valeur;
          c.setAttribute("aria-pressed", actif ? "true" : "false");
          c.addEventListener("click", function () {
            if (enCours) return;
            if (etape.type === "unique") {
              etat[etape.id] = o.valeur;
              grille.querySelectorAll(".assistant-carte").forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
              setTimeout(suivant, REDUIT ? 0 : 160);
            } else {
              var k = choisis.indexOf(o.valeur);
              if (k >= 0) choisis.splice(k, 1); else choisis.push(o.valeur);
              if (o.exclusif) choisis = choisis.indexOf(o.valeur) >= 0 ? [o.valeur] : choisis;
              else (options.filter(function (x) { return x.exclusif; })).forEach(function (x) {
                var j = choisis.indexOf(x.valeur); if (j >= 0 && choisis.length > 1) choisis.splice(j, 1);
              });
              etat[etape.id] = choisis.slice();
              grille.querySelectorAll(".assistant-carte").forEach(function (x) {
                x.setAttribute("aria-pressed", choisis.indexOf(x.dataset.valeur) >= 0 ? "true" : "false");
              });
              bouton.disabled = !valide(etape);
            }
          });
          grille.appendChild(c);
        });
        e.appendChild(grille);
        if (etape.apres) etape.apres(e, etat);
        if (etape.type === "multiple") {
          bouton = el("button", "bouton assistant-suivant", etape.boutonTexte || "Continuer");
          bouton.type = "button";
          bouton.disabled = !valide(etape);
          bouton.addEventListener("click", suivant);
          e.appendChild(bouton);
        }
      } else if (etape.rendu) {
        etape.rendu(e, etat, suivant);
      }
      return e;
    }

    function valide(etape) {
      if (etape.valide) return etape.valide(etat);
      var v = etat[etape.id];
      return Array.isArray(v) ? v.length > 0 : !!v;
    }

    function afficher(nouveau, sens) {
      var ancien = scene.firstElementChild;
      var e = ecran(nouveau);
      if (!ancien || !DUREE) {
        scene.innerHTML = "";
        scene.appendChild(e);
        apres();
        return;
      }
      enCours = true;
      e.classList.add(sens > 0 ? "entre-droite" : "entre-gauche");
      ancien.classList.add(sens > 0 ? "sort-gauche" : "sort-droite");
      scene.appendChild(e);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { e.classList.remove("entre-droite", "entre-gauche"); });
      });
      setTimeout(function () { if (ancien.parentNode) ancien.parentNode.removeChild(ancien); enCours = false; apres(); }, DUREE);
      function apres() {
        majHaut();
        var t = e.querySelector(".assistant-titre");
        if (t) { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
        var haut = racine.getBoundingClientRect().top;
        if (haut < 0 || haut > window.innerHeight * 0.6) racine.scrollIntoView({ behavior: REDUIT ? "auto" : "smooth" });
        if (nouveau.affiche) nouveau.affiche(e, etat);
      }
    }

    function suivant() {
      var etape = etapes[index];
      if (!valide(etape) || enCours) return;
      if (config.change) config.change(etat);
      var i = index + 1;
      while (i < etapes.length && etapes[i].saute && etapes[i].saute(etat)) i++;
      if (i >= etapes.length) return;
      index = i;
      afficher(etapes[index], 1);
    }

    function precedent() {
      if (enCours) return;
      var i = index - 1;
      while (i > 0 && etapes[i].saute && etapes[i].saute(etat)) i--;
      if (i < 0) return;
      index = i;
      afficher(etapes[index], -1);
    }

    retour.addEventListener("click", precedent);

    // Écran de validation (après l'envoi du formulaire Tally)
    function termine() {
      var e = el("section", "assistant-ecran assistant-fin");
      e.innerHTML = '<svg class="coche" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>';
      e.appendChild(el("h2", "assistant-titre", config.fin.titre));
      var texte = typeof config.fin.texte === "function" ? config.fin.texte(etat) : config.fin.texte;
      texte.split("\n").forEach(function (t) { e.appendChild(el("p", "assistant-aide", t)); });
      var retourAccueil = el("a", "bouton", "Retour à l'accueil");
      retourAccueil.href = "./";
      e.appendChild(retourAccueil);
      haut.hidden = true;
      scene.innerHTML = "";
      scene.appendChild(e);
      racine.scrollIntoView({ behavior: REDUIT ? "auto" : "smooth" });
    }
    window.addEventListener("message", function (ev) {
      if (!/^https:\/\/tally\.so$/.test(ev.origin)) return;
      var d = ev.data;
      if (typeof d === "string" && d.indexOf("Tally.FormSubmitted") >= 0) termine();
      else if (d && d.event === "Tally.FormSubmitted") termine();
    });

    afficher(etapes[0], 1);
    return { etat: etat, termine: termine };
  };

  // Écran « formulaire Tally » : iframe avec les réponses passées en champs cachés (paramètres d'URL)
  window.ecranTally = function (formulaire, champsCaches, texteSecours) {
    return function (e, etat) {
      var p = champsCaches(etat), q = [];
      Object.keys(p).forEach(function (k) { if (p[k]) q.push(encodeURIComponent(k) + "=" + encodeURIComponent(p[k])); });
      var params = q.join("&");
      var cadre = el("div", "formulaire");
      var f = document.createElement("iframe");
      f.title = "Formulaire Net'Offres";
      f.width = "100%";
      f.height = "700";
      f.setAttribute("frameborder", "0");
      var src = "https://tally.so/embed/" + formulaire + "?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1" + (params ? "&" + params : "");
      f.setAttribute("data-tally-src", src);
      cadre.appendChild(f);
      e.appendChild(cadre);
      var n = el("p", "note");
      n.innerHTML = texteSecours.replace("{lien}", "https://tally.so/r/" + formulaire + (params ? "?" + params : ""));
      e.appendChild(n);
      // hauteur automatique : script officiel de Tally (sinon, cadre de hauteur fixe)
      function charger() { if (window.Tally) window.Tally.loadEmbeds(); else f.src = src; }
      if (window.Tally) setTimeout(charger, 0);   // après insertion de l'écran dans la page
      else {
        var sc = document.querySelector('script[src="https://tally.so/widgets/embed.js"]');
        if (!sc) {
          sc = document.createElement("script");
          sc.src = "https://tally.so/widgets/embed.js";
          document.body.appendChild(sc);
        }
        sc.addEventListener("load", charger);
        sc.addEventListener("error", function () { f.src = src; });
      }
    };
  };
})();
