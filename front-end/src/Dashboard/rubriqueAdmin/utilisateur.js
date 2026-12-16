import axios from "axios";
import { useEffect, useState } from "react";
import "../../styles/rubriqueAdmin.css"

function Utilisateur() {
    const [rubriqueActive, setRubriqueActive] = useState("utilisateurs")

    const [utilisateurs, setUtilisateurs] = useState([]);
    const [chargement, setChargement] = useState(true)
    const [erreur, setErreur] = useState("")
    
    const [idRecherche, setIdRecherche] = useState("");
    const [idSupprimer, setIdSupprimer] = useState("")
    const [emailRecherche, setEmailRecherche] = useState("");
    const [utilisateurRecherche, setUtilisateurRecherche] = useState(null);
    const [erreurRecherche, setErreurRecherche] = useState("");
    const [rechercheEffectuee, setRechercheEffectuee] = useState(false);
    
     useEffect(() => {
            const recupereUsers = async () => {
                try {
                    const token = localStorage.getItem("token")
                    const response = await axios.get("http://localhost:8080/api/Users",
                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                        )
                    setUtilisateurs(response.data.allUsers);
                    console.log("Réponse reçue :", response.data);
                    
                } catch (error) {
                    console.error("Erreur Axios :", error);
                    setErreur("Impossible de récupérer les utilisateurs."); 
            } finally {
                setChargement(false)
            }
        };
            recupereUsers();
        }, [])
    //la recherche d'un utilisateur par son ID
        const rechercherUtilisateurParID = async (e) => {
            e.preventDefault();
    
            if (!idRecherche.trim()) {
                setErreurRecherche("Saisis un ID pour lancer la recherche.");
                setUtilisateurRecherche(null);
                setRechercheEffectuee(true);
                return;
            }
    
            try {
                const token = localStorage.getItem("token");
    
                const response = await axios.get(
                `http://localhost:8080/api/user-id/${idRecherche}`,
                {
                    headers: {
                    Authorization: `Bearer ${token}`
                    }
                }
                );
    
                setUtilisateurRecherche(response.data.user);
                console.log("Réponse du backend :", response.data);
                setErreurRecherche("");
                setRechercheEffectuee(true)
            } catch (error) {
                setUtilisateurRecherche(null);
    
                setErreurRecherche(
                error.response?.status === 404
                    ? "Aucun utilisateur trouvé avec cet ID."
                    : "Erreur lors de la recherche."
                );
            }
            };
        //la recherche d'un utilisateur par son Email
        const rechercherUtilisateurParEmail = async (e) => {
            e.preventDefault()
            if (!emailRecherche.trim()) {
                setErreurRecherche("Saisis un ID pour lancer la recherche.") //affiche un message d’erreur.
                setUtilisateurRecherche(null) //efface un éventuel ancien résultat.
                setRechercheEffectuee(true) //indique que la recherche a été tentée.
                return //arrête la fonction : aucune requête n’est envoyée au serveur.
            }
            try {
                const token = localStorage.getItem("token")
                const response = await axios.get(`http://localhost:8080/api/user-email/${emailRecherche}`,
                    {
                        headers :{
                            Authorization: `Bearer ${token}`
                        }
                    }
                    
                )
                setUtilisateurRecherche(response.data.user);
                setErreurRecherche("");
                setRechercheEffectuee(true)
            } catch (error) {
                setUtilisateurRecherche(null);
                setErreurRecherche(error.response?.status === 404
                ? "Aucun utilisateur trouvé avec cet ID."
                : "Erreur lors de la recherche." );
            }
        }
        // REQUETE POUR SUPPRIMER UN UTILISATEUR
        const supprimerUtilisateur = async (idSupprimer) => {
             try {
                const token = localStorage.getItem("token");
                if (!token) {
                    setErreur("Session expirée. Veuillez vous reconnecter.");
                    return;
                }

                const response = await axios.delete(
                    `http://localhost:8080/api/delete-user/${idSupprimer}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );
                console.log(response.data);
                setUtilisateurs((anciensUtilisateurs) =>
                    anciensUtilisateurs.filter(
                        (utilisateur) =>
                            utilisateur.idUtilisateur !== Number(idSupprimer)
                    )
                );
                setIdSupprimer("");
                setErreur("");
            } catch (error) {
                console.error("Erreur Axios :", error.response?.data || error);
                setErreur(
                    error.response?.data?.message ||
                    "Impossible de supprimer cet utilisateur."
                );
            }
        };

    return(
        <>
        <section className="gestion-section">
            {/* LES FORMULAIRE DE RECHERCHE */}
        <div className="recherche-container">
            <form className="form-recherche" onSubmit={rechercherUtilisateurParID}>
                <input
                    type="number"
                    min="1"
                    placeholder="Rechercher par ID"
                    value={idRecherche}
                    onChange={(e) => setIdRecherche(e.target.value)}
                />

                <button className="btn-rechercher" type="submit">Rechercher</button>

                <button
                    type="button"
                    className="btn-réinitialiser"
                    onClick={() => {
                    setIdRecherche("");
                    setUtilisateurRecherche(null);
                    setErreurRecherche("");
                    setRechercheEffectuee(false);
                    }}
                >
                    Réinitialiser
                </button>
                </form>
                {/* PAR EMAIL */}
                <form className="form-recherche" onSubmit={rechercherUtilisateurParEmail}>
                    <input
                    type="email"
                    placeholder="Rechercher par EMAIL"
                    value={emailRecherche}
                    onChange={(e) => setEmailRecherche(e.target.value)}
                />

                <button className="btn-rechercher" type="submit">Rechercher</button>

                <button
                    type="button"
                    className="btn-réinitialiser"
                    onClick={() => {
                    setEmailRecherche("");
                    setUtilisateurRecherche(null);
                    setErreurRecherche("");
                    setRechercheEffectuee(false);
                    }}
                >
                    Réinitialiser
                </button>
                </form>
        </div>
                    {rubriqueActive === "utilisateurs" && (
                <div className="table-container">
                    {chargement ? (
                <p>Chargement des utilisateurs...</p>
            ) : erreur ? (
                <p className="message-erreur">{erreur}</p>
            ) : rechercheEffectuee ? (
                utilisateurRecherche ? (
                    <table className="users-table">
                        <thead>
                            <tr>
                                <th>Prénom</th>
                                <th>Nom</th>
                                <th>Email</th>
                                <th>Rôle</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr key={utilisateurRecherche.idUtilisateur}>
                                <td>{utilisateurRecherche.prenom}</td>
                                <td>{utilisateurRecherche.nom}</td>
                                <td>{utilisateurRecherche.email}</td>
                                <td>{utilisateurRecherche.role ?? "—"}</td>
                                <td>
                                <button
                                className="btn-supprimer"
                                type="button"
                                onClick={() =>
                                    supprimerUtilisateur(utilisateurRecherche.idUtilisateur)
                                }  >
                                Supprimer
                                </button>
                            </td>
                            </tr>
                        </tbody>
                    </table>
                ) : (
                    <p>Aucun utilisateur trouvé.</p>
                )
            ) : utilisateurs.length === 0 ? (
                <p>Aucun utilisateur trouvé.</p>
            ) : (
                <table className="users-table">
                    <thead>
                        <tr>
                            <th>Prénom</th>
                            <th>Nom</th>
                            <th>Email</th>
                            <th>Rôle</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {utilisateurs.map((utilisateur) => (
                            <tr key={utilisateur.idUtilisateur}>
                                <td>{utilisateur.prenom}</td>
                                <td>{utilisateur.nom}</td>
                                <td>{utilisateur.email}</td>
                                <td>{utilisateur.role ?? "—"}</td>
                                <td>
                                <button
                                className="btn-supprimer"
                                type="button"
                                onClick={() =>
                                    supprimerUtilisateur(utilisateur.idUtilisateur)
                                }  >
                                Supprimer
                                </button>
                            </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                    )}
                </div>
            )}
        </section>        
        </>
    )
}

export default Utilisateur