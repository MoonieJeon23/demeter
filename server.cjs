const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const app = express();

app.use(cors()); // Pour autoriser ton React à parler à ce serveur
app.use(express.json()); // Pour lire les données envoyées par ton formulaire

// --- CONFIGURATION GMAIL ---
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'kookiesunshine23@gmail.com', // Ton adresse Gmail
    pass: 'kecw jmid aspd xokr'  // TON CODE DE 16 CARACTERES (Mot de passe d'application)
  }
});

// --- LA ROUTE D'ENVOI ---
app.post('/send-mail', (req, res) => {
  const { user_name, user_email, user_address } = req.body;

  const mailOptions = {
    from: '"Demeter Floral" <ton-email@gmail.com>',
    to: user_email,
    subject: `Confirmation de commande Demeter - ${user_name}`,
    html: `
      <div style="font-family: sans-serif; border: 1px solid #28a745; padding: 20px;">
        <h1 style="color: #28a745;">Merci pour votre commande !</h1>
        <p>Bonjour <strong>${user_name}</strong>,</p>
        <p>Nous confirmons votre commande chez <strong>Demeter</strong>.</p>
        <p>Elle sera livrée à l'adresse suivante : <em>${user_address}</em>.</p>
        <br>
        <p>À bientôt, l'équipe Demeter.</p>
      </div>
    `
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.log(error);
      return res.status(500).json({ message: "Erreur lors de l'envoi" });
    }
    console.log('Email envoyé : ' + info.response);
    res.status(200).json({ message: "Email envoyé avec succès !" });
  });
});

// --- LANCEMENT DU SERVEUR ---
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Le serveur Demeter tourne sur http://localhost:${PORT}`);
});