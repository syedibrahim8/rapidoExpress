import express from "express";
import adminModel from "../../models/Admin/Admin.js";
import mapModel from "../../models/Admin/Admin.js"
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import sendSms from "../../utils/sms.js"
import mail from "../../utils/mailer.js";
import bcrypt from "bcrypt";
dotenv.config();
const port = process.env.PORT;
const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    let { fullName, email, password, phone, gender, age, address } = req.body;
    let admin = await adminModel.findOne({ $or: [{ email }, { phone }] });
    if (admin)
      return res
        .status(400)
        .json({ msg: "Account already exist with this info" });
    password = await bcrypt.hash(password, 10);
    const eToken = Math.random().toString(36).slice(2, 10);
    const pToken = Math.random().toString(36).slice(2, 10);
    const eLink = `http://localhost:${port}/admin/verify-email/${eToken}`;
    const pLink = `http://localhost:${port}/admin/verify-phone/${pToken}`;
    const dbPayload = {
      fullName,
      email,
      password,
      phone,
      gender,
      age,
      address,
      verifyToken: {
        emailToken: eToken,
        phoneToken: pToken,
      },
    };
    await adminModel.insertOne(dbPayload);
    await mail(
      email,
      `Hello ${fullName}! Welcome to rapido`,
      `Your account is successfully registered with us please verify your email with given link ${eLink}`
    );
    // await sendSms(
    //   phone,
    //   `Welcome ${fullName}!\nPlease verify your mobile linked to swiggy account ${pLink}`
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
    await adminModel.updateOne(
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
    let admin = await adminModel.findOne({
      "verifyToken.phoneToken": pToken,
    });
    if (!admin) return res.status(400).json({ msg: "Invalid admin or link" });
    await adminModel.updateOne(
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
    let admin = await adminModel.findOne({email});
    if (!admin || admin.isActive == false)
      return res
        .status(400)
        .json({ msg: "admin not found, Access denied" });

    if (!admin.isVerified.email && !admin.isVerified.phone)
      return res
        .status(400)
        .json({ msg: "Account is not verified. Verify it first" });

    let pass = await bcrypt.compare(password, admin.password);
    if (!pass) return res.status(400).json({ msg: "Invalid Credentials" });

    let payload = {
      id: admin._id
    };

    const token = jwt.sign(payload, process.env.SEC_KEY, { expiresIn: "1d" });
    res.status(200).json({ msg: "Login successfull", token });
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: error });
  }
});

router.post("/forgot-password",async (req,res)=>{
  try {
    let {email} = req.body
    let admin = await adminModel.findOne({email})
    if(!admin || admin.isActive == false){
        return res.status(400).json({msg:"admin not found, Access denied!"})
    }
    let tempPassword = Math.random().toString(36).slice(2,10)
    console.log(tempPassword);
    let otp = Math.floor(Math.random()*(99999-1000)+1000)
    console.log(otp);
    let pass = await bcrypt.hash(tempPassword,10)
    await adminModel.updateOne({email},{$set:{password:pass,otp}},{new:true})
    await mail(admin.email,
        `Update Password of your rapido account`,
        `Hey ${admin.fullName}! we got a request for changing account password \nHere is the OTP:${otp} and link http://localhost:${port}/admin/change-password to change your password or you can either login with\nTemporary Password ${tempPassword} and update it later `)
    res.status(200).json({msg:"email sent to change password"})
    } catch (error) {
    console.log(error);
    res.status(500).json({msg:error})      
    }
})

router.post("/change-password",async(req,res)=>{
  try {
    let {email,otp,password} = req.body;
    let admin = await adminModel.findOne({$and:[{email},{otp}]})
    if(!admin) return res.status(400).json({msg:"Invalid OTP or admin"}) 
    let pass = await bcrypt.hash(password, 10);
    await adminModel.updateOne({otp},{$set:{password:pass},$unset:{otp:""}},{new:true})
    res.status(200).json({msg:"Password changed"})
  } catch (error) {
    console.log(error);
    res.status(500).json({msg:error})     
  }
})

export default router;