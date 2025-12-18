import express from "express";
import customerModel from "../../models/Customer/Customer.js";
import rideModel from "../../models/Rides/Ride.js";
import riderModel from "../../models/Rider/Rider.js";
import distance from "../../utils/osrm.js";


const router = express.Router();

router.get("/user-profile", async (req,res)=>{
    try {
        let user = await customerModel.findOne({_id:req.user.id},{fullName: 1,email: 1,phone: 1,_id: 0,address: 1,isActive: 1,})
        if (!user)return res.status(400).json({ msg: "Access denied" });
        res.status(200).json(user);
    } catch (error) {
        console.log(error);
        res.status(500).json({msg:error})
    }
})

router.put("/updatecustomer", async (req, res) => {
  try {
    let user = await customerModel.findOne({ _id: req.user.id }, { _id: 1 });
    if (!user)
      return res.status(400).json({ msg: "user not found" });
    let updatedData = req.body;
    await customerModel.updateOne(
      { _id: req.user.id },
      {
        $set: updatedData,
      }
    );
    res.status(200).json({ msg: "Account updated successfully!" });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ msg: error.message });
  }
});

router.delete("/deletecustomer", async (req, res) => {
  try {
    let user = await customerModel.findOne({ _id: req.user.id }, { _id: 1 });
    if (!user)
      return res.status(400).json({ msg: "user not found" });
    await customerModel.updateOne(
      { _id: req.user.id },
      { $set: { isActive: false } }
    );
    res
      .status(200)
      .json({ msg: "Your account was deleted successfully. Farewell!" });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ msg: error });
  }
});

router.post("/book-ride",async (req,res)=>{
    try {
        let user = await customerModel.findOne({ _id: req.user.id }, { _id: 1 });
    if (!user)
      return res.status(400).json({ msg: "user not found" });
    let {from,to,vehicleType,paymentMethod} = req.body
    let data = await distance(from,to)
    let riderAvail = await riderModel.findOne({isOnline:true},{_id:1})
    if(!riderAvail) return res.status(400).json({msg:"Please try again later no riders available"})
    let fare = 12 // fare per km
    let ridepayload = {
      customerId:req.user.id,
      riderId:riderAvail._id,
      rideDetails:{
        from,
        to,
        distance:data.distance_km,
        rideDuration:data.duration_min,
        vehicleType,
        amount:(data.distance_km * fare).toFixed(1),
        paymentMethod,
      }
    }
    await rideModel.insertOne(ridepayload)
    res.status(200).json({msg:`you ride is confirmed with fare of ₹${(data.distance_km * fare).toFixed(1)}/-, ride distance is ${data.distance_km}km and duration of ride is ${data.duration_min}min`})
    console.log(data);
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ msg: error });
    }
})

router.get("/prevorders",async (req,res)=>{
  try {
    let customer = await customerModel.findOne({ _id: req.user.id }, { _id: 1 });
    if (!customer) return res.status(400).json({ msg: "user not found" });
    let orders = await saleModel.find({userId:req.user.id,"riderDetails.riderStatus":"finished"})
    res.status(200).json({orders})
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: error });
  }
})

export default router;
