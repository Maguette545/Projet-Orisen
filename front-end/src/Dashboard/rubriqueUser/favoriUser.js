import { useState, useEffect } from "react";
import axios from "axios";
import { LuHeart } from "react-icons/lu";


function FavoriUser() {
    const [favoris, setFavoris] = useState("")
    const [idUtilisateur, setIdUtilisateur] = useState("")
    
    const [erreur, setErreur] = useState("")
    const [chargement, setChargement] = useState(false)

   
    const supprimerFavoris = async () =>{
        setChargement(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")
            const response = await axios.delete(`http://localhost:8080/api/delete-favori`,
                {
                    data: {
                        idSecteur: favoris.idSecteur,
                        idMetier: favoris.idMetier,
                        idEtablissement: favoris.idEtablissement
                    },
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            setFavoris(response.data.favori)
        } catch (error) {
            setErreur("Erreur : Favori non supprimer")
        } finally{
            setChargement(false)
        }
    }

    useEffect(() =>{
        const recupereFavoris = async () =>{
        setChargement(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")
            const response = await axios.get(`http://localhost:8080/api/Favoris`,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            setFavoris( Array.isArray(response.data.favori) ? response.data.favori: [])
        } catch (error) {
            setErreur("Erreur : Favori non supprimer")
        } finally{
            setChargement(false)
        }
      }

    }, [])
    

    return(
        <div className="">
            
           { chargement ? (
            <p> Chargement des faviris </p>
           ) : erreur ? (
            <p> {erreur} </p>
           ) : favoris.length === 0 ? (
            <p>Aucun favori disponible pour le moment</p>
           ) : (
              <div className="favoris-container">

    {favoris.map((favori) => (

        <div className="favori-card" key={favori.idFavori}>

            {/* Favori : secteur */}
            {favori.idSecteur && (
                <div className="favori-informations">
                    <span className="favori-type">Secteur</span>

                    <h3>{favori.nomSecteur}</h3>

                    <p>{favori.descriptionSecteur}</p>
                </div>
            )}

            {/* Favori : métier */}
            {favori.idMetier && (
                <div className="favori-informations">
                    <span className="favori-type">Métier</span>

                    <h3>{favori.nomMetier}</h3>

                    <p>{favori.descriptionMetier}</p>

                    <p>
                        Secteur associé : {favori.nomSecteur}
                    </p>
                </div>
            )}

            {/* Favori : établissement */}
            {favori.idEtablissement && (
                <div className="favori-informations">
                    <span className="favori-type">Établissement</span>

                    <h3>{favori.nomEtablissement}</h3>

                    <p>{favori.descriptionEtablissement}</p>
                </div>
            )}

            {/* Bouton de suppression */}
            <button
                type="button"
                className="favori-supprimer"
                onClick={() => supprimerFavoris(favori)}
                disabled={chargement}
                title="Retirer des favoris"
            >
                <LuHeart size={22} fill="currentColor" />
            </button>

        </div>

    ))}

</div>
           ) }
        </div>
    )
}


export default FavoriUser