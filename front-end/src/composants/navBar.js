import { useState, useEffect } from 'react'
import axios  from 'axios'
import { useAuth } from '../context/AuthContext'
import '../styles/navBar.css'
import logo from "../images/logoB.jpeg"
import {Search} from 'lucide-react'
import { LuUserRound } from 'react-icons/lu'
import {NavLink, Link, useNavigate} from 'react-router-dom'





function Navbar() {
    const navigate = useNavigate()

    const {user, deconnexion} = useAuth()
    console.log("Utilisateur dans Navbar :", user);
    console.log("Utilisateur dans localStorage :", localStorage.getItem("user"));
console.log("Utilisateur dans le contexte :", user);

    const [motRecherche, setMotRecherche] = useState("");
    const [suggestionsMetiers, setSuggestionsMetiers] = useState([]);
    const [suggestionsSecteurs, setSuggestionsSecteurs] = useState([]);
    const [chargementRecherche, setChargementRecherche] = useState(false);

     const handleDeconnexion = () => {
        deconnexion()
        navigate("/");
    };
    // POUR LA REDIRECTION DES DIFFERENT UTILISATEURS
    const allerAuDashboard = () => {
    if (!user) return;

    if (user.role === "admin") {
        navigate("/dashboardAdmin");
    } 
    else if (user.role === "etablissement") {
        navigate("/dashboardEtablis");
    } 
    else if (user.role === "utilisateur") {
        navigate("/dashboardUsers");
    }
};


    //RECHERCHER UN SECTEUR OU UN METIER
  useEffect(() => {
    let annule = false;

    const rechercher = async () => {
        const mot = motRecherche.trim();

        if (mot.length < 2) {
            setSuggestionsMetiers([]);
            setSuggestionsSecteurs([]);
            setChargementRecherche(false);
            return;
        }

        try {
            setChargementRecherche(true);

            const motEncode = encodeURIComponent(mot);

            const [reponseMetiers, reponseSecteurs] = await Promise.all([
                axios.get(`http://localhost:8080/api/metiers/${motEncode}`),
                axios.get(`http://localhost:8080/api/secteurRecherche/${motEncode}`)
            ]);

            if (!annule) {
                setSuggestionsMetiers(reponseMetiers.data.mot || []);
                setSuggestionsSecteurs(reponseSecteurs.data.secteurs || []);
            }

        } catch (error) {
            if (!annule) {
                console.error("Erreur lors de la recherche :", error);
                setSuggestionsMetiers([]);
                setSuggestionsSecteurs([]);
            }
        } finally {
            if (!annule) {
                setChargementRecherche(false);
            }
        }
    };

    const delai = setTimeout(rechercher, 350);

    return () => {
        annule = true;
        clearTimeout(delai);
    };

}, [motRecherche]);

    return(
    <>
    <header className='orisen-header'>
        <div className='orisen-topbar'>
            <div className='orisen-brand'>
                <img src={logo} alt='logo' ></img>
                <h1>OriSEN</h1>
            </div>
            {/* PARTIE DE LA RECHERCHE */}
            <div className="orisen-search-container">

    <div className="orisen-search">
        <Search size={22} />

        <input
            type="text"
            placeholder="Rechercher un métier, une formation"
            value={motRecherche}
            onChange={(e) => setMotRecherche(e.target.value)}
        />
    </div>

    {motRecherche.trim().length >= 2 && (
        <div className="suggestions-recherche">

            {chargementRecherche ? (
                <p>Recherche en cours...</p>
            ) : (
                <>
                    {suggestionsSecteurs.length > 0 && (
                        <div>
                            <h4>Secteurs</h4>

                            {suggestionsSecteurs.map((secteur) => (
                                <Link
                                    key={secteur.idSecteur}
                                    to="/Secteur"
                                    onClick={() => setMotRecherche("")}
                                    className="suggestion-item"
                                >
                                    {secteur.nom}
                                    <span>Secteur</span>
                                </Link>
                            ))}
                        </div>
                    )}

                    {suggestionsMetiers.length > 0 && (
                        <div>
                            <h4>Métiers</h4>

                            {suggestionsMetiers.map((metier) => (
                                <Link
                                    key={metier.idMetier}
                                    to={`/Metier/${metier.idMetier}`}
                                    onClick={() => setMotRecherche("")}
                                    className="suggestion-item"
                                >
                                    {metier.nom}
                                    <span>Métier</span>
                                </Link>
                            ))}
                        </div>
                    )}

                    {suggestionsSecteurs.length === 0 &&
                     suggestionsMetiers.length === 0 && (
                        <p>Aucun résultat trouvé.</p>
                    )}
                </>
            )}

        </div>
    )}

        </div>
        {!user &&(
            <div className='orisen-auth'>
                <Link className='orisen-signup' to="/signUp">S'inscrire</Link>
            
                <Link className='orisen-login' to="/login">Se Connecter</Link>
            </div>
        )}
         {user &&(
            
            <div className='orisen-deconnecte'>
                <button
                    className="logout-user-button"
                    onClick={handleDeconnexion}
                >
                    Déconnexion
                </button>
            </div>
        )}
        </div>
   
         
        <nav className='orisen-navigation'>
            <NavLink to="/" end>Accueil</NavLink>
            <NavLink to="/Secteur">Secteurs & Métiers</NavLink>
            <NavLink to="/Annonce">Anonces & Concours</NavLink>
            <NavLink to="/Etablissement">Etablissements</NavLink>
           {user && (
            <button
                type="button"
                onClick={allerAuDashboard}
                className="orisen-user-icon"
            >
                <LuUserRound size={29} />
            </button>
        )}
        </nav>
        
       
    </header>
       
    </>    
    )
}


export default Navbar