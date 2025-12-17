import 'dotenv/config'
import connectDB from "./db/index.js";
import { app } from './app.js';

// dotenv.config({
//   path:"./.env"
// })

connectDB()
.then( ()=>{
  app.on("error",(error)=>{
    console.log("ERROR:",error);
    throw error
  })  
  app.listen(process.env.PORT || 8000,()=>{
    console.log(`o Server is listening at port : ${process.env.PORT}`);
  })
})
.catch((error)=>{
console.log("MONGO db connection filed !!!",error);
})