const utilisateur = require('../models/userModel');
const bcrypt = require("bcrypt")

// create a new User
//Inscription
const createUser = async (req, res) =>{
    try {
        const {nom, prenom, email, motDePasse} = req.body
        const userExist = await utilisateur.findUtilisateurByEmail(email)
        if (userExist) {
           return res.status(409).json({message : "Ce compte exist déja", userExist})     
        }
        //hachage du password
        const salt = await bcrypt.genSalt(10)
        const hashPassword = await bcrypt.hash(motDePasse, salt)
        console.log("+++++++++++");
        
        const newUser = await utilisateur.createUser({
            nom, prenom, email, motDePasse : hashPassword
        })
        res.status(200).json({message : "Compte créé avec succes", user: newUser})
    } catch (error) {
        res.status(500).json({message : "erreur server", error})
        console.log(error);
        
    }
}

// rechercher tout les utilisateurs
const getAllUtilisateur = async (req, res) =>{
    try {
        const allUsers = await utilisateur.getAllUtilisateur();

        return res.status(201).json({message : "tous les utilisateurs.", allUsers})
    } catch (error) {
         console.error("Erreur getAllUtilisateur :", error);
        return res.status(500).json({message : " Erreur lors de la recuperation des utilisateurs"})
        
    }
}

//recuperation d'un user par ID
const findUtilisateurByID = async (req, res) =>{
    try {
        const {UserId} = req.params
        const user = await utilisateur.findUtilisateurByID(UserId)

            if (!user) {
            return res.status(404).json({
                message: "Aucun utilisateur trouvé avec cet ID."
            });
            }

            return res.status(200).json({
            message: "Utilisateur récupéré.",
            user
            });
        } catch (error) {
            console.error("Erreur findUtilisateurByID :", error);
        res.status(500).json({message : "erreur de recuperation", error})
        
    }
}

//recuperation d'un user par ID
const findutilisateurByEmail = async (req, res) =>{
    try {
    const {UserEmail} = req.params
    const user = await utilisateur.findUtilisateurByEmail(UserEmail)

    return res.status(201).json({message : "Utilisateur recupere", user})
    } catch (error) {
        res.status(500).json({message : "erreur de recuperation", error})
        console.log(error);   
        
    }
}

//mise a jour d'un utilisateur
const updateUtilisateur = async (req, res) =>{
    try {
    const {nom, prenom, email, motDePasse} = req.body
    const {UserId} = req.params
    const userUpdate = await utilisateur.updateUtilisateur(UserId,
        {   nom,
            prenom,
            email,
            motDePasse
        }
    )

    return res.status(201).json({message : "Utilisateur update", userUpdate})
    } catch (error) {
        res.status(500).json({message : "erreur update", error})
        console.log(error);   
        
    }
}

// suppression d'un utilisateur
const deleteUser = async (req, res) =>{
    try {

        const {UserId} = req.params
         
        const result = await utilisateur.deleteUser(UserId)

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Utilisateur introuvable"
            });
        }

        return res.status(201).json({message : "Utilisateur supprime"})
    } catch (error) {
        res.status(500).json({message : "erreur de suppressions", error})
        console.log(error);
        
    }
}




module.exports = {
    createUser, getAllUtilisateur,
    findUtilisateurByID, findutilisateurByEmail, updateUtilisateur, deleteUser
}