// api/send-email.js
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.error('Missing BREVO_API_KEY environment variable');
    return res.status(500).json({ success: false, error: 'Missing BREVO_API_KEY' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { name, email, message } = body;

    if (!name || !email || !message) {
      console.error('Missing form fields:', { hasName: !!name, hasEmail: !!email, hasMessage: !!message });
      return res.status(400).json({ success: false, error: 'Missing form fields' });
    }

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'Portfolio', email: 'yimelemiguel7@gmail.com' },
        to: [{ email: 'yimelemiguel7@gmail.com', name: 'Yimele Miguel' }],
        replyTo: { email, name },
        subject: `Nouveau message portfolio de ${name}`,
        htmlContent: `<p><b>De:</b> ${escapeHtml(name)} (${escapeHtml(email)})</p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
      }),
    });

    if (response.ok) {
      return res.status(200).json({ success: true });
    }

    const errorBody = await response.text();
    console.error('Brevo API error:', response.status, errorBody);
    return res.status(500).json({ success: false, status: response.status, details: errorBody });
  } catch (err) {
    console.error('Send-email exception:', err);
    return res.status(500).json({ success: false, error: String(err) });
  }
}