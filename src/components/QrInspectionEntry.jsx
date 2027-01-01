import React from 'react';
import QrRobotInspection from './QrRobotInspection.jsx';
export default function QrInspectionEntry(){
 const eventId=new URLSearchParams(window.location.search).get('event')||'';
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(eventId))return <main className="p-6">Open inspection from an event's Robots tab or event QR code.</main>;
 return <QrRobotInspection eventId={eventId.toLowerCase()} onBack={()=>{window.location.href=`/?event=${encodeURIComponent(eventId)}`;}}/>;
}
