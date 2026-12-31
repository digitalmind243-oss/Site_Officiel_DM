const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const cleanLine = (s = '') => String(s).replace(/[\r\n]+/g, ' ').trim();

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  if (!process.env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY manquante');
    return res.status(500).json({ error: 'Configuration serveur incomplète' });
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  } catch {
    return res.status(400).json({ error: 'Corps de requête JSON invalide' });
  }

  const name = cleanLine(body.name);
  const email = cleanLine(body.email);
  const company = cleanLine(body.company);
  const topic = cleanLine(body.topic) || 'Demande';
  const message = String(body.message || '').trim();

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
    return res.status(400).json({ error: 'Champs requis invalides' });
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Digital Mind <onboarding@resend.dev>',
        to: ['digitalmind243@gmail.com'],
        reply_to: email,
        subject: `[Site] ${topic} — ${name}`,
        html: `
          <h2>Nouveau message depuis le site Digital Mind</h2>
          <p><strong>Nom :</strong> ${esc(name)}</p>
          <p><strong>Email :</strong> ${esc(email)}</p>
          <p><strong>Entreprise :</strong> ${esc(company || 'Non précisée')}</p>
          <p><strong>Sujet :</strong> ${esc(topic)}</p>
          <hr>
          <p>${esc(message).replace(/\n/g, '<br>')}</p>
        `,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Resend error:', err);
      return res.status(502).json({ error: 'Échec de l’envoi' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Resend request failed:', err);
    return res.status(500).json({ error: 'Erreur interne lors de l’envoi' });
  }
};
