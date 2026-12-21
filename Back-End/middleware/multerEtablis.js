
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Définir les dossiers de destination
const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        let dossier;

        if (file.fieldname === "logo") {
            dossier = path.join(__dirname, "../uploads/etablissements/logos");
        } 
        else if (file.fieldname === "justificatifs") {
            dossier = path.join(__dirname, "../uploads/etablissements/justificatifs");
        } 
        else {
            return cb(new Error("Champ de fichier non autorisé."));
        }

        // Créer le dossier s'il n'existe pas
        fs.mkdirSync(dossier, { recursive: true });

        cb(null, dossier);
    },

    filename: (req, file, cb) => {
        const nomUnique = Date.now() + "-" +
            Math.round(Math.random() * 1E9) +
            path.extname(file.originalname).toLowerCase();

        cb(null, nomUnique);
    }
});

// Vérification des formats
const fileFilter = (req, file, cb) => {

    if (file.fieldname === "logo") {

        const formatsLogo = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (formatsLogo.includes(file.mimetype)) {
            return cb(null, true);
        }

        return cb(new Error("Format de logo non autorisé."));

    }

    if (file.fieldname === "justificatifs") {

        const formatsJustificatif = [
            "application/pdf",
            "image/jpeg",
            "image/png"
        ];

        if (formatsJustificatif.includes(file.mimetype)) {
            return cb(null, true);
        }

        return cb(new Error("Format de justificatif non autorisé."));
    }

    cb(new Error("Champ de fichier non autorisé."));
};

// Configuration de Multer
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 2
    }
});

module.exports = upload;
