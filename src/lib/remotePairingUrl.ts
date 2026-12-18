export function phoneControllerOrigin(origin: string, lanIp: string | undefined) {
  const url=new URL(origin);
  const parts=lanIp?.split(".").map(Number);
  const privateIp=parts?.length===4&&parts.every(part=>Number.isInteger(part)&&part>=0&&part<=255)&&
    (parts[0]===10||(parts[0]===192&&parts[1]===168)||(parts[0]===172&&parts[1]>=16&&parts[1]<=31));
  if(["localhost","127.0.0.1","0.0.0.0","[::1]"].includes(url.hostname)&&privateIp)url.hostname=lanIp!;
  return url.origin;
}
export function phoneControllerUrl(origin: string, lanIp: string | undefined, roomId: string) {
  if(!/^\d{6}$/.test(roomId))throw new Error("Invalid pairing code");
  const url=new URL("/remote",phoneControllerOrigin(origin,lanIp));
  url.searchParams.set("room",roomId);
  return url.href;
}
export function pairingUrlMatchesRoom(address: string, roomId: string | null) {
  try{const url=new URL(address);return (url.protocol==="http:"||url.protocol==="https:")&&url.pathname==="/remote"&&url.searchParams.get("room")===roomId&&/^\d{6}$/.test(roomId||"");}
  catch{return false;}
}
