import '../../styles/rubriqueAccuueil.css'
import { useNavigate } from "react-router-dom";
import {
    LuHeart,
    LuLayers,
    LuBriefcaseBusiness,
    LuSchool,
    LuMegaphone
} from "react-icons/lu";

function AccueilUser() {

    const navigate = useNavigate();

    const accesRapides = [
        {
            titre: "Explorer les secteurs",
            description: "Découvre les différents domaines d'activité.",
            Icone: LuLayers,
            chemin: "/Secteur"
        },
        {
            titre: "Découvrir les métiers",
            description: "Explore les métiers et leurs missions.",
            Icone: LuBriefcaseBusiness,
            chemin: "/Secteur"
        },
        {
            titre: "Établissements",
            description: "Découvre les établissements de formation.",
            Icone: LuSchool,
            chemin: "/Etablissement"
        },
        {
            titre: "Annonces et concours",
            description: "Consulte les dernières opportunités.",
            Icone: LuMegaphone,
            chemin: "/Annonce"
        }
    ];

    return (
        <div className="accueil-user">

            {/* Résumé */}
            <section className="resume-user">

                <div className="resume-card">
                    <LuHeart size={25} />
                    <div>
                        <h3>Mes favoris</h3>
                        <p>Retrouve tes éléments enregistrés.</p>
                    </div>
                </div>

            </section>

            {/* Accès rapides */}
            <section className="acces-rapides">

                <h2>Que souhaites-tu découvrir ?</h2>

                <div className="acces-rapides-grid">

                    {accesRapides.map(({ titre, description, Icone, chemin }) => (
                        <button
                            key={titre}
                            type="button"
                            className="acces-card"
                            onClick={() => navigate(chemin)}
                        >
                            <Icone size={28} />

                            <h3>{titre}</h3>

                            <p>{description}</p>
                        </button>
                    ))}

                </div>

            </section>

        </div>
    );
}

export default AccueilUser;
