const secteur = require("../models/secteurModel")

//creation de secteur
const createSecteur = async (req, res) =>{
    try {
        const {nom, description} = req.body
        const newSecteur = await secteur.createSecteur({nom, description})

        res.status(201).json({message : "Secteur crée avec succes", Secteur : newSecteur })
        
    } catch (error) {
        res.status(500).json({message : "Secteur non créé", error : error.message})
        console.log(error);
        
    }
}

// recherche de tous les secteurs
const getAllSecteur = async (req, res) =>{
    try {
        const secteurs = await secteur.getAllSecteur()
        res.status(201).json({message : "Tous les secteurs", secteur : secteurs})

    } catch (error) {
        res.status(500).json({message : "Secteurs non trouvés", error})
        console.log(error);
        
    }
}

//rechercher un secteur par ID
const findSecteurByID = async (req, res) =>{
    try {
        const {secteurId} = req.params
        const secteurFind = await secteur.findSecteurByID(secteurId)
        
        res.status(201).json({message : "Secteur trouvé",secteur : secteurFind})
    } catch (error) {
        res.status(500).json({message : "Secteur non trouvé", error})
        console.log(error);
        
    }
}
//RECHERCHE UN SECTEUR PAR SON NOM
const rechercherSecteur = async (req, res) => {
    try {
        const { nom } = req.params;

        if (!nom || !nom.trim()) {
            return res.status(400).json({ message: "Veuillez saisir un nom de secteur." });
        }
        const result = await secteur.findSecteurByName( nom.trim() );

        return res.status(200).json({ message: "Résultat de la recherche", secteurs: result });

    } catch (error) {
        return res.status(500).json({ message: "Erreur lors de la recherche", error: error.message });
    }
};

//Mise a jour du secteur 
const updateSecteur = async (req, res) =>{
    try {
        const {secteurId} = req.params
        const {nom, description} = req.body
        const updateS = await secteur.updateSecteur(secteurId,
            {nom, description}
        )
        res.status(201).json({message : "mise a jour effectuer", update : updateS})
    } catch (error) {
        res.status(500).json({message : "mise a jour non effectuer", error})
        console.log(error);
        
    }

}

//suppression secteur
const deleteSecteur = async (req, res) =>{
    try {
        const {secteurId} = req.params
        await secteur.deleteSecteur(secteurId)
        res.status(201).json({message : "Secteur Supprimer"})
    } catch (error) {
        res.status(500).json({message : "Secteur non supprimer", error})
        console.log(error);
        
    }
}


module.exports = {
    createSecteur, getAllSecteur, findSecteurByID, rechercherSecteur, updateSecteur, deleteSecteur
}