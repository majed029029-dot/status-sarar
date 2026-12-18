/* بيانات العرض محلية وغير حقيقية. لا تستخدم هذه الواجهة للاستعلام عن سجلات حكومية فعلية. */
(() => {
  const currentDate = document.getElementById('currentDate');
  const currentTime = document.getElementById('currentTime');
  const whatsappContact = document.getElementById('whatsappContact');

  // تحديث التاريخ والساعة تلقائياً حسب توقيت اليمن.
  function updateDateTime() {
    const now = new Date();
    const dateText = new Intl.DateTimeFormat('ar-YE', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      timeZone: 'Asia/Aden'
    }).format(now);
    const timeText = new Intl.DateTimeFormat('ar-YE', {
      hour: '2-digit', minute: '2-digit', hour12: true,
      timeZone: 'Asia/Aden'
    }).format(now);
    if (currentDate) currentDate.textContent = dateText;
    if (currentTime) currentTime.textContent = timeText;
  }
  updateDateTime();
  window.setInterval(updateDateTime, 30000);

  // يضاف رابط واتساب الرسمي بعد اعتماد رقم التواصل.
  if (whatsappContact) {
    whatsappContact.addEventListener('click', event => {
      if (whatsappContact.getAttribute('href') === '#') event.preventDefault();
    });
  }

  const form = document.getElementById('lookupForm');
  const input = document.getElementById('trackingNumber');
  const error = document.getElementById('formError');
  const result = document.getElementById('resultArea');
  const button = document.getElementById('submitBtn');
  const clear = document.getElementById('clearBtn');
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');

  // أرقام اختبار مصطنعة فقط:
  // 100001: المعاملة في مرحلة مراجعة البيانات.
  // 100002: البطاقة جاهزة للاستلام (حالة عرض فقط).
  // 100003: رقم صحيح افتراضياً تابع لمركز آخر (حالة عرض فقط).
  const testRecords = {
    "100001": { center: "سرار", current: 2, state: "قيد مراجعة البيانات" },
    "100002": { center: "سرار", current: 5, state: "جاهزة للاستلام" },
    "100003": { center: "مركز آخر", current: 0, state: "تابعة لمركز آخر" }
  };
  const stages = [
    "استلام الطلب",
    "مراجعة البيانات",
    "مرحلة طباعة البطاقة",
    "مراجعة البطاقة واعتمادها",
    "البطاقة جاهزة للاستلام"
  ];

  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^0-9٠-٩]/g, '');
    error.textContent = '';
    clear.style.display = input.value ? 'block' : 'none';
  });
  clear.addEventListener('click', () => {
    input.value = ''; clear.style.display = 'none'; error.textContent = ''; input.focus();
  });
  menuToggle.addEventListener('click', () => {
    const opened = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(opened));
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); menuToggle.setAttribute('aria-expanded', 'false');
  }));

  function toWesternDigits(value) {
    return value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  }
  function showMessage(title, description, isError = false) {
    result.innerHTML = `<div class="state-message ${isError ? 'error' : ''}"><span class="state-symbol">${isError ? '!' : 'i'}</span><div><strong>${title}</strong><p>${description}</p></div></div>`;
  }
  function showTimeline(number, record) {
    const steps = stages.map((name, index) => {
      const ready = record.current === 5;
      const done = ready || index < record.current - 1;
      const current = !ready && index === record.current - 1;
      const cls = done ? 'done' : (current ? 'current' : '');
      const symbol = done ? '✓' : (current ? '◷' : String(index + 1));
      const status = done ? 'مكتملة' : (current ? 'قيد الإجراء' : 'لم تبدأ بعد');
      return `<div class="timeline-step ${cls}"><span class="step-circle">${symbol}</span><strong>${name}</strong><small>${status}</small></div>`;
    }).join('');
    const ready = record.current === 5 ? `<div class="ready-box"><span class="ready-check">✓</span><div><strong>البطاقة الشخصية الإلكترونية الذكية جاهزة للاستلام.</strong><p>يرجى التوجه إلى فرع سرار للأحوال المدنية لاستلام بطاقتك الشخصية.</p></div></div>` : '';
    result.innerHTML = `<article class="result-card"><div class="result-top"><div><h3>نتيجة الاستعلام</h3><p>عرض حالة تجريبية محلية للمعاملة</p></div><span class="status-pill">${record.state}</span></div><div class="result-number">رقم المتابعة: <strong>${number}</strong></div><div class="timeline">${steps}</div>${ready}</article>`;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const number = toWesternDigits(input.value.trim());
    if (!number) {
      error.textContent = 'يرجى إدخال رقم السند أو رقم المتابعة أولاً.';
      input.focus(); return;
    }
    if (!/^[0-9]{5,24}$/.test(number)) {
      error.textContent = 'صيغة الرقم غير صحيحة. أدخل من 5 إلى 24 رقماً.';
      input.focus(); return;
    }
    error.textContent = '';
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.querySelector('.btn-label').textContent = 'جارٍ تنفيذ الاستعلام...';
    result.innerHTML = '';
    window.setTimeout(() => {
      button.disabled = false;
      button.querySelector('.btn-label').textContent = 'استعلام عن المعاملة';
      button.removeAttribute('aria-busy');
      const record = testRecords[number];
      if (!record) {
        showMessage('رقم المتابعة غير صحيح', 'رقم المتابعة غير صحيح، يرجى التأكد من الرقم وإعادة المحاولة.', true);
      } else if (record.center !== 'سرار') {
        showMessage('المعاملة تابعة لمركز آخر', 'هذه المعاملة تابعة لمركز أحوال مدنية آخر، يرجى مراجعة المركز الذي تم تقديم الطلب لديه.');
      } else {
        showTimeline(number, record);
      }
      result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 650);
  });
})();