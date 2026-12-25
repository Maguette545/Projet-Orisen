import { useState, useEffect, use } from "react";
import axios from "axios";
import "../../styles/rubriqueAdmin.css"
import "../../styles/detailDemandeInscription.css"

function EtablissementGestion() {
    const [etablissements, setEtablissements] = useState([])
    const [chargement, setChargement] = useState(false)
    const [erreur, setErreur] = useState("")
    const [rubriqueActive, setRubriqueActive] = useState("etablissements");
    const [rechercheEffectuee, setRechercheEffectuee] = useState(false);
     const [nomRecherche, setNomRecherche] = useState("")
    const [idRecherche, setIdRecherche] = useState("")
    const [etablisRecherche, setEtablisRecherche] = useState([]);
    const [afficherFormulaire, setAfficherFormulaire] = useState(false)

    const [etablissementSelectionnee, setEtablissementSelectionnee] = useState(null);
    const [chargementDetail, setChargementDetail] = useState(false);
    const [motifDecision, setMotifDecision] = useState("");
    const [chargementDecision, setChargementDecision] = useState(false);

    //Affichage de tout les ETABLISSEMENTS
    useEffect(() =>{
        const recupereEtablissement = async () =>{
            setChargement(true)
            setErreur("")
            try {
                const token = localStorage.getItem("token")
                const response = await axios.get(`http://localhost:8080/api/etablis`,
                    {
                        headers:{
                            Authorization: `Bearer ${token}`
                        }
                    }
                )
                const demandesEffectuer = response.data.Etablis.filter(
                    etablissement => etablissement.statut === "valide" || "suspendu"
                );

                console.log("Toutes les demandes :", response.data.Etablis);
                console.log("Demandes en attente :", demandesEffectuer);

                setEtablissements(demandesEffectuer);

            } catch (error) {
                console.error(error);
                setErreur("Erreur lors de l'affichage de tout les etablissements valise ou suspendu")
                
            }finally{
                 setChargement(false)
            }
        }
        recupereEtablissement()
    }, [])

    //RECHERCHE UN ETABLISSEMENT PAR NAME
const rechercherEtablisParNom = async (e) => {
    e.preventDefault();

    if (!nomRecherche.trim()) {
        setErreur("Saisir un nom pour lancer la recherche");
        setEtablisRecherche(null);
        setRechercheEffectuee(true);
        return;
    }

    try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
            `http://localhost:8080/api/etablissements/${encodeURIComponent(nomRecherche)}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        setEtablisRecherche(response.data.etablissements);
        setErreur("");
        setRechercheEffectuee(true);

    } catch (error) {
        setErreur(
            error.response?.data?.message || "Recherche non effectuée."
        );

        setEtablisRecherche(null);
        setRechercheEffectuee(true);
    }
};
    // CONSULTE LES ETABLISSEMENTS
    const consulterEtablissement = async (idEtablissement) =>{
        setChargementDetail(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")
            const response = await axios.get(`http://localhost:8080/api/etablisI/${idEtablissement}`,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
           setEtablissementSelectionnee(response.data.etablis)
           
        } catch (error) {
            setErreur("Impossible de consulter les etablissements")
        
        }
        setChargementDetail(false)
    }

    // PERMET D OUVRIR LA JUSTIFICATIF
    const ouvrirJustificatif = async () => {
    try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
            `http://localhost:8080/api/etablisI/${etablissementSelectionnee.idEtablissement}/justificatif`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                responseType: "blob"
            }
        );

        const fichier = new Blob(
            [response.data],
            { type: response.headers["content-type"] }
        );

        const url = window.URL.createObjectURL(fichier);

        window.open(url, "_blank");

    } catch (error) {
        console.error("Erreur lors de l'ouverture :", error);
        alert("Impossible d'ouvrir le justificatif.");
    }
};

