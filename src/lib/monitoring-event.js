const errorTypes=new Set(['Error','EvalError','RangeError','ReferenceError','SyntaxError','TypeError','URIError','AggregateError']);

export function sanitizeErrorEvent(event, origin, assetDirectory = '/assets/'){
 const values=(event.exception?.values??[]).filter(value=>errorTypes.has(value.type)).map(value=>{
  const frames=(value.stacktrace?.frames??[]).flatMap(frame=>{
   if(typeof frame.filename!=='string') return [];
   try{
    const file=new URL(frame.filename,origin);
    if(file.origin!==origin||!file.pathname.startsWith(assetDirectory)||!(/^[A-Za-z0-9_-]+\.js$/).test(file.pathname.slice(assetDirectory.length))) return [];
    return [{filename:file.origin+file.pathname,lineno:frame.lineno,colno:frame.colno,in_app:true}];
   }catch{return [];}
  });
  return {type:value.type,value:'Uncaught browser error',stacktrace:{frames}};
 }).filter(value=>value.stacktrace.frames.length);
 if(!values.length) return null;
 return {event_id:event.event_id,timestamp:event.timestamp,platform:'javascript',level:'error',release:event.release,environment:event.environment,exception:{values}};
}
