import { TeacherRoom } from "@/components/codecast/teacher-room"

export default async function Page({ params }: { params: Promise<{ room: string }> }) {
  const { room } = await params
  return <TeacherRoom room={room.toUpperCase()} />
}
