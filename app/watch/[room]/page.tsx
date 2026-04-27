import { ViewerRoom } from "@/components/codecast/viewer-room"

export default async function Page({ params }: { params: Promise<{ room: string }> }) {
  const { room } = await params
  return <ViewerRoom room={room.toUpperCase()} />
}
