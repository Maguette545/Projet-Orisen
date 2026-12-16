
const multer = require("multer");
const path = require("path");

// Définir où et comment enregistrer les images
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
       cb(null, path.join(__dirname, "../uploads/annonces"));
    },

    filename: (req, file, cb) => {
        const nomUnique = Date.now() + "-" + file.originalname;
        cb(null, nomUnique);
    }
});

// Accepter uniquement les formats d'image autorisés
const fileFilter = (req, file, cb) => {
    const formatsAutorises = ["image/jpeg", "image/png", "image/webp"];

    if (formatsAutorises.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Format d'image non autorisé."), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = upload;
{/*
- destination : indique le dossier dans lequel les affiches seront enregistrées.
- filename : donne un nom unique au fichier pour éviter les collisions.
- fileFilter : limite les fichiers aux formats JPEG, PNG et WebP.
- fileSize : limite la taille à 5 Mo. 
*/}