const annonce = require("../models/annonce")
const notification = require('../models/notification');

//Creation d'annonce
const createAnnonce = async (req, res) =>{
    try {
        const {titre, dateExpire, contenu} = req.body
        let idEtablissement = null;

        if (req.etablisId) {
            idEtablissement = req.etablisId;
        }

        const imageAnnonce = req.file ? `/uploads/annonces/${req.file.filename}` : null;
        let typeAnnonce;

        if (imageAnnonce && contenu?.trim()) {
            typeAnnonce = "mixte";
        } else if (imageAnnonce) {
            typeAnnonce = "image";
        } else {
            typeAnnonce = "texte";
        }
        const newAnnonce = await annonce.createAnnonce({titre, dateExpire, contenu, typeAnnonce, 
                            imageAnnonce, idEtablissement})
        // Création automatique de la notification
        await notification.createNotification({
            typeNotification: "annonce",
            idElement: newAnnonce.insertId,
            message: "Nouvelle annonce à examiner"
        });

        res.status(200).json({message : "Annonce crée avec succes", annonce: newAnnonce})
        
    } catch (error) {
        res.status(500).json({message : "Annonce non crée", error})
        console.log(error);
        
    }
}

//Affichage de tous les annonces
const getAllAnnonce = async (req, res) =>{
    try {
        const annonces = await annonce.getAllAnnonce()
        res.status(200).json({message : "Tous les annonces", allAnnonce: annonces})
    } catch (error) {
        res.status(500).json({message : "les annonces non trouvés", error})
        console.log(error);
        
    }
}
const getAllAnnonceEtablis = async (req, res) => {
    try {
        const idEtablissement = req.etablisId;

        const annonces = await annonce.getAllAnnonceEtablis(
            idEtablissement
        );

        return res.status(200).json({
            message: "Annonces de l'établissement récupérées.",
            annonces
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Erreur lors de la récupération des annonces."
        });
    }
};

const getAnnoncesActives = async (req, res) => {
    try {
        const annonces = await annonce.getAnnoncesActives();

        res.status(200).json({
            message: "Les annonces actives",
            allAnnonce: annonces
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Impossible de récupérer les annonces actives",
            error
        });
    }
};

//Rechercher une annonce par son ID
const findAnnonceById = async (req, res) =>{
    try {
        const {annonceId} = req.params
        const annonceI = await annonce.findAnnonceById(annonceId)
        console.log("ID reçu :", req.params.annonceId);
console.log("Résultat SQL :", annonceI);
  if (!annonceI) {
            return res.status(404).json({
                message: "Aucune annonce trouvée avec cet ID."
            });
        }
        res.status(200).json({message : "Annonce trouvée", annonce: annonceI})
    } catch (error) {
        res.status(500).json({message : "Annonce non trouvée", error})
        console.log(error);
        
    }
}
const rechercherAnnoncesEtablis = async (req, res) => {
    try {
        const { recherche } = req.query;
        const idEtablissement = req.etablisId;

        if (!recherche || !recherche.trim()) {
            return res.status(400).json({
                message: "Veuillez saisir un élément à rechercher."
            });
        }

        const annonces = await annonce.rechercherAnnoncesEtablis(
            recherche.trim(),
            idEtablissement
        );
       
        return res.status(200).json({
            message: "Recherche des annonces effectuée avec succès.",
            annonces
        });

    } catch (error) {
        console.error("Erreur recherche annonces établissement :", error);

        return res.status(500).json({
            message: "Erreur lors de la recherche des annonces."
        });
    }
};
const rechercherAnnoncesAdmin = async (req, res) => {
    try {
        const { recherche } = req.query;

        if (!recherche || !recherche.trim()) {
            return res.status(400).json({
                message: "Veuillez saisir un élément à rechercher."
            });
        }

        const annonces = await annonceModel.rechercherAnnoncesAdmin(
            recherche.trim()
        );

        return res.status(200).json({
            message: "Recherche des annonces effectuée avec succès.",
            annonces
        });

    } catch (error) {
        console.error("Erreur recherche annonces admin :", error);

        return res.status(500).json({
            message: "Erreur lors de la recherche des annonces."
        });
    }
};
//Update Annonce
const updateAnnonce = async (req, res) => {
    try {
        // 1. Récupérer les données envoyées par React
        const { titre, dateExpire, contenu} = req.body;
        // Récupérer l'établissement connecté depuis le token
        const idEtablissement = req.etablisId;

        // 2. Récupérer l'identifiant dans l'URL
        const { annonceId } = req.params;
         // 3. Récupérer la nouvelle image
        const imageAnnonce = req.file
            ? `/uploads/annonces/${req.file.filename}`
            : null;
        let typeAnnonce;

            if (imageAnnonce && contenu?.trim()) {
                typeAnnonce = "mixte";
            } else if (imageAnnonce) {
                typeAnnonce = "image";
            } else {
                typeAnnonce = "texte";
            }
        // 4. Appeler le modèle pour effectuer la modification
        const updateA = await annonce.updateAnnonce(annonceId, {
            titre, dateExpire, contenu, typeAnnonce, imageAnnonce, idEtablissement });

            // 6. Récupérer l'annonce actualisée
        const annonceActualisee =
            await annonce.findAnnonceById(annonceId);

        return res.status(200).json({message: "Annonce mise à jour", updateA });

    } catch (error) {
        console.error("Erreur updateAnnonce :", error);

        return res.status(500).json({
            message: "Annonce non mise à jour",
            error: error.message
        });
    }
};

const marquerAnnonceTraitee = async (req, res) => {
    try {
        const { idAnnonce } = req.params;

        const result = await annonce.marquerAnnonceTraitee(idAnnonce);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Annonce introuvable."
            });
        }

        await notification.supprimerNotificationAnnonce(idAnnonce);

        return res.status(200).json({
            message: "Annonce marquée comme traitée."
        });

    } catch (error) {
        console.error("Erreur :", error);
        return res.status(500).json({
            message: "Erreur lors du traitement de l'annonce."
        });
    }
};
//delete annonce
const deleteAnnonce = async (req, res) =>{
    try {
        const {annonceId} = req.params
        const deleteA = await annonce.deleteAnnonce(annonceId)
        res.status(200).json({message : "Annonce supprimée", deleteA })
    } catch (error) {
        res.status(500).json({message : "Annonce non supprimée", error})
        console.log(error);
        
    }
}


module.exports = {
    createAnnonce,
    getAllAnnonce,
    getAllAnnonceEtablis,
    findAnnonceById, rechercherAnnoncesAdmin, rechercherAnnoncesEtablis,
    updateAnnonce,
    getAnnoncesActives,
    marquerAnnonceTraitee,
    deleteAnnonce
}