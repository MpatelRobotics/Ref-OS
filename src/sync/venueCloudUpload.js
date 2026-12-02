// Upload a stable server snapshot. Receipts and conflict checks live in the database,
// so reloading this page or using another admin device cannot create duplicate records.
export function venueUploadRecords(data,eventId){
  if(data?.eventId!==eventId || data?.format!=='refos-venue-export' || data?.formatVersion!==1)throw Error('A current export from this event’s venue server is required.');
  if(data.thisDevice?.pendingChanges?.length || data.thisDevice?.rejectedChanges?.length)throw Error('Resolve this device’s pending or rejected venue changes before uploading.');
  return [['violation','violations'],['field_log','fieldLog'],['roster','roster']].flatMap(([kind,key])=>(data[key]||[]).map(row=>({kind,recordId:row.id,deleted:!!row.deleted,data:row.data})));
}

export async function uploadVenueSnapshot({eventId,data,rpc,uploadPhoto,onProgress=()=>{}}){
  const records=venueUploadRecords(data,eventId);
  const report={uploaded:0,unchanged:0,skipped:0,issues:[],total:records.length};
  for(const [index,record] of records.entries()){
    try{
      const invoke=async(preview,paths=null)=>{
        const {data:result,error}=await rpc('upload_venue_record',{p_event:eventId,p_record:record,p_photo_paths:paths,p_preview:preview});
        if(error)throw error;
        return result;
      };
      let result=await invoke(true);
      if(result.status==='ready'){
        const photos=record.deleted?[]:record.data?.venue_photos||[];
        const paths=[];
        for(const photo of photos)paths.push(await uploadPhoto(record.recordId,photo));
        result=await invoke(false,paths);
      }
      if(['uploaded','unchanged','skipped'].includes(result?.status))report[result.status]++;
      else report.issues.push({kind:record.kind,id:record.recordId,message:result?.message||'Upload could not be confirmed.'});
    }catch(error){report.issues.push({kind:record.kind,id:record.recordId,message:error?.message||'Upload failed. Retry when connected.'});}
    onProgress(index+1,records.length);
  }
  return report;
}
