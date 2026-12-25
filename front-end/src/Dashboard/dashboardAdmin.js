import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import Utilisateur from '../Dashboard/rubriqueAdmin/utilisateur'
import Annonces from "../Dashboard/rubriqueAdmin/annonces";
import Secteur from "../Dashboard/rubriqueAdmin/secteurs"
import Metier from "../Dashboard/rubriqueAdmin/metiers";
import Signal from "../Dashboard/rubriqueAdmin/signals"
import EtablissementGestion from "./rubriqueAdmin/etablissements";
import logo from "../images/logoB.jpeg"

import {LuUsers, LuBuilding, LuLayers, LuBriefcaseBusiness, LuChevronRight, LuMail, LuBuilding2, 
        LuTriangleAlert, LuBell, LuClipboardList, LuFlag, LuMenu } from 'react-icons/lu'

import '../styles/dashboardAdmin.css'
import DemandeInscription from "./rubriqueAdmin/demandeInscription";

function Dashboardadmin() {
    const navigate = useNavigate();
    const [sidebarOuverte, setSidebarOuverte] = useState(true);
    const [rubriqueActive, setRubriqueActive] = useState("utilisateurs")

    const { deconnexion } = useAuth();

   const [notifications, setNotifications] = useState([]);
    const [total, setTotal] = useState(0);
    const [ouvrirNotifications, setOuvrirNotifications] = useState(false);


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
    deconnexion();
    navigate("/");
    };


        const chargerNotifications = async () => {
            try {
                const token = localStorage.getItem("token");
                const config = {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                };

                const [resNotifications, resTotal] = await Promise.all([
                    axios.get("http://localhost:8080/api/notifications", config),
                    axios.get("http://localhost:8080/api/notifications/compter", config)
                ]);

                setNotifications(
                    resNotifications.data.allNotifications || []
                );

                setTotal(resTotal.data.total || 0);

            } catch (error) {
                console.error("Erreur de chargement des notifications :", error);
            }
        };

        useEffect(() => {
            chargerNotifications();

            const interval = setInterval(chargerNotifications, 30000);
            return () => clearInterval(interval);
        }, []);

    return (
        <main className={`dashboard-admin ${sidebarOuverte ? "" : "sidebar-fermee"}`}>

           
            {/* En-tête */}
            <header className="dashboard-header">

                <h1>Dashboard Administrateur</h1>

                <div className="header-notification">

                    {/* Icône message */}
                    <button
                        className="header-icon-button"
                        onClick={() => setOuvrirNotifications(!ouvrirNotifications)}
                    >
                        <LuMail className="header-icon" size={27} />

                        {total > 0 && (
                            <span className="notification-badge">
                                {total > 99 ? "99+" : total}
                            </span>
                        )}
                    </button>

                    {/* Panneau des notifications */}
                    {ouvrirNotifications && (
                        <div className="notification-dropdown">

                            <div className="notification-dropdown-header">
                                <h3>Notifications</h3>
                                <span>{total} à traiter</span>
                            </div>

                            <div className="notification-dropdown-list">

                                {notifications.filter(
                                    (n) => n.statut === "a_traiter"
                                ).length === 0 ? (

                                    <div className="notification-empty">
                                        <LuBell size={28} />
                                        <p>Aucune notification en attente.</p>
                                    </div>

                                ) : (

                                    notifications
                                        .filter((n) => n.statut === "a_traiter")
                                        .slice(0, 5)
                                        .map((notification) => (

                                            <div
                                                className="notification-dropdown-item"
                                                key={notification.idNotification}
                                            >

                                                <div className="notification-dropdown-icon">
                                                    {notification.typeNotification === "etablissement" ? (
                                                        <LuBuilding2 />
                                                    ) : notification.typeNotification === "signalement" ? (
                                                        <LuTriangleAlert />
                                                    ) : (
                                                        <LuBell />
                                                    )}
                                                </div>

                                                <div className="notification-dropdown-content">
                                                    <strong>
                                                        {notification.typeNotification === "etablissement"
                                                            ? "Nouvel établissement"
                                                            : notification.typeNotification === "signalement"
                                                            ? "Nouveau signalement"
                                                            : "Nouvelle notification"}
                                                    </strong>

                                                    <p>{notification.message}</p>

                                                    <small>
                                                        {new Date(
                                                            notification.dateCreation
                                                        ).toLocaleString("fr-FR")}
                                                    </small>
                                                </div>

                                            </div>
                                        ))
                                )}

                            </div>

                            <button
                                className="notification-see-all"
                                onClick={() => {
                                    setOuvrirNotifications(false);
                                    // Nous ajouterons ici la navigation
                                    // vers les demandes à traiter.
                                }}
                            >
                                Voir toutes les notifications
                            </button>
                        </div>
                    )}

                </div>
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