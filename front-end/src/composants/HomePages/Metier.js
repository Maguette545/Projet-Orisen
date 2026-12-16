import React, { useState, useEffect } from "react";
import {useParams} from "react-router-dom"
import axios from "axios";
import "../../styles/metier.css"



function Metier() {
    
    const {idMetier} = useParams()

    const [metier, setMetier] = useState(null)
    const [chargement, setChargement] = useState(true)
    const [erreur, setErreur] = useState("")


useEffect(() =>{
    const recupereMetier = async () =>{
        setChargement(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")

            const config = {
                    headers:{
                        Authorization:`Bearer ${token}`
                    }
                } 
            const response = await axios.get(`http://localhost:8080/api/metier-id/${idMetier}`,
                config )
           setMetier(response.data.metier)
            
        } catch (error) {
            console.error(error);
            setErreur("Erreur: Impossible d'afficher ce metier")            
        }
        finally{
            setChargement(false)
        }
    }
    recupereMetier()
}, [idMetier])

    return(
       
        <div className=" metier-page">
            <h3> Détail du métier </h3>
           { chargement ? (
            <p> Chargement des Metiers </p>
           ) : erreur ? (
            <p> {erreur} </p>
           ) : metier ? (

            <div className="metier-card" >
                <section className="metier-titre">
                    <h2> {metier.nom} </h2>
                </section>
                       
                <section className="metier-section">
                    <h3> Description </h3>
                    <p> {metier.description} </p>
                </section>
                       
                <section className="metier-section">
                    <h3> Missions Principales </h3>
                    <p> {metier.mission} </p>   
                </section>
                    
                <section className="metier-section">
                    <h3> Formations </h3>
                    <p> {metier.formation} </p>
                </section>
                       
                <section className="metier-section">
                    <h3> Compétences requises </h3>
                    <p> {metier.competence} </p>   
                </section>
                    
                <section className="metier-section">
                    <h3> Débouchés professionnels </h3>
                    <p> {metier.debouche} </p>   
                </section>  

            </div>
       
             ) : ( <p>Métier introuvable</p> ) }
        </div>
    )
}

export default Metier;    