//FONCTION POUR VALIDATION ET SUSPENSION
    const updateStatutEtablis = async (statut) => {
    if (!etablissementSelectionnee || chargementDecision) return;

    const id = etablissementSelectionnee.idEtablissement;

    // Le motif est obligatoire uniquement pour la suspension
    if (statut === "suspendu" && !motifDecision.trim()) {
        alert("Veuillez renseigner le motif de suspension.");
        return;
    }

    const confirmation = window.confirm(
        statut === "suspendu"
            ? "Voulez-vous suspendre cet établissement ?"
            : "Voulez-vous réactiver cet établissement ?"
    );

    if (!confirmation) return;

    try {
        setChargementDecision(true);

        const token = localStorage.getItem("token");

        const response = await axios.patch(
            `http://localhost:8080/api/etablisI/${id}/statut`,
            {
                statut,
                motifDecision: statut === "suspendu"
                    ? motifDecision.trim()
                    : null
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        // Mettre à jour l'établissement dans la liste
        setEtablissements(prev =>
            prev.map(etablis =>
                etablis.idEtablissement === id
                    ? {
                        ...etablis,
                        statut,
                        motifDecision: statut === "suspendu"
                            ? motifDecision.trim()
                            : null
                    }
                    : etablis
            )
        );

        setEtablissementSelectionnee(null);
        setMotifDecision("");

        alert(response.data.message);

    } catch (error) {
        console.error("Erreur :", error.response?.data || error);

        alert(
            error.response?.data?.message ||
            "Une erreur est survenue."
        );

    } finally {
        setChargementDecision(false);
    }
};



     // ETABLISSEMENT A AFFICHER
    const etablissementAffiches = rechercheEffectuee
    ? (etablisRecherche || [])
    : (etablissements || []);
    return(
        <section className="gestion-section">
            {/* LES FORMULAIRES DE RECHERCHE */}
            <div className="recherche-container">

                {/* RECHERCHE PAR NOM */}
                <form className="form-recherche" onSubmit={rechercherEtablisParNom}>
                    <input
                        type="text"
                        placeholder="Rechercher par NOM"
                        value={nomRecherche}
                        onChange={(e) => setNomRecherche(e.target.value)}
                    />

                    <button className="btn-rechercher" type="submit">
                        Rechercher
                    </button>

                    <button
                        type="button"
                        className="btn-réinitialiser"
                        onClick={() => {
                            setNomRecherche("");
                            setEtablisRecherche(null);
                            setErreur("");
                            setRechercheEffectuee(false);
                        }}
                    >
                        Réinitialiser
                    </button>
                </form>

            </div>

            {/* TABLEAU DES ETABLISSEMENTS */}
            {rubriqueActive === "etablissements" && (
                <div className="table-container">
                    {chargement ? (
                        <p>Chargement des etablissements...</p>
                    ) : etablissementAffiches.length === 0 ? (
                        <p>Aucune etablissement trouvé.</p>
                    ) : (
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nom</th>
                                    <th>Région</th>
                                    <th>Adresse</th>
                                    <th>email</th>
                                    <th>Telephone</th>
                                    <th>Statut</th>
                                    <th>Consulter l'etablissement</th>
                                </tr>
                            </thead>
                            <tbody>
                                { etablissementAffiches.map((etablissement) => (
                                    <tr key={etablissement.idEtablissement}>
                                        <td>{etablissement.idEtablissement}</td>
                                        <td>{etablissement.nom}</td>
                                        <td>{etablissement.region}</td>
                                        <td>{etablissement.adresse}</td>
                                        <td>{etablissement.email}</td>
                                        <td>{etablissement.telephone}</td>
                                        <td>{etablissement.statut}</td>
                                        <td>
                                            <button
                                            className="btn-consulter"
                                            onClick={() => consulterEtablissement(etablissement.idEtablissement)}
                                            >
                                                Consulter
                                            </button>
                                        </td> 
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

              {chargementDetail && (
            <p>Chargement des informations de l'établissement...</p>
        )}

            {/*LA FENETRE DE DETAIL DES ETABLISSEMENTS*/}
        {etablissementSelectionnee && (
            <div className="modal-demande">
                <div className="modal-demande-contenu">
                    {/* EN-TÊTE */}
            <div className="detail-header">
                <div>
                    <span className="detail-sous-titre">
                        GESTION DES ETABLISSEMENTS
                    </span>
                    <h2>Détails de l'etablissement</h2>
                    <p>Consultez les informations de cet établissement.</p>
                </div>

                <button
                    className="detail-close"
                    onClick={() => setEtablissementSelectionnee(null)}
                >
                    ×
                </button>
            </div>

            {/* IDENTITÉ */}
            <div className="detail-identite">

                <div className="detail-logo">
                    {etablissementSelectionnee.logo ? (
                        <img
                            src={`http://localhost:8080/uploads/etablissements/logos/${etablissementSelectionnee.logo}`}
                            alt={`Logo de ${etablissementSelectionnee.nom}`}
                        />
                    ) : (
                        <span>
                            {etablissementSelectionnee.nom?.charAt(0)}
                        </span>
                    )}
                </div>

                <div className="detail-identite-info">
                    <h3>{etablissementSelectionnee.nom}</h3>
                    <p>
                        <i className="fa-solid fa-location-dot"></i>
                        {etablissementSelectionnee.region || "Région non renseignée"}
                    </p>
                </div>

                <span className={`detail-statut ${etablissementSelectionnee.statut}`}>
                    {etablissementSelectionnee.statut === "en_attente"
                        ? "En attente"
                        : etablissementSelectionnee.statut}
                </span>
            </div>

            {/* INFORMATIONS */}
            <div className="detail-section">
                <h4>
                    <i className="fa-solid fa-building"></i>
                    Informations générales
                </h4>

                <div className="detail-grid">

                    <div className="detail-item">
                        <span>Nom de l'établissement</span>
                        <strong>{etablissementSelectionnee.nom || "Non renseigné"}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Région</span>
                        <strong>{etablissementSelectionnee.region || "Non renseignée"}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Adresse</span>
                        <strong>{etablissementSelectionnee.adresse || "Non renseignée"}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Téléphone</span>
                        <strong>{etablissementSelectionnee.telephone || "Non renseigné"}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Adresse électronique</span>
                        <strong>{etablissementSelectionnee.email || "Non renseigné"}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Site web</span>
                        {etablissementSelectionnee.siteWeb ? (
                            <a
                                href={etablissementSelectionnee.siteWeb}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Visiter le site
                                <i className="fa-solid fa-arrow-up-right-from-square"></i>
                            </a>
                        ) : (
                            <strong>Non renseigné</strong>
                        )}
                    </div>

                </div>
            </div>

            {/* DESCRIPTION */}
            <div className="detail-section">
                <h4>
                    <i className="fa-solid fa-align-left"></i>
                    Présentation de l'établissement
                </h4>

                <p className="detail-description">
                    {etablissementSelectionnee.description || 
                    "Aucune description n'a été fournie."}
                </p>
            </div>

            {/* FORMATIONS */}
            <div className="detail-section">
                <h4>
                    <i className="fa-solid fa-graduation-cap"></i>
                    Formations proposées
                </h4>

                <div className="detail-formation">
                    {etablissementSelectionnee.formation ? (
                        etablissementSelectionnee.formation
                            .split(",")
                            .map((formation, index) => (
                                <span key={index}>
                                    {formation.trim()}
                                </span>
                            ))
                    ) : (
                        <p>Aucune formation renseignée.</p>
                    )}
                </div>
            </div>

            {/* JUSTIFICATIF */}
            <div className="detail-section">
                <h4>
                    <i className="fa-solid fa-file-shield"></i>
                    Document justificatif
                </h4>

                <div className="detail-document">
                    {etablissementSelectionnee.justificatifs ? (
                        <>
                            <div className="detail-document-icon">
                                <i className="fa-solid fa-file-pdf"></i>
                            </div>

                            <div className="detail-document-info">
                                <strong>Document transmis</strong>
                                <span>
                                    {etablissementSelectionnee.justificatifs}
                                </span>
                            </div>

                            <button
                                type="button"
                                className="btn-document"
                                onClick={ouvrirJustificatif}
                            >
                                Consulter
                                <i className="fa-solid fa-arrow-up-right-from-square"></i>
                            </button>
                        </>
                    ) : (
                        <p>Aucun justificatif fourni.</p>
                    )}
                </div>
            </div>
            {/* MOTIF */}
            <div className="champ-motif">
                <label htmlFor="motifDecision">
                    Motif de la suspenssion (si nécessaire)
                </label>

                <textarea
                    id="motifDecision"
                    value={motifDecision}
                    onChange={(e) => setMotifDecision(e.target.value)}
                    placeholder="Expliquez pourquoi cet etablissement est suspendu..."
                    rows="7"
                    />
            </div>

             {/* PIED DE FENÊTRE */}
        <div className="detail-footer">

            {etablissementSelectionnee.statut === "valide" && (
                <button
                    className="btn-suspendre"
                    onClick={() => updateStatutEtablis("suspendu")}
                    disabled={chargementDecision}
                >
                    Suspendre
                </button>
            )}

            {etablissementSelectionnee.statut === "suspendu" && (
                <button
                    className="btn-reactiver"
                    onClick={() => updateStatutEtablis("valide")}
                    disabled={chargementDecision}
                >
                    Réactiver
                </button>
            )}

            <button
                className="btn-fermer-detail"
                onClick={() => {
                    setEtablissementSelectionnee(null);
                    setMotifDecision("");
                }}
            >
                Fermer
            </button>

        </div>

                </div>
            </div>    
        )}

        </section>
    )
    
}

export default EtablissementGestion