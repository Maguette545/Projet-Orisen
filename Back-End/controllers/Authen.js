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
const loginE = async (req, res) => {
    try {
        const { email, motDePasse } = req.body;

        if (!email || !motDePasse) {
            return res.status(400).json({
                message: "Veuillez renseigner l'email et le mot de passe."
            });
        }

        const Etablis = await etablis.findEtablisByEmail(email);

        if (!Etablis) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect."
            });
        }

        // Vérifier le mot de passe
        const motDePasseCorrect = await bcrypt.compare(
            motDePasse,
            Etablis.motDePasse
        );

        if (!motDePasseCorrect) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect."
            });
        }

        // Vérifier le statut avant de créer le token
        if (Etablis.statut !== "valide") {
            const messages = {
                en_attente: "Votre demande est en attente de validation.",
                refuse: "Votre demande d'inscription a été refusée.",
                suspendu: "Votre compte est temporairement suspendu."
            };

            return res.status(403).json({
                message: messages[Etablis.statut] ||
                    "Votre compte n'est pas autorisé à se connecter."
            });
        }

        // Créer le token uniquement si le compte est validé
        const token = createToken(
            Etablis.idEtablissement,
            Etablis.email,
            Etablis.role
        );

        return res.status(200).json({
            message: "Connexion réussie.",
            token,
            Etablis: {
                idEtablissement: Etablis.idEtablissement,
                nom: Etablis.nom,
                email: Etablis.email,
                role: Etablis.role,
                statut: Etablis.statut
            }
        });

    } catch (error) {
        console.error("Erreur loginE :", error);

        return res.status(500).json({
            message: "Erreur interne du serveur."
        });
    }
};


module.exports = {login, loginE, createToken}