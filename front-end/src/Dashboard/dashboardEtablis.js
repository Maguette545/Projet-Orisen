
import {Link, useNavigate } from "react-router-dom";
import { useState } from "react"
import { useAuth } from "../context/AuthContext";
import logo from "../images/logoB.jpeg"
import { LuHouse, LuUserRound, LuHeart, LuChevronRight, LuMenu, LuLockKeyhole } from 'react-icons/lu';
import AccueilUser from "./rubriqueUser/AccueilUser";
import ProfilUtilisateur from "./rubriqueUser/profilUser"
import SecuriteUtilisateur from "./rubriqueUser/changerMotDePasse";
import FavoriUser from "./rubriqueUser/favoriUser";
import "../styles/dashboardUser.css"




function DashboardEtablis() {

    const navigate = useNavigate();
    const {user, deconnexion} = useAuth()
    const [sidebarOuverte, setSidebarOuverte] = useState(true);
    const [rubriqueActive, setRubriqueActive] = useState("Accueils")


    const [nom, setNom] = useState(user?.nom || "")
    const [email, setEmail] = useState(user?.email || "")
    const [telephone, setTelephone] = useState(user?.telephone || "")


    const rubriques = [
        { id : "Accueils", titre : " Accueil", Icone : LuHouse },
        { id : "ProfilEtablissement", titre : " Mon Etablissement", Icone : LuUserRound },
        { id : "Formations", titre : " Mes formations", Icone : LuHeart },
        { id : "Annonces", titre : " Mes Annonces", Icone : LuHeart },
        { id : "securiteEtablis", titre : " Changer le mot de passe", Icone : LuLockKeyhole },
    ]

    const rubriqueChoisie = rubriques.find(
        rubrique => rubrique.id === rubriqueActive
    )

    const handleDeconnexion = () => {
        deconnexion()
        navigate("/");
    };


    return (
        <main className={`dashboard-etablis ${sidebarOuverte ? "" : "sidebar-fermee"}`}>

            {/* Barre latérale */}
            <aside className="sidebar-etablis">

                <div className="dashboard-etablis-logo">
                    <img src={logo} alt="Logo OriSEN" />
                </div>

                <nav className="sidebar-etablis-items">
                    {rubriques.map(({id, titre, Icone}) => (
                        <button
                            key={id}
                            type="button"
                            className={`sidebar-etablis-item ${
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
                    <div className='orisen-deconnecte'>
                <button
                    className="logout-etablis-button"
                    onClick={handleDeconnexion}
                >
                    Déconnexion
                </button>
                    </div>
            </aside>

            <div className="dashboard-etablis-zone">
            <header className="bienvenue-etablis-header">
                <div>
                    <h2>Bienvenue, {user?.nom} </h2>
                <p>
                    Explore les métiers, découvre les formations
                    et construis ton projet d'orientation.
                </p>
                </div>
                
            <div className='dashboard-etablis-retour'>    
                <Link className='dashboard-etablis-logout' to="/">
                <LuHouse size={22}/>
                <span>Retour à l'espace publique</span>
                </Link>
            </div>
            </header>

            {/* Zone centrale */}
            <section className="dashboard-etablis-content">
                <div className="dashboard-etablis-card">
                    <h1> {rubriqueChoisie?.titre} </h1>
                    
                    { rubriqueActive === "Accueils" && <AccueilUser/>}
                    { rubriqueActive === "ProfilEtablissemnt" && <ProfilUtilisateur/>}
                    { rubriqueActive === "securiteEtablis" && <SecuriteUtilisateur/>}
                    { rubriqueActive === "Formations" && <FavoriUser/>}
                    { rubriqueActive === "Annonces" && <FavoriUser/>}

                </div>
            </section>

            </div>
            
            <button
                    className="toggle-etablis-sidebar"
                    onClick={() => setSidebarOuverte(!sidebarOuverte)}
                    aria-label="Afficher ou masquer le menu"
                >
                    {sidebarOuverte ? <LuChevronRight size={23} /> : <LuMenu size={23} />}
            </button>

        </main>
    );
}




export default DashboardEtablis