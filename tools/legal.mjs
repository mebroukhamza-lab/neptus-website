// Privacy policy, terms and the not found page, in the three languages.
// TO DO before relying on them: have a lawyer review both texts under Moroccan law 09 08 and the CNDP rules.
const contact = (cfg, linkedin) => cfg.email
  ? { en: `<a href="mailto:${cfg.email}">${cfg.email}</a>`, fr: `<a href="mailto:${cfg.email}">${cfg.email}</a>`, ar: `<a class="ltr" href="mailto:${cfg.email}">${cfg.email}</a>` }
  : { en: `<a href="${linkedin}">our LinkedIn page</a>`, fr: `<a href="${linkedin}">notre page LinkedIn</a>`, ar: `<a href="${linkedin}">صفحتنا على لينكدإن</a>` };

const forms = cfg => cfg.formEndpoint
  ? { en: 'When you send the demo form, we receive the details you typed and use them only to organise your demo.', fr: 'Quand vous envoyez le formulaire de démo, nous recevons les informations saisies et les utilisons uniquement pour organiser votre démo.', ar: 'عند إرسال استمارة العرض نتوصل بالمعلومات التي كتبتها، ونستخدمها فقط لتنظيم عرضك التجريبي.' }
  : { en: 'The contact forms only prepare a message on your device. Nothing reaches us until you send it yourself.', fr: 'Les formulaires de contact préparent seulement un message sur votre appareil. Rien ne nous parvient tant que vous ne l’envoyez pas vous même.', ar: 'استمارات الاتصال تحضّر رسالة على جهازك فقط. ولا يصلنا أي شيء حتى ترسلها بنفسك.' };

