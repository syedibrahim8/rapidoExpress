import express from "express";
import mapModel from "../../models/Map/Map.js";
import adminModel from "../../models/Admin/Admin.js";


const router = express.Router();

router.post("/addmap",async(req,res)=>{
    try {
    let admin = await adminModel.findOne({_id:req.user.id})
    if(!admin) return res.status(400).json({msg:"Access denied"})
    let mapData = req.body
    await mapModel.insertOne(mapData)
    res.status(201).json({msg:"Map added successfully"})
    } catch (error) {
    console.log(error);
    res.status(500).json({msg:error}) 
    }
})

export default router