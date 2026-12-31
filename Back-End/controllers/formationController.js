
const miseAJourFormations = require("../models/formation");


//Ajouter une demande de modification
const ajouterModification = async (req, res) => {
    try {
        const idEtablissement = req.etablisId;
        const { formationProposee } = req.body;

        if (!formationProposee || !req.file) {
            return res.status(400).json({
                message: "Les formations et le justificatif sont obligatoires"
            });
        }

        // Vérifier si une demande est déjà en attente
        const demandeExistante =
            await miseAJourFormations.getModificationEnAttente(
                idEtablissement
            );

        if (demandeExistante) {
            return res.status(409).json({
                message: "Vous avez déjà une demande en attente"
            });
        }

        const donnees = {
            idEtablissement,
            formationProposee,
            nouveauJustificatif: req.file.filename
        };

        const result =
            await miseAJourFormations.ajouterModification(donnees);

        return res.status(201).json({
            message: "Votre demande a été soumise à l'administrateur",
            idMiseAJour: result.insertId
        });

    } catch (error) {
        console.error("Erreur ajouterModification :", error);

        return res.status(500).json({
            message: "Erreur lors de la soumission",
            erreur: error.message
        });
    }
};

//Récupérer les demandes de l'établissement connecté
const getModificationEtablis = async (req, res) => {
    try {
        const idEtablissement = req.etablisId;

        const demandes =
            await miseAJourFormations.getModificationEtablis(
                idEtablissement
            );

        return res.status(200).json({ demandes });

    } catch (error) {
        console.error("Erreur getModificationEtablis :", error);

        return res.status(500).json({
            message: "Erreur lors de la récupération"
        });
    }
};

//Récupérer toutes les demandes pour l'administrateur
const getAllModification = async (req, res) => {
    try {
        const demandes =
            await miseAJourFormations.getAllModification();

        return res.status(200).json({ demandes });

    } catch (error) {
        console.error("Erreur getAllModification :", error);

        return res.status(500).json({
            message: "Erreur lors de la récupération des demandes"
        });
    }
};

//Modifier une demande en attente
const mettreAJourModification = async (req, res) => {
    try {
        const { idMiseAJour } = req.params;
        const idEtablissement = req.etablisId;
        const { formationProposee } = req.body;

        if (!formationProposee) {
            return res.status(400).json({
                message: "Veuillez renseigner les formations"
            });
        }

        const donnees = {
            formationProposee,
            nouveauJustificatif: req.file
                ? req.file.filename
                : null
        };

        const result =
            await miseAJourFormations.mettreAJourModification(
                idMiseAJour,
                idEtablissement,
                donnees
            );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Demande introuvable ou déjà traitée"
            });
        }

        return res.status(200).json({
            message: "Demande modifiée avec succès"
        });

    } catch (error) {
        console.error("Erreur mettreAJourModification :", error);

        return res.status(500).json({
            message: "Erreur lors de la modification"
        });
    }
};

//Valider une demande
const validerModification = async (req, res) => {
    try {
        const { idMiseAJour } = req.params;

        await miseAJourFormations.validerModification(idMiseAJour);

        return res.status(200).json({
            message: "Modification validée et informations actualisées"
        });

    } catch (error) {
        console.error("Erreur validerModification :", error);

        return res.status(400).json({
            message: error.message
        });
    }
};

//Refuser une demande
const refuserModification = async (req, res) => {
    try {
        const { idMiseAJour } = req.params;
        const { motifDecision } = req.body;

        if (!motifDecision || !motifDecision.trim()) {
            return res.status(400).json({
                message: "Veuillez indiquer le motif du refus"
            });
        }

        const result =
            await miseAJourFormations.mettreAJourStatut(
                idMiseAJour,
                "refuse",
                motifDecision
            );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Demande introuvable ou déjà traitée"
            });
        }

        return res.status(200).json({
            message: "Demande refusée"
        });

    } catch (error) {
        console.error("Erreur refuserModification :", error);

        return res.status(500).json({
            message: "Erreur lors du refus"
        });
    }
};


module.exports = {
    ajouterModification,
    getModificationEtablis,
    getAllModification,
    mettreAJourModification,
    validerModification,
    refuserModification
};
