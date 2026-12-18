import { NextResponse } from "next/server";
import { remoteRoomManager } from "@/lib/remoteRoomManager";
import { phoneTestSession } from "@/lib/phoneTestSession";
import { phoneControllerOrigin,phoneControllerUrl } from "@/lib/remotePairingUrl";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const roomId = url.searchParams.get("roomId");

  const lanIp = remoteRoomManager.getLanIpAddress();
  const controllerOrigin=new URL(phoneControllerOrigin(req.url,lanIp));
  const prepared = phoneTestSession();
  const phoneTest = prepared && remoteRoomManager.getRoom(prepared.roomId) ? prepared : null;

  if (roomId) {
    const room = remoteRoomManager.getRoom(roomId);
    if (!room) {
      return NextResponse.json(
        { error: "Phòng không tồn tại" },
        { status: 404 },
      );
    }
    return NextResponse.json({
      room,
      lanIp,
      lanUrl: phoneControllerUrl(req.url,lanIp,roomId),
      phoneTestUrl: phoneTest?.roomId === roomId ? phoneTest.url : undefined,
    });
  }

  return NextResponse.json({
    lanIp,
    lanPort: Number(controllerOrigin.port||(controllerOrigin.protocol==="https:"?443:80)),
    baseUrl: controllerOrigin.origin,
    phoneTest,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { action, roomId, deviceName, sessionId } = body;

    const lanIp = remoteRoomManager.getLanIpAddress();

    if (action === "join" && roomId) {
      const room = remoteRoomManager.getRoom(roomId);
      if (!room) {
        return NextResponse.json(
          {
            error:
              "Mã phòng không hợp lệ hoặc đã hết hạn. Vui lòng kiểm tra lại!",
          },
          { status: 404 },
        );
      }
      remoteRoomManager.connectPhone(roomId, deviceName, sessionId);
      return NextResponse.json({
        success: true,
        room: remoteRoomManager.getRoom(roomId),
      });
    }

    // Mặc định: Tạo phòng mới cho Laptop
    const newRoom = remoteRoomManager.createRoom();
    return NextResponse.json({
      success: true,
      room: newRoom,
      lanIp,
      lanUrl: phoneControllerUrl(req.url,lanIp,newRoom.roomId),
    });
  } catch (e: any) {
    console.error("[remote-room] Pairing request failed",e);
    return NextResponse.json({ error: "Máy chủ chưa thể tạo kết nối. Vui lòng thử lại.",code:"PAIRING_UNAVAILABLE" }, { status: 500 });
  }
}
