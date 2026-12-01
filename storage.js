'use strict';
window.AulaStore=(()=>{
 const key='fundamentos.estatico.v1';
 function fresh(){return {version:1,courseId:'fundamentos-2026',name:'',carne:'',group:'',created:Date.now(),updated:Date.now(),done:[],responses:{},attempts:[]}}
 function read(){try{const s=JSON.parse(localStorage.getItem(key));return s&&s.courseId==='fundamentos-2026'?s:fresh()}catch{return fresh()}}
 function save(s){s.updated=Date.now();try{localStorage.setItem(key,JSON.stringify(s))}catch{throw Error('No se pudo guardar. Descargue su informe PDF y revise el espacio o los permisos del navegador.')}}
 let connection;
 function database(){return connection||(connection=new Promise((res,rej)=>{if(!window.indexedDB)return rej(Error('Este navegador no permite guardar documentos.'));const r=indexedDB.open('aula-fundamentos-documentos',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))}
 async function file(action,key,value){const db=await database();return new Promise((res,rej)=>{const t=db.transaction('files',action==='get'?'readonly':'readwrite');const r=action==='get'?t.objectStore('files').get(key):t.objectStore('files').put(value,key);t.oncomplete=()=>res(r.result);t.onerror=()=>rej(t.error)})}
 return {read,save,file};
})();
