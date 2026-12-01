/* Generación local de un PDF real. No imprime HTML ni utiliza servicios externos. */
window.AulaReport=(()=>{
 async function create(s,course,grade,fileLoader){
  const {PDFDocument,StandardFonts,rgb}=PDFLib,doc=await PDFDocument.create();
  doc.setTitle('Informe - Propedéutico Matemática - '+s.carne);doc.setAuthor(s.name);doc.setSubject('Informe de actividades de Fundamentos Matemáticos');
  const regular=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold);
  const green=rgb(.0,.43,.28),ink=rgb(.16,.15,.2),muted=rgb(.43,.43,.48),light=rgb(.94,.96,.95),white=rgb(1,1,1);
  const W=595.28,H=841.89,M=44,BOTTOM=53,width=W-M*2,generated=new Set(),warnings=[];
  let page,y;
  const map={'ℝ':'R','ℕ':'N','ℤ':'Z','ℚ':'Q','∑':'suma','∝':' proporcional a ','→':' -> ','≤':'<=','≥':'>=','≠':'!=','√':'raiz ','−':'-','✓':'[completado]','○':'[pendiente]','✧':'*','\u00a0':' '};
  function safe(value){let out='';for(const ch of String(value??'').normalize('NFC')){if(ch==='\n'||ch==='\r'||ch==='\t'){out+=ch==='\t'?' ':ch;continue}if(map[ch]){out+=map[ch];continue}try{regular.encodeText(ch);out+=ch}catch{out+=' [U+'+ch.codePointAt(0).toString(16).toUpperCase()+'] '}}return out.replace(/\r\n?/g,'\n')}
  function newPage(first=false){page=doc.addPage([W,H]);generated.add(page);y=H-53;if(!first){page.drawText('UVG Altiplano | Facultad de Ingeniería',{x:M,y:H-31,size:9,font:regular,color:muted});page.drawLine({start:{x:M,y:H-40},end:{x:W-M,y:H-40},thickness:.5,color:light});y=H-66}}
  function ensure(h){if(!page||y-h<BOTTOM)newPage()}
  function compact(value){return safe(value).split('\n').map(line=>line.replace(/[ \t\f\v]+/g,' ').trim()).filter(Boolean).join('\n')}
  function lines(text,size=10,max=width,font=regular){const result=[];for(const para of compact(text).split('\n')){if(!para)continue;let line='';for(const word of para.split(/\s+/)){if(!word)continue;if(font.widthOfTextAtSize(word,size)>max){if(line){result.push(line);line=''}let chunk='';for(const ch of word){if(font.widthOfTextAtSize(chunk+ch,size)>max){result.push(chunk);chunk=''}chunk+=ch}line=chunk;continue}const next=line?line+' '+word:word;if(font.widthOfTextAtSize(next,size)>max){result.push(line);line=word}else line=next}if(line)result.push(line)}return result}
  function text(t,{size=10,font=regular,color=ink,indent=0,gap=5,keepAfter=0}={}){const wrapped=lines(t,size,width-indent,font);for(let i=0;i<wrapped.length;i++){ensure(size*1.4+(i===wrapped.length-1?keepAfter:0));page.drawText(wrapped[i],{x:M+indent,y,size,font,color});y-=size*1.4}if(wrapped.length)y-=gap}
  function heading(t){const h=lines(t,13,width,bold).length*13*1.4;ensure(7+h+7+28);y-=7;text(t,{size:13,font:bold,color:green,gap:7})}
  function plain(html){return String(html||'').replace(/\r?\n/g,' ').replace(/<ol\b[^>]*>([\s\S]*?)<\/ol>/gi,(_m,body)=>{let n=0;return '\n'+body.replace(/<li\b[^>]*>/gi,()=> '\n'+(++n)+'. ')+'\n'}).replace(/<li\b[^>]*>/gi,'\n- ').replace(/<img\b[^>]*alt="([^"]*)"[^>]*>/gi,' [Imagen: $1] ').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(?:p|div|li|h[1-6]|tr)>/gi,'\n').replace(/<\/(?:td|th)>/gi,' | ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&#(\d+);/g,(_m,n)=>Number(n)<=0x10ffff?String.fromCodePoint(Number(n)):'').split('\n').map(line=>line.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n')}
  function tableRow(left,right,header=false){const leftWidth=357,rowLines=lines(left,9,leftWidth-20,header?bold:regular),rightLines=lines(right,9,width-leftWidth-18,header?bold:regular),h=Math.max(rowLines.length,rightLines.length)*13+16;ensure(h);page.drawRectangle({x:M,y:y-h+5,width,height:h,color:header?green:light});const color=header?white:ink;rowLines.forEach((ln,i)=>page.drawText(ln,{x:M+9,y:y-9-i*13,size:9,font:header?bold:regular,color}));rightLines.forEach((ln,i)=>page.drawText(ln,{x:M+leftWidth+8,y:y-9-i*13,size:9,font:header?bold:regular,color}));y-=h+3}
  newPage(true);
  if(window.AULA_LOGOS){const uvg=await doc.embedPng(AULA_LOGOS.uvg),eng=await doc.embedPng(AULA_LOGOS.ingenieria);page.drawImage(uvg,{x:15,y:H-153,width:145,height:145});page.drawImage(eng,{x:W-M-66,y:H-117,width:66,height:66})}
  page.drawText('INFORME DEL CURSO',{x:164,y:H-70,size:17,font:bold,color:green});page.drawText('Fundamentos Matemáticos',{x:164,y:H-92,size:12,font:regular,color:ink});page.drawText('Propedéutico de Matemática',{x:164,y:H-110,size:10,font:regular,color:muted});
  page.drawLine({start:{x:M,y:H-139},end:{x:W-M,y:H-139},thickness:1.2,color:green});y=H-163;
  const complete=Object.keys(course.content).every(id=>s.done.includes(id));
  text('Estudiante: '+s.name,{font:bold,size:11});text('Número de carné: '+s.carne,{size:11});text('Grupo o sección: '+(s.group||'No indicado'));text('Fecha de generación: '+new Date().toLocaleString('es-GT',{timeZone:'America/Guatemala'})+' (Guatemala)',{color:muted,size:9});
  heading(complete?'Recorrido completado':'Informe parcial del recorrido');
  text('Avance: '+s.done.length+' de '+Object.keys(course.content).length+' actividades.');text('Calificación acumulada: '+grade.final+'/100. Las actividades sin calificación se computan como cero. Las tareas abiertas y la evaluación presencial requieren revisión docente.');
  if(complete){text('Envíe este informe PDF a jeus@uvg.edu.gt.',{font:bold,color:green});text('Asunto: Propedéutico Matemática - '+s.carne,{font:bold});text('Adjunte el PDF a su correo. La generación de este documento no envía mensajes ni confirma citas.',{size:9,color:muted})}
  if(complete){const final=Object.values(course.content).find(c=>c.inPerson);const reply=final&&s.responses[final.id];const availability=reply?.dates?.length===3?reply.dates.map((d,i)=>{const [y,m,day]=d.split('-');return 'Opción '+(i+1)+': '+day+'/'+m+'/'+y+' - de 10:00 a 12:00 horas.'}).join('\n')+'\nHorario: 10:00 a 12:00 horas (hora de Guatemala).\nDudas: '+(reply.doubts?.trim()||'Ninguna indicada.'):reply?.text;if(availability){heading('Disponibilidad para la evaluación final presencial');text(availability);text('La fecha requiere confirmación de la docente.',{size:9,color:muted})}}
  heading('Competencias y resultados');
  for(const g of grade.groups)text(g.title+' ('+g.weight+'%): '+g.earned+' de '+g.possible+' puntos.');
  tableRow('Actividad','Resultado',true);
  for(const c of Object.values(course.content).filter(c=>['quiz','assignment'].includes(c.kind))){const score=grade.scores[c.id];tableRow(c.title,score!=null?score+' / '+c.points_possible:s.responses[c.id]?.submitted?'Revisión docente pendiente':'Pendiente')}
  heading('Avance por módulo');for(const m of course.modules)text(m.title+': '+m.items.filter(id=>s.done.includes(id)).length+'/'+m.items.length+' actividades.',{size:10});
  heading('Reflexiones y actividades aplicadas');
  const order=course.modules.flatMap(m=>m.items);
  const responses=Object.entries(s.responses).sort(([a],[b])=>order.indexOf(a)-order.indexOf(b)).filter(([id,r])=>course.content[id]&&!course.content[id].inPerson&&(r.submitted||r.text));
  if(!responses.length)text('Todavía no hay respuestas registradas.');
  for(const[id,r]of responses){heading(course.content[id].title);if(!r.submitted)text('Borrador pendiente de completar.',{size:9,color:muted});text(r.text||'Sin comentario escrito.');if(r.filename)text('Evidencia adjunta: '+r.filename,{size:9,font:bold});if(r.score!=null)text('Revisión docente: '+r.score+'/'+course.content[id].points_possible+'. '+(r.feedback||''),{size:9})}
  heading('Respuestas registradas en los cuestionarios');
  for(const a of [...s.attempts].sort((a,b)=>order.indexOf(a.cid)-order.indexOf(b.cid))){const c=course.content[a.cid];if(!c||c.kind!=='quiz')continue;heading(c.title);text(a.finished?'Resultado: '+a.score+'/'+c.points_possible:'Intento en curso.',{font:bold});for(let i=0;i<c.questions.length;i++){const q=c.questions[i],chosen=q.answers.find(o=>o.id===a.answers[q.id]);if(chosen){text('Pregunta '+(i+1)+': '+plain(q.html),{size:9,font:bold,keepAfter:25});text('Respuesta seleccionada: '+plain(chosen.html),{size:9,indent:10})}}}
  const evidence=responses.filter(([id,r])=>r.filekey);
  if(evidence.length)heading('Evidencias adjuntas');
  for(const[id,r]of evidence){
   let blob;try{blob=await fileLoader('get',r.filekey)}catch(e){warnings.push('No se pudo recuperar '+r.filename+': '+e.message);continue}
   if(!blob){warnings.push('No se encontró la evidencia '+r.filename+'. Vuelva a adjuntarla en la actividad correspondiente.');continue}
   const bytes=new Uint8Array(await blob.arrayBuffer()),filename=String(r.filename||'evidencia').replace(/[\\/\u0000-\u001f]/g,'_');
   try{await doc.attach(bytes,filename,{mimeType:r.mime||blob.type||'application/octet-stream',description:course.content[id].title})}catch(e){warnings.push('No se pudo incorporar el archivo original '+filename+'.')}
   if((r.mime||blob.type)==='application/pdf'||/\.pdf$/i.test(filename)){
    try{const src=await PDFDocument.load(bytes);const copied=await doc.copyPages(src,src.getPageIndices());heading('Anexo: '+course.content[id].title);text('Archivo: '+filename);text('Las siguientes '+copied.length+' página(s) corresponden a la evidencia entregada.');for(const p of copied)doc.addPage(p);page=null;y=BOTTOM}
    catch(e){text('Archivo: '+filename+'. Se incluye como archivo adjunto dentro del PDF. No fue posible mostrar sus páginas; ábralo desde los adjuntos del visor.',{size:9});warnings.push('La evidencia '+filename+' está como archivo adjunto; no se pudieron insertar sus páginas.')}
   }else if(['image/png','image/jpeg'].includes(r.mime||blob.type)||/\.(png|jpe?g)$/i.test(filename)){
    try{const image=(r.mime||blob.type)==='image/png'||/\.png$/i.test(filename)?await doc.embedPng(bytes):await doc.embedJpg(bytes);newPage();heading('Anexo: '+course.content[id].title);text(filename,{size:9});const fit=image.scaleToFit(width,y-BOTTOM-15);page.drawImage(image,{x:M+(width-fit.width)/2,y:y-fit.height,width:fit.width,height:fit.height});y-=fit.height+12}
    catch(e){warnings.push('La imagen '+filename+' está como adjunto; no se pudo mostrar dentro del informe.')}
   }
  }
  if(warnings.length){heading('Avisos sobre las evidencias');warnings.forEach(w=>text(w,{size:10}));text('Revise estos avisos antes de enviar el informe.',{font:bold,color:green})}
  const pages=doc.getPages();pages.forEach((p,i)=>{if(generated.has(p))p.drawText('UVG Altiplano | Carné '+safe(s.carne)+' | Página '+(i+1)+' de '+pages.length,{x:M,y:27,size:8,font:regular,color:muted})});
  return {bytes:await doc.save(),warnings};
 }
 return {create};
})();
