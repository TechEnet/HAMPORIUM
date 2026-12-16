import { useEffect, useState } from "react";
import api from "../api/api.js";
let pending;
export function usePublicOccasions(enabled = true) {
  const [state,setState] = useState({occasions:[],loading:true,error:""});
  useEffect(()=>{
    if (!enabled) return;
    let active=true;
    setState(s=>({...s,loading:true,error:""}));
    if (!pending) pending=api.get("/marketing-studio/public/occasions").then(({data})=>Array.isArray(data?.occasions)?data.occasions:[]).finally(()=>{pending=null;});
    pending.then(occasions=>{if(active)setState({occasions,loading:false,error:""});},()=>{if(active)setState({occasions:[],loading:false,error:"Unable to load occasions."});});
    return ()=>{active=false;};
  },[enabled]);
  return state;
}
export const occasionMatches=(o,q)=>[o.name,o.seoKeyword].some(v=>String(v||"").toLowerCase().includes(q.trim().toLowerCase()));
