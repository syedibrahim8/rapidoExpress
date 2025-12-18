/*

const areas = [
  { name: "Hitech City", lat: 17.4483, lon: 78.3816 },
  { name: "Gachibowli", lat: 17.4401, lon: 78.3498 },
  { name: "Banjara Hills", lat: 17.4123, lon: 78.4294 },
  { name: "Secunderabad", lat: 17.4399, lon: 78.4983 },
  { name: "Kukatpally", lat: 17.4931, lon: 78.3996 },
  { name: "Jubilee Hills", lat: 17.4325, lon: 78.4070 },
  { name: "Madhapur", lat: 17.4486, lon: 78.3910 },
  { name: "Ameerpet", lat: 17.4375, lon: 78.4483 },
  { name: "Begumpet", lat: 17.4448, lon: 78.4677 },
  { name: "Kondapur", lat: 17.4643, lon: 78.3634 },
  { name: "Tolichowki", lat: 17.3990, lon: 78.4125 },
  { name: "Miyapur", lat: 17.4933, lon: 78.3565 },
  { name: "Manikonda", lat: 17.4039, lon: 78.3870 },
  { name: "LB Nagar", lat: 17.3458, lon: 78.5576 },
  { name: "Charminar", lat: 17.3616, lon: 78.4747 },
  { name: "Dilsukhnagar", lat: 17.3685, lon: 78.5256 },
  { name: "Sanathnagar", lat: 17.4557, lon: 78.4350 },
  { name: "Nampally", lat: 17.3950, lon: 78.4676 },
  { name: "Kachiguda", lat: 17.3864, lon: 78.4930 },
  { name: "Shamshabad", lat: 17.2530, lon: 78.3960 }
];


*/

import mongoose from "mongoose";

const mapSchema = new mongoose.Schema({
    areaName:{
        type:String,
        trim:true,
        require:true,
        unique:true
    },
    lat:{
        type:Number,
        require:true,
        unique:true
    },
    lon:{
        type:Number,
        require:true,
        unique:true
    }
})

const mapModel = mongoose.model("map",mapSchema)

export default mapModel