/* Real product screens, with made up data. Files: assets/shots/<product>-<screen>-<language>-<d|m>.webp */
(() => {
  // screen: [English, French, Arabic] name, then what it shows
  const SHOTS = {
    med: [
      ['agenda', ['Agenda', 'Agenda', 'المواعيد'], ['Two doctors, one day, side by side. The assistant sees every free slot.', 'Deux médecins, une journée, côte à côte. L’assistante voit chaque créneau libre.', 'طبيبان ويوم واحد جنبًا إلى جنب. ترى المساعدة كل وقت متاح.']],
      ['file', ['Patient file', 'Dossier patient', 'ملف المريض'], ['Problems, treatments and the latest measurements on one page.', 'Antécédents, traitements et dernières constantes sur une seule page.', 'السوابق والعلاجات وآخر المؤشرات في صفحة واحدة.']],
      ['visit', ['Consultation', 'Consultation', 'الاستشارة'], ['Notes, vital signs and fees in one form that saves as the doctor types.', 'Notes, constantes et actes dans une seule fiche, enregistrée pendant la saisie.', 'الملاحظات والمؤشرات والأتعاب في استمارة واحدة تُحفظ أثناء الكتابة.']],
      ['cash', ['Cash register', 'Caisse', 'الصندوق'], ['Every payment of the day, and what should be in the drawer.', 'Chaque encaissement du jour, et ce que la caisse doit contenir.', 'كل أداءات اليوم، وما يجب أن يوجد في الصندوق.']],
      ['offline', ['Without internet', 'Sans internet', 'دون إنترنت'], ['The connection drops, the agenda stays open and changes wait to be sent.', 'La connexion coupe, l’agenda reste ouvert et les modifications attendent d’être envoyées.', 'ينقطع الاتصال، وتبقى المواعيد مفتوحة وتنتظر التعديلات إرسالها.']]
    ],
    food: [
      ['dashboard', ['Dashboard', 'Tableau de bord', 'لوحة التحكم'], ['What to order, what the stock is worth and what was lost this week.', 'Ce qu’il faut commander, la valeur du stock et les pertes de la semaine.', 'ما يجب طلبه، وقيمة المخزون، وخسائر الأسبوع.']],
      ['count', ['Stock count', 'Inventaire', 'الجرد'], ['Type what is really on the shelf, next to what the app expects.', 'Saisissez le stock réel, à côté du stock attendu.', 'أدخل الكمية الحقيقية بجانب الكمية المتوقعة.']],
      ['order', ['Order', 'Commander', 'الطلب'], ['One order slip per supplier, ready to send on WhatsApp.', 'Un bon de commande par fournisseur, prêt à envoyer sur WhatsApp.', 'وصل طلبية لكل مورّد، جاهز للإرسال عبر واتساب.']],
      ['recipes', ['Recipes', 'Recettes', 'الوصفات'], ['The cost and margin of every dish and drink.', 'Le coût et la marge de chaque plat et boisson.', 'تكلفة وهامش كل طبق ومشروب.']],
      ['report', ['Weekly report', 'Rapport', 'تقرير الأسبوع'], ['Purchases, waste and missing stock, added up every week.', 'Achats, pertes et écarts de stock, additionnés chaque semaine.', 'المشتريات والخسائر وفروقات الجرد، مجموعة كل أسبوع.']]
    ]
  };
  const LANG = ['en', 'fr', 'ar'];
  const at = { med: 0, food: 0 };
  const cap = document.getElementById('shot-cap'), box = document.getElementById('lightbox');
  let lang = 'en', product = 'med';
  const li = () => LANG.indexOf(lang);
  const note = i => i === 0 ? ' ' + window.NEPTUS.I18N['shot.med'][0] : '';
  // Neptus Med has French and Arabic screens, Neptus Food has all three.
  const file = (p, name, size) => `assets/shots/${p}-${name}-${p === 'med' && lang === 'en' ? 'fr' : lang}-${size}.webp`;

  const show = p => {
    const root = document.getElementById('shots-' + p), [name, title, text] = SHOTS[p][at[p]], i = li();
    root.querySelectorAll('.shot-tab').forEach((b, n) => {
      b.textContent = SHOTS[p][n][1][i];
      const on = n === at[p];
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    });
    const img = root.querySelector('img'), src = file(p, name, 'd');
    if (img.getAttribute('src') !== src) {
      img.classList.add('wait');
      root.querySelector('source').srcset = file(p, name, 'm');
      img.src = src;
      if (img.complete && img.naturalWidth) img.classList.remove('wait');
    }
    img.alt = `Neptus ${p === 'med' ? 'Med' : 'Food'}, ${title[i]}. ${text[i]}`;
    if (p === product) cap.textContent = text[i] + (p === 'med' ? note(i) : '');
  };

  Object.keys(SHOTS).forEach(p => {
    const root = document.getElementById('shots-' + p), list = root.querySelector('.shot-tabs'), img = root.querySelector('img');
    ['load', 'error'].forEach(e => img.addEventListener(e, () => img.classList.remove('wait')));
    SHOTS[p].forEach((s, n) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'shot-tab button-sm';
      b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'shot-' + p);
      b.addEventListener('click', () => pick(p, n));
      b.addEventListener('keydown', e => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key], total = SHOTS[p].length;
        let to = step ? (at[p] + step * (lang === 'ar' ? -1 : 1) + total) % total : { Home: 0, End: total - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault(); pick(p, to); list.children[to].focus();
      });
      list.append(b);
    });
    root.querySelector('.shot-open').addEventListener('click', () => {
      const [name, title] = SHOTS[p][at[p]], big = document.getElementById('lb-img');
      document.getElementById('lb-t').textContent = `Neptus ${p === 'med' ? 'Med' : 'Food'} · ${title[li()]}`;
      // Neptus Food has a real phone layout, so phones enlarge that one
      const phone = p === 'food' && matchMedia('(max-width:600px)').matches;
      big.classList.toggle('phone', phone);
      big.width = phone ? 780 : 1800; big.height = phone ? 1440 : 1075;
      big.src = file(p, name, phone ? 'm' : 'd'); big.alt = img.alt;
      box.showModal();
    });
  });
  function pick(p, n) {
    at[p] = n; show(p);
    // keep the chosen tab in view on a phone, without moving the page
    const list = document.querySelector(`#shots-${p} .shot-tabs`), b = list.children[n];
    const l = list.getBoundingClientRect(), r = b.getBoundingClientRect();
    list.scrollBy({ left: (r.left + r.right - l.left - l.right) / 2 });
  }
  document.getElementById('lb-close').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });

  window.NeptusShots = {
    setLang(l) { lang = l; show('med'); show('food'); },
    setProduct(p) { product = p; show(p); }
  };
})();
