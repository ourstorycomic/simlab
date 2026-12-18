import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import os from "node:os";

export const ROOM_IDLE_TTL = 2 * 60 * 60 * 1000;
export interface RoomRegistration { roomId: string; createdAt: number; lastActive: number; }
export interface RoomRegistry { read(): RoomRegistration[]; write(rooms: RoomRegistration[]): void; }
export function roomRegistryFilename(root=process.cwd(),serverless=Boolean(process.env.VERCEL)){
  return serverless?path.join(os.tmpdir(),"simlab","remote-rooms.json"):path.join(root,"scratch","remote-rooms.json");
}

/** Persist only pairing registrations. Camera data, motion, actions and phone sessions never go to disk. */
export function fileRoomRegistry(filename: string, now: () => number = Date.now): RoomRegistry {
  const valid = (value: any): value is RoomRegistration => value && typeof value.roomId==="string" && /^\d{6}$/.test(value.roomId) &&
    Number.isFinite(value.createdAt) && Number.isFinite(value.lastActive) &&
    value.createdAt >= 0 && value.createdAt <= value.lastActive && value.lastActive <= now() + 3000 && now() - value.lastActive < ROOM_IDLE_TTL;
  const read = ():RoomRegistration[] => {
    try {
      if (!existsSync(filename)) return [];
      const data = JSON.parse(readFileSync(filename,"utf8"));
      return Array.isArray(data.rooms) ? data.rooms.filter(valid).map(({roomId,createdAt,lastActive}:RoomRegistration)=>({roomId,createdAt,lastActive})) : [];
    } catch { return []; }
  };
  return { read, write(rooms) {
    const merged = new Map<string,RoomRegistration>(read().map(room=>[room.roomId,room] as const));
    for(const room of rooms) if(valid(room)) {
      const previous=merged.get(room.roomId);
      merged.set(room.roomId,{roomId:room.roomId,createdAt:room.createdAt,lastActive:Math.max(room.lastActive,previous?.lastActive||0)});
    }
    mkdirSync(path.dirname(filename),{recursive:true});
    const temporary=`${filename}.${process.pid}.tmp`;
    writeFileSync(temporary,JSON.stringify({version:1,rooms:Array.from(merged.values())}),{mode:0o600});
    renameSync(temporary,filename);
  }};
}
