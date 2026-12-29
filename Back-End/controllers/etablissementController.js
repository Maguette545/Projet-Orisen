const { json } = require("express")
const fs = require("fs");
const db = require('../config/connection')
const path = require("path");
const notification = require('../models/notification');
const etablissement = require("../models/etablissement")
const bcrypt = require("bcrypt")


// Inscription d'un établissement
const createEtablis = async (req, res) => {
    try {
        console.log("INSCRIPTION ÉTABLISSEMENT APPELÉE")

        const {
            nom,
            description,
            adresse,
            email,
            motDePasse,
            telephone,
            region,
            siteWeb,
            formation
        } = req.body

        // Vérification des champs obligatoires
        if (!nom || !email || !motDePasse || !region ||
            !adresse || !telephone || !description) {
            return res.status(400).json({
                message: "Veuillez remplir tous les champs obligatoires."
            })
        }

        // Vérification des fichiers
        const logo = req.files?.logo?.[0]
        const justificatif = req.files?.justificatifs?.[0]

        if (!logo || !justificatif) {
            return res.status(400).json({
                message: "Le logo et le justificatif sont obligatoires."
            })
        }

        // Vérification de l'existence du compte
        const etablisExist =
            await etablissement.findEtablisByEmail(email)

        if (etablisExist) {
            return res.status(409).json({
                message: "Ce compte existe déjà."
            })
        }

        // Cryptage du mot de passe
        const salt = await bcrypt.genSalt(10)
        const hashPassword = await bcrypt.hash(motDePasse, salt)

        // Création de l'établissement
        const newEtablis = await etablissement.createEtablis({
            nom,
            description,
            adresse,
            email,
            motDePasse: hashPassword,
            telephone,
            region,
            siteWeb,
            logo: logo.filename,
            formation,
            justificatifs: justificatif.filename
        })

        await notification.createNotification({
            typeNotification: "etablissement",
            idElement: newEtablis.insertId,
            message: "Nouvelle demande d'inscription d'un établissement"
        });

        return res.status(201).json({
            message: "Compte créé avec succès. En attente de validation.",
            newEtablis
        })

    } catch (error) {
        console.error("Erreur inscription établissement :", error)

        return res.status(500).json({
            message: "Erreur lors de la création du compte."
        })
    }
}


//Affichage de tous les etablissements
const getAllEtablis = async (req, res) =>{
    try {
        const etablis = await etablissement.getAllEtablis()
        res.status(200).json({message : "Tous les Etablissemants", Etablis: etablis })
    } catch (error) {
        res.status(500).json({message : "Etablissemant non trouves",error })
        console.log(error);
        
    }
}

//recherche d'un etablissement par email
const findEtablisByEmail = async (req, res) =>{
    try {
        const {EtablisEmail} = req.params
        const etablisE = await etablissement.findEtablisByEmail(EtablisEmail)
        if (!etablisE) {
            return res.status(404).json({
                message: "Établissement introuvable."
            })
        }
        return res.status(200).json({
            message: "Établissement trouvé",
            etablisE
        })


    } catch (error) {
         res.status(500).json({message : "Etablissemant non trouve",error })
        console.log(error);
    }
}

//recherche d'un etablissement par son nom
const findEtablisByNom = async (req, res) => {
    try {
        const { nom } = req.params;

        if (!nom || !nom.trim()) {
            return res.status(400).json({
                message: "Veuillez saisir le nom de l'établissement."
            });
        }

        const result = await etablissement.findEtablisByNom(nom);

        if (result.length === 0) {
            return res.status(404).json({
                message: "Aucun établissement trouvé."
            });
        }
        res.status(200).json({
            message: "Recherche effectuée avec succès.",
            etablissements: result
        });

    } catch (error) {
    console.error("Erreur recherche établissement :", error);
    res.status(500).json({
        message: "Erreur lors de la recherche de l'établissement.",
        erreur: error.message
    });
}
    }

