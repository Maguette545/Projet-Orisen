const metier = require("../models/metierModel")

// creation d'un metier
const createMetier = async (req, res) =>{
    try {
        const {nom, description, formation, competence, mission, debouche, idSecteur} = req.body
        const newMetier = await metier.createMetier({nom, description, formation, competence, mission,
            debouche, idSecteur: Number(idSecteur)})
        
        res.status(200).json({message : "Metier crée avec succes", metier : newMetier})
    
    } catch (error) {
        res.status(500).json({message : "erreur lors de la creation", error})
        console.log(error);
        
    }
}

//rechercher un mot
const rechercherMetiers = async (req, res) =>{
    try {
        //récupérera developpeur dans req.query.mot.
        const { mot } = req.params;
        console.log("Mot reçu par le contrôleur :", mot);
        
        //trim() supprime les espaces au début et à la fin du texte. Par exemple, " developpeur " devient "developpeur"
        if (!mot || mot.trim() === "") {
            return res.status(400).json({
                message: "Veuillez saisir un métier à rechercher." 
            });
        }
        const result = await metier.rechercherMetiers(mot.trim());
        console.log("Résultat du modèle :", result);
        return res.status(200).json({message: "Mot trouvé", mot :result});
 
    } catch (error) {
         console.error(error);

        return res.status(500).json({
            message: "Erreur lors de la recherche des métiers."
        });
    }
    }

// recherche de tout les utilisateurs 
const getAllMetier = async (req, res) =>{
    try {
        const allMetier = await metier.getAllMetier()
        res.status(201).json({message : "Tous les utilisateurs", metier: allMetier})

    } catch (error) {
        res.status(500).json({message : "erreur lors de la recherche", error})
        console.log(error);
        
    }
}

//recherche par id
const findMetierById = async (req, res) =>{
    try {
        const {metierId} = req.params
        const metierFind = await metier.findMetierById(metierId)

        res.status(201).json({message : "Metier trouvé", metier : metierFind})
    
    } catch (error) {
        res.status(500).json({message : "metier non trouvé", error})
        console.log(error);
        
    }
}

//update metier
const updateMetier = async (req, res) =>{
    try {

        const {nom, description, formation, competence, mission, debouche, idSecteur} = req.body
        const {metierId} = req.params
        const updateM = await metier.updateMetier(metierId,
            {nom, description, formation, competence, mission, debouche, idSecteur: Number(idSecteur)}
        )

        res.status(201).json({message : "Metier mise a jour", metier : updateM})
    } catch (error) {
         res.status(500).json({message : "erreur lors de la mise a jour", error})
        console.log(error);
    }
}

//suppression metier
const deleleMetier = async (req, res) =>{
    try {
        const {metierId} = req.params
        await metier.deleteMetier(metierId)
        res.status(201).json({message : "metier supprimer"})

    } catch (error) {
        res.status(500).json({message : "metier non trouvé", error})
        console.log(error);
        
    }
}


module.exports = {
    createMetier,
    getAllMetier,
    findMetierById,
    updateMetier,
    deleleMetier,
    rechercherMetiers
}