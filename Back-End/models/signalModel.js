const express = require('express')
const db = require('../config/connection')

const createSignal =async (signalement) =>{
    const [result] = await db.query(`INSERT INTO signalement (email, description) 
        VALUES(?, ?)`, [
        signalement.email,
        signalement.description
    ])

    return result
}

/*const findSignalById = async (idSignalement) =>{
    const [result]= await db.query(`SELECT * FROM signalement WHERE idSignalement = ?` [idSignalement])
    return result[0]
} */

const getAllSignal = async () =>{
    const [result] = await db.query(`SELECT * FROM signalement`);
    return result;
}

const deleteSignal = async (idSignalement) =>{
    const [result] = await db.query(`DELETE FROM signalement WHERE idSignalement = ?`, [idSignalement]);
    return result
}


module.exports = {createSignal, getAllSignal, deleteSignal}