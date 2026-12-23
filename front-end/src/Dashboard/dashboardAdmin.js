import { useNavigate } from "react-router-dom";
import { useState } from "react";
import Utilisateur from '../Dashboard/rubriqueAdmin/utilisateur'
import Annonces from "../Dashboard/rubriqueAdmin/annonces";
import Secteur from "../Dashboard/rubriqueAdmin/secteurs"
import Metier from "../Dashboard/rubriqueAdmin/metiers";
import Signal from "../Dashboard/rubriqueAdmin/signals"
import EtablissementGestion from "./rubriqueAdmin/etablissements";
import logo from "../images/logoB.jpeg"
import {LuUsers, LuBuilding, LuLayers, LuBriefcaseBusiness, LuMail, LuChevronRight,
        LuClipboardList, LuFlag, LuMenu } from 'react-icons/lu'

import '../styles/dashboardAdmin.css'
import DemandeInscription from "./rubriqueAdmin/demandeInscription";

function Dashboardadmin() {
    const navigate = useNavigate();
    const [sidebarOuverte, setSidebarOuverte] = useState(true);
    const [rubriqueActive, setRubriqueActive] = useState("utilisateurs")

    const [nbrInscriptions, setNombreDemandes] = useState(0);
    const [nbrSignalements, setNombreSignalements] = useState(0);
    const [nbrAnnonces, setNombreAnnonces] = useState(0);

    const rubriques = [
        { id : "utilisateurs", titre : " Gestion des utilisateurs", Icone : LuUsers },
        { id : "secteurs", titre : " Gestion des secteurs", Icone : LuLayers },
        { id : "metiers", titre : " Gestion des metiers", Icone : LuBriefcaseBusiness },
        { id : "annonces", titre : " Annonces et Concours", Icone : LuClipboardList },
        { id : "etablissements", titre : " Gestion des etablissements", Icone : LuBuilding },
        { id : "inscriptions", titre : " Demande d'inscription", Icone : LuClipboardList },
        { id : "signalements", titre : " Gestion des Signalements", Icone : LuFlag }
    ]

    const rubriqueChoisie = rubriques.find(
        rubrique => rubrique.id === rubriqueActive
    )

    const handleDeconnexion = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    const compteurs = {annonces: nbrAnnonces, 
                       etablissements: nbrSignalements, 
                       inscription: nbrInscriptions}

    return (
        <main className={`dashboard-admin ${sidebarOuverte ? "" : "sidebar-fermee"}`}>

            {/* En-tête */}
            <header className="dashboard-header">
                <h1>Dashboard Administrateur</h1>
                <LuMail className="header-icon" size={27} />
            </header>

            {/* Barre latérale */}
            <aside className="sidebar-container">

                <div className="dashboard-logo">
                    <img src={logo} alt="Logo OriSEN" />
                </div>

                <nav className="sidebar-items">
                    {rubriques.map(({id, titre, Icone}) => (
                        <button
                            key={id}
                            type="button"
                            className={`sidebar-item ${
                                rubriqueActive === id ? "active" : ""
                            }`}
                            onClick={() => setRubriqueActive(id)}
                        >
                            <Icone
                                className="sidebar-icon"
                                size={20}
                            />
                            <span className="rubrique">
                                {titre}
                            </span>
                            {compteurs[id] > 0 && (
                                <span className="sidebar-compteur">
                                 {compteurs[id]}
                                </span>
                            )
                            }
                        </button>
                    ))}
                </nav>
                
                <button
                    className="logout-button"
                    onClick={handleDeconnexion}
                >
                    Déconnexion
                </button>

            </aside>

            {/* Zone centrale */}
            <section className="dashboard-main-content">
                <div className="dashboard-card">
                    <h1> {rubriqueChoisie?.titre} </h1>
                    
                    { rubriqueActive === "utilisateurs" && <Utilisateur/> }
                    { rubriqueActive === "annonces" && <Annonces/>}
                    { rubriqueActive === "secteurs" && <Secteur/>}
                    { rubriqueActive === "metiers" && <Metier/>}
                    { rubriqueActive === "signalements" && <Signal/>}
                    { rubriqueActive === "inscriptions" && <DemandeInscription/>}
                    { rubriqueActive === "etablissements" && <EtablissementGestion/>}
                    

                </div>
            </section>

            <button
                    className="toggle-sidebar"
                    onClick={() => setSidebarOuverte(!sidebarOuverte)}
                    aria-label="Afficher ou masquer le menu"
                >
                    {sidebarOuverte ? <LuChevronRight size={23} /> : <LuMenu size={23} />}
            </button>

        </main>
    );
}


export default Dashboardadmin