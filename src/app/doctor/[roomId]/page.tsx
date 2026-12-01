import DoctorRoomClient from './DoctorRoomClient';

export function generateStaticParams() {
  return [{ roomId: '1' }, { roomId: '2' }, { roomId: '3' }];
}

export default function DoctorRoomPage() {
  return <DoctorRoomClient />;
}
