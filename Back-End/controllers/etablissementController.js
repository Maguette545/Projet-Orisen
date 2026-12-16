const { json } = require("express")
const etablissement = require("../models/etablissement")
const bcrypt = require("bcrypt")


//creation d'un etablissemant
//Inscription pour les etablissements
const createEtablis = async (req, res) =>{
    try {
        console.log("INSCRIPTION ÉTABLISSEMENT APPELÉE");
        const {nom, description, adresse, email, motDePasse, telephone, region, siteWeb} = req.body
    const etablisExist = await etablis.findEtablisByEmail(email)
    if (etablisExist) {
           return res.status(409).json({message : "Ce compte exist déja", etablisExist})     
        }
        const salt = await bcrypt.genSalt(10)
        const hashPassword = await bcrypt.hash(motDePasse, salt)
        console.log("---------");
        
        const newEtablis = await etablis.createEtablis({
            nom, description, adresse, email, motDePasse : hashPassword, telephone, region, siteWeb
        })
    res.status(200).json({message : "Compte créé avec succes", newEtablis})
    } catch (error) {
        res.status(500).json({message : "erreur server", error})
        console.log(error);
    }
}


//Affichage de tous les etablissements
const getAllEtablis = async (req, res) =>{
    try {
        const etablis = await etablissement.getAllEtablis()
        res.status(200).json({message : "Tous les Etablissemants", etablis })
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
        res.status(200).json({message : "Etablissemant  trouvé",etablisE })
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
        res.status(200).json({message : "Etablissemant  trouvé",etablisI })
    } catch (error) {
         res.status(500).json({message : "Etablissemant non trouve",error })
        console.log(error);
    }
}

//Update etablissement
const updateEtablis = async (req, res) =>{
    try {
        const {nom, description, adresse, email, motDePasse, telephone, region, siteWeb} = req.body
        const {etablisId} = req.params
        const updateE = await etablissement.updateEtablis(etablisId, {nom, description, adresse, email, 
            motDePasse, telephone, region, siteWeb})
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
        const Statut = await etablissement.updateEtablisStatut(etablisId, {statut})
        res.status(200).json({message : "Statut update",Statut })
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


module.exports = {
    createEtablis,
    findEtablisById,
    findEtablisByEmail,
    getAllEtablis,
    updateEtablis,
    updateEtablisStatut,
    deleteEtablis
}