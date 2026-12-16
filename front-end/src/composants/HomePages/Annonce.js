import { useEffect, useState } from "react";
import axios from "axios";
import "../../styles/annonce.css"

function Annonce() {
    const [annonces, setAnnonces] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState("");
    const [annonceSelectionnee, setAnnonceSelectionnee] = useState(null);

    // RECUPERER TOUTES LES ANNONCES
       useEffect(() => {
           const recupereAnnonces = async () => {
               setChargement(true);
   
               try {
                   setErreur("");
   
                   const token = localStorage.getItem("token");
   
                   const response = await axios.get(
                       "http://localhost:8080/api/annonces",
                       {
                           headers: {
                               Authorization: `Bearer ${token}`
                           }
                       }
                   );
   
                   console.log("Réponse reçue :", response.data);
                   setAnnonces(response.data.allAnnonce);
   
               } catch (error) {
                   console.error(error);
                   setErreur("Impossible de récupérer toutes les annonces.");
               } finally {
                   setChargement(false);
               }
           };
   
           recupereAnnonces();
       }, []);
   
    return (
    <div className="page-annonces">
        <h1>Annonces</h1>

        {chargement ? (
            <p>Chargement des annonces...</p>
        ) : erreur ? (
            <p>{erreur}</p>
        ) : annonces.length === 0 ? (
            <p>Aucune annonce disponible pour le moment.</p>
        ) : (
            <>
                {/* Liste des annonces */}
                <div className="annonces-container">
                    {annonces.map((annonce) => (
                        <div className="annonce-card" key={annonce.idAnnonce}>

                            <div className="annonce-image-container">
                                {annonce.imageAnnonce &&
                                annonce.imageAnnonce.startsWith("/uploads/annonces/") ? (
                                    <img
                                        src={encodeURI(
                                            `http://localhost:8080${annonce.imageAnnonce}`
                                        )}
                                        alt={annonce.titre}
                                        className="annonce-image"
                                    />
                                ) : (
                                    <div className="annonce-image-placeholder">
                                        <span>Aucune image disponible</span>
                                    </div>
                                )}
                            </div>

                            <div className="annonce-card-content">
                                <h2>{annonce.titre}</h2>

                                <p className="annonce-description">
                                    {annonce.contenu ||
                                        "Aucune description disponible."}
                                </p>

                                <div className="annonce-informations">
                                    <p>
                                        Publié par :{" "}
                                        {annonce.nomEtablissement || "OriSEN"}
                                    </p>

                                    <p>
                                        Date de publication :{" "}
                                        {new Date(
                                            annonce.dateAjout
                                        ).toLocaleDateString("fr-FR")}
                                    </p>
                                </div>

                                <button
                                    className="annonce-voir-plus"
                                    onClick={() =>
                                        setAnnonceSelectionnee(annonce)
                                    }
                                >
                                    Voir plus
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Fenêtre de détail */}
                {annonceSelectionnee && (
                    <div className="annonce-modal-overlay"
                        onClick={() => setAnnonceSelectionnee(null)}
                    >
                        <div
                            className="annonce-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                className="annonce-modal-close"
                                onClick={() => setAnnonceSelectionnee(null)}
                            >
                                ×
                            </button>

                            <h2>{annonceSelectionnee.titre}</h2>

                            {annonceSelectionnee.imageAnnonce && (
                                <img
                                    src={encodeURI(
                                        `http://localhost:8080${annonceSelectionnee.imageAnnonce}`
                                    )}
                                    alt={annonceSelectionnee.titre}
                                    className="annonce-modal-image"
                                />
                            )}

                            <p className="annonce-modal-description">
                                {annonceSelectionnee.contenu ||
                                    "Aucune description disponible."}
                            </p>

                            <div className="annonce-informations">
                                <p>
                                    Publié par :{" "}
                                    {annonceSelectionnee.nomEtablissement ||
                                        "OriSEN"}
                                </p>

                                <p>
                                    Date de publication :{" "}
                                    {new Date(
                                        annonceSelectionnee.dateAjout
                                    ).toLocaleDateString("fr-FR")}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </>
        )}
    </div>
);
}
export default Annonce;