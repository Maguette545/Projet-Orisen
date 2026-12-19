import React, { useState, useEffect } from "react";
import axios from "axios";
import {Link} from "react-router-dom"
import "../../styles/secteur.css"
import { LuHeart } from "react-icons/lu";
import {Monitor, Stethoscope} from "lucide-react"


function Secteur() {
    const [faviris, setFavoris] = useState([])
    const [secteurs, setSecteurs] = useState([])
    const [secteurOuvert, setSecteurOuvert] = useState(null)
    const [metiers, setMetier] = useState([])
    const [chargement, setChargement] = useState(true)
    const [erreur, setErreur] = useState("")

    const [idUtilisateur, setIdUtilisateur] = useState("")
    const [idMetier, setIdMetier] = useState("")
    const [idSecteur, setIdSecteur] = useState("")
    const [idEtablissement, setIdEtablissement] = useState("")

//CREATION DES FAVORIS
const donneesFavoris = {idSecteur, idMetier, idEtablissement}
const CreerFavoris = async () =>{
        setChargement(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")
            console.log("recupere token;", token);
            if (!token) {
                alert("Veuillez vous connecter pour ajouter un favori.")
                return
            }
            
            const response = await axios.post(`http://localhost:8080/api/newFavori`,
                donneesFavoris,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            setFavoris(response.data.favori)
        } catch (error) {
            setErreur("Erreur : Favori non ajouter")
        } finally{
            setChargement(false)
        }
    }

    //SUPPESSION DES FAVORIS
    const supprimerFavoris = async () =>{
        setChargement(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")
            const response = await axios.delete(`http://localhost:8080/api/delete-favori`,
                {
                    data: donneesFavoris,
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            setFavoris(response.data.favori)
        } catch (error) {
            setErreur("Erreur : Favori non supprimer")
        } finally{
            setChargement(false)
        }
    }
    //POUR LES SECTEURS
    const estFavoriSecteur = (idSecteur) =>{
        return faviris.some(
            (favori) => Number(favori.idSecteur) === (idMetier)
        )
    }
    const gererFavoriSecteur = (secteur) =>{
        if (estFavoriSecteur(secteur.idSecteur)) {
            supprimerFavoris({
                idSecteur: secteur.idSecteur
            })
        } else {
             CreerFavoris({
                idSecteur: secteur.idSecteur
            })
        }
    }

    //POUR LES METIERS
    const estFavoriMetier = (idMetier) =>{
        return faviris.some(
            (favori) => Number(favori.idMetier) === (idMetier)
        )
    }
    const gererFavoriMetier = (metier) =>{
        if (estFavoriMetier(metier.idMetier)) {
            supprimerFavoris({
                idMetier: metier.idMetier
            })
        } else {
             CreerFavoris({
                idMetier: metier.idMetier
            })
        }
    }

useEffect(() =>{
    const recupereSecteur = async () =>{
        setChargement(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")

            const config = {
                    headers:{
                        Authorization:`Bearer ${token}`
                    }
                } 

            const [responseSecteur, responseMetier] = await Promise.all([
                 axios.get(`http://localhost:8080/api/Secteurs`, config ),
                 axios.get(`http://localhost:8080/api/Metiers`, config )
            ])
                
            setSecteurs(responseSecteur.data.secteur)
             setMetier(responseMetier.data.metier)
        } catch (error) {
            console.error(error);
            setErreur("Erreur: Impossible d'afficher tout les secteurs")            
        }
        finally{
            setChargement(false)
        }
    }
    recupereSecteur()
}, [])

const obtenirIcone = (nomSecteur) =>{
    switch (nomSecteur.toLowerCase()) {
        case "Informatique":
            return <Monitor size={30} color="#0891B2" />
        case "Santé":
            return <Stethoscope size={30} color="#DB2777" />;
    
        default:
            break;
    }
}

    return(
        <div className=" secteur-page">
            <h3> Secteurs</h3>
           { chargement ? (
            <p> Chargement des Secteurs </p>
           ) : erreur ? (
            <p> {erreur} </p>
           ) : secteurs.length === 0 ? (
            <p>Aucun Secteur disponible pour le moment</p>
           ) : (
              
            <div className="secteur-container"> 
                { secteurs.map((secteur) =>{
                    const metierDuSecteur = metiers.filter(
                        (metier) => Number(metier.idSecteur) === Number(secteur.idSecteur)
                )
                
                const estOuvert = secteurOuvert === secteur.idSecteur

            return(
            <div className="secteur-card" key={secteur.idSecteur} >

                {/* information du secteur */}
            <div className="secteur-entete"
                onClick={() => 
                    setSecteurOuvert(estOuvert ? null : secteur.idSecteur)
                }
            > 
                 <div className="secteur-icone">
                   {obtenirIcone(secteur.nom)}
                </div>   
                <div className="secteur-content">
                    <h2> {secteur.nom} </h2>
                    <p> {secteur.description} </p>
                    <span> 
                        {metierDuSecteur.length}
                        {metierDuSecteur.length > 1 ? " métiers" : " métier"}
                    </span>
                </div>

                {/* gestion du favori */}
                <div className="secteur-favori">
                    <button
                    type="button"
                    className={`button-favori ${estFavoriSecteur(secteur.idSecteur) ? "Actif": ""}`}
                    onClick={(e) =>{
                        e.stopPropagation() 
                        gererFavoriSecteur(secteur)
                    }}
                     >
                        <
                         LuHeart size={20}
                         fill={estFavoriSecteur(secteur.idSecteur) ? "currentColor": "nono"}
                        />
                    </button>
                </div>

                <span>
                    {estOuvert ? "▲" : "▼"}
                </span>
            </div>
            
            {/* information du metier */}
            {estOuvert && (
                <div className="secteur-liste-metier">

                    {metierDuSecteur.length === 0 ?(
                        <p> Aucun métier associé pour le moment </p>
                    ) : (
                    metierDuSecteur.map((metier) => (
                    <Link to={`/Metier/${metier.idMetier}`}
                          key={metier.idMetier}
                          className="metier-lien"
                    >
                        <div className="metier-card">
                            <h2> {metier.nom} </h2>
                            <p> {metier.description} </p>
                         {/* gestion du favori */}
                            <div className="secteur-favori">
                                <button
                                type="button"
                                className={`button-favori ${estFavoriMetier(metier.idMetier) ? "Actif": ""}`}
                                onClick={(e) =>{
                                    e.stopPropagation() 
                                    gererFavoriSecteur(metier)
                                }}
                                >
                                    <
                                    LuHeart size={23}
                                    fill={estFavoriSecteur(metier.idMetier) ? "currentColor": "nono"}
                                    />
                                </button>
                            </div>
                        </div>
                       
                    </Link>
                     ))
                    )}
                </div>
            )}
            </div>
                )
                    } )}

            </div>

           ) }
        </div>
    )
}

export default Secteur;