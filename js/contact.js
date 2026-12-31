(() => {
  const form = document.querySelector('.contact__form');
  if (!form) return;

  const status = form.querySelector('.contact__status');
  const btn = form.querySelector('button[type="submit"]');
  const label = btn?.querySelector('.m-btn__label');
  const idleText = label?.textContent || '';
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const raw = Object.fromEntries(new FormData(form));
    const data = {
      name: String(raw.name || '').trim(),
      email: String(raw.email || '').trim(),
      company: String(raw.company || '').trim(),
      topic: String(raw.topic || '').trim(),
      message: String(raw.message || '').trim(),
    };

    if (!data.name || !emailPattern.test(data.email) || !data.message) {
      if (status) {
        status.textContent = status.dataset.error || 'Veuillez remplir les champs requis.';
      }
      return;
    }

    if (btn) btn.disabled = true;
    if (label) label.textContent = 'Envoi…';
    if (status) status.textContent = '';

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error('HTTP ' + res.status);

      form.reset();
      if (status) {
        status.textContent = status.dataset.success || 'Merci ! Nous vous répondrons très vite.';
      }
    } catch {
      if (status) {
        status.textContent = 'Erreur lors de l’envoi. Réessayez ou écrivez à digitalmind243@gmail.com.';
      }
    } finally {
      if (btn) btn.disabled = false;
      if (label) label.textContent = idleText;
    }
  });
})();
