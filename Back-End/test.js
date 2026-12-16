
require('dotenv').config();

const path = require('path');

require('dotenv').config({
    path: path.join(__dirname, '.env')
});

console.log('Chemin du fichier :', path.join(__dirname, '.env'));
console.log('EMAIL_USER chargé :', !!process.env.EMAIL_USER);
console.log(
    'EMAIL_APP_PASSWORD chargé :',
    !!process.env.EMAIL_APP_PASSWORD
);

const transporter = require('./config/mailer');

console.log('Le fichier Mailer.js est lancé');

console.log("TEST : le fichier test.js est exécuté");


async function testerMailer() {
    console.log('Début du test Gmail...');

    try {
        await transporter.verify();
        console.log('Connexion Gmail réussie !');
    } catch (error) {
        console.error('Erreur Gmail :', error.message);
    }
}

testerMailer();
