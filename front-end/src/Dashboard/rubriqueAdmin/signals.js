import { useState, useEffect, use } from "react";
import axios from "axios";
import "../../styles/rubriqueAdmin.css"


function Signal() {
    const [signals, setSignals] = useState([])
    const [chargement, setChargement] = useState(false)
    const [erreur, setErreur] = useState("")
    const [rubriqueActive, setRubriqueActive] = useState("signalements");
    const [rechercheEffectuee, setRechercheEffectuee] = useState(false);
    const [signalRecherche, setSignalRecherche] = useState(null);
    const [idRecherche, setIdRecherche] = useState("")
    const [idSupprimer, setIdSupprimer] = useState("")
    const [afficherFormulaire, setAfficherFormulaire] = useState(false)


    //Affichage de tout les signalS
    useEffect(() =>{
        const recupereSignal = async () =>{
            setChargement(true)
            setErreur("")
            try {
                const token = localStorage.getItem("token")
                const response = await axios.get(`http://localhost:8080/api/Signals`,
                    {
                        headers:{
                            Authorization: `Bearer ${token}`
                        }
                    }
                )
                console.log("Réponse reçue :", response.data);
                console.log("signals récupérés :", response.data.signals);
                setSignals(response.data.signals)

            } catch (error) {
                console.error(error);
                setErreur("Erreur lors de l'affichage de tout les signals")
                
            }finally{
                 setChargement(false)
            }
        }
        recupereSignal()
    }, [])

    // SUPPRIMER UNE SIGNAL
    const supprimerSignal = async (idSupprimer) => {
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                setErreur("Session expirée. Veuillez vous reconnecter.");
                return;
            }
            const response = await axios.delete(
                `http://localhost:8080/api/delete-signal/${idSupprimer}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            console.log(response.data);

            setSignals((anciennesSignals) =>
                anciennesSignals.filter(
                    (signal) =>
                        signal.idSignalement !== Number(idSupprimer)
                )
            );
            setIdSupprimer("");
            setErreur("");

            // Si l'annonce supprimée était celle recherchée
             {/*if (
                annonceRecherche &&
                Number(annonceRecherche.idSecteur) === Number(idSupprimer)
            ) {
                setAnnonceRecherche(null);
            } */}
        } catch (error) {
            console.error("Erreur Axios :", error.response?.data || error);
            setErreur(
                error.response?.data?.message || "Impossible de supprimer ce signal."
            );
        }
    };

     //RECHERCHE UN SECTEUR PAR ID
    const rechercherSignalParID = async (e) =>{
        e.preventDefault()
        if (!idRecherche.trim()) {
            setErreur("Saisir un nom pour lancer la recherche")
            setSignalRecherche(null)
            setRechercheEffectuee(true)
            return
        }
        try {
            const token = localStorage.getItem("token")
            const response = await axios.get(`http://localhost:8080/api/signal-id/${idRecherche}`,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
           setSignalRecherche([response.data.signalement])
           console.log("Données reçues :", response.data.signalement);
            setRechercheEffectuee(true)
        } catch (error) {
            setErreur("Recherche non effectuer")
            setRechercheEffectuee(true)
        }
    }
    // POUR LE TRAITEMENT DES NOTIFICATIONS
    const marquerCommeTraite = async (idSignalement) => {
    try {
        const token = localStorage.getItem("token");

        await axios.patch(
            `http://localhost:8080/api/signalements/${idSignalement}/traiter`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        setSignals(prev =>
            prev.map(signal =>
                signal.idSignalement === idSignalement
                    ? { ...signal, estLu: 1 }
                    : signal
            )
        );

    } catch (error) {
        console.error("Erreur :", error);
    }
};
    
     // signalS A AFFICHER
   const signalsAffiches = rechercheEffectuee
    ? (signalRecherche ? [signalRecherche].flat() : [])
    : signals;

    console.log("Signal affiché :", signalsAffiches);
    return(
        <section className="gestion-section">
            {/* LES FORMULAIRE DE RECHERCHE */}
            <div className="recherche-container">
            <form className="form-recherche" onSubmit={rechercherSignalParID}>
                <input
                    type="number"
                    min="1"
                    placeholder="Rechercher par ID"
                    value={idRecherche}
                    onChange={(e) => setIdRecherche(e.target.value)}
                />

                <button className="btn-rechercher"  type="submit">Rechercher</button>

                <button
                    type="button"
                     className="btn-réinitialiser"
                    onClick={() => {
                    setIdRecherche("");
                    setSignalRecherche(null);
                    setErreur("");
                    setRechercheEffectuee(false);
                    }}
                >
                    Réinitialiser
                </button>
            </form>
            </div>
           
             {/* TABLEAU DES SECTEURS */}
            {rubriqueActive === "signalements" && (
                <div className="table-container">
                    {chargement ? (
                        <p>Chargement des signal...</p>
                    ) : signalsAffiches.length === 0 ? (
                        <p>Aucun signal trouvé.</p>
                    ) : (
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>email</th>
                                    <th>Description</th>
                                    <th>Traitement</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                { signalsAffiches.map((signal) => (
                                    <tr key={signal.idSignalement}>
                                        <td>{signal.idSignalement}</td>
                                        <td>{signal.email}</td>
                                        <td>{signal.description}</td>
                                        <td>
                                            <button
                                                className={signal.estLu === 1 ? "btn-traite" : "btn-a-traiter"}
                                                onClick={() => marquerCommeTraite(signal.idSignalement)}
                                                disabled={Number(signal.estLu) === 1}
                                            >
                                                {Number(signal.estLu) === 1 ? "Traité" : "À traiter"}
                                            </button>
                                        </td>
                                        <td>
                                            <button
                                            className="btn-supprimer"
                                                type="button"
                                                onClick={() => supprimerSignal(signal.idSignalement)  }
                                            >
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
    )
}


export default Signal