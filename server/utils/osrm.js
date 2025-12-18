import axios from "axios";
import mapModel from "../models/Map/Map.js";

async function distance(from, to) {
    try {
        let source = await mapModel.findOne({areaName:from})
        let dest = await mapModel.findOne({areaName:to})

        const url = `https://router.project-osrm.org/route/v1/driving/${source.lon},${source.lat};${dest.lon},${dest.lat}?overview=false`;

        const res = await axios.get(url);
        const route = res.data.routes[0];

         let data =  {
            distance_km: +(route.distance / 1000).toFixed(2),
            duration_min: +(route.duration / 60).toFixed(1)
        }
        return data;
    } catch (error) {
        console.log(error);
    }
}

export default distance;
