import { labChemicals, type Chemical } from "./chemicals";

const normalize = (text: string) => text.toLowerCase().normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d")
  .replace(/[₀-₉]/g, c => String("₀₁₂₃₄₅₆₇₈₉".indexOf(c)))
  .replace(/[^a-z0-9()\s]/g, " ").replace(/\s+/g, " ").trim();
const numbers: Record<string,string> = {khong:"0",mot:"1",hai:"2",ba:"3",bon:"4",tu:"4",nam:"5",sau:"6",bay:"7",tam:"8",chin:"9"};
const compactFormula = (text: string) => text.split(" ").map(t => numbers[t] ?? t).join("");
const aliases: Record<string,string[]> = {
  cu:["dong kim loai","kim loai dong","copper"], fe:["sat kim loai","kim loai sat","iron"],
  cuso4:["dong sunfat","dong sulfat","dong sulfate","dong hai sunfat","cu so bon","cu so 4","xanh dong"],
  water:["nuoc","nuoc cat"], hcl:["axit clohidric","axit clohydric","a xit clohidric"],
  naoh:["natri hidroxit","natri hydroxit","xút"], nacl:["muoi an","natri clorua"],
};
export type ChemicalVoiceCommand =
  | { type: "none" }
  | { type: "select"; chemical: Chemical }
  | { type: "unknown"; query: string }
  | { type: "ambiguous"; candidates: Chemical[] };

/** Execute only an explicit reagent request with an exact name/formula/alias.
 * Questions, negations and multi-reagent requests never guess or trigger pours. */
export function resolveChemicalVoiceCommand(text: string): ChemicalVoiceCommand {
  const clean=normalize(text);
  if (/\b(khong lay|dung lay|chua lay|vi sao|tai sao|la gi|nguy hiem|phan ung|the nao|de lam gi|hoi|giai thich|biet)\b/.test(clean)) return {type:"none"};
  const match=clean.match(/^(?:(?:co oi|co mai|co|ban|hay)\s+)?(?:lay|chon|mang|dat|doi sang|them|cho)(?:\s+(?:cho|giup))?(?:\s+(?:toi|em|minh))?\s+(.+)$/);
  if(!match)return {type:"none"};
  let query=match[1];
  for(let i=0;i<5;i++)query=query.replace(/\s+(?:(?:ra|len)\s+ban(?:\s+thi nghiem)?|giup\s+(?:toi|em|minh)|voi|nhe|nha)$/,"").trim();
  if(!query || query.length>100 || /\b(va|roi|tron|rot)\b/.test(query))return {type:"unknown",query};
  const find=(query:string)=>labChemicals.filter(chemical=>{
    const formula=compactFormula(query);
    const name=normalize(chemical.name), withoutValence=name.replace(/\([ivx]+\)/g,"").replace(/\s+/g," ").trim();
    return formula===normalize(chemical.formula).replace(/\s/g,"") || query===name || query===withoutValence || aliases[chemical.id]?.some(alias=>normalize(alias)===query);
  });
  let candidates=find(query);
  if(!candidates.length){query=query.replace(/^(?:chat|hoa chat|lo|binh|mot it)\s+/,"");candidates=find(query);}
  if(candidates.length===1)return {type:"select",chemical:candidates[0]};
  if(candidates.length>1)return {type:"ambiguous",candidates};
  return {type:"unknown",query};
}
