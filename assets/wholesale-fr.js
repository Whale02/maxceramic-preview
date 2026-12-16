/* French text for the container quote page (wholesale/mixed-container), used with ?lang=fr.
 * Form values stay in English so sales can read the request.
 */
(function () {
  "use strict";
  var params = new URLSearchParams(window.location.search);
  if (params.get("lang") !== "fr") return;
  document.documentElement.lang = "fr";
  document.title = "Devis conteneur pour WC, lavabos et ensembles | MaxCeramic";
  function set(sel, content) { var el = document.querySelector(sel); if (el) el.textContent = content; }
  function placeholder(sel, content) { var el = document.querySelector(sel); if (el) el.placeholder = content; }
  var translations = [
    ['.tool-hero h1','Demandez le prix de votre conteneur'],
    ['.tool-hero p','Ajoutez vos modèles et votre port. Nous répondons avec le prix de chaque modèle.'],
    ['#sku-heading','Vos modèles'],
    ['#shipment-heading','Votre port et votre conteneur'],
    ['#contact-heading','Vos coordonnées'],
    ['#add-product','Ajouter un modèle'],
    ['#clear-products','Vider la liste'],
    ['#copy-quote','Copier la liste'],
    ['#download-quote','Télécharger le CSV'],
    ['#quote-form button[type=submit]','Envoyer par e-mail'],
    ['#wa-quote','Envoyer sur WhatsApp'],
    ['.side .card:first-child h2','Votre liste']
  ];
  translations.forEach(function (row) { set(row[0], row[1]); });
  document.querySelectorAll('nav a').forEach(function (el) {
    if(el.textContent.trim()==='Products')el.textContent='Produits';
    else if(el.textContent.trim()==='Distributors')el.textContent='Distributeurs';
    else if(el.textContent.trim()==='Contact sales')el.textContent='Contact commercial';
  });
  set('.quote-help-strip a','Répartir les cartons par acheteur dans le calculateur de chargement');
  var fields={
    destination:['Pays *','Sénégal'],
    port:['Port ou ville','Dakar'],
    container:['Conteneur',''],
    buyers:['Acheteurs dans le conteneur',''],
    terms:['Base de prix',''],
    timing:['Date de commande prévue','mars 2027'],
    notes:['Autres demandes','Sortie S ou P, couleurs, votre logo sur le carton, pièces de rechange'],
    company:['Entreprise *','Nom de votre entreprise'],
    email:['E-mail *','vous@societe.com'],
    phone:['Numéro WhatsApp','+225']
  };
  Object.entries(fields).forEach(function ([id,pair]) {
    set('label[for="'+id+'"]',pair[0]);if(pair[1])placeholder('#'+id,pair[1]);
  });
  var opts={
    "Not sure yet":"Pas encore décidé","Less than a container":"Moins d’un conteneur","Multiple containers":"Plus d’un conteneur",
    "One importer / consignee":"Un seul importateur",
    "Consolidated orders for multiple buyers (review needed)":"Plusieurs acheteurs",
    "Please advise":"FOB ou CIF, au choix","FOB China port":"FOB Chine","CIF destination port":"CIF votre port"
  };
  document.querySelectorAll('#container option,#buyers option,#terms option').forEach(function(o){if(opts[o.value])o.textContent=opts[o.value]});
  set('#quote-form .section:nth-child(2) .help','Chaque acheteur reçoit sa propre facture et son propre connaissement.');
  var words={
    'Model':'Modèle','Pieces':'Pièces',
    'Outlet, colour or packing':'Sortie, couleur ou emballage',
    'Up to 30 lines per list.':'30 lignes au maximum par liste.',
    'List cleared.':'Liste vidée.',
    'Add at least one model.':'Ajoutez au moins un modèle.',
    'Pieces must be a whole number.':'Le nombre de pièces doit être un nombre entier.',
    'Fill in country, company and email.':'Indiquez le pays, l’entreprise et l’e-mail.',
    'The list is too long for an email link. Copy it or download the CSV and email it to sales@maxceramic.com.':'La liste est trop longue pour un lien e-mail. Copiez-la ou téléchargez le CSV et envoyez-le à sales@maxceramic.com.',
    'Check the draft in your email app and send it.':'Vérifiez le brouillon dans votre messagerie et envoyez-le.',
    'CSV downloaded. Email it to sales@maxceramic.com.':'CSV téléchargé. Envoyez-le à sales@maxceramic.com.',
    'Copied.':'Copié.',
    'Select and copy the list below.':'Sélectionnez et copiez la liste ci-dessous.',
    'Cartons from the load planner added to the notes.':'Cartons du calculateur ajoutés aux demandes.',
    'Could not bring in the cartons from the load planner. Copy them from the planner.':'Impossible de reprendre les cartons du calculateur. Copiez-les depuis le calculateur.'
  };
  function adaptRows(){
    document.querySelectorAll('#product-lines .line').forEach(function(row){
      row.querySelectorAll('label').forEach(function(label){if(words[label.textContent])label.textContent=words[label.textContent]});
      var spec=row.querySelector('.mc-line-spec input');
      if(spec)spec.placeholder='Sortie S 300 mm, blanc';
      var remove=row.querySelector('button.remove');if(remove)remove.setAttribute('aria-label','Supprimer');
    });
  }
  function adapt(el){
    if(!el)return;var v=el.textContent;if(words[v]&&el.textContent!==words[v])el.textContent=words[v];
  }
  var rows=document.getElementById('product-lines');
  if(rows&&window.MutationObserver){new MutationObserver(adaptRows).observe(rows,{childList:true});adaptRows()}
  var status=document.getElementById('quote-status');
  if(status&&window.MutationObserver){new MutationObserver(function(){adapt(status)}).observe(status,{childList:true,characterData:true,subtree:true});adapt(status)}
  adapt(document.getElementById('plannerImportStatus'));
  var modelHeading=document.getElementById('summary-models');
  if(modelHeading&&modelHeading.parentElement)modelHeading.parentElement.lastChild.textContent=' modèles';
  var units=document.getElementById('summary-units');
  if(units&&units.parentElement)units.parentElement.lastChild.textContent=' pièces';
})();
