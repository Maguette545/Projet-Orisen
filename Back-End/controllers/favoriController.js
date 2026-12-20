const favori = require("../models/favoriModel")

//Creation d'un favori
const createFavori = async (req, res) => {
    try {
        
        const {idMetier, idSecteur, idEtablissement} = req.body
        const idUtilisateur = req.userId
        console.log("ID utilisateur :", req.userId);
console.log("Données reçues :", req.body);
        const newFavori = await favori.createFavori({idUtilisateur,
             idMetier: idMetier ?? null, 
             idSecteur: idSecteur ?? null, 
             idEtablissement: idEtablissement ?? null })

        res.status(200).json({message : "Favori ajouté", favori: {
        idFavori: newFavori.insertId,
        idUtilisateur,
        idSecteur: idSecteur || null,
        idMetier: idMetier ?? null,
        idEtablissement: idEtablissement ?? null
    } })
    } catch (error) {
        res.status(500).json({message : "Favori non ajouter", error})
        console.log(error);
        
    }
}

//Afficher tous les reseaux
const getAllFavori = async (req, res) =>{
    try {
        const idUtilisateur = req.userId
        const favoris = await favori.getAllFavori(idUtilisateur)

        res.status(200).json({message : "Tous les favoris", allFavori: favoris})
    } catch (error) {
      console.log("Erreur ajout favori :", error);

    res.status(500).json({
        message: "Favori non ajouté",
        erreur: error.message
    });
        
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
         const idFavori = req.params.idFavori;

        console.log("ID reçu :", idFavori);

        const favoriDelete = await favori.deleteFavori(idFavori);

        console.log("Résultat SQL :", favoriDelete);

        if (favoriDelete.affectedRows === 0) {
            return res.status(404).json({
                message: "Aucun favori trouvé avec cet identifiant"
            });
        }
        res.status(200).json({message : "favori supprimé", favori: favoriDelete})
    } catch (error) {
        res.status(500).json({message : "Tous les favoris", error})
        console.log(error);
        
    }
}



module.exports = {createFavori, getAllFavori, getFavoriByUser, deleteFavori}