import express from "express";
import dotenv from "dotenv";
import "./utils/dbConnect.js"
import authMiddleware from "./middleware/auth.js";
import customerRoute from "./controllers/public/customer.js"
import adminRoute from "./controllers/public/admin.js";
import adminpvtRoute from "./controllers/private/admin.js"
import riderRoute from "./controllers/public/rider.js";
import riderpvtRoute from "./controllers/private/rider.js";
import customerpvtRoute from "./controllers/private/customer.js"
dotenv.config();

const port = process.env.PORT 
const app = express();
app.use(express.json())

app.get("/",(req,res)=>{
    try {
        res.status(200).json({msg:"Welcome"})
    } catch (error) {
        console.log(error);
        res.status(500).json({msg:error})
    }
})

app.use("/admin",adminRoute)
app.use("/rider",riderRoute)
app.use("/customer",customerRoute)
app.use(authMiddleware)
app.use("/riderpvt",riderpvtRoute)
app.use("/adminpvt",adminpvtRoute)
app.use("/customerpvt",customerpvtRoute)

app.listen(port,()=>console.log(`Server is running at http://localhost:${port}`))