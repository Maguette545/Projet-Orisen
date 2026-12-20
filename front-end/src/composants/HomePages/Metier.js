import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { LuChevronDown, LuChevronUp } from "react-icons/lu";
import "../../styles/metier.css";

function Metier() {

    const { idMetier } = useParams();

    const [metier, setMetier] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState("");
    const [sectionOuverte, setSectionOuverte] = useState(null);

    useEffect(() => {

        const recupereMetier = async () => {

            setChargement(true);
            setErreur("");

            try {

                const token = localStorage.getItem("token");

                const config = {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                };

                const response = await axios.get(
                    `http://localhost:8080/api/metier-id/${idMetier}`,
                    config
                );

                setMetier(response.data.metier);

            } catch (error) {

                console.error(error);
                setErreur("Erreur : Impossible d'afficher ce métier");

            } finally {

                setChargement(false);
            }
        };

        recupereMetier();

    }, [idMetier]);

    // Gestion des accordéons
    const gererSection = (section) => {

        setSectionOuverte(
            sectionOuverte === section ? null : section
        );
    };

    // Transformation du texte en liste
    const transformerEnListe = (texte) => {

        if (!texte) return [];

        return texte
            .split(/\r?\n/)
            .map((element) => element.trim())
            .filter((element) => element !== "");
    };

    // Rubriques du métier
    const rubriques = metier ? [
        {
            id: "mission",
            titre: "Missions principales",
            contenu: metier.mission
        },
        {
            id: "formation",
            titre: "Formations",
            contenu: metier.formation
        },
        {
            id: "competence",
            titre: "Compétences requises",
            contenu: metier.competence
        },
        {
            id: "debouche",
            titre: "Débouchés professionnels",
            contenu: metier.debouche
        }
    ] : [];

    return (

        <div className="metier-page">

            <h3>Détail du métier</h3>

            {chargement ? (

                <p>Chargement du métier...</p>

            ) : erreur ? (

                <p>{erreur}</p>

            ) : metier ? (

                <div className="metier-card">

                    <section className="metier-titre">
                        <h2>{metier.nom}</h2>
                    </section>

                    <section className="metier-section">
                        <h3>Description</h3>
                        <p>{metier.description}</p>
                    </section>

                    {rubriques.map((rubrique) => (

                        <section
                            key={rubrique.id}
                            className="metier-accordeon"
                        >

                            <button
                                type="button"
                                className="metier-accordeon-titre"
                                onClick={() => gererSection(rubrique.id)}
                                aria-expanded={
                                    sectionOuverte === rubrique.id
                                }
                            >

                                <span>{rubrique.titre}</span>

                                {sectionOuverte === rubrique.id ? (
                                    <LuChevronUp size={22} />
                                ) : (
                                    <LuChevronDown size={22} />
                                )}

                            </button>

                            {sectionOuverte === rubrique.id && (

                                <div className="metier-accordeon-contenu">

                                    {transformerEnListe(rubrique.contenu).length > 0 ? (

                                        <ul>

                                            {transformerEnListe(rubrique.contenu)
                                                .map((element, index) => (

                                                    <li key={index}>
                                                        {element}
                                                    </li>

                                            ))}

                                        </ul>

                                    ) : (

                                        <p>Aucune information disponible.</p>

                                    )}

                                </div>

                            )}

                        </section>

                    ))}

                </div>

            ) : (

                <p>Métier introuvable</p>

            )}

        </div>
    );
}

export default Metier;