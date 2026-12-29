const jwt = require("jsonwebtoken")
const secretKey = process.env.SECRET_KEY
const annonce = require("../models/annonce");


// Vérification de l'administrateur
const isAdmin = (req, res, next) => {
    const token = req.headers.authorization;
    // Vérifier la présence du token
    if (!token) {
        return res.status(401).json({
            message: "Authentification requise."
        });
    }
    // Vérifier le format Bearer
    const [type, extraireToken] = token.split(" ");
    if (type !== "Bearer" || !extraireToken) {
        return res.status(401).json({
            message: "Format du token invalide."
        });
    }
    // Vérifier la clé secrète
    if (!secretKey) {
        return res.status(500).json({
            message: "Configuration de sécurité indisponible."
        });
    }
    // Vérifier le JWT
    jwt.verify(extraireToken, secretKey, (error, decoded) => {
        if (error) {
            return res.status(401).json({
                message: "Token invalide ou expiré."
            });
        }
        // Vérifier le rôle
        const userRole = decoded.data.role;
        if (userRole !== "admin") {
            return res.status(403).json({
                message: "Accès réservé aux administrateurs."
            });
        }
        req.userId = decoded.data.id;
        req.userEmail = decoded.data.email;
        req.userRole = userRole;

        next();
    });
};
//Pour les utilisateurs
const verifieUserID = (req, res, next) =>{
    const token = req.headers.authorization; //recupere le token depuis le header
     if (!token) {
        return res.status(403).json({message : "Token non fournie", token })
     }
     const extraireToken = token.split(" ")[1]

     jwt.verify(extraireToken, secretKey, (error, decoded) =>{
        if (error) {
    return res.status(401).json({message: 'Token invalide', error});
    }
    const userId = decoded.data.id // Accédez à l'ID à partir de decoded.data
        const userEmail = decoded.data.email; // Accédez à l'email à partir de decoded.data
        req.userId = userId; // Stocker l'ID dans la requête pour une utilisation ultérieure
        req.userEmail = userEmail;

        next();
     })
}

//confirmation d'un utilisateur
const verifyComptPropriete = (req, res, next) => {
    const userIdToken = String(req.userId);
    const userIdParams = String(req.params.UserId);

    if (userIdToken !== userIdParams) {
        return res.status(403).json({
            message: "Accès refusé : vous ne pouvez gérer que votre propre compte."
        });
    }

    next();
};


//Pour les etablissements
const isEtablis = async (req, res, next) =>{
        const token = req.headers.authorization;
     if (!token) {
        return res.status(403).json({message : "Token non fournie", token })
     }
     const extraireToken = token.split(" ")[1]
        jwt.verify(extraireToken, secretKey, (error, decoded) =>{
        if (error) {
    return res.status(401).json({message: 'Token invalide', error});
    }
    const etablisRole = decoded.data.role; // Accédez au rôle à partir de decoded.data
    const etablisId = decoded.data.id
    const etablisEmail = decoded.data.email
    req.etablisId = etablisId
    req.etablisEmail = etablisEmail

        if (etablisRole !== "etablissement") {
            return res.status(403).json({ message: 'Accès non autorisé pour les non-etablissement' });
        }

        next();
     })
    
}

//verification pour les etablissements
const verifyComptProprieteE = (req, res, next) => {
    const etablisIdToken = String(req.etablisId);
    const etablisIdParams = String(req.params.etablisId);

    if (etablisIdToken !== etablisIdParams) {
        return res.status(403).json({
            message: "Accès refusé : vous ne pouvez gérer que votre propre compte."
        });
    }

    next();
};

const verifyProprieteAnnonce = async (req, res, next) => {
    try {
        const etablisIdToken = req.etablisId;
        const { annonceId } = req.params;

        const annonceTrouvee = await annonce.findAnnonceById(annonceId);

        if (!annonceTrouvee) {
            return res.status(404).json({
                message: "Annonce introuvable."
            });
        }

        if (Number(annonceTrouvee.idEtablissement) !== Number(etablisIdToken)) {
            return res.status(403).json({
                message: "Accès refusé : cette annonce ne vous appartient pas."
            });
        }

        next();
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Erreur lors de la vérification de l'annonce."
        });
    }
};



module.exports = {verifieUserID, isAdmin, verifyComptPropriete, isEtablis, verifyComptProprieteE, verifyProprieteAnnonce }