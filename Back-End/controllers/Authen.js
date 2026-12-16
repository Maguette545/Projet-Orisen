const jwt = require("jsonwebtoken")
const bcrypt = require("bcrypt")
const utilisateur = require("../models/userModel")
const etablis = require("../models/etablissement")
const secretKey = process.env.SECRET_KEY


//createToken 
const createToken = (id, email, role) =>{
    return jwt.sign(
        { data : {id, email, role}},
        secretKey, 
        { expiresIn : "1d" }
    )
}


//Se connecter pour les utilisateurs
const login = async (req, res) =>{
    try {
        const {email, motDePasse} = req.body
        const User = await utilisateur.findUtilisateurByEmail(email)
        console.log("Utilisateur trouvé :", !!User)
        if (!User) {
            return res.status(409).json({message : "Email ou Mot de passe inorrect", User})
        }
        console.log("Email récupéré :", User.email);
console.log("Rôle récupéré :", User.role);
console.log("Mot de passe présent :", !!User.motDePasse);
console.log("Longueur du hash :", User.motDePasse?.length);

        //Compare passWord
        const ComparePassWord = await bcrypt.compare(motDePasse, User.motDePasse)
        if (!ComparePassWord) {
            return res.status(401).json({message : "Email ou Mot de passe inorrect", ComparePassWord})
        }
        
        const token = createToken(User.idUtilisateur, User.email, User.role)
        return res.status(200).json({message : "Connexion réussie", token, User})
    } catch (error) {
        res.status(500).json({message : "erreur server", error})
        console.log(error);
    }
}


//Se connecter pour les etablissements
const loginE = async (req, res) =>{
    try {
        const {email, motDePasse} = req.body
        const Etablis = await etablis.findEtablisByEmail(email)

        if (!Etablis) {
            return res.status(409).json({message : "Email ou Mot de passe inorrect", Etablis})
        }
        //Compare passWord
        console.log("Mot de passe reçu :", !!motDePasse);

        const ComparePassWord = await bcrypt.compareSync(motDePasse, Etablis.motDePasse)
        if (!ComparePassWord) {
            return res.status(401).json({message : "Email ou Mot de passe inorrect", ComparePassWord})
        }
        
        const token = createToken(Etablis.id, Etablis.email, Etablis.role)
        return res.status(200).json({message: "Connexion réussie",token});

    } catch (error) {
        res.status(500).json({message : "erreur server", error})
        console.log(error);
    }
}


module.exports = {login, loginE, createToken}