//recherche d'un etablissement par ID
const findEtablisById = async (req, res) =>{
    try {
        const {etablisId} = req.params
        const etablisI = await etablissement.findEtablisById(etablisId)
       if (!etablisI) {
            return res.status(404).json({
                message: "Aucun établissement trouvé."
            });
        }

        return res.status(200).json({
            message: "Établissement trouvé.",
            etablis: etablisI
        });
    } catch (error) {
         res.status(500).json({message : "Etablissemant non trouve",error })
        console.log(error);
    }
}

//Update etablissement
const updateEtablis = async (req, res) => {
    try {
        const { etablisId } = req.params;
        const { nom, description, adresse, email, telephone, region, siteWeb, formation } = req.body;

        // Récupérer l'ancien établissement
        const ancien = await etablissement.findEtablisById(etablisId);

        // Déclarer les données à modifier
        const donnees = {nom, description, adresse, email, telephone, region, siteWeb, formation,
             logo: ancien.logo};

        // Remplacer le logo uniquement si un nouveau fichier est envoyé
        if (req.file) {
            donnees.logo = req.file.filename;
        }

        const updateE = await etablissement.updateEtablis(
            etablisId,
            donnees
        );

        // Récupérer les informations actualisées
        const etablis = await etablissement.findEtablisById(etablisId);

        const { motDePasse, ...profil } = etablis;

        return res.status(200).json({
            message: "Établissement modifié avec succès",
            etablissement: profil
        });

    } catch (error) {
        console.error("Erreur updateEtablis :", error);

        return res.status(500).json({
            message: "Erreur lors de la modification",
            erreur: error.message
        });
    }
};

//Update Statut
const updateEtablisStatut = async (req, res) => {
    try {
        const { statut, motifDecision } = req.body;
        const { etablisId } = req.params;

        console.log("Statut reçu :", statut);
        console.log("ID reçu :", etablisId);
        console.log("Motif reçu :", motifDecision);

        // 1. Vérifier les statuts autorisés
        const statutsAutorises = ["valide", "refuse", "suspendu"];

        if (!statutsAutorises.includes(statut)) {
            return res.status(400).json({
                message: "Statut non autorisé."
            });
        }

        // 2. Vérifier si l'établissement existe
        const etablis = await etablissement.findEtablisById(etablisId);

        if (!etablis) {
            return res.status(404).json({
                message: "Établissement introuvable."
            });
        }

        // 3. Vérifier les transitions autorisées
        const transitionsAutorisees = {
            en_attente: ["valide", "refuse"],
            valide: ["suspendu"],
            suspendu: ["valide"],
            refuse: []
        };

        if (!transitionsAutorisees[etablis.statut]?.includes(statut)) {
            return res.status(400).json({
                message: `Impossible de passer de ${etablis.statut} à ${statut}.`
            });
        }

        // 4. Vérifier le motif pour un refus ou une suspension
        if (
            ["refuse", "suspendu"].includes(statut) &&
            (!motifDecision || !motifDecision.trim())
        ) {
            return res.status(400).json({
                message: "Veuillez renseigner le motif de cette décision."
            });
        }

        // 5. Enregistrer la décision
        await etablissement.updateEtablisStatut(etablisId, {
            statut,
            motifDecision: motifDecision?.trim() || null
        });

        // 6. Réponse
        const messages = {
            valide: "Établissement validé ou réactivé avec succès.",
            refuse: "Demande d'inscription refusée.",
            suspendu: "Établissement suspendu avec succès."
        };

        return res.status(200).json({
            message: messages[statut],
            statut
        });

    } catch (error) {
        console.error("Erreur updateEtablisStatut :", error);

        return res.status(500).json({
            message: "Erreur lors de la modification du statut."
        });
    }
};

