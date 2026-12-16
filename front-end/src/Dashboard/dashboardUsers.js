import { useNavigate } from "react-router-dom";
import { useState } from "react"
import logo from "../images/logoB.jpeg"
import { LuHouse, LuUserRound, LuHeart, LuChevronRight, LuMenu } from 'react-icons/lu';
import AccueilUser from "./rubriqueUser/AccueilUser";
import ProfilUtilisateur from "./rubriqueUser/profilUser"
import "../styles/dashboardUser.css"




function DashboardUser() {

    const navigate = useNavigate();
    const [sidebarOuverte, setSidebarOuverte] = useState(true);
    const [rubriqueActive, setRubriqueActive] = useState("Accueils")

    const rubriques = [
        { id : "Accueils", titre : " Accueil", Icone : LuHouse },
        { id : "ProfilUtilisateur", titre : " Mon profil", Icone : LuUserRound },
        { id : "FavoriUser", titre : " Mes favoris", Icone : LuHeart },
    ]

    const rubriqueChoisie = rubriques.find(
        rubrique => rubrique.id === rubriqueActive
    )

    const handleDeconnexion = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    return (
        <main className={`dashboard-admin ${sidebarOuverte ? "" : "sidebar-fermee"}`}>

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

            <section className="bienvenue-user">
                <h2>Bienvenue sur OriSEN !</h2>
                <p>
                    Explore les métiers, découvre les formations
                    et construis ton projet d'orientation.
                </p>
            </section>

            {/* Zone centrale */}
            <section className="dashboard-main-content">
                <div className="dashboard-card">
                    <h1> {rubriqueChoisie?.titre} </h1>
                    
                    { rubriqueActive === "Accueils" && <AccueilUser/>}
                    { rubriqueActive === "ProfilUtilisateur" && <ProfilUtilisateur/>}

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




export default DashboardUser