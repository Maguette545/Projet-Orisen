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




function DashboardUser() {

    const navigate = useNavigate();
    const {user, deconnexion} = useAuth()
    const [sidebarOuverte, setSidebarOuverte] = useState(true);
    const [rubriqueActive, setRubriqueActive] = useState("Accueils")

    const [nom, setNom] = useState(user?.nom || "")
    const [prenom, setPrenom] = useState(user?.prenom || "")

    const rubriques = [
        { id : "Accueils", titre : " Accueil", Icone : LuHouse },
        { id : "ProfilUtilisateur", titre : " Mon profil", Icone : LuUserRound },
        { id : "FavoriUser", titre : " Mes favoris", Icone : LuHeart },
        { id : "securiteUser", titre : " Changer le mot de passe", Icone : LuLockKeyhole },
    ]

    const rubriqueChoisie = rubriques.find(
        rubrique => rubrique.id === rubriqueActive
    )

    const handleDeconnexion = () => {
        deconnexion()
        navigate("/");
    };


    return (
        <main className={`dashboard-user ${sidebarOuverte ? "" : "sidebar-fermee"}`}>

            {/* Barre latérale */}
            <aside className="sidebar-user">

                <div className="dashboard-user-logo">
                    <img src={logo} alt="Logo OriSEN" />
                </div>

                <nav className="sidebar-user-items">
                    {rubriques.map(({id, titre, Icone}) => (
                        <button
                            key={id}
                            type="button"
                            className={`sidebar-user-item ${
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
                    className="logout-user-button"
                    onClick={handleDeconnexion}
                >
                    Déconnexion
                </button>
                    </div>
            </aside>

            <div className="dashboard-user-zone">
            <header className="bienvenue-user-header">
                <div>
                    <h2>Bienvenue,  {user?.prenom} {user?.nom} </h2>
                <p>
                    Explore les métiers, découvre les formations
                    et construis ton projet d'orientation.
                </p>
                </div>
                
            <div className='dashboard-user-retour'>    
                <Link className='dashboard-user-logout' to="/">
                <LuHouse size={22}/>
                <span>Retour à l'espace publique</span>
                </Link>
            </div>
            </header>

            {/* Zone centrale */}
            <section className="dashboard-user-content">
                <div className="dashboard-user-card">
                    <h1> {rubriqueChoisie?.titre} </h1>
                    
                    { rubriqueActive === "Accueils" && <AccueilUser/>}
                    { rubriqueActive === "ProfilUtilisateur" && <ProfilUtilisateur/>}
                    { rubriqueActive === "securiteUser" && <SecuriteUtilisateur/>}
                    { rubriqueActive === "FavoriUser" && <FavoriUser/>}


                </div>
            </section>

            </div>
            
            <button
                    className="toggle-user-sidebar"
                    onClick={() => setSidebarOuverte(!sidebarOuverte)}
                    aria-label="Afficher ou masquer le menu"
                >
                    {sidebarOuverte ? <LuChevronRight size={23} /> : <LuMenu size={23} />}
            </button>

        </main>
    );
}




export default DashboardUser