const marquerEtablisTraite = async (req, res) => {
    try {
        const { etablisId } = req.params;

        // Vérifier si l'établissement existe
        const etablis = await etablissement.findEtablisById(etablisId);

        if (!etablis) {
            return res.status(404).json({
                message: "Établissement introuvable."
            });
        }

        // Marquer l'établissement comme traité
        const result = await etablissement.marquerEtablisTraite(etablisId);

        if (result.affectedRows === 0) {
            return res.status(400).json({
                message: "Aucune modification effectuée."
            });
        }

        // Supprimer la notification correspondante
        await notification.supprimerNotificationEtablis(etablisId);

        return res.status(200).json({
            message: "Établissement marqué comme traité."
        });

    } catch (error) {
        console.error("Erreur marquerEtablisTraite :", error);

        return res.status(500).json({
            message: "Erreur lors du traitement de l'établissement."
        });
    }
};

// supprimer un etablissement
const deleteEtablis = async (req, res) =>{
    try {
        const {etablisId} = req.params
        const deleteE = await etablissement.deleteEtablis(etablisId)
        res.status(200).json({message : "Etablissemant supprime",deleteE })
    } catch (error) {
        res.status(500).json({message : "Etablissemant non supprime",error })
        console.log(error);
    }
}

const consulterJustificatif = async (req, res) => {
    try {
        const { etablisId } = req.params;

        // Récupérer les informations de l'établissement
        const etablis = await etablissement.findEtablisById(etablisId);

        if (!etablis) {
            return res.status(404).json({
                message: "Établissement introuvable."
            });
        }

        if (!etablis.justificatifs) {
            return res.status(404).json({
                message: "Aucun justificatif fourni."
            });
        }

        // Sécuriser le nom du fichier
        const nomFichier = path.basename(etablis.justificatifs);

        const dossier = path.join(
            __dirname,
            "../uploads/etablissements/justificatifs"
        );

        const cheminFichier = path.join(dossier, nomFichier);

        if (!fs.existsSync(cheminFichier)) {
            return res.status(404).json({
                message: "Le document est introuvable sur le serveur."
            });
        }

        // Autoriser uniquement les formats prévus
        const extension = path.extname(nomFichier).toLowerCase();

        const formatsAutorises = [".pdf", ".jpg", ".jpeg", ".png"];

        if (!formatsAutorises.includes(extension)) {
            return res.status(400).json({
                message: "Format de document non autorisé."
            });
        }

        res.setHeader("Content-Disposition", "inline");

        return res.sendFile(nomFichier, {
            root: dossier
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Erreur lors de la consultation du justificatif."
        });
    }
};

const changerMotDePasse = async (req, res) => {
    let connection;

    try {
        const { ancienMotDePasse, nouveauMotDePasse } = req.body;

        // Vérifier les champs
        if (!ancienMotDePasse || !nouveauMotDePasse) {
            return res.status(400).json({
                message: "Tous les champs sont obligatoires"
            });
        }

        // Récupérer l'identifiant depuis le middleware
        const idEtablissement = req.etablisId;

        // Récupérer le mot de passe actuel
        const etablis = await etablissement.findMotDePasseByID(
            idEtablissement
        );

        if (!etablis) {
            return res.status(404).json({
                message: "Établissement introuvable"
            });
        }

        // Vérifier l'ancien mot de passe
        const motDePasseValide = await bcrypt.compare(
            ancienMotDePasse,
            etablis.motDePasse
        );

        if (!motDePasseValide) {
            return res.status(400).json({
                message: "L'ancien mot de passe est incorrect"
            });
        }

        // Ouvrir une connexion
        connection = await db.getConnection();

        // Modifier le mot de passe
        const resultat = await etablissement.updatePassWord(
            connection,
            idEtablissement,
            nouveauMotDePasse
        );

        if (resultat !== 1) {
            throw new Error("La modification du mot de passe a échoué");
        }

        return res.status(200).json({
            message: "Votre mot de passe a été modifié avec succès"
        });

    } catch (error) {
        console.error("Erreur changement mot de passe établissement :", error);

        return res.status(500).json({
            message: "Une erreur est survenue lors du changement de mot de passe"
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


module.exports = {
    createEtablis,
    findEtablisById,
    findEtablisByNom,
    findEtablisByEmail,
    getAllEtablis,
    updateEtablis,
    updateEtablisStatut,
    marquerEtablisTraite,
    deleteEtablis,
    consulterJustificatif,
    changerMotDePasse
}