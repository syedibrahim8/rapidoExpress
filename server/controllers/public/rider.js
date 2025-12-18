import express from "express";
import riderModel from "../../models/Rider/Rider.js";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import jwt from "jsonwebtoken"
import mail from "../../utils/mailer.js";
import sendSms from "../../utils/sms.js";
dotenv.config()
const port = process.env.PORT;
const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    let { riderName, email, password, phone, gender, age, vehicleType, liscence } = req.body;
    let rider = await riderModel.findOne({ $or: [{ email }, { phone }] });
    if (rider)
      return res
        .status(400)
        .json({ msg: "Account already exist with this info" });
    password = await bcrypt.hash(password, 10);
    const eToken = Math.random().toString(36).slice(2, 10);
    const pToken = Math.random().toString(36).slice(2, 10);
    const eLink = `http://localhost:${port}/rider/verify-email/${eToken}`;
    const pLink = `http://localhost:${port}/rider/verify-phone/${pToken}`;
    const dbPayload = {
      riderName,
      email,
      password, 
      phone, 
      gender, 
      age,
      vehicle:{
        type:vehicleType,
        liscence,
      },
      verifyToken: {
        emailToken: eToken,
        phoneToken: pToken,
      },
    };
    await riderModel.insertOne(dbPayload);
    // await mail(
    //   email,
    //   `Hello ${riderName}! Welcome to rapido, drop customers and earn money`,
    //   `Your account is successfully registered with us please verify your email with given link ${eLink}`
    // );
    // await sendSms(
    //   phone,
    //   `Welcome ${riderName}!\nPlease verify your mobile linked to rapido account ${pLink}`
    // );
    res.status(201).json({
      msg: "Account created successfully, verify your email and phone to continue",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: error });
  }
});

router.get("/verify-email/:emailToken", async (req, res) => {
  try {
    let eToken = req.params.emailToken;
    if (!eToken) return res.status(400).json({ msg: "Invalid Token" });
    await riderModel.updateOne(
      { "verifyToken.emailToken": eToken },
      { $set: { "isVerified.email": true, "verifyToken.emailToken": null } },
      { new: true }
    );
    res.status(200).json({ msg: "Email address is now verified" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: error });
  }
});

router.get("/verify-phone/:phoneToken", async (req, res) => {
  try {
    let pToken = req.params.phoneToken;
    let rider = await riderModel.findOne({
      "verifyToken.phoneToken": pToken,
    });
    if (!rider) return res.status(400).json({ msg: "Invalid rider or link" });
    await riderModel.updateOne(
      { "verifyToken.phoneToken": pToken },
      { $set: { "isVerified.phone": true, "verifyToken.phoneToken": null } },
      { new: true }
    );
    res.status(200).json({ msg: "Your mobile number is now verified" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: error });
  }
});

router.post("/login", async (req, res) => {
  try {
    let { email, password } = req.body;
    let rider = await riderModel.findOne({email});
    if (!rider|| rider.isActive == false)
      return res
        .status(400)
        .json({ msg: "User not found, Access denied" });

    if (!rider.isVerified.email && !rider.isVerified.phone)
      return res
        .status(400)
        .json({ msg: "Account is not verified. Verify it first" });

    let pass = await bcrypt.compare(password, rider.password);
    if (!pass) return res.status(400).json({ msg: "Invalid Credentials" });

    let payload = {
      id: rider._id
    };

    const token = jwt.sign(payload, process.env.SEC_KEY, { expiresIn: "1d" });
    await riderModel.updateOne({email},{$set:{isOnline:true}})
    res.status(200).json({ msg: "Login successfull", token });
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: error });
  }
});

router.post("/forgot-password",async (req,res)=>{
  try {
    let {email} = req.body
    let rider = await riderModel.findOne({email,isActive:false})
    if(!rider||rider.isActive == false){
        return res.status(400).json({msg:"User not found, Access denied!"})
    }
    let tempPassword = Math.random().toString(36).slice(2,10)
    let otp = Math.floor(Math.random()*(99999-1000)+1000)
    let pass = await bcrypt.hash(tempPassword,10)
    await riderModel.updateOne({email},{$set:{password:pass,otp}},{new:true})
    await mail(rider.email,
        `Update Password of your rapido account`,
        `Hey ${rider.fullName}! we got a request for changing account password \nHere is the OTP:${otp} and link http://localhost:${port}/rider/change-password to change your password or you can either login with\nTemporary Password ${tempPassword} and update it later `)
    res.status(200).json({msg:"email sent to change password"})
  } catch (error) {
    console.log(error);
    res.status(500).json({msg:error})      
  }
})

router.post("/change-password",async(req,res)=>{
  try {
    let {email,otp,password} = req.body;
    let rider = await riderModel.findOne({$and:[{email},{otp}]})
    if(!rider) return res.status(400).json({msg:"Invalid OTP or User"}) 
    let pass = await bcrypt.hash(password, 10);
    await riderModel.updateOne({otp},{$set:{password:pass},$unset:{otp:""}},{new:true})
    res.status(200).json({msg:"Password changed"})
  } catch (error) {
    console.log(error);
    res.status(500).json({msg:error})     
  }
})

export default router;
