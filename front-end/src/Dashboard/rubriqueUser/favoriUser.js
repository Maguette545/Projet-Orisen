import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { LuHeart } from "react-icons/lu";
import "../../styles/rubriqueFavori.css"


function FavoriUser() {
    const [favoris, setFavoris] = useState([])
    const [idUtilisateur, setIdUtilisateur] = useState("")
    
    const [erreur, setErreur] = useState("")
    const [message, setMessage] = useState("");
    const [chargement, setChargement] = useState(false)

   
    const supprimerFavoris = async (idFavori) =>{
        setChargement(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")

        console.log("ID envoyé :", idFavori);
            const response = await axios.delete(`http://localhost:8080/api/delete-favori/${idFavori}`,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            if (response.status === 200) {
            setFavoris(prev =>
                prev.filter(favori => favori.idFavori !== idFavori)
            );

            setMessage("Favori supprimé !");
        }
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
            if (!token) {
                setFavoris([])
                return
            }
            const response = await axios.get(`http://localhost:8080/api/Favoris`,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
           
          setFavoris( Array.isArray(response.data.allFavori) ? response.data.allFavori: [])
          
        } catch (error) {
            setErreur("Erreur : Favori non supprimer")
        } finally{
            setChargement(false)
        }
      }
      recupereFavoris()
    }, [])
    

    
return (
    <div className="favoris-page">

        {chargement ? (
            <p>Chargement des favoris...</p>
        ) : erreur ? (
            <p>{erreur}</p>
        ) : favoris.length === 0 ? (
            <p>Aucun favori disponible pour le moment.</p>
        ) : (
            <div className="favoris-container">

                {favoris.map((favori) => (

                    <div className="favori-card" key={favori.idFavori}>

                        {/* FAVORI SECTEUR */}
                        {favori.idSecteur && (
                            <div className="favori-informations">

                                <span className="favori-type">
                                    Secteur
                                </span>

                                <h3>{favori.nomSecteur}</h3>

                                <p>{favori.descriptionSecteur}</p>

                                <Link
                                    to="/Secteur"
                                    className="favori-lien"
                                >
                                    Voir le secteur →
                                </Link>

                            </div>
                        )}

                        {/* FAVORI MÉTIER */}
                        {favori.idMetier && (
                            <div className="favori-informations">

                                <span className="favori-type">
                                    Métier
                                </span>

                                <h3>{favori.nomMetier}</h3>

                                <p>{favori.descriptionMetier}</p>

                                <p>
                                    Secteur associé : {favori.nomSecteurMetier}
                                </p>

                                <Link
                                    to={`/Metier/${favori.idMetier}`}
                                    className="favori-lien"
                                >
                                    Voir le métier →
                                </Link>

                            </div>
                        )}

                        {/* FAVORI ÉTABLISSEMENT */}
                        {favori.idEtablissement && (
                            <div className="favori-informations">

                                <span className="favori-type">
                                    Établissement
                                </span>

                                <h3>{favori.nomEtablissement}</h3>

                                <p>{favori.descriptionEtablissement}</p>

                                <Link
                                    to={`/Etablissement/${favori.idEtablissement}`}
                                    className="favori-lien"
                                >
                                    Voir l'établissement →
                                </Link>

                            </div>
                        )}

                        {/* SUPPRESSION */}
                        <button
                            type="button"
                            className="favori-supprimer"
                            onClick={() => supprimerFavoris(favori.idFavori)}
                            disabled={chargement}
                            title="Retirer des favoris"
                        >
                            <LuHeart size={22} fill="currentColor" />
                        </button>

                    </div>

                ))}

            </div>
        )}

    </div>
);

}


export default FavoriUser