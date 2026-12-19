const favori = require("../models/favoriModel")

//Creation d'un favori
const createFavori = async (req, res) => {
    try {
        const {idUtilisateur, idMetier, idSecteur, idEtablissement} = req.body
        const newFavori = await favori.createFavori({idUtilisateur,
             idMetier: idMetier ?? null, 
             idSecteur: idSecteur ?? null, 
             idEtablissement: idEtablissement ?? null })

        res.status(200).json({message : "Favori ajouté", favori: newFavori })
    } catch (error) {
        res.status(500).json({message : "Favori non ajouter", error})
        console.log(error);
        
    }
}

//Afficher tous les reseaux
const getAllFavori = async (req, res) =>{
    try {
        const favoris = await favori.getAllFavori()

        res.status(200).json({message : "Tous les favoris", favori: favoris})
    } catch (error) {
        res.status(500).json({message : "les favoris non trouvé", error})
        console.log(error);
        
    }
}

const getFavoriByUser = async (req, res) =>{
    try {
        const {idUtilisateur} = req.params
        const favoriUser = await favori.getFavoriByUser(idUtilisateur)

        res.status(200).json({message : "favori utilisateur", favoriUser})
    } catch (error) {
        res.status(500).json({message : "Tous les favoris de l'utilisateur", error})
        console.log(error);
        
    }
}

//delete tous les reseaux
const deleteFavori = async (req, res) =>{
    try {
        const {favoriId} = req.params
        const favoriDelete = await favori.deleteFavori(favoriId)
        res.status(200).json({message : "favori supprimé", favori: favoriDelete})
    } catch (error) {
        res.status(500).json({message : "Tous les favoris", error})
        console.log(error);
        
    }
}



module.exports = {createFavori, getAllFavori, getFavoriByUser, deleteFavori}