export const legal = {
  privacy: (cfg, li) => { const c = contact(cfg, li), f = forms(cfg); return {
    en: { title: 'Privacy policy', description: 'What the Neptus website keeps, how our products treat your data, and your rights.', sections: [
      ['What this website collects', 'This website has no accounts, no ads and no tracking. ' + f.en],
      ['Cookies and saved settings', 'If you accept, we save your language on your device so the site opens in it next time. If you decline, we save only that answer, so we do not ask again. You can change your mind at any time with Cookie settings at the bottom of the home page.'],
      ['Hosting', 'The site is delivered by Cloudflare, which processes technical data such as your IP address to send you the pages and protect the service.'],
      ['Data in our products', 'Data you enter in Neptus Med or Neptus Food belongs to your business, and the owner can export it at any time. In Neptus Med, accounts use two step sign in, the offline copy is encrypted and every change is recorded in an audit log. Our product statistics never contain names, phone numbers or medical details.'],
      ['Your rights', `You can ask to see, correct or delete the personal data we hold about you. Write to us on ${c.en}.`.replace('on <a href="mailto', 'at <a href="mailto')]] },
    fr: { title: 'Politique de confidentialité', description: 'Ce que le site Neptus conserve, comment nos produits traitent vos données, et vos droits.', sections: [
      ['Ce que ce site collecte', 'Ce site n’a ni compte, ni publicité, ni suivi. ' + f.fr],
      ['Cookies et réglages enregistrés', 'Si vous acceptez, nous gardons votre langue sur votre appareil pour ouvrir le site dans cette langue la prochaine fois. Si vous refusez, nous gardons seulement cette réponse, pour ne plus vous poser la question. Vous pouvez changer d’avis à tout moment avec « Gérer les cookies », en bas de la page d’accueil.'],
      ['Hébergement', 'Le site est diffusé par Cloudflare, qui traite des données techniques comme votre adresse IP pour vous envoyer les pages et protéger le service.'],
      ['Les données dans nos produits', 'Les données saisies dans Neptus Med ou Neptus Food appartiennent à votre entreprise, et le titulaire peut les exporter à tout moment. Dans Neptus Med, les comptes utilisent la double authentification, la copie hors ligne est chiffrée et chaque modification est inscrite dans un journal. Nos statistiques ne contiennent jamais de noms, de numéros de téléphone ou d’informations médicales.'],
      ['Vos droits', `Vous pouvez demander à consulter, corriger ou supprimer les données personnelles que nous détenons sur vous. Écrivez nous sur ${c.fr}.`.replace('sur <a href="mailto', 'à <a href="mailto')]] },
    ar: { title: 'سياسة الخصوصية', description: 'ما يحتفظ به موقع Neptus، وكيف تتعامل منتجاتنا مع بياناتك، وحقوقك.', sections: [
      ['ما الذي يجمعه هذا الموقع', 'لا يتضمن هذا الموقع حسابات ولا إعلانات ولا تتبعًا. ' + f.ar],
      ['ملفات تعريف الارتباط والإعدادات المحفوظة', 'إذا وافقت نحفظ لغتك على جهازك ليفتح الموقع بها في المرة القادمة. وإذا رفضت نحفظ هذا الجواب فقط حتى لا نسألك مجددًا. يمكنك تغيير رأيك في أي وقت من «إعدادات ملفات تعريف الارتباط» أسفل الصفحة الرئيسية.'],
      ['الاستضافة', 'تتولى Cloudflare إيصال الموقع، وتعالج بيانات تقنية مثل عنوان IP لإرسال الصفحات إليك وحماية الخدمة.'],
      ['البيانات داخل منتجاتنا', 'البيانات التي تدخلها في Neptus Med أو Neptus Food ملك لنشاطك، ويمكن لصاحبه تصديرها في أي وقت. في Neptus Med تستخدم الحسابات التحقق بخطوتين، والنسخة المحلية مشفرة، وكل تعديل يُسجل. ولا تتضمن إحصاءاتنا أبدًا أسماء أو أرقام هواتف أو معلومات طبية.'],
      ['حقوقك', `يمكنك طلب الاطلاع على بياناتك الشخصية التي نحتفظ بها أو تصحيحها أو حذفها. راسلنا عبر ${c.ar}.`]] }
  }; },
  terms: (cfg, li) => { const c = contact(cfg, li), rc = cfg.rcNumber; return {
    en: { title: 'Terms of use', description: 'Terms for the Neptus website and how our product subscriptions work.', sections: [
      ['This website', 'This website presents Neptus and its products. Its content is provided for information and may change without notice.', 'The product screens show made up data. The products may look different as they improve.'],
      ['Our products', 'Each Neptus product is sold as a subscription under its own contract, which sets the price, the service level and how your data is handled.'],
      ['Company details', `Neptus, Rabat, Morocco.${rc ? ` Registration number: ${rc}.` : ''} Contact: ${c.en}.`]] },
    fr: { title: 'Conditions d’utilisation', description: 'Conditions du site Neptus et fonctionnement des abonnements à nos produits.', sections: [
      ['Ce site', 'Ce site présente Neptus et ses produits. Son contenu est fourni à titre d’information et peut changer sans préavis.', 'Les écrans des produits montrent des données fictives. Leur apparence peut évoluer avec les produits.'],
      ['Nos produits', 'Chaque produit Neptus est vendu par abonnement avec son propre contrat, qui fixe le prix, le niveau de service et le traitement de vos données.'],
      ['Informations sur l’entreprise', `Neptus, Rabat, Maroc.${rc ? ` Numéro RC : ${rc}.` : ''} Contact : ${c.fr}.`]] },
    ar: { title: 'شروط الاستخدام', description: 'شروط موقع Neptus وكيفية عمل الاشتراك في منتجاتنا.', sections: [
      ['هذا الموقع', 'يقدّم هذا الموقع Neptus ومنتجاتها. محتواه للإخبار وقد يتغير دون إشعار.', 'تعرض شاشات المنتجات بيانات وهمية، وقد يتغير شكلها مع تطور المنتجات.'],
      ['منتجاتنا', 'يُباع كل منتج من Neptus بالاشتراك وفق عقد خاص به، يحدد السعر ومستوى الخدمة وطريقة التعامل مع بياناتك.'],
      ['معلومات الشركة', `Neptus، الرباط، المغرب.${rc ? ` رقم السجل التجاري: ${rc}.` : ''} للتواصل: ${c.ar}.`]] }
  }; }
};

export const notFound = [
  ['en', 'This page drifted out of orbit', 'The link may be old or mistyped. Everything else is still where you left it.', 'Back to Neptus', '/'],
  ['fr', 'Cette page a quitté son orbite', 'Le lien est peut être ancien ou mal saisi. Tout le reste est à sa place.', 'Retour à Neptus', '/fr'],
  ['ar', 'خرجت هذه الصفحة عن مدارها', 'قد يكون الرابط قديمًا أو مكتوبًا بشكل خاطئ. وكل شيء آخر في مكانه.', 'العودة إلى Neptus', '/ar']
];
