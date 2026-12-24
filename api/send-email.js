// api/send-email.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, message } = req.body;

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'api-key': process.env.BREVO_API_KEY,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      sender: { name: 'Portfolio', email: 'yimelemiguel7@gmail.com' },
      to: [{ email: 'yimelemiguel7@gmail.com', name: 'Yimele Miguel' }],
      replyTo: { email: email, name: name },
      subject: `Nouveau message portfolio de ${name}`,
      htmlContent: `<p><b>De:</b> ${name} (${email})</p><p>${message}</p>`
    })
  });

  if (response.ok) {
    return res.status(200).json({ success: true });
  } else {
    return res.status(500).json({ success: false });
  }
}