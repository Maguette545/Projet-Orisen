const { json } = require("express")
const fs = require("fs");
const path = require("path");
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

//recherche d'un etablissement par email
const findEtablisByNom= async (req, res) =>{
    try {
        const {nom} = req.params
        const etablisE = await etablissement.findEtablisByNom(nom)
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
const updateEtablis = async (req, res) =>{
    try {
        const {nom, description, adresse, email, motDePasse, telephone, region, 
                siteWeb, logo, formation} = req.body
        const {etablisId} = req.params
        const updateE = await etablissement.updateEtablis(etablisId, {nom, description, adresse, email, 
            motDePasse, telephone, region, siteWeb, logo, formation})
        res.status(200).json({message : "Etablissemant  update",updateE})
    } catch (error) {
         res.status(500).json({message : "Etablissemant non update",error })
        console.log(error);
    }
}

//Update Statut
const updateEtablisStatut = async (req, res) =>{
    try {
        const {statut} = req.body
        const {etablisId} =req.params
         // Vérifier le statut envoyé
        const statutsAutorises = ["valide", "suspendu"];

        if (!statutsAutorises.includes(statut)) {
            return res.status(400).json({
                message: "Statut non autorisé."
            });
        }

        // Vérifier si l'établissement existe
        const etablis = await etablissement.findEtablisById(etablisId);

        if (!etablis) {
            return res.status(404).json({
                message: "Établissement introuvable."
            });
        }

        // Modifier le statut
        const Statut = await etablissement.updateEtablisStatut(etablisId, {statut})
        return res.status(200).json({
            message: statut === "valide"
                ? "Établissement validé avec succès."
                : "Établissement suspendu avec succès.",
            statut
        });
       
    } catch (error) {
         res.status(500).json({message : "Statut non update",error })
        console.log(error);
    }
}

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


module.exports = {
    createEtablis,
    findEtablisById,
    findEtablisByNom,
    findEtablisByEmail,
    getAllEtablis,
    updateEtablis,
    updateEtablisStatut,
    deleteEtablis,
    consulterJustificatif
}