/* Progressive French-language labels for the existing static wholesale quote worksheet.
 * Activates only for ?lang=fr. Source request values stay in English for sales parsing.
 * This creates no server requests and stores no buyer contact data.
 */
(function () {
  "use strict";
  var params = new URLSearchParams(window.location.search);
  if (params.get("lang") !== "fr") return;
  document.documentElement.lang = "fr";
  document.title = "Demande de devis pour conteneur mixte | MaxCeramic";
  function set(sel, content) { var el = document.querySelector(sel); if (el) el.textContent = content; }
  function placeholder(sel, content) { var el = document.querySelector(sel); if (el) el.placeholder = content; }
  function title(sel, content) { var el = document.querySelector(sel); if (el) el.setAttribute("aria-label", content); }
  var translations = [
        ['.tool-hero h1','Devis conteneur : vos modèles, quantités et port'],
    ['.tool-hero p','Regroupez WC, lavabos et autres produits de salle de bains dans une seule demande. Indiquez les références, les quantités et la destination ; notre équipe évaluera les options de chargement et de transport.'],
    ['.intro','Rien n’est facturé ici. Votre liste part à notre équipe commerciale, qui répond avec une facture pro forma.'],
    ['#sku-heading','Produits et quantités'],
    ['#shipment-heading','Destination et transport'],
    ['#contact-heading','Coordonnées professionnelles'],
    ['#add-product','+ Ajouter un produit'],
    ['#clear-products','Effacer la sélection'],
    ['#quote-form .help','Vous pouvez indiquer une référence ou décrire un produit. Les quantités restent indicatives : laissez-les vides si elles ne sont pas encore connues. Seules les références de produits sont enregistrées dans ce navigateur.'],
    ['#copy-quote','Copier la demande'],
    ['#download-quote','Télécharger le CSV'],
    ['#quote-form button[type=submit]','Ouvrir le brouillon de courriel →'],
    ['.side .panel h2','Votre demande'],
    ['.side .card:first-child h2','Votre sélection'],
    ['.side .card:nth-child(2) h2','Comment fonctionne le devis'],
    ['.side .contact h2','Contacter le service commercial'],
    ['.smallprint','« Ouvrir le brouillon » prépare un message dans votre application de courriel. La demande ne sera envoyée que lorsque vous aurez vous-même expédié ce message. Aucun paiement n’est demandé sur cette page.']
  ];
  translations.forEach(function (row) { set(row[0], row[1]); });
  document.querySelectorAll('.tool-hero .hero-note span').forEach(function (el,i) {
    var list=['Plusieurs références','Planification 20GP / 40HQ','Commandes de distributeurs'];
    if(list[i])el.textContent=list[i];
  });
  document.querySelectorAll('nav a').forEach(function (el) {
    if(el.textContent.trim()==='Products')el.textContent='Produits';
    else if(el.textContent.trim()==='Distributors')el.textContent='Distributeurs';
    else if(el.textContent.trim()==='Contact sales')el.textContent='Contact commercial';
  });
  set('.quote-help-strip a','Vous préparez plusieurs lots ? Utilisez le calculateur de chargement ↗');
  var link=document.querySelector('.quote-help-strip a');
  if(link)link.href='load-planner';
  var fields={
    destination:['Pays de destination *','Ex. Sénégal'],
    port:['Port / ville de destination','Ex. Dakar'],
    container:['Type de conteneur envisagé',''],
    buyers:['Organisation des acheteurs',''],
    terms:['Conditions de prix souhaitées',''],
    timing:['Date de commande souhaitée','Ex. janvier 2027'],
    notes:['Caractéristiques et demandes particulières','Évacuation, installation, couleur, emballage OEM, pièces de rechange, échantillons…'],
    company:['Entreprise *','Nom de votre société'],
    email:['E-mail professionnel *','vous@societe.com'],
    phone:['Téléphone / WhatsApp (facultatif)','Indicatif du pays inclus']
  };
  Object.entries(fields).forEach(function ([id,pair]) {
    set('label[for="'+id+'"]',pair[0]);if(pair[1])placeholder('#'+id,pair[1]);
  });
  var opts={
    "Not sure yet":"À confirmer","Less than a container":"Moins d’un conteneur","Multiple containers":"Plusieurs conteneurs",
    "One importer / consignee":"Un seul importateur / destinataire",
    "Consolidated orders for multiple buyers (review needed)":"Plusieurs acheteurs (faisabilité à confirmer)",
    "Please advise":"À convenir","FOB China port":"FOB port chinois","CIF destination port":"CIF port de destination"
  };
  document.querySelectorAll('#container option,#buyers option,#terms option').forEach(function(o){if(opts[o.value])o.textContent=opts[o.value]});
  var section2=document.querySelector('#quote-form .section:nth-child(2) .help');
  if(section2)section2.textContent='Plusieurs acheteurs peuvent nécessiter des factures, connaissements et formalités distincts. La faisabilité sera vérifiée avant tout engagement.';
  var words={
    'Model / product':'Référence / produit','Est. units':'Quantité estimée','Optional':'Facultatif',
    'Configuration / finish / packing (optional)':'Configuration / finition / emballage (facultatif)',
    'Remove product row':'Supprimer le produit',
    'Your email application should open with a prepared draft. Please review and send it; no request has been submitted automatically.':'Votre brouillon de courriel devrait s’ouvrir. Vérifiez-le puis envoyez-le. Aucun envoi automatique.',
    'Your request is too long for a reliable email-draft link. Copy the details or download the CSV, then email sales@maxceramic.com.':'Votre demande dépasse la taille fiable d’un lien courriel. Copiez-la ou téléchargez le CSV, puis envoyez-le à sales@maxceramic.com.',
    'Copied. Paste the request into your preferred email or message app.':'Texte copié. Collez-le dans votre messagerie.',
    'Select and copy the request below.':'Sélectionnez et copiez le texte ci-dessous.',
    'CSV downloaded to your device. Email it to sales@maxceramic.com for a quotation.':'CSV téléchargé. Envoyez-le à sales@maxceramic.com pour obtenir un devis.',
    'Enter at least one product model or category.':'Indiquez au moins une référence ou une catégorie.',
    'Enter a positive whole number for each estimated unit quantity, or leave it blank.':'Indiquez un nombre entier positif pour chaque quantité, ou laissez ce champ vide.',
    'Complete the required buyer contact and destination fields to open the email draft.':'Complétez vos coordonnées et la destination pour créer le brouillon.',
    'Model list cleared on this device. Add new products to start again.':'Liste effacée sur cet appareil. Vous pouvez recommencer.',
    'Packing-plan references imported. Carton counts are retained in the notes; units remain for confirmation.':'Plan de chargement importé. Les cartons figurent dans les notes ; les quantités en unités restent à confirmer.',
    'Unable to import the local packing plan; you can copy it directly from the planner.':'Importation impossible. Copiez directement le plan depuis le calculateur.'
  };
  function adaptRows(){
    document.querySelectorAll('#product-lines .line').forEach(function(row){
      row.querySelectorAll('label').forEach(function(label){if(words[label.textContent])label.textContent=words[label.textContent]});
      var qty=row.querySelectorAll('input')[1];if(qty&&qty.placeholder==='Optional')qty.placeholder='Facultatif';
      var spec=row.querySelector('.mc-line-spec input');
      if(spec)spec.placeholder='Ex. sortie S 300 mm, blanc mat, carton personnalisé';
      var remove=row.querySelector('button.remove');if(remove)remove.setAttribute('aria-label','Supprimer le produit');
    });
  }
  function adaptStatus(){
    var el=document.getElementById('quote-status');if(!el)return;
    var v=el.textContent;if(words[v]&&el.textContent!==words[v])el.textContent=words[v];
  }
  var rows=document.getElementById('product-lines');
  if(rows&&window.MutationObserver){new MutationObserver(adaptRows).observe(rows,{childList:true});adaptRows()}
  var status=document.getElementById('quote-status');
  if(status&&window.MutationObserver){new MutationObserver(adaptStatus).observe(status,{childList:true,characterData:true,subtree:true});adaptStatus()}
  var modelHeading=document.getElementById('summary-models');
  if(modelHeading&&modelHeading.parentElement)modelHeading.parentElement.lastChild.textContent=' références';
  var units=document.getElementById('summary-units');
  if(units&&units.parentElement)units.parentElement.lastChild.textContent=' unités estimées renseignées';
  title('a.nav-cta','Envoyer un courriel à MaxCeramic');
})();
