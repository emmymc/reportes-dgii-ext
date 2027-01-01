new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;const t=c.closest('table');c.dataset.l=t&&t.tHead?t.tHead.rows[0].cells[i]?.textContent||'':''}}).observe(document,{childList:true,subtree:true});
{
/* ---------- utilidades ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const r2=n=>Math.round((+n||0)*100)/100;
const num=s=>{if(typeof s==='number')return r2(s);const v=parseFloat(String(s??'').replace(/[^0-9.\-]/g,''));return isNaN(v)?0:r2(v)};
const money=n=>{const v=r2(n);return(v<0?'−':'')+'RD$ '+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})};
const m2=n=>r2(n).toFixed(2);
const pad=n=>String(n).padStart(2,'0');
const isoD=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const hoy=()=>isoD(new Date());
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const perTxt=p=>p?MESES[+p.slice(4)-1]+' '+p.slice(0,4):'';
const perDe=f=>f?f.slice(0,4)+f.slice(5,7):'';
const perMas=(p,n)=>{const d=new Date(+p.slice(0,4),+p.slice(4)-1+n,1);return d.getFullYear()+pad(d.getMonth()+1)};
const fDMY=f=>f?f.slice(8,10)+'/'+f.slice(5,7)+'/'+f.slice(0,4):'';
const fEnv=f=>f==='antes'?'antes de usar la app':fDMY(f);
const dig=s=>String(s||'').replace(/\D/g,'');
const tipoIdDe=r=>{const d=dig(r);return d.length===9?1:d.length===11?2:0};
const nuevoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const diasA=f=>{const a=new Date(f+'T12:00:00'),b=new Date(hoy()+'T12:00:00');return Math.round((a-b)/864e5)};
const fmtRNC=r=>{const d=dig(r);return d.length===9?d.slice(0,3)+'-'+d.slice(3,8)+'-'+d.slice(8):d.length===11?d.slice(0,3)+'-'+d.slice(3,10)+'-'+d.slice(10):r||''};

/* ---------- catálogos DGII ---------- */
const TBS=['','Gastos de personal','Gastos por trabajos, suministros y servicios','Arrendamientos','Gastos de activos fijos','Gastos de representación','Otras deducciones admitidas','Gastos financieros','Gastos extraordinarios','Compras y gastos que forman parte del costo de venta','Adquisiciones de activos','Gastos de seguros'];
const FP6=['','Efectivo','Cheque / transferencia / depósito','Tarjeta de crédito o débito','Compra a crédito','Permuta','Nota de crédito','Mixto'];
const RET=['','Alquileres','Honorarios por servicios','Otras rentas','Otras rentas (rentas presuntas)','Intereses a personas jurídicas residentes','Intereses a personas físicas residentes','Retención por proveedores del Estado','Juegos telefónicos','Ganadería de carne bovina'];
const TING=['','Ingresos por operaciones (no financieros)','Ingresos financieros','Ingresos extraordinarios','Ingresos por arrendamientos','Venta de activo depreciable','Otros ingresos'];
const FP7=[['ef','Efectivo'],['ch','Cheque / transferencia / depósito'],['tj','Tarjeta de débito o crédito'],['cr','Venta a crédito'],['bo','Bonos o certificados de regalo'],['pe','Permuta'],['ot','Otras formas de venta']];
const NCFT={'01':'Crédito fiscal','02':'Consumo','03':'Nota de débito','04':'Nota de crédito','11':'Comprobante de compras','12':'Registro único de ingresos','13':'Gastos menores','14':'Regímenes especiales','15':'Gubernamental','16':'Exportaciones','17':'Pagos al exterior'};
const E2B={'31':'01','32':'02','33':'03','34':'04','41':'11','43':'13','44':'14','45':'15','46':'16','47':'17'};
const ncfL=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function ncfInfo(s){const n=ncfL(s);
 if(/^B\d{10}$/.test(n)){const b=n.slice(1,3);return{ok:!!NCFT[b],e:false,pre:n.slice(0,3),base:b}}
 if(/^E\d{12}$/.test(n)){const b=E2B[n.slice(1,3)]||'';return{ok:!!b,e:true,pre:n.slice(0,3),base:b}}
 return{ok:false,e:n.startsWith('E'),pre:n.slice(0,3),base:''}}
const ncfTxt=s=>{const i=ncfInfo(s);return i.ok?i.pre+' · '+NCFT[i.base]:''};
const VENTA_OK=['01','02','03','04','12','14','15','16'];

/* ---------- estado y datos ---------- */
const DEF={razon:'',rnc:'',nombre:'',socio1:'',socio2:'',act:'servicios',tipo:'fisica',reg:'',desde:'',cierre:'12',anticipo:'',perfil:''};
const S={vista:'inicio',per:'',cfg:{...DEF},compras:[],ventas:[],contactos:[],meses:[],secuencias:[],gastos:[],recurrentes:[],carg:{compras:false,ventas:false,contactos:false,meses:false,secuencias:false,gastos:false,recurrentes:false},tabC:'fact',qG:'',todoG:false,sinC:false,sinV:false,tabR:'606',qC:'',qV:'',todoC:false,todoV:false,tabK:'suplidor'};
(()=>{const d=new Date();if(d.getDate()<=20)d.setMonth(d.getMonth()-1,1);S.per=d.getFullYear()+pad(d.getMonth()+1)})();
const COLS=['compras','ventas','contactos','meses','secuencias','gastos','recurrentes'];
let db=null,assets=null,downloads=null,usuario=null;
/* instalar desde el navegador (Chrome, Edge, Android); en iPhone y iPad se explica cómo */
let instalarEv=null;
const instalada=()=>navigator.standalone||matchMedia('(display-mode: standalone)').matches;
const esIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instalarEv=e;if(S.vista==='ajustes')verInstalar()});
window.addEventListener('appinstalled',()=>{instalarEv=null;if(S.vista==='ajustes')render()});
function verInstalar(){
 const c=$('#inst');if(!c||instalada())return;const b=c.querySelector('button'),p=c.querySelector('p');
 c.hidden=false;b.hidden=!instalarEv;
 if(!instalarEv)p.textContent=esIOS()?'En Safari, toca Compartir y elige «Agregar a pantalla de inicio».':'En Chrome o Edge, abre el menú del navegador y elige «Instalar». En Safari para Mac: Archivo › Agregar al Dock.';
}
const listo=()=>COLS.every(c=>S.carg[c]);
const RNC=()=>dig(S.cfg.rnc);
const esPF=()=>S.cfg.tipo!=='empresa';
const rncOk=()=>tipoIdDe(RNC())>0;
const mes=p=>S.meses.find(m=>m.id===p)||{};
/* Sin conexión Firestore guarda en el dispositivo y sube luego: no hay que esperar al servidor */
function enCola(p){return new Promise((ok,no)=>{let fin=false;const t=setTimeout(()=>{fin=true;ok()},navigator.onLine?4000:300);p.then(()=>{clearTimeout(t);ok()},e=>{clearTimeout(t);if(fin)toast('Un cambio no se pudo guardar. Revísalo e inténtalo de nuevo.');no(e)})})}
async function guardar(col,id,data){await enCola(db.collection(col).doc(id).set(data))}
async function borrar(col,id){await enCola(db.collection(col).doc(id).delete())}
async function guardarMes(p,cambios){const v={...mes(p),...cambios};delete v.id;await guardar('meses',p,v)}
const sinId=o=>{const c={...o};delete c.id;return c};

/* ---------- cálculos de compras (606) ---------- */
const totC=c=>r2(num(c.serv)+num(c.bienes));
const adelC=c=>r2(num(c.itbis)-num(c.itbisCosto));
const totFC=c=>r2(totC(c)+num(c.itbis)+num(c.isc)+num(c.otros)+num(c.propina));
function valCompra(c,todas){
 const E=[],W=[],i=ncfInfo(c.ncf),ext=i.base==='17';
 if(!c.fecha)E.push('Falta la fecha del comprobante');
 if(!ncfL(c.ncf))E.push('Falta el NCF');else if(!i.ok)E.push('NCF no válido: debe ser B + 10 dígitos o E + 12 dígitos');
 if(!ext&&!tipoIdDe(c.rnc))E.push('RNC o cédula no válido (9 u 11 dígitos)');
 if(ext&&dig(c.rnc)&&dig(c.rnc)!==RNC())W.push('Pagos al exterior: el 606 usa tu propio RNC; se colocará el tuyo');
 if(!(+c.tbs))E.push('Elige el tipo de gasto');
 if(!(+c.fp))E.push('Elige la forma de pago');
 if(totC(c)<=0)E.push('El monto facturado debe ser mayor que cero');
 if(['03','04'].includes(i.base)&&!ncfL(c.ncfMod))E.push('Las notas de crédito o débito necesitan el NCF que modifican');
 if(ncfL(c.ncfMod)&&!ncfInfo(c.ncfMod).ok)E.push('NCF modificado no válido');
 if(c.fechaPago&&c.fecha&&c.fechaPago<c.fecha)E.push('La fecha de pago es anterior a la del comprobante');
 if((num(c.itbisRet)>0||num(c.isrRet)>0)&&!c.fechaPago)E.push('Si hubo retención, pon la fecha de pago');
 if(num(c.isrRet)>0&&!(+c.tipoRet))E.push('Elige el tipo de retención de ISR');
 if(+c.tipoRet&&!num(c.isrRet))W.push('Tiene tipo de retención pero sin monto');
 if(num(c.itbisRet)>num(c.itbis))E.push('El ITBIS retenido no puede ser mayor que el facturado');
 if(num(c.itbisCosto)>num(c.itbis))E.push('El ITBIS llevado al costo no puede ser mayor que el facturado');
 if(i.base==='02')W.push('Factura de consumo: no sirve para crédito fiscal ni sustenta el gasto. Pide crédito fiscal (B01/E31)');
 if(esPF()&&(num(c.itbisRet)>0||num(c.isrRet)>0))W.push('Una persona física normalmente no es agente de retención, salvo negocio de único dueño: confírmalo antes de reportarla');
 if(!esPF()&&i.base!=='11'&&tipoIdDe(c.rnc)===2&&num(c.serv)>0&&!num(c.isrRet))W.push('Le pagas un servicio a una persona física: normalmente debes retenerle ISR e ITBIS');
 if(!esPF()&&i.base==='11'&&num(c.itbis)>0&&!num(c.itbisRet))W.push('Comprobante de compras: normalmente debes retener el ITBIS');
 if(c.fecha&&c.fecha>hoy())W.push('La fecha está en el futuro');
 const k=dig(c.rnc)+'|'+ncfL(c.ncf);
 if(ncfL(c.ncf)&&(todas||S.compras).some(x=>x.id!==c.id&&dig(x.rnc)+'|'+ncfL(x.ncf)===k))E.push('NCF repetido: ya registraste esta factura de este suplidor');
 return{E,W};
}
/* filas del 606 del período: las del mes + reenvíos por retención pagada en este mes */
function filas606(P){
 const a=S.compras.filter(c=>perDe(c.fecha)===P).map(c=>({c,re:false}));
 const b=S.compras.filter(c=>perDe(c.fecha)&&perDe(c.fecha)<P&&perDe(c.fechaPago)===P&&(num(c.itbisRet)>0||num(c.isrRet)>0)).map(c=>({c,re:true}));
 return a.concat(b).sort((x,y)=>(x.c.fecha||'').localeCompare(y.c.fecha||''));
}
const bl=n=>num(n)?m2(n):'';
const cod=n=>+n?pad(+n):'';
const ymd=f=>f?f.replace(/-/g,''):'';
function linea606({c,re},P){
 const i=ncfInfo(c.ncf),ext=i.base==='17';
 const pagoEnMes=re||(c.fechaPago&&perDe(c.fechaPago)<=P);
 const rnc=ext?RNC():dig(c.rnc),tid=tipoIdDe(rnc);
 return [rnc,tid,cod(c.tbs),ncfL(c.ncf),ncfL(c.ncfMod),ymd(c.fecha),pagoEnMes?ymd(c.fechaPago):'',
  m2(num(c.serv)),m2(num(c.bienes)),m2(totC(c)),m2(num(c.itbis)),
  pagoEnMes&&!ext?bl(c.itbisRet):'',ext?'':bl(c.itbisProp),ext?'':bl(c.itbisCosto),m2(ext?num(c.itbis):adelC(c)),'',
  pagoEnMes&&num(c.isrRet)?cod(c.tipoRet):'',pagoEnMes?bl(c.isrRet):'','',ext?'':bl(c.isc),ext?'':bl(c.otros),ext?'':bl(c.propina),cod(c.fp)].join('|');
}
function txt606(P){const f=filas606(P);return['606|'+RNC()+'|'+P+'|'+f.length,...f.map(x=>linea606(x,P))].join('\r\n')+'\r\n'}

/* ---------- cálculos de ventas (607) ---------- */
const totV=v=>r2(num(v.monto)+num(v.itbis)+num(v.isc)+num(v.otros)+num(v.propina));
const pagosV=v=>v.split&&Object.values(v.split).some(x=>num(x))?v.split:{[v.fp||'cr']:totV(v)};
const sgV=v=>ncfInfo(v.ncf).base==='04'?-1:1;
const cobradoV=v=>Array.isArray(v.cobros)?r2(v.cobros.reduce((a,c)=>a+num(c.monto),0)):r2(num(v.cobrado));
const cobrosDe=P=>S.ventas.flatMap(v=>(Array.isArray(v.cobros)?v.cobros:[]).filter(c=>perDe(c.fecha)===P).map(c=>({...c,v}))).sort((a,b)=>(a.fecha||'').localeCompare(b.fecha||''));
/* secuencias autorizadas de comprobantes */
const SEQT=['E31','E32','E33','E34','E41','E43','E44','E45','E46','E47','B01','B02','B03','B04','B11','B13','B14','B15','B16','B17'];
const numNCF=n=>+ncfL(n).slice(3)||0;
function usadosPre(pre){const out=[];S.ventas.forEach(v=>{if(ncfL(v.ncf).startsWith(pre))out.push({n:numNCF(v.ncf),f:v.fecha})});S.compras.forEach(c=>{const b=ncfInfo(c.ncf).base;if(['11','13','17'].includes(b)&&ncfL(c.ncf).startsWith(pre))out.push({n:numNCF(c.ncf),f:c.fecha})});return out}
function estadoSeq(q){
 const u=usadosPre(q.tipo).filter(x=>x.n>=+q.desde&&x.n<=+q.hasta),tot=+q.hasta-+q.desde+1,ult=u.length?Math.max(...u.map(x=>x.n)):+q.desde-1,quedan=Math.max(0,+q.hasta-ult);
 const dv=q.vence?diasA(q.vence):null;let nivel='ok',txt='Vigente';
 if(dv!==null&&dv<0){nivel='r';txt='Vencida el '+fDMY(q.vence)}
 else if(!quedan){nivel='r';txt='Agotada'}
 else if(dv!==null&&dv<=30){nivel='w';txt='Vence en '+dv+(dv===1?' día':' días')}
 else if(quedan<=Math.max(5,Math.ceil(tot*.1))){nivel='w';txt=(quedan===1?'Queda 1 comprobante':'Quedan '+quedan+' comprobantes')}
 return{usados:u.length,ult,quedan,tot,dv,nivel,txt,sig:quedan?ult+1:null};
}
function seqDe(ncf){const n=ncfL(ncf),pre=n.slice(0,3),x=numNCF(n),l=S.secuencias.filter(q=>q.tipo===pre);if(!l.length)return{hay:false};return{hay:true,q:l.find(q=>x>=+q.desde&&x<=+q.hasta)||null}}
function valVenta(v,todas){
 const E=[],W=[],i=ncfInfo(v.ncf);
 if(!v.fecha)E.push('Falta la fecha');
 if(!ncfL(v.ncf))E.push('Falta el NCF');else if(!i.ok)E.push('NCF no válido: debe ser B + 10 dígitos o E + 12 dígitos');else if(!VENTA_OK.includes(i.base))E.push('Ese tipo de comprobante no se usa para ventas');
 if(+v.tid===3){if(!String(v.rnc||'').trim())E.push('Falta el pasaporte o ID extranjera')}
 else if(dig(v.rnc)&&!tipoIdDe(v.rnc))E.push('RNC o cédula no válido (9 u 11 dígitos)');
 else if(!dig(v.rnc)&&i.base!=='02')E.push('Falta el RNC o la cédula del cliente');
 if(num(v.monto)<=0)E.push('El monto debe ser mayor que cero');
 if(['03','04'].includes(i.base)&&!ncfL(v.ncfMod))E.push('Las notas de crédito o débito necesitan el NCF que modifican');
 if(ncfL(v.ncfMod)&&!ncfInfo(v.ncfMod).ok)E.push('NCF modificado no válido');
 if((num(v.itbisRet)>0||num(v.isrRet)>0)&&!v.fechaRet)E.push('Si te retuvieron, pon la fecha de la retención');
 if(v.fechaRet&&v.fecha&&v.fechaRet<v.fecha)E.push('La fecha de retención es anterior a la factura');
 if(num(v.itbisRet)>num(v.itbis))E.push('El ITBIS retenido no puede ser mayor que el facturado');
 if(v.split&&Object.values(v.split).some(x=>num(x))){const s=r2(Object.values(v.split).reduce((a,x)=>a+num(x),0));if(Math.abs(s-totV(v))>.009)E.push('Las formas de pago suman '+money(s)+' y la factura es '+money(totV(v)))}
 if(num(v.itbis)>0&&Math.abs(num(v.itbis)-r2(num(v.monto)*.18))>1)W.push('El ITBIS no es el 18 % del monto; revisa si tiene partes exentas');
 if(cobradoV(v)>totV(v)+.009)W.push('Lo cobrado es mayor que el total de la factura');
 if(Array.isArray(v.cobros)&&v.cobros.some(c=>num(c.monto)&&!c.fecha))W.push('Hay un cobro sin fecha: pónsela para saber en qué mes entró');
 if(ncfInfo(v.ncf).ok){const sq=seqDe(v.ncf);if(sq.hay&&!sq.q)W.push('Este NCF no está en ninguna de tus secuencias autorizadas de '+ncfL(v.ncf).slice(0,3));else if(sq.q&&sq.q.vence&&v.fecha&&v.fecha>sq.q.vence)E.push('La secuencia de este NCF venció el '+fDMY(sq.q.vence))}
 if(v.fecha&&v.fecha>hoy())W.push('La fecha está en el futuro');
 if(ncfL(v.ncf)&&(todas||S.ventas).some(x=>x.id!==v.id&&ncfL(x.ncf)===ncfL(v.ncf)))E.push('NCF repetido: ya registraste una factura con ese número');
 return{E,W};
}
const consumoMenor=v=>ncfInfo(v.ncf).base==='02'&&totV(v)<250000;
function filas607(P){
 const m=mes(P),inclE=m.inclE===true;
 const a=S.ventas.filter(v=>perDe(v.fecha)===P&&!consumoMenor(v)&&(inclE||!ncfInfo(v.ncf).e)).map(v=>({v,re:false}));
 const b=S.ventas.filter(v=>perDe(v.fecha)&&perDe(v.fecha)<P&&perDe(v.fechaRet)===P&&(num(v.itbisRet)>0||num(v.isrRet)>0)&&(inclE||!ncfInfo(v.ncf).e)).map(v=>({v,re:true}));
 return a.concat(b).sort((x,y)=>(x.v.fecha||'').localeCompare(y.v.fecha||''));
}
function linea607({v,re},P){
 const retEnMes=re||(v.fechaRet&&perDe(v.fechaRet)<=P),p=pagosV(v);
 const tid=+v.tid===3?3:tipoIdDe(v.rnc),id=tid===3?String(v.rnc||'').trim().replace(/\|/g,''):dig(v.rnc);
 return [id,id?tid:'',ncfL(v.ncf),ncfL(v.ncfMod),cod(v.ting||1),ymd(v.fecha),retEnMes?ymd(v.fechaRet):'',
  m2(num(v.monto)),m2(num(v.itbis)),retEnMes?bl(v.itbisRet):'','',retEnMes?bl(v.isrRet):'','',bl(v.isc),bl(v.otros),bl(v.propina),
  ...FP7.map(([k])=>bl(p[k]))].join('|');
}
function txt607(P){const f=filas607(P);return['607|'+RNC()+'|'+P+'|'+f.length,...f.map(x=>linea607(x,P))].join('\r\n')+'\r\n'}
function estado607(P){
 const vs=S.ventas.filter(v=>perDe(v.fecha)===P);
 if(!vs.length)return{req:true,cero:true,t:'No registraste ventas este mes: envíalo en cero (Declaraciones en cero).'};
 const papel=vs.filter(v=>!ncfInfo(v.ncf).e);
 if(!papel.length)return{req:false,t:'Este mes no envías 607: todas tus facturas son electrónicas (e-CF).'};
 return{req:true,t:papel.length+(papel.length===1?' factura tiene':' facturas tienen')+' NCF de papel (B): envía el 607 solo con esas.'};
}

/* ---------- guía del IT-1 ---------- */
/* ---------- IT-1 con la estructura de la Oficina Virtual ---------- */
const hayDatosAntes=P=>S.ventas.some(x=>perDe(x.fecha)&&perDe(x.fecha)<P)||S.compras.some(x=>perDe(x.fecha)&&perDe(x.fecha)<P);
function saldoAntDe(P,prof){
 const m=mes(P);
 if(m.saldoAnt!==undefined&&m.saldoAnt!==null&&m.saldoAnt!=='')return{m:num(m.saldoAnt),fuente:'tuyo'};
 const ant=perMas(P,-1);
 if(prof>240||!hayDatosAntes(P))return{m:0,fuente:'ninguno',per:ant};
 return{m:calcIT1(ant,prof+1).nuevoSaldo,fuente:'anterior',per:ant};
}
/* retenciones que hiciste (por fecha de pago) y la casilla de la sección A donde va cada una */
function retencionesA(P){
 const l=[];
 S.compras.filter(c=>perDe(c.fechaPago)===P&&num(c.itbisRet)>0).forEach(c=>{
  const b=ncfInfo(c.ncf).base,tid=tipoIdDe(c.rnc),sv=num(c.serv),bi=num(c.bienes),t=sv+bi||1;
  const add=(cas,base,icas,f)=>l.push({c,cas,base:r2(base),icas,dgii:r2(base*.18*f),ret:r2(num(c.itbisRet)*base/t)});
  if(b==='11'||tid===2){if(sv)add(39,sv,50,1);if(bi)add(b==='11'?47:39,bi,b==='11'?56:50,1)}
  else{const q=num(c.itbis)?num(c.itbisRet)/num(c.itbis):1;if(q>=.95)add(42,sv+bi,51,1);else add(43,sv+bi,52,.3)}
 });
 return l;
}
const col0=()=>({cl:0,sv:0,im:0});
const colTot=x=>r2(x.cl+x.sv+x.im);
const colR=x=>({cl:r2(x.cl),sv:r2(x.sv),im:r2(x.im)});
let memoIT=new Map();
function calcIT1(P,prof=0){if(!memoIT.has(P))memoIT.set(P,calcIT1_(P,prof));return memoIT.get(P)}
function calcIT1_(P,prof=0){
 const vs=S.ventas.filter(v=>perDe(v.fecha)===P),b=v=>ncfInfo(v.ncf).base;
 /* Anexo A · II */
 const A=[[1,'01'],[2,'02'],[3,'03'],[4,'04'],[5,'12'],[6,'14'],[7,'15'],[8,'16']].map(([c,k])=>{const l=vs.filter(v=>b(v)===k);return{c,k,n:l.length,m:r2(l.reduce((a,v)=>a+num(v.monto),0))}});
 const a11n=A.reduce((a,x)=>a+x.n,0),a11=r2(A.reduce((a,x)=>a+(x.k==='04'?-x.m:x.m),0));
 /* III y IV */
 const FPc={ef:12,ch:13,tj:14,cr:15,bo:16,pe:17,ot:18};
 const III=FP7.map(([k])=>({c:FPc[k],m:r2(vs.reduce((a,v)=>a+sgV(v)*num(pagosV(v)[k]),0))})),a19=r2(III.reduce((a,x)=>a+x.m,0));
 const IV=[1,2,3,4,5,6].map(i=>({c:19+i,m:r2(vs.filter(v=>(+v.ting||1)===i).reduce((a,v)=>a+sgV(v)*num(v.monto),0))})),a26=r2(IV.reduce((a,x)=>a+x.m,0));
 /* V: retenciones que te hicieron */
 const retDe=f=>r2(S.ventas.filter(v=>perDe(v.fechaRet)===P&&f(v)).reduce((a,v)=>a+num(v.itbisRet),0));
 const a29=retDe(v=>b(v)!=='15'),a31=retDe(v=>b(v)==='15'),a33=r2(a29+a31);
 const isrMe=r2(S.ventas.filter(v=>perDe(v.fechaRet)===P).reduce((a,v)=>a+num(v.isrRet),0));
 /* IX: ITBIS pagado, por fila (destino) y columna (tipo de compra) */
 const cs=S.compras.filter(c=>perDe(c.fecha)===P);
 const x47=col0(),x51=col0(),x53=col0();
 cs.forEach(c=>{if(ncfInfo(c.ncf).base==='17')return;const s=ncfInfo(c.ncf).base==='04'?-1:1,t=totC(c),fb=t?num(c.bienes)/t:0,p=num(c.itbisProp),d=adelC(c)-p,k=num(c.itbisCosto);
  x51.cl+=s*d*fb;x51.sv+=s*d*(1-fb);x47.cl+=s*k*fb;x47.sv+=s*k*(1-fb);x53.cl+=s*p*fb;x53.sv+=s*p*(1-fb)});
 const r47=colR(x47),r51=colR(x51),r53=colR(x53),r48=r47,r52=r51;
 /* IT-1 · II */
 const i1=a11,i3=r2(vs.filter(v=>b(v)==='16').reduce((a,v)=>a+sgV(v)*num(v.monto),0)),i4=r2(vs.filter(v=>b(v)!=='16'&&!num(v.itbis)).reduce((a,v)=>a+sgV(v)*num(v.monto),0));
 const i9=r2(i3+i4),i10=r2(i1-i9),i11=i10;
 const coef=colTot(r53)&&i1?r2(i10/i1*100):0,r55={cl:r2(r53.cl*coef/100),sv:r2(r53.sv*coef/100),im:0},r56={cl:r2(r52.cl+r55.cl),sv:r2(r52.sv+r55.sv),im:0};
 /* IT-1 · III liquidación */
 const i16=r2(i11*.18),i21=i16,i22=r56.cl,i23=r56.sv,i24=0,i25=r2(i22+i23+i24),dif=r2(i21-i25),i26=Math.max(0,dif),i27=Math.max(0,-dif);
 const sa=saldoAntDe(P,prof),i29=sa.m,i30=a33,x=r2(i26-i29-i30),i33=i26>0?Math.max(0,x):0,i34=i26>0?Math.max(0,-x):r2(i27+i29+i30),i38=i33;
 /* A: ITBIS retenido */
 const RA=retencionesA(P),bs=cas=>r2(RA.filter(r=>r.cas===cas).reduce((a,r)=>a+r.base,0));
 const s39=bs(39),s42=bs(42),s43=bs(43),s47=bs(47),s41=s39,s49=s47;
 const s50=r2(s41*.18),s51=r2(s42*.18),s52=r2(s43*.18*.3),s56=r2(s47*.18),s58=s56,s60=r2(s50+s51+s52+s58),s62=s60,s67=s62,i68=r2(i38+s67);
 /* controles contra el 606 */
 const f6=filas606(P).filter(y=>!y.re),adel606=r2(f6.reduce((a,y)=>a+(ncfInfo(y.c.ncf).base==='17'?num(y.c.itbis):adelC(y.c)),0));
 const ret606=r2(S.compras.filter(c=>perDe(c.fechaPago)===P).reduce((a,c)=>a+num(c.itbisRet),0));
 const itbisFact=r2(vs.reduce((a,v)=>a+sgV(v)*num(v.itbis),0));
 const pag=S.compras.filter(c=>perDe(c.fechaPago)===P),isrRetHecho=r2(pag.reduce((a,c)=>a+num(c.isrRet),0)+S.compras.filter(c=>perDe(c.fechaPago||c.fecha)===P).reduce((a,c)=>a+num(c.retExt),0)+man17(P));
 return{A,a11n,a11,III,a19,IV,a26,a29,a31,a33,isrMe,r47,r48,r51,r52,r53,coef,r55,r56,i1,i3,i4,i9,i10,i11,i16,i21,i22,i23,i24,i25,i26,i27,sa,i29,i30,i33,i34,i38,RA,s39,s41,s42,s43,s47,s49,s50,s51,s52,s56,s58,s60,s62,s67,i68,adel606,ret606,itbisFact,isrRetHecho,itbisRetHecho:ret606,
  /* nombres que usa el resto de la app */
  c26:i26,c25:i25,c30:i30,i16x:i16,pagar:i33,nuevoSaldo:i34,total:i68,adB:i22,adS:i23,nV:vs.length,nC:cs.length,ventas:r2(vs.reduce((a,v)=>a+sgV(v)*num(v.monto),0))};
}
function vencimientos(P){
 const NP=perMas(P,1),f=d=>NP.slice(0,4)+'-'+NP.slice(4)+'-'+pad(d),m=mes(P),r=calcIT1(P),e7=estado607(P);
 return[
  {k:'sir17',d:10,f:f(10),t:'IR-17 · retenciones de ISR',sub:r.isrRetHecho?'Retuviste '+money(r.isrRetHecho)+' de ISR en '+perTxt(P):'No registraste retenciones de ISR: no aplica',na:!r.isrRetHecho,monto:r.isrRetHecho},
  ...(!esPF()&&num(S.cfg.anticipo)?[{k:'santi',d:15,f:f(15),t:'Anticipo de ISR',sub:'Cuota de '+money(S.cfg.anticipo),monto:num(S.cfg.anticipo)}]:[]),
  {k:'s606',d:15,f:f(15),t:'Formato 606 · compras',sub:filas606(P).length?filas606(P).length+' registros listos para el TXT':'Sin compras: envíalo en cero (Declaraciones en cero)'},
  {k:'s607',d:15,f:f(15),t:'Formato 607 · ventas',sub:e7.t,na:!e7.req},
  (()=>{const n=S.compras.filter(c=>perDe(c.fecha)===P&&ncfInfo(c.ncf).base==='17').length;return{k:'s609',d:15,f:f(15),t:'Formato 609 · pagos al exterior',sub:n?n+(n===1?' pago al exterior (E47)':' pagos al exterior (E47)'):'Sin pagos al exterior: no aplica',na:!n}})(),
  {k:'sit1',d:20,f:f(20),t:'IT-1 · ITBIS',sub:r.total>0?'Total general (casilla 68): '+money(r.total):'Saldo a favor (casilla 34): '+money(r.nuevoSaldo),monto:r.total}
 ].map(x=>({...x,na:x.na||!!m['na_'+x.k],hecho:m[x.k]||''}));
}

/* ---------- interfaz general ---------- */
let tt;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2800)}
const setBanner=t=>{$('#banner').textContent=t||''};
function confirmar(titulo,texto,boton){return new Promise(res=>{const d=$('#dlg');d.innerHTML=`<div class="modal" role="dialog" aria-modal="true"><div class="sheet chico"><h2>${esc(titulo)}</h2><p class="muted">${esc(texto)}</p><div class="acciones"><button class="btn gh" data-r="0">Cancelar</button><button class="btn rojo" data-r="1">${esc(boton)}</button></div></div></div>`;const fin=v=>{d.innerHTML='';res(v)};d.querySelector('.modal').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b)fin(b.dataset.r==='1');else if(e.target.classList.contains('modal'))fin(false)});d.querySelector('[data-r="1"]').focus()})}
const chipVal=({E,W})=>E.length?`<span class="chip c-e">${E.length} ${E.length===1?'error':'errores'}</span>`:W.length?`<span class="chip c-w">Revisar</span>`:`<span class="chip c-o">Lista</span>`;
const perSel=()=>`<div class="per" aria-label="Mes que reportas"><button data-act="per" data-d="-1" aria-label="Mes anterior"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button><select data-per="m" aria-label="Mes">${MESES.map((t,i)=>`<option value="${pad(i+1)}" ${+S.per.slice(4)===i+1?'selected':''}>${t}</option>`).join('')}</select><select data-per="a" aria-label="Año">${[...new Set([...Array(9).keys()].map(i=>new Date().getFullYear()+1-i).concat(+S.per.slice(0,4)))].sort((a,b)=>b-a).map(y=>`<option ${+S.per.slice(0,4)===y?'selected':''}>${y}</option>`).join('')}</select><button data-act="per" data-d="1" aria-label="Mes siguiente"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button></div>`;
const ABAJO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5M4 14.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-4.5"/></svg>';
const ARRIBA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14.5v-11M7.5 8L12 3.5 16.5 8M4 14.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-4.5"/></svg>';
const CLIP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5l-7.8 7.8a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8"/></svg>';
const EQUIS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const MAS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
const BAJAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>';
const cargando='<div class="cargando">Cargando tus facturas…</div>';

/* ---------- vista: declaraciones pendientes ---------- */
const ultVencido=()=>perMas(perDe(hoy()),+hoy().slice(8)>20?-1:-2);
function vPendientes(){
 const head=`<div class="head"><div><h1>Declaraciones <span class="acc">pendientes</span></h1><p>Todo lo atrasado en un solo lugar. Marca cada una cuando la envíes.</p></div></div>`;
 if(!listo())return head+cargando;
 const L=S.meses.filter(m=>m.atr||m.rect),M=L.filter(m=>/^\d{6}$/.test(m.id)),A=L.filter(m=>/^A\d{4}$/.test(m.id)),y0=+hoy().slice(0,4);
 const add=`<section class="card"><h2>${L.length?'Agregar más meses':'Crea tu lista'}</h2><p class="muted" style="margin:0 0 12px">Pide a la DGII la lista de lo que debes y elige el primer mes que aparece. Se agregan todos desde ahí hasta ${perTxt(ultVencido())}, y la declaración anual de cada año vencido. Lo que no te toque, lo cambias después.</p><div class="bs"><select id="p-m" aria-label="Mes" style="width:auto">${MESES.map((t,i)=>`<option value="${pad(i+1)}">${t}</option>`).join('')}</select><select id="p-a" aria-label="Año" style="width:auto">${[...Array(9).keys()].map(i=>`<option ${i===3?'selected':''}>${y0-i}</option>`).join('')}</select><button class="btn" data-act="pend-add">${MAS}Agregar meses</button></div></section>`;
 if(!L.length)return head+add;
 const K=['s606','s607','sit1'],nom={s606:'606',s607:'607',sit1:'IT-1',sir1:'Declaración anual'},it=[...M.flatMap(m=>K.map(k=>[m,k])),...A.map(m=>[m,'sir1'])].filter(([m,k])=>!m['na_'+k]),hechas=it.filter(([m,k])=>m[k]).length,pc=it.length?Math.round(hechas/it.length*100):0;
 const sel=(m,k)=>`<select class="ps ${m[k]?'c-o':m['na_'+k]?'':'c-w'}" data-pend="${m.id}|${k}" aria-label="${nom[k]} de ${m.id[0]==='A'?m.id.slice(1):perTxt(m.id)}"><option value="p">Pendiente</option><option value="e" ${m[k]?'selected':''}>Enviada</option><option value="n" ${!m[k]&&m['na_'+k]?'selected':''}>No me toca</option></select>`;
 const quitar=m=>`<button class="x" data-act="pend-del" data-k="${m.id}" aria-label="Quitar de la lista" title="Quitar de la lista">${EQUIS}</button>`;
 const nF=P=>S.ventas.concat(S.compras).filter(x=>perDe(x.fecha)===P).length;
 const sig=M.slice().sort((a,b)=>a.id.localeCompare(b.id)).find(m=>K.some(k=>!m[k]&&!m['na_'+k]));
 const porPagar=r2(M.filter(m=>!m.sit1&&!m.na_sit1).reduce((a,m)=>a+calcIT1(m.id).total,0));
 const years=[...new Set(L.map(m=>m.id.replace('A','').slice(0,4)))].sort();
 return head+`<section class="card"><div class="it-tot" style="display:flex;flex-wrap:wrap;gap:18px;justify-content:space-between;align-items:flex-end"><div><span class="lbl">Avance</span><div class="big num">${hechas} de ${it.length}</div></div><div class="it-desg"><div><span>IT-1 sin enviar, según tus facturas</span><b class="num">${money(porPagar)}</b></div><div class="sm muted">Sin recargos ni intereses.</div></div></div><div class="barra" role="img" aria-label="${pc} % enviado"><i style="width:${pc}%"></i></div>${sig?`<div class="bs"><button class="btn" data-act="pend-ir" data-k="${sig.id}">Seguir con ${perTxt(sig.id)}</button></div>`:'<p style="margin:0"><b>No quedan meses pendientes en tu lista.</b></p>'}</section>`
 +years.map(y=>{const ms=M.filter(m=>m.id.startsWith(y)).sort((a,b)=>a.id.localeCompare(b.id)),a=A.find(m=>m.id==='A'+y);
  return `<section class="card"><h2>${y}</h2><div class="tw"><table class="stack pend"><thead><tr><th>Mes</th><th>Facturas</th><th>606</th><th>607</th><th>IT-1</th><th></th></tr></thead><tbody>${ms.map(m=>{const n=nF(m.id);return `<tr><td><button class="lnk pm" data-act="pend-ir" data-k="${m.id}">${MESES[+m.id.slice(4)-1]}</button>${m.rect?' <span class="chip c-i">Rectifica</span>':''}</td><td class="sm">${n?n+(n===1?' factura':' facturas'):'<span class="muted">Ninguna</span>'}</td>${K.map(k=>`<td>${sel(m,k)}</td>`).join('')}<td class="r">${quitar(m)}</td></tr>`}).join('')}${a?`<tr><td><button class="lnk pm" data-act="pend-ir" data-k="${a.id}">${nomAnual(y)} del año</button>${a.rect?' <span class="chip c-i">Rectifica</span>':''}</td><td></td><td>${sel(a,'sir1')}</td><td></td><td></td><td class="r">${quitar(a)}</td></tr>`:''}</tbody></table></div></section>`}).join('')
 +`<section class="card"><h2>El orden que conviene</h2><ol style="margin:0;padding-left:20px;display:grid;gap:6px"><li>Del mes más viejo al más nuevo: el saldo a favor de un IT-1 pasa al siguiente.</li><li>En cada mes, primero el 606 y el 607, y después el IT-1.</li><li>Al terminar los 12 meses, la declaración anual.</li><li>Un mes «Ninguna» se presenta en cero solo si de verdad no hubo compras ni ventas.</li></ol></section>`+add;
}

/* ---------- vista: cierre del mes ---------- */
function vInicio(){
 if(esRST())return vInicioRST(S.per);
 const P=S.per,r=calcIT1(P),V=vencimientos(P),d=new Date(),h=d.getHours();
 const saludo=h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches';
 const f6=filas606(P),e6=f6.filter(x=>valCompra(x.c).E.length),vs=S.ventas.filter(v=>perDe(v.fecha)===P),e7=vs.filter(v=>valVenta(v).E.length);
 const pend=V.filter(x=>!x.hecho&&!x.na).length;
 const al=[];
 if(!rncOk())al.push(['r','Completa tus datos','El 606 y el 607 llevan tu cédula o RNC en el encabezado','Ajustes','ajustes']);
 if(e6.length)al.push(['r',e6.length+(e6.length===1?' factura recibida tiene errores':' facturas recibidas tienen errores'),'Corrígelas antes de generar el 606','Recibidas','compras']);
 if(e7.length)al.push(['r',e7.length+(e7.length===1?' factura emitida tiene errores':' facturas emitidas tienen errores'),'Corrígelas antes de generar el 607','Emitidas','ventas']);
 al.push(...alAnual());
 {const q=S.meses.filter(m=>(m.atr||m.rect)&&/^\d{6}$/.test(m.id)&&['s606','s607','sit1'].some(k=>!m[k]&&!m['na_'+k])).length;if(q)al.push(['r',q+(q===1?' mes atrasado':' meses atrasados'),'Sigue por el más viejo','Pendientes','pendientes'])}
 const sinPago=S.compras.filter(c=>perDe(c.fecha)===P&&+c.fp===4&&!c.fechaPago).length;
 if(sinPago)al.push(['',sinPago+(sinPago===1?' compra a crédito sin fecha de pago':' compras a crédito sin fecha de pago'),'Pon la fecha cuando la pagues; si hubo retención, la necesita','Recibidas','compras']);
 const xc=S.ventas.filter(v=>ncfInfo(v.ncf).base!=='04'&&totV(v)-cobradoV(v)>.009);
 if(xc.length)al.push(['g',xc.length+(xc.length===1?' factura por cobrar':' facturas por cobrar'),money(xc.reduce((a,v)=>a+totV(v)-cobradoV(v),0))+' pendiente en total','Emitidas','ventas']);
 const sa=S.compras.filter(c=>perDe(c.fecha)===P&&!c.adj).length,sv=vs.filter(v=>!v.adj).length;
 if(sa)al.push(['g',sa+(sa===1?' factura recibida sin PDF':' facturas recibidas sin PDF'),'Adjúntalas para tener el archivo completo','Recibidas','compras']);
 if(sv)al.push(['g',sv+(sv===1?' factura emitida sin PDF':' facturas emitidas sin PDF'),'Adjúntalas para tener el archivo completo','Emitidas','ventas']);
 S.secuencias.forEach(q=>{const e=estadoSeq(q);if(e.nivel!=='ok')al.push([e.nivel==='r'?'r':'','Secuencia '+q.tipo+': '+e.txt.toLowerCase(),e.nivel==='r'?'Solicita una nueva en la Oficina Virtual':'Solicita la próxima a tiempo en la Oficina Virtual','Ajustes','ajustes'])});
 const cm=cobrosDe(P);if(cm.length)al.push(['v','Cobraste '+money(cm.reduce((a,c)=>a+num(c.monto),0))+' en '+perTxt(P),cm.length+(cm.length===1?' cobro registrado':' cobros registrados'),'Emitidas','ventas']);
 const rp=recPendientes();if(rp.length)al.push(['',rp.length+(rp.length===1?' pago recurrente por confirmar':' pagos recurrentes por confirmar'),rp.map(x=>x.r.nombre).join(', '),'Recurrentes','recurrentes']);
 const ef=S.gastos.filter(g=>g.cat==='esperando');if(ef.length)al.push(['',ef.length+(ef.length===1?' pago esperando factura':' pagos esperando factura'),'Pide el NCF: sin factura no va en el 606','Pagos','gastos']);
 const dd=deudas();['s1','s2'].forEach(k=>{if(dd[k].length)al.push(['g','La empresa le debe '+money(sumD(dd[k]))+' a '+quienTxt(k),dd[k].length+(dd[k].length===1?' pago sin reembolsar':' pagos sin reembolsar'),'Pagos','gastos'])});
 if(Math.abs(r.itbisFact-r.i16)>1)al.push(['','El ITBIS de tus facturas no es el 18 % exacto','Facturado '+money(r.itbisFact)+' · calculado '+money(r.i16)+'. Revisa ventas exentas','IT-1','reportes']);
 const vencHTML=V.map(x=>{const dd=diasA(x.f),est=x.hecho?`<span class="chip c-o">Enviado ${fEnv(x.hecho)}</span>`:x.na?`<span class="chip">No aplica</span>`:mes(P).rect?'<span class="chip c-i">Rectificando</span>':dd<0&&mes(P).atr?'<span class="chip c-w">Atrasada</span>':dd<0?`<span class="chip c-e">Venció hace ${-dd} d</span>`:dd<=3?`<span class="chip c-e">${dd===0?'Vence hoy':'En '+dd+' d'}</span>`:`<span class="chip c-w">En ${dd} d</span>`;
  return `<div class="venc ${x.hecho||x.na?'hecho':''}"><span class="d"><b>${x.d}</b><small>${MESES[+x.f.slice(5,7)-1].slice(0,3)}</small></span><span class="t"><b>${x.t}</b><span>${esc(x.sub)}</span></span><span class="e">${est}${(()=>{if(x.na||!['sit1','sir17','santi'].includes(x.k)||!(x.monto>0))return'';const p=pagoImp(x.k,P);return p?`<span class="chip c-o">Pagado ${fDMY(p.fecha)}</span>`:`<button class="btn mini" data-act="pagar-imp" data-k="${x.k}">Registrar pago</button>`})()}${x.na?'':`<button class="btn gh mini" data-act="marcar" data-k="${x.k}">${x.hecho?'Desmarcar':'Ya lo envié'}</button>`}</span></div>`}).join('');
 return `<section class="card hero"><div class="t"><span class="chip" style="align-self:flex-start">Reportando ${perTxt(P)}</span><h1>${S.cfg.nombre?`${saludo}, <span class="acc">${esc(S.cfg.nombre)}</span>`:saludo}</h1><p>${pend?`Te ${pend===1?'queda 1 envío':'quedan '+pend+' envíos'} de ${perTxt(P)}.`:`Todo lo de ${perTxt(P)} está enviado.`} Las facturas se cuentan por la fecha del comprobante.</p><div class="bs" style="padding-top:4px">${perSel()}<button class="btn" data-act="nueva-compra">${ABAJO}Factura recibida</button><button class="btn gh" data-act="nueva-venta">${ARRIBA}Factura emitida</button></div></div>
 <div class="res"><span class="lbl">${r.total>0?'IT-1 · total general (casilla 68)':'Saldo a favor (casilla 34)'}</span><strong class="num ${r.total>0?'':'neg'}">${money(r.total>0?r.total:r.nuevoSaldo)}</strong><span class="sm muted">IT-1 de ${perTxt(P)}, vence el 20 de ${MESES[+perMas(P,1).slice(4)-1]}</span>
 <div class="cif"><div><b class="num">${money(r.ventas)}</b><span>Ventas sin ITBIS · ${r.nV}</span></div><div><b class="num">${money(r.i16)}</b><span>ITBIS cobrado</span></div><div><b class="num">${money(r.c25)}</b><span>ITBIS adelantado · ${r.nC} compras</span></div><div><b class="num">${money(r.c30)}</b><span>Te retuvieron ITBIS</span></div></div></div></section>
 <div class="grid" style="margin-top:18px;align-items:start"><section class="card"><h2>Vencimientos de ${perTxt(P)}</h2>${!listo()?cargando:vencHTML}<p class="sm muted" style="margin:10px 0 0">Si la fecha cae en fin de semana o feriado, pasa al siguiente día laborable.</p></section>
 <section class="card"><h2>Requiere atención</h2>${!listo()?cargando:al.length?al.map(([c,t,s,sec,v])=>`<button class="alerta" data-ir="${v}"><span class="dot ${c}"></span><span class="t"><b>${esc(t)}</b><span>${esc(s)}</span></span><i>${sec} ›</i></button>`).join(''):'<p class="muted" style="margin:0">Todo en orden para este mes.</p>'}</section></div>${listo()?vGastosMes(P):''}`;
}

/* ---------- pagos y gastos sin NCF · quién pagó · recurrentes ---------- */
const QUIEN=()=>[['s1',S.cfg.socio1||'Socio 1'],['s2',S.cfg.socio2||'Socio 2'],['empresa',esPF()?'Cuenta del negocio':'Cuenta de la empresa'],['personal','Mi cuenta personal']];
const quienTxt=k=>(QUIEN().find(x=>x[0]===k)||[])[1]||'';
const optsQuien=sel=>`<option value="" ${sel?'':'selected'}>Sin indicar</option>`+QUIEN().filter(([k])=>sel===k||k==='empresa'||(esPF()?k==='personal':k==='s1'||(k==='s2'&&S.cfg.socio2))).map(([k,t])=>`<option value="${k}" ${sel===k?'selected':''}>${esc(t)}</option>`).join('');
const CATG=[['impuestos','Impuestos pagados'],['bancarios','Cargos bancarios'],['menores','Gastos menores sin comprobante'],['esperando','Pagado, esperando factura'],['colaboradores','Pagos a colaboradores'],['suscripciones','Suscripciones'],['otros','Otros']];
const catTxt=k=>(CATG.find(x=>x[0]===k)||[])[1]||'Otros';
const IMPS=['IT-1','IR-17','Anticipo ISR','IR-1','IR-2','RST','Otro'];
const montoG=g=>num(g.monto);
const dlAQuien=()=>`<datalist id="dl-aq">${[...new Set(S.gastos.map(g=>g.aQuien).filter(Boolean))].sort().map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`;
/* lo que la empresa le debe a cada socio: gastos y facturas que pagó con su dinero y no se le han devuelto */
function deudas(){
 const d={s1:[],s2:[]};
 S.gastos.forEach(g=>{if(d[g.pagadoPor]&&!g.reembolsado)d[g.pagadoPor].push({col:'gastos',o:g,m:montoG(g)})});
 S.compras.forEach(c=>{if(d[c.pagadoPor]&&!c.reembolsado)d[c.pagadoPor].push({col:'compras',o:c,m:r2(totFC(c)+num(c.retExt))})});
 return d;
}
const sumD=l=>r2(l.reduce((a,x)=>a+x.m,0));
/* siguiente NCF de una serie que emites tú (E47, E43, E41) */
function sigPre(pre){
 const qs=S.secuencias.filter(q=>q.tipo===pre).sort((a,b)=>+a.desde-+b.desde);
 for(const q of qs){const e=estadoSeq(q);if(e.sig&&!(e.dv!==null&&e.dv<0))return pre+String(e.sig).padStart(10,'0')}
 const u=usadosPre(pre);return u.length?pre+String(Math.max(...u.map(x=>x.n))+1).padStart(10,'0'):'';
}
/* pagos recurrentes */
const recDia=(r,P)=>{const fin=new Date(+P.slice(0,4),+P.slice(4),0).getDate();return P.slice(0,4)+'-'+P.slice(4)+'-'+pad(Math.min(+r.dia||1,fin))};
function recPendientes(){
 const out=[],hp=perDe(hoy());
 S.recurrentes.filter(r=>r.activo!==false).forEach(r=>{
  for(let i=2;i>=0;i--){
   const P=perMas(hp,-i);if(r.desde&&P<r.desde)continue;if(r.frec==='anual'&&+P.slice(4)!==+r.mes)continue;
   const f=recDia(r,P);if(f>hoy()||(r.saltados||[]).includes(P))continue;
   if(!S.gastos.some(g=>g.recId===r.id&&g.recPer===P)&&!S.compras.some(c=>c.recId===r.id&&c.recPer===P))out.push({r,P,f});
  }});
 return out.sort((a,b)=>a.f.localeCompare(b.f));
}
function confirmarRec(r,P){
 const f=recDia(r,P),usd=r.moneda==='USD',extra={recId:r.id,recPer:P};
 if(r.tipo==='e47')abrirCompra(null,{nombre:r.nombre,ncf:sigPre('E47'),fecha:f,fechaPago:f,tbs:2,fp:3,serv:usd?0:num(r.monto),pagadoPor:r.pagadoPor||'',retExtOn:!!r.retencion,concepto:r.nombre+' · '+perTxt(P)+(usd?' · US$'+m2(r.monto):'')},extra);
 else abrirGasto(null,{fecha:f,monto:usd?0:num(r.monto),moneda:r.moneda||'DOP',montoUSD:usd?num(r.monto):0,cat:r.cat||'suscripciones',aQuien:r.nombre,pagadoPor:r.pagadoPor||'',concepto:perTxt(P)},extra);
 if(usd)toast('Escribe lo que te cobraron en pesos');
}
/* pago de un impuesto del Cierre del mes */
const impDe=k=>k==='sit1'?'IT-1':k==='santi'?'Anticipo ISR':'IR-17';
const pagoImp=(k,P)=>S.gastos.find(g=>g.cat==='impuestos'&&g.imp===impDe(k)&&g.impPer===P);

/* vista: lengüeta de pagos y gastos */
function vGastos(){
 const P=S.per,q=S.qG.trim().toLowerCase();
 let l=S.todoG?S.gastos.slice():S.gastos.filter(g=>perDe(g.fecha)===P);
 if(q)l=l.filter(g=>[g.aQuien,g.concepto,g.notas,catTxt(g.cat),g.imp].some(x=>String(x||'').toLowerCase().includes(q)));
 l.sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')||(b.creado||0)-(a.creado||0));
 const d=deudas(),tot=r2(l.reduce((a,g)=>a+montoG(g),0));
 const porCat=CATG.map(([k,t])=>[t,r2(l.filter(g=>g.cat===k).reduce((a,g)=>a+montoG(g),0))]).filter(x=>x[1]);
 const deu=['s1','s2'].filter(k=>d[k].length).map(k=>`<div class="deu"><div><span>La empresa le debe a ${esc(quienTxt(k))}</span><b class="num">${money(sumD(d[k]))}</b><small>${d[k].length} ${d[k].length===1?'pago':'pagos'} sin reembolsar</small></div><button class="btn gh mini" data-act="reembolsar" data-k="${k}">Ya le reembolsamos</button></div>`).join('');
 const filas=l.map(g=>`<tr class="k" data-act="ed-gasto" data-id="${g.id}"><td class="num">${fDMY(g.fecha)}</td><td><b>${esc(g.aQuien||catTxt(g.cat))}</b>${g.recId?recIco:''}<span class="sub">${esc(g.cat==='impuestos'?[g.imp,g.impPer?perTxt(g.impPer):''].filter(Boolean).join(' · '):g.concepto||'')}</span>${notaL(g)}</td><td><span class="ncfw"><span class="sm">${esc(catTxt(g.cat))}</span>${g.adj?`<button class="clip" data-act="ver-adj" data-id="${g.id}" aria-label="Ver recibo" title="Ver recibo">${CLIP}</button>`:''}</span></td><td class="sm">${esc(quienTxt(g.pagadoPor)||'—')}</td><td class="r num"><b>${money(g.monto)}</b>${g.moneda==='USD'&&num(g.montoUSD)?`<span class="sub">US$${m2(g.montoUSD)}</span>`:''}</td><td><span class="est">${g.cat==='esperando'?'<span class="chip c-w">Falta la factura</span>':''}${['s1','s2'].includes(g.pagadoPor)?(g.reembolsado?'<span class="chip c-o">Reembolsado</span>':'<span class="chip c-i">Por reembolsar</span>'):''}</span></td></tr>`).join('');
 return `${deu?`<section class="card deus">${deu}</section>`:''}
 <div class="filtros">${S.todoG?'':perSel()}<input type="search" id="q-g" placeholder="Buscar a quién, concepto o categoría" value="${esc(S.qG)}" aria-label="Buscar"><label class="check"><input type="checkbox" data-act="todo-g" ${S.todoG?'checked':''}>Ver todos los meses</label><span class="sp" style="flex:1"></span><button class="btn gh mini" data-act="csv-g">${BAJAR}Exportar a Excel</button></div>
 <section class="card" style="padding:10px 14px">${!listo()?cargando:l.length?`<div class="tw"><table class="stack"><thead><tr><th>Fecha</th><th>A quién</th><th>Categoría</th><th>Pagó</th><th class="r">Monto</th><th>Estado</th></tr></thead><tbody>${filas}</tbody><tfoot><tr><td></td><td>${l.length} ${l.length===1?'pago':'pagos'}</td><td></td><td></td><td class="r num" data-l="Monto">${money(tot)}</td><td></td></tr></tfoot></table></div>${porCat.length>1?`<div class="bs" style="padding:10px 4px 4px">${porCat.map(([t,m])=>`<span class="chip">${esc(t)} · <b class="num">${money(m)}</b></span>`).join('')}</div>`:''}`:`<div class="vacio"><b>${q?'Nada con esa búsqueda':'Sin pagos ni gastos sin NCF en '+perTxt(P)}</b>${q?'':'Aquí van los impuestos que pagas, los cargos del banco y los gastos pequeños sin comprobante. No entran en el 606 ni en el IT-1.'}${q?'':`<br><button class="btn" data-act="nuevo-gasto">${MAS}Registrar pago</button>`}</div>`}</section>`;
}

/* formulario: pago o gasto sin NCF */
const ftabs=t=>ad`<div class="ftabs" role="tablist" aria-label="Tipo de gasto"><button type="button" role="tab" aria-selected="${t==='c'}" class="${t==='c'?'on':''}" data-act="ftab" data-t="c">Con NCF · va en el 606</button><button type="button" role="tab" aria-selected="${t==='g'}" class="${t==='g'?'on':''}" data-act="ftab" data-t="g">Sin NCF · solo control</button></div>`;
function abrirGasto(g,pre,extra){
 const v=g||{fecha:hoy(),cat:'menores',moneda:'DOP',...(pre||{})},ed=!!g;
 F={tipo:'g',orig:g,adj:v.adj||null,extra:extra||null};
 $('#dlg').innerHTML=ad`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="t-f"><form class="sheet" id="f-g" novalidate>
 <div class="shh"><div><h2 id="t-f">${ed?'Pago o gasto sin NCF':'Nuevo gasto'}</h2><p class="muted sm" style="margin:0">${ed?'No entra en el 606 ni en el IT-1.':'Con NCF va en el 606. Sin NCF queda solo para tu control.'}</p></div><button type="button" class="x" data-act="cerrar" aria-label="Cerrar">${EQUIS}</button></div>${ed?'':ftabs('g')}
 <div class="campos">
  <div class="campo full"><label for="g-cat">Categoría</label><select id="g-cat">${CATG.map(([k,t])=>`<option value="${k}" ${v.cat===k?'selected':''}>${t}</option>`).join('')}</select><span class="h" id="h-cat"></span></div>
  <div class="campo" id="c-imp"><label for="g-imp">Impuesto</label><select id="g-imp">${IMPS.map(t=>`<option ${v.imp===t?'selected':''}>${t}</option>`).join('')}</select></div>
  <div class="campo" id="c-imper"><label for="g-imper">Período que pagas</label><input id="g-imper" type="month" value="${v.impPer?v.impPer.slice(0,4)+'-'+v.impPer.slice(4):''}"></div>
  <div class="campo"><label for="g-fecha">Fecha del pago</label><input id="g-fecha" type="date" value="${esc(v.fecha)}"></div>
  <div class="campo"><label for="g-aq">A quién se le pagó</label><input id="g-aq" list="dl-aq" value="${esc(v.aQuien||'')}" placeholder="Ej.: DGII, el banco, parqueo" autocomplete="off">${dlAQuien()}</div>
  <div class="campo"><label for="g-mon">Moneda</label><select id="g-mon"><option value="DOP" ${v.moneda!=='USD'?'selected':''}>Pesos (RD$)</option><option value="USD" ${v.moneda==='USD'?'selected':''}>Dólares (US$)</option></select></div>
  <div class="campo" id="c-usd"><label for="g-usd">Monto en dólares</label><div class="monto"><span>US$</span><input id="g-usd" inputmode="decimal" placeholder="0.00" value="${num(v.montoUSD)?m2(v.montoUSD):''}" autocomplete="off"></div></div>
  <div class="campo"><label for="g-m" id="l-gm">Monto</label><div class="monto"><span>RD$</span><input id="g-m" inputmode="decimal" placeholder="0.00" value="${num(v.monto)?m2(v.monto):''}" autocomplete="off"></div><span class="h" id="h-gm"></span></div>
  <div class="campo"><label for="g-pp">Pagado por</label><select id="g-pp">${optsQuien(v.pagadoPor)}</select><label class="check sm" id="c-greemb"><input type="checkbox" id="g-reemb" ${v.reembolsado?'checked':''}>Ya se le reembolsó</label></div>
  <div class="campo full"><label for="g-con">Concepto</label><input id="g-con" value="${esc(v.concepto||'')}" placeholder="Ej.: Comisión por transferencia" autocomplete="off"></div>
  <div class="campo full nota-c"><label for="f-notas"><span class="nota-i">${NOTA}</span>Notas</label><textarea id="f-notas" rows="2" placeholder="Lo que quieras recordar">${esc(v.notas||'')}</textarea></div>
  <div class="campo full"><span class="l">Recibo</span><div id="adj-box">${adjHTML(F.adj)}</div></div>
  <div class="campo full aviso-ncf" id="c-ncfav"><span>¿Tiene NCF, o le puedes emitir un E43 de gastos menores? Regístralo como factura recibida: así va en el 606 y se deduce.</span><button type="button" class="btn gh mini" data-act="g-a-factura">${ed&&v.cat==='esperando'?'Ya llegó la factura':'Pasar a factura recibida'}</button></div>
 </div>
 <div class="acciones"><button class="btn" type="submit">${ed?'Guardar cambios':'Guardar'}</button><button type="button" class="btn gh" data-act="cerrar">Cancelar</button>${ed?`<span class="sp"></span><button type="button" class="btn del" data-act="borrar-g">Eliminar</button>`:''}</div></form></div>`;
 vivoG();F.snap=foto();
}
function leerG(){const g=id=>$(id)?.value??'',usd=g('#g-mon')==='USD',cat=g('#g-cat'),pp=g('#g-pp');
 return{cat,imp:cat==='impuestos'?g('#g-imp'):'',impPer:cat==='impuestos'?g('#g-imper').replace('-',''):'',fecha:g('#g-fecha'),aQuien:g('#g-aq').trim(),moneda:usd?'USD':'DOP',montoUSD:usd?num(g('#g-usd')):0,monto:num(g('#g-m')),pagadoPor:pp,reembolsado:['s1','s2'].includes(pp)&&$('#g-reemb').checked?(F.orig?.reembolsado||hoy()):'',concepto:g('#g-con').trim(),notas:g('#f-notas').trim(),adj:F.adj||null}}
function vivoG(){
 const v=leerG();
 $('#c-imp').hidden=$('#c-imper').hidden=v.cat!=='impuestos';
 $('#c-usd').hidden=v.moneda!=='USD';$('#l-gm').textContent=v.moneda==='USD'?'Cobrado en pesos':'Monto';
 $('#h-gm').textContent=v.moneda==='USD'?'Lo que salió de la cuenta o tarjeta, en RD$.':'';
 $('#c-greemb').hidden=!['s1','s2'].includes(v.pagadoPor);
 $('#c-ncfav').hidden=!F.orig||!['menores','esperando','colaboradores','otros'].includes(v.cat);
 const h={impuestos:'El pago de impuestos no es un gasto deducible: es para llevar el control.',esperando:'Ya pagaste pero falta la factura con NCF. Cuando llegue, pásala a factura recibida para que vaya en el 606.',colaboradores:'Si la persona factura con NCF, regístralo como factura recibida. Si es persona física sin factura, emítele un E41.',suscripciones:'Las suscripciones del exterior que pagas van mejor con un E47, como pago recurrente.'}[v.cat]||'';
 $('#h-cat').textContent=adap(h);
}
/* formulario: pago recurrente */
function abrirRec(r){
 const v=r||{tipo:'e47',moneda:'USD',frec:'mensual',dia:1,mes:+hoy().slice(5,7),desde:perDe(hoy()),activo:true,cat:'suscripciones'},ed=!!r;
 F={tipo:'r',orig:r};
 $('#dlg').innerHTML=ad`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="t-f"><form class="sheet" id="f-r" novalidate>
 <div class="shh"><div><h2 id="t-f">${ed?esc(v.nombre):'Nuevo pago recurrente'}</h2><p class="muted sm" style="margin:0">Lo registras una vez y cada período te aparece para confirmarlo.</p></div><button type="button" class="x" data-act="cerrar" aria-label="Cerrar">${EQUIS}</button></div>
 <div class="campos">
  <div class="campo full"><label for="r-n">Nombre</label><input id="r-n" value="${esc(v.nombre||'')}" placeholder="Ej.: Correo de la empresa" autocomplete="off"></div>
  <div class="campo full"><label for="r-t">Cómo se registra cada pago</label><select id="r-t"><option value="e47" ${v.tipo==='e47'?'selected':''}>Pago al exterior con E47 (va en el 606)</option><option value="gasto" ${v.tipo!=='e47'?'selected':''}>Pago o gasto sin NCF</option></select><span class="h" id="h-rt"></span></div>
  <div class="campo" id="c-rcat"><label for="r-cat">Categoría</label><select id="r-cat">${CATG.filter(([k])=>k!=='impuestos'&&k!=='esperando').map(([k,t])=>`<option value="${k}" ${v.cat===k?'selected':''}>${t}</option>`).join('')}</select></div>
  <div class="campo"><label for="r-mon">Moneda</label><select id="r-mon"><option value="USD" ${v.moneda==='USD'?'selected':''}>Dólares (US$)</option><option value="DOP" ${v.moneda!=='USD'?'selected':''}>Pesos (RD$)</option></select></div>
  <div class="campo"><label for="r-m">Monto de cada pago</label><input id="r-m" inputmode="decimal" value="${num(v.monto)?m2(v.monto):''}" placeholder="0.00"></div>
  <div class="campo"><label for="r-f">Se cobra cada</label><select id="r-f"><option value="mensual" ${v.frec!=='anual'?'selected':''}>Mes</option><option value="anual" ${v.frec==='anual'?'selected':''}>Año</option></select></div>
  <div class="campo"><label for="r-d">Día del cobro</label><input id="r-d" type="number" min="1" max="31" inputmode="numeric" value="${esc(v.dia)}"></div>
  <div class="campo" id="c-rmes"><label for="r-mes">Mes del cobro</label><select id="r-mes">${MESES.map((t,i)=>`<option value="${i+1}" ${+v.mes===i+1?'selected':''}>${t}</option>`).join('')}</select></div>
  <div class="campo"><label for="r-desde">Desde</label><input id="r-desde" type="month" value="${v.desde?v.desde.slice(0,4)+'-'+v.desde.slice(4):''}"></div>
  <div class="campo"><label for="r-pp">Lo paga</label><select id="r-pp">${optsQuien(v.pagadoPor)}</select></div>
  <div class="campo full" id="c-rret"><label class="check"><input type="checkbox" id="r-ret" ${v.retencion?'checked':''}>Calcular la retención del 15 % de ISR (pagos al exterior)</label><span class="h">Márcala solo cuando la DGII te confirme que este servicio la lleva. Se declara en el IR-17.</span></div>
  <div class="campo full"><label class="check"><input type="checkbox" id="r-act" ${v.activo!==false?'checked':''}>Activo</label></div>
 </div><p class="sm muted" id="r-err" style="margin:10px 0 0"></p>
 <div class="acciones"><button class="btn" type="submit">Guardar</button><button type="button" class="btn gh" data-act="cerrar">Cancelar</button>${ed?`<span class="sp"></span><button type="button" class="btn del" data-act="borrar-r">Eliminar</button>`:''}</div></form></div>`;
 vivoR();F.snap=foto();
}
function leerR(){const g=id=>$(id)?.value??'';return{nombre:g('#r-n').trim(),tipo:g('#r-t'),cat:g('#r-cat'),moneda:g('#r-mon'),monto:num(g('#r-m')),frec:g('#r-f'),dia:Math.min(31,Math.max(1,+g('#r-d')||1)),mes:+g('#r-mes')||1,desde:g('#r-desde').replace('-',''),pagadoPor:g('#r-pp'),retencion:g('#r-t')==='e47'&&$('#r-ret').checked,activo:$('#r-act').checked}}
function vivoR(){const v=leerR();$('#c-rcat').hidden=v.tipo==='e47';$('#c-rret').hidden=v.tipo!=='e47';$('#c-rmes').hidden=v.frec!=='anual';
 $('#h-rt').textContent=v.tipo==='e47'?'Cada cobro abre una factura recibida con un E47 que emites tú, a tu nombre. También va en el 609 (día 15).':'Cada cobro se guarda en Pagos y gastos sin NCF.'}
function csvGastos(P){
 const l=(S.todoG?S.gastos.slice():S.gastos.filter(g=>perDe(g.fecha)===P)).sort((a,b)=>(a.fecha||'').localeCompare(b.fecha||''));
 const rows=[['Fecha','A quién','Categoría','Impuesto','Período','Concepto','Pagado por','Reembolsado','Moneda','Monto US$','Monto RD$','Notas']];
 l.forEach(g=>rows.push([fDMY(g.fecha),g.aQuien||'',catTxt(g.cat),g.imp||'',g.impPer?perTxt(g.impPer):'',g.concepto||'',quienTxt(g.pagadoPor),g.reembolsado?fDMY(g.reembolsado):'',g.moneda||'DOP',num(g.montoUSD)?m2(g.montoUSD):'',m2(montoG(g)),g.notas||'']));
 return '﻿'+rows.map(r=>r.map(csvEsc).join(',')).join('\r\n');
}

function vGastosMes(P){
 const f=r2(S.compras.filter(c=>perDe(c.fecha)===P).reduce((a,c)=>a+sgV(c)*totFC(c),0)),gs=S.gastos.filter(g=>perDe(g.fecha)===P);
 const imp=r2(gs.filter(g=>g.cat==='impuestos').reduce((a,g)=>a+montoG(g),0)),otr=r2(gs.filter(g=>g.cat!=='impuestos').reduce((a,g)=>a+montoG(g),0)),rex=r2(S.compras.filter(c=>perDe(c.fechaPago||c.fecha)===P).reduce((a,c)=>a+num(c.retExt),0));
 return `<section class="card" style="margin-top:18px"><h2>Gastos de ${perTxt(P)}<span class="sp"></span><b class="num">${money(f+imp+otr+rex)}</b></h2><div class="kv"><span class="c"></span><span>Facturas recibidas (606)</span><span class="m num">${money(f)}</span>${rex?`<span class="c"></span><span>Retenciones de pagos al exterior</span><span class="m num">${money(rex)}</span>`:''}<span class="c"></span><span>Impuestos pagados</span><span class="m num">${money(imp)}</span><span class="c"></span><span>Pagos y gastos sin NCF</span><span class="m num">${money(otr)}</span></div><p class="sm muted" style="margin:10px 0 0">Por fecha de cada factura o pago. Los impuestos pagados no se deducen: se muestran para que veas todo lo que salió.</p></section>`;
}
/* ---------- vista: pagos recurrentes ---------- */
const recIco='<span class="recm" title="Pago recurrente" aria-label="Pago recurrente"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4"/></svg></span>';
function recEstado(r){
 const P=S.per;if(r.activo===false)return '<span class="chip">Pausado</span>';
 if(r.frec==='anual'&&+P.slice(4)!==+r.mes)return '<span class="sm muted">No toca este mes</span>';
 if(r.desde&&P<r.desde)return '<span class="sm muted">Empieza '+esc(perTxt(r.desde))+'</span>';
 const g=S.gastos.find(x=>x.recId===r.id&&x.recPer===P),c=S.compras.find(x=>x.recId===r.id&&x.recPer===P);
 if(g)return `<span class="chip c-o">Registrado</span><span class="sub">${money(g.monto)} · sin NCF</span>`;
 if(c)return `<span class="chip c-o">Registrado</span><span class="sub">${money(totFC(c))} · en el 606</span>`;
 if((r.saltados||[]).includes(P))return '<span class="chip">Saltado</span>';
 return recDia(r,P)>hoy()?'<span class="chip c-i">Toca el '+(+recDia(r,P).slice(8))+'</span>':'<span class="chip c-w">Por confirmar</span>';
}
function vRecurrentes(){
 const pend=recPendientes();
 const head=`<div class="head"><div><h1>Pagos <span class="acc">recurrentes</span></h1><p>Suscripciones y pagos fijos. Al confirmarlos pasan a Facturas (606) o a Pagos y gastos sin NCF, según cómo se registren.</p></div><div class="bs"><button class="btn" data-act="nuevo-rec">${MAS}Nuevo</button></div></div>`;
 const pc=pend.length?`<section class="card"><h2>Por confirmar <span class="chip c-w">${pend.length}</span></h2>${pend.map(x=>`<div class="venc"><span class="d"><b>${+x.f.slice(8)}</b><small>${MESES[+x.f.slice(5,7)-1].slice(0,3)}</small></span><span class="t"><b>${esc(x.r.nombre)}</b><span>${x.r.moneda==='USD'?'US$'+m2(x.r.monto):money(x.r.monto)} · ${x.r.tipo==='e47'?'E47 · va en el 606'+(x.r.retencion?' y en el IR-17':''):'Sin NCF · '+esc(catTxt(x.r.cat))}</span></span><span class="e" style="flex-direction:row;align-items:center"><button class="btn gh mini" data-act="rec-saltar" data-id="${x.r.id}" data-p="${x.P}">Saltar</button><button class="btn mini" data-act="rec-conf" data-id="${x.r.id}" data-p="${x.P}">Confirmar</button></span></div>`).join('')}</section>`:(listo()&&S.recurrentes.length?`<section class="card"><p class="muted" style="margin:0">No hay pagos recurrentes por confirmar.</p></section>`:'');
 const lista=`<div class="filtros">${perSel()}</div><section class="card"><h2>Tus pagos recurrentes</h2>${!listo()?cargando:S.recurrentes.length?`<div class="tw"><table class="stack"><thead><tr><th>Nombre</th><th>Cada</th><th class="r">Monto</th><th>Cómo se registra</th><th>Pagó</th><th>${esc(perTxt(S.per))}</th></tr></thead><tbody>${S.recurrentes.slice().sort((a,b)=>(a.nombre||'').localeCompare(b.nombre||'')).map(r=>`<tr class="k" data-act="ed-rec" data-id="${r.id}"><td><b>${esc(r.nombre)}</b></td><td class="sm">${r.frec==='anual'?'Año, el '+(+r.dia)+' de '+MESES[+r.mes-1]:'Mes, el día '+(+r.dia)}</td><td class="r num">${r.moneda==='USD'?'US$'+m2(r.monto):money(r.monto)}</td><td class="sm">${r.tipo==='e47'?'E47 en Facturas (606)'+(r.retencion?' + 15 % al IR-17':''):'Sin NCF · '+esc(catTxt(r.cat))}</td><td class="sm">${esc(quienTxt(r.pagadoPor)||'—')}</td><td><span class="est">${recEstado(r)}</span></td></tr>`).join('')}</tbody></table></div>`:`<div class="vacio"><b>Aún no tienes pagos recurrentes</b>Registra una vez las suscripciones y pagos fijos (programas, internet, alquiler…). Cada mes aparecen aquí para confirmarlos.<br><button class="btn" data-act="nuevo-rec">${MAS}Nuevo pago recurrente</button></div>`}</section>`;
 return head+pc+lista;
}
/* ---------- vista: facturas recibidas ---------- */
function vCompras(){
 const g=S.tabC==='gastos',nF=S.compras.filter(c=>perDe(c.fecha)===S.per).length,nG=S.gastos.filter(x=>perDe(x.fecha)===S.per).length;
 const head=`<div class="head"><div><h1>${g?'Pagos y <span class="acc">gastos</span>':'Facturas <span class="acc">recibidas</span>'}</h1><p>${g?'Lo que pagas sin NCF: impuestos, banco, gastos menores. No entra en el 606.':'Tus compras y gastos con NCF: lo que va en el 606.'}</p></div><div class="bs">${g?`<button class="btn" data-act="nuevo-gasto">${MAS}Nuevo pago</button>`:`<button class="btn gh" data-act="xml">Importar XML</button><button class="btn" data-act="nueva-compra">${MAS}Nueva</button>`}</div></div>`;
 const tabs=`<div class="tabs" role="tablist"><button role="tab" class="${g?'':'on'}" data-act="tab-c" data-t="fact">Facturas (606) <i class="tn">${nF}</i></button><button role="tab" class="${g?'on':''}" data-act="tab-c" data-t="gastos">Pagos y gastos sin NCF <i class="tn">${nG}</i></button></div>`;
 return head+tabs+(g?vGastos():vComprasF());
}
function vComprasF(){
 const P=S.per,q=S.qC.trim().toLowerCase();
 let l=S.todoC?S.compras.slice():S.compras.filter(c=>perDe(c.fecha)===P);
 if(S.sinC)l=l.filter(c=>!c.adj);
 if(q)l=l.filter(c=>[c.nombre,c.rnc,c.ncf,c.concepto,c.notas].some(x=>String(x||'').toLowerCase().includes(q)));
 l.sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')||(b.creado||0)-(a.creado||0));
 const t=l.reduce((a,c)=>{a.m+=totC(c);a.i+=num(c.itbis);a.t+=totFC(c);return a},{m:0,i:0,t:0});
 const filas=l.map(c=>`<tr class="k" data-act="ed-compra" data-id="${c.id}"><td class="num">${fDMY(c.fecha)}</td><td><b>${esc(c.nombre||fmtRNC(c.rnc)||'Sin nombre')}</b>${c.recId?recIco:''}<span class="sub">${esc(c.concepto||TBS[+c.tbs]||'')}</span>${notaL(c)}</td><td><div class="ncfw"><div><span class="ncf">${esc(ncfL(c.ncf))}</span><span class="sub">${esc(ncfTxt(c.ncf))}</span></div>${botonOjo(c,'c')}${botonAdj(c)}</div></td><td class="r num">${money(totC(c))}</td><td class="r num">${money(c.itbis)}</td><td class="r num"><b>${money(totFC(c))}</b></td><td><span class="est">${chipVal(valCompra(c))}</span></td></tr>`).join('');
 return `<div class="filtros">${S.todoC?'':perSel()}<input type="search" id="q-c" placeholder="Buscar suplidor, RNC o NCF" value="${esc(S.qC)}" aria-label="Buscar"><label class="check"><input type="checkbox" data-act="todo-c" ${S.todoC?'checked':''}>Ver todos los meses</label><label class="check"><input type="checkbox" data-act="sin-c" ${S.sinC?'checked':''}>Solo sin PDF</label></div>
 <section class="card" style="padding:10px 14px">${!listo()?cargando:l.length?`<div class="tw"><table class="stack"><thead><tr><th>Fecha</th><th>Suplidor</th><th>NCF</th><th class="r">Subtotal</th><th class="r">ITBIS</th><th class="r">Total</th><th>Estado</th></tr></thead><tbody>${filas}</tbody><tfoot><tr><td></td><td>${l.length} ${l.length===1?'factura':'facturas'}</td><td></td><td class="r num" data-l="Subtotal">${money(t.m)}</td><td class="r num" data-l="ITBIS">${money(t.i)}</td><td class="r num" data-l="Total">${money(t.t)}</td><td></td></tr></tfoot></table></div>`:`<div class="vacio"><b>${q?'Nada con esa búsqueda':'Sin facturas recibidas en '+perTxt(P)}</b>${q?'':'Registra cada factura de compra o gasto con su NCF. Si el mes no tuvo compras, el 606 se envía en cero.'}${q?'':`<br><button class="btn" data-act="nueva-compra">${MAS}Registrar factura</button>`}</div>`}</section>`;
}

/* ---------- vista: facturas emitidas ---------- */
function vVentas(){
 const P=S.per,q=S.qV.trim().toLowerCase();
 let l=S.todoV?S.ventas.slice():S.ventas.filter(v=>perDe(v.fecha)===P);
 if(S.sinV)l=l.filter(v=>!v.adj);
 if(q)l=l.filter(v=>[v.nombre,v.rnc,v.ncf,v.concepto,v.notas].some(x=>String(x||'').toLowerCase().includes(q)));
 l.sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')||(b.creado||0)-(a.creado||0));
 const t=l.reduce((a,v)=>{a.m+=sgV(v)*num(v.monto);a.i+=sgV(v)*num(v.itbis);a.t+=sgV(v)*totV(v);return a},{m:0,i:0,t:0});
 const filas=l.map(v=>{const pend=r2(totV(v)-cobradoV(v)),nc=ncfInfo(v.ncf).base==='04';return `<tr class="k" data-act="ed-venta" data-id="${v.id}"><td class="num">${fDMY(v.fecha)}</td><td><b>${esc(v.nombre||(+v.tid===3?v.rnc:fmtRNC(v.rnc))||'Sin nombre')}</b><span class="sub">${esc(v.concepto||'')}</span>${notaL(v)}</td><td><div class="ncfw"><div><span class="ncf">${esc(ncfL(v.ncf))}</span><span class="sub">${esc(ncfTxt(v.ncf))}</span></div>${botonOjo(v,'v')}${botonAdj(v)}</div></td><td class="r num">${nc?'−':''}${money(v.monto)}</td><td class="r num">${nc?'−':''}${money(v.itbis)}</td><td class="r num"><b>${nc?'−':''}${money(totV(v))}</b></td><td><span class="est">${chipVal(valVenta(v))}${!nc&&pend>.009?`<span class="chip c-w num">Por cobrar ${money(pend)}</span>`:!nc?'<span class="chip c-o">Cobrada</span>':''}</span></td></tr>`}).join('');
 return `<div class="head"><div><h1>Facturas <span class="acc">emitidas</span></h1><p>Tus ventas: alimentan el IT-1 y, si hay NCF de papel, el 607.</p></div><div class="bs"><button class="btn gh" data-act="xml">Importar XML</button><button class="btn" data-act="nueva-venta">${MAS}Nueva</button></div></div>
 <div class="filtros">${S.todoV?'':perSel()}<input type="search" id="q-v" placeholder="Buscar cliente, RNC o NCF" value="${esc(S.qV)}" aria-label="Buscar"><label class="check"><input type="checkbox" data-act="todo-v" ${S.todoV?'checked':''}>Ver todos los meses</label><label class="check"><input type="checkbox" data-act="sin-v" ${S.sinV?'checked':''}>Solo sin PDF</label></div>
 <section class="card" style="padding:10px 14px">${!listo()?cargando:l.length?`<div class="tw"><table class="stack"><thead><tr><th>Fecha</th><th>Cliente</th><th>NCF</th><th class="r">Subtotal</th><th class="r">ITBIS</th><th class="r">Total</th><th>Estado</th></tr></thead><tbody>${filas}</tbody><tfoot><tr><td></td><td>${l.length} ${l.length===1?'factura':'facturas'}</td><td></td><td class="r num" data-l="Subtotal">${money(t.m)}</td><td class="r num" data-l="ITBIS">${money(t.i)}</td><td class="r num" data-l="Total">${money(t.t)}</td><td></td></tr></tfoot></table></div>`:`<div class="vacio"><b>${q?'Nada con esa búsqueda':'Sin facturas emitidas en '+perTxt(P)}</b>${q?'':'Registra las facturas que emitiste, con NCF de papel (B01) o electrónicas (E31).'}${q?'':`<br><button class="btn" data-act="nueva-venta">${MAS}Registrar factura</button>`}</div>`}</section>${vCobrosMes()}`;
}

function vCobrosMes(){
 if(!listo())return'';const P=S.per,l=cobrosDe(P),tot=r2(l.reduce((a,c)=>a+num(c.monto),0));
 const pend=r2(S.ventas.filter(v=>ncfInfo(v.ncf).base!=='04').reduce((a,v)=>a+Math.max(0,totV(v)-cobradoV(v)),0));
 return `<section class="card"><h2>Cobros de ${perTxt(P)}<span class="sp"></span><span class="chip c-o num">${money(tot)}</span></h2><p class="sm muted" style="margin:0 0 6px">Lo que entró este mes, sin importar cuándo se facturó. Por cobrar de todas tus facturas: <b class="num">${money(pend)}</b>.</p>
 ${l.length?`<div class="tw"><table class="stack"><thead><tr><th>Fecha</th><th>Cliente</th><th>Factura</th><th>Nota</th><th class="r">Monto</th></tr></thead><tbody>${l.map(c=>`<tr class="k" data-act="ed-venta" data-id="${c.v.id}"><td class="num">${fDMY(c.fecha)}</td><td><b>${esc(c.v.nombre||'Sin nombre')}</b></td><td><span class="ncf">${esc(ncfL(c.v.ncf))}</span><span class="sub">${fDMY(c.v.fecha)}</span></td><td>${esc(c.nota||'')}</td><td class="r num">${money(c.monto)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted" style="margin:6px 0 0">No registraste cobros con fecha en este mes. Agrégalos dentro de cada factura.</p>'}</section>`;
}
function abrirSeq(q){
 const v=q||{tipo:'E31',desde:1,hasta:'',vence:''},ed=!!q;
 $('#dlg').innerHTML=`<div class="modal" role="dialog" aria-modal="true"><form class="sheet chico" id="f-s" novalidate><div class="shh"><div><h2>${ed?'Secuencia '+esc(v.tipo):'Nueva secuencia'}</h2><p class="muted sm" style="margin:0">Los números que te autorizó la DGII.</p></div><button type="button" class="x" data-act="cerrar" aria-label="Cerrar">${EQUIS}</button></div>
 <div class="campos"><div class="campo full"><label for="s-tipo">Tipo de comprobante</label><select id="s-tipo">${SEQT.map(t=>`<option value="${t}" ${v.tipo===t?'selected':''}>${t} · ${NCFT[t[0]==='E'?E2B[t.slice(1)]:t.slice(1)]}</option>`).join('')}</select></div>
 <div class="campo"><label for="s-desde">Desde el número</label><input id="s-desde" inputmode="numeric" value="${esc(v.desde)}" placeholder="1"></div><div class="campo"><label for="s-hasta">Hasta el número</label><input id="s-hasta" inputmode="numeric" value="${esc(v.hasta)}" placeholder="500"></div>
 <div class="campo full"><label for="s-vence">Fecha de vencimiento</label><input id="s-vence" type="date" value="${esc(v.vence||'')}"><span class="h">Sale en la autorización de la Oficina Virtual.</span></div></div>
 <p class="sm muted" id="s-err" style="margin:10px 0 0"></p>
 <div class="acciones"><button class="btn" type="submit">Guardar</button><button type="button" class="btn gh" data-act="cerrar">Cancelar</button>${ed?`<span class="sp"></span><button type="button" class="btn del" data-act="borrar-seq">Eliminar</button>`:''}</div></form></div>`;
 F={tipo:'s',orig:q};F.snap=foto();
}
const leerS=()=>({t:$('#s-tipo')?.value,d:dig($('#s-desde')?.value),h:dig($('#s-hasta')?.value),v:$('#s-vence')?.value||''});
function vSecuencias(){
 const l=S.secuencias.slice().sort((a,b)=>a.tipo.localeCompare(b.tipo)||+a.desde-+b.desde);
 return `<section class="card" style="max-width:720px"><h2>Secuencias autorizadas<span class="sp"></span><button class="btn gh mini" data-act="nueva-seq">+ Agregar</button></h2><p class="muted sm" style="margin:0 0 8px">Te aviso cuando una se esté agotando o por vencer, y la sugerencia de «siguiente NCF» sale de aquí.</p>
 ${l.length?`<div class="tw"><table class="stack"><thead><tr><th>Tipo</th><th>Rango</th><th>Vence</th><th class="r">Quedan</th><th>Estado</th></tr></thead><tbody>${l.map(q=>{const e=estadoSeq(q);return `<tr class="k" data-act="ed-seq" data-id="${q.id}"><td><b>${esc(q.tipo)}</b></td><td class="num">${esc(q.desde)} – ${esc(q.hasta)}</td><td class="num">${q.vence?fDMY(q.vence):'—'}</td><td class="r num">${e.quedan} de ${e.tot}</td><td><span class="chip ${e.nivel==='r'?'c-e':e.nivel==='w'?'c-w':'c-o'}">${esc(e.txt)}</span></td></tr>`}).join('')}</tbody></table></div>`:'<p class="muted" style="margin:6px 0 0">Aún no registras secuencias. Agrega la de E31 con su rango y vencimiento.</p>'}</section>`;
}

/* ---------- vista: reportes ---------- */
function bloqueErrores(lista,tipo){
 const E=[],W=[];if(!rncOk())E.push('<li><span>Falta tu cédula o RNC: ponlo en <a href="#ajustes">Ajustes</a></span></li>');lista.forEach(o=>{const r=tipo==='c'?valCompra(o):valVenta(o),n=esc((o.nombre||'Sin nombre')+' · '+(ncfL(o.ncf)||'sin NCF'));r.E.forEach(e=>E.push(`<li><span><a href="#" data-act="ed-${tipo==='c'?'compra':'venta'}" data-id="${o.id}">${n}</a>: ${esc(e)}</span></li>`));r.W.forEach(w=>W.push(`<li class="w"><span><a href="#" data-act="ed-${tipo==='c'?'compra':'venta'}" data-id="${o.id}">${n}</a>: ${esc(w)}</span></li>`))});
 return{E,W,html:E.length||W.length?`<ul class="errs" style="margin-top:14px">${E.join('')}${W.join('')}</ul>`:''};
}
/* ---------- vista de la guía del IT-1 ---------- */
const TAG={tu:'<span class="tag t-tu">Escribe</span>',vacia:'<span class="tag t-vac">Dejar vacía</span>',auto:'<span class="tag t-auto">Se calcula sola</span>',na:'<span class="tag t-vac">No habilitada</span>'};
function filaIT(x){
 if(x.k==='grupo')return `<div class="it-g2">${esc(x.c)} · ${esc(x.t)}</div>`;
 const tipo=x.k==='tu'&&!num(x.m)&&!x.n?'vacia':x.k;
 let val='';
 if(tipo==='tu')val=`${x.n!==undefined?`<span class="it-n">${x.n} ${x.n===1?'NCF':'NCF'}</span>`:''}<b class="num">${x.pct?esc(x.m)+' %':money(x.m)}</b>${TAG.tu}`;
 else if(tipo==='auto')val=`<span class="num it-a">${x.n!==undefined&&x.n?x.n+' NCF · ':''}${money(x.m)}</span>${TAG.auto}`;
 else val=TAG[tipo];
 return `<div class="it-r ${tipo==='tu'?'es-tu':tipo==='auto'?'es-auto':'es-vac'}"><span class="it-c">${x.c}</span><span class="it-t">${esc(x.t)}${x.nota?`<small>${x.nota}</small>`:''}</span><span class="it-v">${val}</span></div>`;
}
const secIT=(titulo,filas,intro='')=>`<section class="card it-s"><h2>${esc(titulo)}</h2>${intro?`<p class="sm muted it-i">${intro}</p>`:''}<div class="it-l">${filas.map(filaIT).join('')}</div></section>`;
function tablaIX(r){
 const cel=(v,auto)=>num(v)?`<span class="num ${auto?'it-a':''}">${money(v)}</span>`:'<span class="it-d">—</span>';
 const fila=(c,t,o,auto,sub)=>`<tr class="${auto?'es-auto':num(colTot(o))?'es-tu':'es-vac'}${sub?' sub':''}"><td class="it-c">${c}</td><td>${esc(t)}</td><td class="r">${cel(o.cl,auto)}</td><td class="r">${cel(o.sv,auto)}</td><td class="r">${cel(o.im,auto)}</td><td class="r">${cel(colTot(o),true)}</td><td>${auto?TAG.auto:num(colTot(o))?TAG.tu:TAG.vacia}</td></tr>`;
 const z=col0(),h=t=>`<tr class="it-g"><td></td><td colspan="6">${t}</td></tr>`;
 return `<div class="tw"><table class="stack ix"><thead><tr><th></th><th>Casilla</th><th class="r">Compras locales</th><th class="r">Servicios</th><th class="r">Importaciones</th><th class="r">Total</th><th></th></tr></thead><tbody>
 ${h('A) No deducible (llevado al costo/gasto)')}${fila(45,'En operaciones de productores de bienes o servicios exentos',z)}${fila(46,'A incluir en activos (Categoría I)',z)}${fila(47,'Otros ITBIS pagados no deducibles',r.r47)}${fila(48,'Total ITBIS no deducible (45+46+47)',r.r48,1)}
 ${h('B) Deducible')}${fila(49,'En la producción y/o venta de bienes exportados',z)}${fila(50,'En la producción y/o venta de bienes gravados',S.cfg.act==='bienes'?r.r51:z)}${fila(51,'En la prestación de servicios gravados',S.cfg.act==='bienes'?z:r.r51)}${fila(52,'Total ITBIS deducible no sujeto a proporcionalidad (49+50+51)',r.r52,1)}
 ${h('C) ITBIS sujeto a proporcionalidad (Art. 349 del Código Tributario)')}${fila(53,'ITBIS sujeto a proporcionalidad',r.r53)}
 <tr class="${r.coef?'es-tu':'es-vac'}"><td class="it-c">54</td><td>Coeficiente de proporcionalidad ((casillas 2 + 5 + 10 del IT-1) / casilla 1 del IT-1) × 100</td><td colspan="4" class="r">${r.coef?`<b class="num">${r.coef} %</b>`:'<span class="it-d">—</span>'}</td><td>${r.coef?TAG.tu:TAG.vacia}</td></tr>
 ${fila(55,'ITBIS admitido por aplicación de proporcionalidad (53 × 54)',r.r55,1)}${fila(56,'Total ITBIS deducible (52+55)',r.r56,1)}
 </tbody></table></div>`;
}
function vIT1(P){
 const r=calcIT1(P),m=mes(P),ant=perMas(P,-1),sub=S.tabI||'anexo';
 const ok=[],mal=[];
 if(Math.abs(r2(colTot(r.r52)+colTot(r.r53))-r.adel606)>.01)mal.push(`Las casillas 52 y 53 del Anexo A suman ${money(colTot(r.r52)+colTot(r.r53))}, pero el «ITBIS por adelantar» de tu 606 es ${money(r.adel606)}. La Oficina Virtual no te dejará enviar hasta que coincidan.`);
 else ok.push(`El ITBIS deducible coincide con el «ITBIS por adelantar» del 606 (${money(r.adel606)}).`);
 if(Math.abs(r.s60-r.ret606)>1)mal.push(`La casilla 60 (ITBIS retenido) da ${money(r.s60)} y en el 606 retuviste ${money(r.ret606)}. Revisa las retenciones de la sección A.`);
 else if(r.ret606)ok.push(`Las retenciones de la sección A coinciden con el 606 (${money(r.ret606)}).`);
 if(Math.abs(r.itbisFact-r.i16)>1)mal.push(`El ITBIS de tus facturas suma ${money(r.itbisFact)} y la casilla 16 da ${money(r.i16)}. Revisa si alguna venta es exenta.`);
 ok.push('La suma de las casillas 11 a 15 es igual a la casilla 10.');
 const saTxt=r.sa.fuente==='tuyo'?'Lo escribiste tú para este mes.':r.sa.fuente==='anterior'?`Viene de la casilla 34 «Nuevo saldo a favor» de ${perTxt(r.sa.per)}.`:'No hay meses anteriores registrados.';
 const resumen=`<section class="card it-top"><div class="it-tot"><div><span class="lbl">Total general · casilla 68</span><div class="big num">${money(r.i68)}</div><p class="sm muted" style="margin:6px 0 0">Compáralo con la Oficina Virtual antes de enviar. Vence el 20 de ${MESES[+perMas(P,1).slice(4)-1]}.</p></div>
 <div class="it-desg"><div><span>Casilla 38 · Total a pagar (ITBIS)</span><b class="num">${money(r.i38)}</b></div><div><span>Casilla 67 · Total a pagar (retenciones)</span><b class="num">${money(r.s67)}</b></div>${r.i34?`<div><span>Casilla 34 · Nuevo saldo a favor</span><b class="num" style="color:var(--o-ink)">${money(r.i34)}</b></div>`:''}</div></div>
 <ul class="it-chk">${mal.map(t=>`<li class="mal">${esc(t)}</li>`).join('')}${ok.map(t=>`<li class="ok">${esc(t)}</li>`).join('')}</ul>
 <div class="bs" style="margin-top:12px"><span class="sm muted">Leyenda:</span>${TAG.tu}${TAG.auto}${TAG.vacia}<span class="sp" style="flex:1"></span><button class="btn gh mini" data-act="marcar" data-k="sit1">${m.sit1?'Desmarcar envío':'Ya lo envié'}</button></div></section>`;
 const tabs=`<div class="tabs" style="margin-top:18px">${[['anexo','Anexo A'],['it1','Formulario IT-1']].map(([k,l])=>`<button class="${sub===k?'on':''}" data-act="tab-i" data-t="${k}">${l}</button>`).join('')}</div>`;
 const fp=r.III,iv=r.IV,TV=['Efectivo','Cheque/Transferencia','Tarjeta Débito/Crédito','A Crédito','Bonos o Certificado de regalo','Permutas','Otras formas de venta'];
 const TI=['Ingresos por Operaciones (No Financieros)','Ingresos Financieros','Ingresos Extraordinarios','Ingresos por Arrendamientos','Ingresos por Ventas de Activos Depreciables','Otros ingresos'];
 const NA=['Comprobante Válido para Crédito Fiscal (01 y 31)','Comprobantes de Consumo (02 y 32)','Comprobantes Nota de Débito (03 y 33)','Comprobantes Nota de Crédito (04 y 34)','Comprobante Registro Único de Ingresos (12)','Comprobante registro Regímenes Especiales (14 y 44)','Comprobantes Gubernamentales (15 y 45)','Comprobantes para Exportaciones (16 y 46)'];
 const anexo=secIT('II. Operaciones reportadas en el 607, libro de ventas y factura electrónica (e-NCF) por tipo de NCF',[
   ...r.A.map((x,i)=>({c:x.c,t:NA[i],k:'tu',m:x.m,n:x.n?x.n:undefined})),
   {c:9,t:'Otras Operaciones (Positivas)',k:'vacia'},{c:10,t:'Otras Operaciones (Negativas)',k:'vacia'},
   {c:11,t:'Total Operaciones (Sumar casillas 1+2+3-4+5+6+7+8+9-10)',k:'auto',m:r.a11,n:r.a11n}],
   'Monto facturado sin impuestos. Si facturas con e-CF, la Oficina Virtual no llena las casillas 1 a 8: escribe la cantidad de NCF y el monto.')
  +secIT('III. Operaciones reportadas en el 607, libro de ventas y factura electrónica (e-NCF) por tipo de venta (monto total incluyendo impuestos)',[...fp.map((x,i)=>({c:x.c,t:TV[i],k:'tu',m:x.m})),{c:19,t:'Total operaciones por tipo de venta',k:'auto',m:r.a19}],'Con ITBIS incluido. No tiene que coincidir con la casilla 11.')
  +secIT('IV. Operaciones reportadas en el 607, libro de ventas y factura electrónica (e-NCF) por tipo de ingreso',[...iv.map((x,i)=>({c:x.c,t:TI[i],k:'tu',m:x.m})),{c:26,t:'Total por tipo de ingreso',k:'auto',m:r.a26}],'Sin impuestos.')
  +secIT('V. Pagos computables por retenciones/percepción',[{c:27,t:'Pagos Computables por Retenciones (Norma No. 08-04)',k:'vacia'},{c:28,t:'Pagos Computables por ventas de pasajes de transporte aéreo (Norma No. 02-05) (BSP-IATA)',k:'vacia'},{c:29,t:'Pagos Computables por otras Retenciones (Norma No. 02-05)',k:'tu',m:r.a29},{c:30,t:'Pagos Computables por ventas de paquetes de alojamiento y ocupación',k:'vacia'},{c:31,t:'Crédito por retención realizada por entidades del Estado',k:'tu',m:r.a31},{c:32,t:'Pagos Computables por ITBIS percibido',k:'na'},{c:33,t:'Total Pagos Computables por Retenciones/Percepción',k:'auto',m:r.a33}],'Lo que te retuvieron tus clientes, según la fecha de la retención. Si no te retuvieron nada, todo va vacío.'+(r.isrMe?` Además te retuvieron ${money(r.isrMe)} de ISR: eso no va en el IT-1.`:''))
  +secIT('VI. Operaciones de constructoras',[{c:34,t:'Dirección Técnica (Art. 4, Norma 07-07)',k:'vacia'},{c:35,t:'Contrato de Administración (Art. 4 Párrafo I, Norma 07-07)',k:'vacia'},{c:36,t:'Asesorías / Honorarios',k:'vacia'},{c:37,t:'Total Operaciones Constructoras',k:'auto',m:0},{c:38,t:'Operaciones no sujetas a ITBIS por servicios de construcción',k:'auto',m:0}],'Solo para servicios de construcción: si no es tu caso, todo va vacío.')
  +secIT('VII. Operaciones de comisionistas',[{c:39,t:'Ventas de Bienes por Comisión',k:'vacia'},{c:40,t:'Ventas de servicios en nombre de terceros',k:'vacia'},{c:41,t:'Total operaciones Comisionistas',k:'auto',m:0},{c:42,t:'Operaciones No Sujetas a ITBIS por Comisiones',k:'auto',m:0}],'Solo si cobras comisiones por vender a nombre de otros.')
  +secIT('VIII. Datos informativos',[{c:43,t:'Total Notas de Crédito emitidas con más de treinta (30) días desde la facturación (Art. 338 CT)',k:'vacia'},{c:44,t:'Total facturas en Comprobantes Fiscales para Regímenes Especiales (Proviene del Formato 606)',k:'auto',m:r2(S.compras.filter(c=>perDe(c.fecha)===P&&ncfInfo(c.ncf).base==='14').reduce((a,c)=>a+totC(c),0))}])
  +`<section class="card it-s"><h2>IX. ITBIS pagado</h2><p class="sm muted it-i">Cada fila dice para qué usaste lo que compraste y cada columna qué compraste: <b>Compras locales</b> para bienes y <b>Servicios</b> para servicios. ${S.cfg.act==='bienes'?'Como vendes bienes gravados, el ITBIS que adelantas va en la <b>casilla 50</b>. Por ejemplo, el alquiler va en la 50, columna Servicios.':'Como prestas servicios gravados, el ITBIS que adelantas va en la <b>casilla 51</b>. Por ejemplo, el alquiler va en la 51, columna Servicios.'} Lo decide la actividad que elegiste en Ajustes. Lo que llevaste al costo va en la 47.</p>${tablaIX(r)}</section>`;
 const it1=secIT('II. Ingresos por operaciones',[
   {c:1,t:'Total de Operaciones del periodo (Proviene de la casilla 11 del Anexo A)',k:'auto',m:r.i1},
   {c:'II.A',t:'No gravadas',k:'grupo'},
   {c:2,t:'Ingresos por Exportaciones de Bienes según Art. 342 CT',k:'vacia'},{c:3,t:'Ingresos por Exportaciones de Servicios según Art. 344 CT y Art. 14 Literal j), Reglamento 293-11',k:'tu',m:r.i3},{c:4,t:'Ingresos por ventas locales de bienes o servicios exentos Art. 343 CT',k:'tu',m:r.i4},{c:5,t:'Ingresos por ventas de bienes o servicios exentos por destino',k:'vacia'},{c:6,t:'No sujetas a ITBIS por Servicios de Construcción (Proviene de la casilla 38 del Anexo A)',k:'auto',m:0},{c:7,t:'No sujetas a ITBIS por Comisiones (Proviene de la casilla 42 del Anexo A)',k:'auto',m:0},{c:8,t:'Ingresos por Ventas Locales de Bienes Exentos según Párrafos III y IV, Art. 343 CT',k:'vacia'},{c:9,t:'Total Ingresos por Operaciones No Gravadas',k:'auto',m:r.i9},
   {c:'II.B',t:'Gravadas',k:'grupo'},
   {c:10,t:'Total Ingresos por Operaciones gravadas (Restar casillas 1-9)',k:'auto',m:r.i10},
   {c:11,t:'Operaciones gravadas al 18%',k:'tu',m:r.i11,nota:'La Oficina Virtual no la llena: escríbela a mano. La suma de las casillas 11 a 15 debe ser igual a la casilla 10.'},
   {c:12,t:'Operaciones gravadas al 16%',k:'vacia'},{c:13,t:'Operaciones gravadas al 9% (Ley No. 690-16)',k:'vacia'},{c:14,t:'Operaciones gravadas al 8% (Ley No. 690-16)',k:'vacia'},{c:15,t:'Operaciones gravadas por ventas de Activos Depreciables (Categoría 2 y 3)',k:'vacia'}])
  +secIT('III. Liquidación',[
   {c:16,t:'ITBIS cobrado (18% de la casilla 11)',k:'auto',m:r.i16},{c:17,t:'ITBIS cobrado (16% de la casilla 12)',k:'auto',m:0},{c:18,t:'ITBIS cobrado (9% de la casilla 13) (Ley No. 690-16)',k:'auto',m:0},{c:19,t:'ITBIS cobrado (8% de la casilla 14) (Ley No. 690-16)',k:'auto',m:0},{c:20,t:'ITBIS cobrado por ventas de Activos depreciables (Categoría 2 y 3) (18% de la casilla 15)',k:'auto',m:0},{c:21,t:'Total ITBIS cobrado',k:'auto',m:r.i21},
   {c:22,t:'ITBIS pagado en Compras Locales (Proviene de la casilla 56 del Anexo A)',k:'auto',m:r.i22},{c:23,t:'ITBIS pagado por Servicios Deducibles (Proviene de la casilla 56 del Anexo A)',k:'auto',m:r.i23},{c:24,t:'ITBIS pagado en Importaciones (Proviene de la casilla 56 del Anexo A)',k:'auto',m:0},{c:25,t:'Total ITBIS deducible',k:'auto',m:r.i25},
   {c:26,t:'Impuesto a Pagar',k:'auto',m:r.i26},{c:27,t:'Saldo a Favor',k:'auto',m:r.i27},
   {c:28,t:'Saldos Compensables Autorizados (Otros Impuestos) y/o Reembolsos',k:'vacia'},
   {c:29,t:'Saldo a Favor Anterior',k:'tu',m:r.i29,nota:'Sale de la casilla 34 «Nuevo saldo a favor» del IT-1 del mes anterior. '+esc(saTxt)},
   {c:30,t:'Total Pagos Computables por Retenciones (Proviene de la casilla 33 del Anexo A)',k:'auto',m:r.i30},{c:31,t:'Otros Pagos Computables a Cuenta',k:'vacia'},{c:32,t:'Compensaciones y/o Reembolsos Autorizados',k:'vacia'},
   {c:33,t:'Diferencia a Pagar',k:'auto',m:r.i33},{c:34,t:'Nuevo Saldo a Favor',k:'auto',m:r.i34}])
  +`<section class="card it-s"><h2>Saldo a favor anterior · casilla 29</h2><p class="sm muted it-i">${esc(saTxt)} Se guarda por mes, y el nuevo saldo a favor pasa solo al mes siguiente. Escríbelo aquí solo si el de la Oficina Virtual es distinto.</p><div class="bs"><div class="monto" style="max-width:260px;flex:1"><span>RD$</span><input id="saldo-ant" inputmode="decimal" value="${r.sa.fuente==='tuyo'?m2(r.i29):''}" placeholder="${m2(r.i29)}" aria-label="Saldo a favor anterior"></div>${r.sa.fuente==='tuyo'?`<button class="btn gh mini" data-act="saldo-auto">Usar el de ${perTxt(ant)}</button>`:''}</div></section>`
  +secIT('IV. Penalidades',[{c:35,t:'Recargos',k:'vacia'},{c:36,t:'Interés Indemnizatorio',k:'vacia'},{c:37,t:'Sanciones',k:'vacia'}],'Vacías si declaras y pagas a tiempo.')
  +secIT('V. Monto a pagar',[{c:38,t:'Total a Pagar (Sumar casillas 33+35+36+37)',k:'auto',m:r.i38}])
  +`<section class="card it-s"><h2>A. ITBIS retenido / ITBIS percibido</h2><p class="sm muted it-i">Es para cuando <b>tú</b> le retienes ITBIS a otro, por ejemplo al pagarle a una persona física con un E41. Va por la fecha de pago. Si no retuviste nada, todo va vacío.</p>
  ${r.RA.length?`<div class="tw"><table class="stack"><thead><tr><th>Suplidor</th><th>Factura</th><th>Casilla</th><th class="r">Monto pagado</th><th class="r">ITBIS (casilla)</th></tr></thead><tbody>${r.RA.map(x=>`<tr class="k" data-act="ed-compra" data-id="${x.c.id}"><td><b>${esc(x.c.nombre||'Sin nombre')}</b></td><td><span class="ncf">${esc(ncfL(x.c.ncf))}</span></td><td class="num">${x.cas}</td><td class="r num">${money(x.base)}</td><td class="r num">${money(x.dgii)} · ${x.icas}${Math.abs(x.dgii-x.ret)>1?`<span class="sub" style="color:var(--w-ink)">Registraste ${money(x.ret)}</span>`:''}</td></tr>`).join('')}</tbody></table></div>`:''}
  <div class="it-l" style="margin-top:8px">${[
   {c:39,t:'Servicios sujetos a retención personas físicas',k:'tu',m:r.s39},{c:40,t:'Servicios sujetos a retención entidades no lucrativas (Norma No. 01-11)',k:'vacia'},{c:41,t:'Total servicios sujetos a retención a personas físicas y entidades no lucrativas',k:'auto',m:r.s41},
   {c:42,t:'Servicios sujetos a retención sociedades (Norma No. 07-09)',k:'tu',m:r.s42},{c:43,t:'Servicios sujetos a retención sociedades (Norma No. 02-05 y 07-07)',k:'tu',m:r.s43},
   {c:44,t:'Bienes o servicios sujetos a retención a contribuyentes acogidos al RST (operaciones gravadas al 18%)',k:'vacia'},{c:45,t:'Bienes o servicios sujetos a retención a contribuyentes acogidos al RST (operaciones gravadas al 16%)',k:'vacia'},{c:46,t:'Total bienes o servicios sujetos a retención a contribuyentes acogidos al RST (44+45)',k:'auto',m:0},
   {c:47,t:'Bienes sujetos a retención de comprobante de compras (operaciones gravadas al 18%) (Norma No. 08-10 y 05-19)',k:'tu',m:r.s47},{c:48,t:'Bienes sujetos a retención de comprobante de compras (operaciones gravadas al 16%) (Norma No. 08-10 y 05-19)',k:'vacia'},{c:49,t:'Total bienes sujetos a retención comprobantes de compras (47+48)',k:'auto',m:r.s49},
   {c:50,t:'ITBIS por servicios sujetos a retención personas físicas y entidades no lucrativas (18% de la casilla 41)',k:'auto',m:r.s50},{c:51,t:'ITBIS por servicios sujetos a retención sociedades (18% de la casilla 42) (Norma No. 07-09)',k:'auto',m:r.s51},{c:52,t:'ITBIS por servicios sujetos a retención sociedades (18% de la casilla 43 por 0.30) (Norma No. 02-05 y 07-07)',k:'auto',m:r.s52},
   {c:53,t:'ITBIS retenido a contribuyentes acogidos al RST (18% de la casilla 44)',k:'auto',m:0},{c:54,t:'ITBIS retenido a contribuyentes acogidos al RST (16% de la casilla 45)',k:'auto',m:0},{c:55,t:'Total ITBIS retenido a contribuyentes acogidos al RST (53+54)',k:'auto',m:0},
   {c:56,t:'ITBIS por bienes sujetos a retención de comprobante de compras (18% de la casilla 47)',k:'auto',m:r.s56,nota:+P.slice(4)===4?'En abril esta casilla no se llena sola: escríbela tú.':''},{c:57,t:'ITBIS por bienes sujetos a retención de comprobante de compras (16% de la casilla 48)',k:'auto',m:0},{c:58,t:'Total por bienes sujetos a retención de comprobante de compras (56+57)',k:'auto',m:r.s58},
   {c:59,t:'Total ITBIS percibido en venta',k:'na'},{c:60,t:'Impuesto a pagar (Sumar casillas 50+51+52+55+58+59)',k:'auto',m:r.s60},{c:61,t:'Pagos computables a cuenta',k:'vacia'},{c:62,t:'Diferencia a pagar (si el valor de las casillas 60-61 es positivo)',k:'auto',m:r.s62},{c:63,t:'Nuevo saldo a favor (si el valor de las casillas 60-61 es negativo)',k:'auto',m:0}].map(filaIT).join('')}</div></section>`
  +secIT('B. Penalidades',[{c:64,t:'Recargos',k:'vacia'},{c:65,t:'Interés Indemnizatorio',k:'vacia'},{c:66,t:'Sanciones',k:'vacia'}],'Vacías si declaras y pagas a tiempo.')
  +secIT('C. Monto a pagar',[{c:67,t:'Total a pagar (Sumar casillas 62+64+65+66)',k:'auto',m:r.s67}])
  +secIT('Total general',[{c:68,t:'Total general (Sumar casillas 38+67)',k:'auto',m:r.i68}]);
 return resumen+tabs+(sub==='anexo'?anexo:it1)+`<p class="sm muted" style="margin:16px 4px 0">Supone que todas tus ventas gravadas van al 18 %. Revisa cada casilla contra la Oficina Virtual antes de enviar.</p>`;
}

/* ---------- según el registro: persona física, SRL y RST ---------- */
const regDe=Y=>S.cfg.reg&&S.cfg.reg!=='ns'&&+Y>=(+S.cfg.desde||0)?S.cfg.reg:'ord';
const esRST=()=>regDe(S.per.slice(0,4))!=='ord';
const nomAnual=Y=>{const g=regDe(Y);return g==='rstc'?'RS3':g==='rsti'?(esPF()?'RS1':'RS2'):esPF()?'IR-1':'IR-2'};
const regTxt=Y=>{const g=regDe(Y);return (esPF()?'Persona física':'SRL / empresa')+(g==='rsti'?' · RST por ingresos':g==='rstc'?' · RST por compras':'')};
/* último día laborable; el 27 de febrero es feriado */
function ultLab(y,m){const d=new Date(y,m,0);while([0,6].includes(d.getDay())||(m===2&&d.getDate()===27))d.setDate(d.getDate()-1);return isoD(d)}
const cierreM=()=>esPF()?12:(+S.cfg.cierre||12);
const ejer=Y=>{const f=Y+pad(cierreM());return [...Array(12).keys()].map(i=>perMas(f,i-11))};
const enPer=(p,Y)=>{const e=ejer(Y);return !!p&&p>=e[0]&&p<=e[11]};
const enEj=(f,Y)=>enPer(perDe(f),Y);
function limAnual(Y){if(regDe(Y)!=='ord')return ultLab(+Y+1,2);if(esPF())return (+Y+1)+'-03-31';const d=new Date(+Y,cierreM(),0);d.setDate(d.getDate()+120);return isoD(d)}
/* textos que no aplican en el RST */
const RSTX=[['Tus compras y gastos con NCF: lo que va en el 606.','Tus compras y gastos con NCF.'],['Facturas (606)','Facturas'],['Facturas recibidas (606)','Facturas recibidas'],['Con NCF · va en el 606','Con NCF'],['Con NCF va en el 606. Sin NCF queda solo para tu control.','Con NCF cuenta como compra. Sin NCF queda solo para tu control.'],['Compra o gasto del negocio. Va en el 606.','Compra o gasto del negocio.'],['Va en el 606 de','Mes'],[' Va en el IT-1 y, si es NCF de papel, en el 607.',''],['Mes del ITBIS','Mes'],['Papel · va en el 607','Papel'],['Tus ventas: alimentan el IT-1 y, si hay NCF de papel, el 607.','Tus ventas del año.'],[' Si el mes no tuvo compras, el 606 se envía en cero.',''],['No entra en el 606 ni en el IT-1.','Es solo para tu control.'],['No entran en el 606 ni en el IT-1.','Es solo para tu control.'],['No entra en el 606.','Es solo para tu control.'],['así va en el 606 y se deduce','así queda entre tus compras'],[' (va en el 606)',''],[' · va en el 606',''],[' · en el 606',''],['para que vaya en el 606','para que cuente como compra'],['ITBIS por adelantar','ITBIS de la compra'],['No va en el 606: se declara en el IR-17','Se declara en el IR-17'],['Va en el encabezado del 606 y del 607.','La tuya, o el RNC de tu empresa.'],['sin factura no va en el 606','sin factura no cuenta como compra'],['Los datos que van en los archivos de la DGII.','Tus datos y cómo declaras.']];
const adap=h=>esRST()?RSTX.reduce((a,[x,y])=>a.split(x).join(y),h):h;
const ad=(s,...v)=>adap(s.map((x,i)=>x+(i<v.length?v[i]:'')).join(''));

/* registro: se pregunta una sola vez; después se cambia en Ajustes */
function camposPerfil(p,c){
 const y=new Date().getFullYear(),o=(v,t,s)=>`<option value="${v}" ${String(s)===String(v)?'selected':''}>${t}</option>`,rg=c.reg||(c.perfil||p==='c'?'':'?');
 return `<div class="campo"><label for="${p}-tipo">¿Cómo estás registrado en la DGII?</label><select id="${p}-tipo">${o('fisica','Persona física',c.tipo)}${o('empresa','SRL u otra empresa',c.tipo)}</select></div>
 <div class="campo"><label for="${p}-reg">¿Estás en el Régimen Simplificado (RST)?</label><select id="${p}-reg">${rg==='?'?o('?','Elige',rg):''}${o('','No, en el régimen ordinario',rg)}${o('rsti','Sí, por ingresos',rg)}${o('rstc','Sí, por compras',rg)}${o('ns','No sé',rg)}</select><span class="h" data-v="ns">Al RST se entra por solicitud. Si nunca lo pediste, lo normal es que estés en el ordinario. Confírmalo en tu Oficina Virtual.</span><span class="h" data-v="rst">El RST agropecuario (RS4) no está incluido.</span></div>
 <div class="campo" data-v="rst"><label for="${p}-desde">¿Desde qué año estás en el RST?</label><select id="${p}-desde">${[...Array(9).keys()].map(i=>o(y-i,y-i,c.desde||y)).join('')}</select><span class="h">Los años anteriores quedan en el régimen ordinario.</span></div>
 <div class="campo"><label for="${p}-act">Actividad principal</label><select id="${p}-act">${o('servicios','Prestación de servicios',c.act)}${o('bienes','Venta de bienes',c.act)}</select></div>
 <div class="campo" data-v="emp"><label for="${p}-cierre">Mes en que cierra el año fiscal</label><select id="${p}-cierre">${[12,3,6,9].map(m=>o(m,MESES[m-1][0].toUpperCase()+MESES[m-1].slice(1),c.cierre||12)).join('')}</select></div>`;
}
function verPerfil(p){const g=k=>$('#'+p+'-'+k)?.value,r=g('reg'),e=g('tipo')==='empresa',f=$('#'+p+'-tipo').closest('form');
 const si={ns:r==='ns',rst:r==='rsti'||r==='rstc',emp:e};f.querySelectorAll('[data-v]').forEach(x=>x.hidden=!si[x.dataset.v]);f.querySelectorAll('.soc').forEach(x=>x.hidden=!e)}
function leerPerfil(p){const g=k=>$('#'+p+'-'+k).value,reg=g('reg');return{tipo:g('tipo'),reg:reg==='?'?'':reg,desde:['rsti','rstc'].includes(reg)?g('desde'):'',act:g('act'),cierre:g('cierre'),perfil:'1'}}
const malRNC=(r,t)=>!tipoIdDe(r)?'Revisa el número: la cédula tiene 11 dígitos y el RNC, 9.':t==='empresa'&&dig(r).length!==9?'Una empresa se registra con su RNC, de 9 dígitos.':'';
function abrirRegistro(){
 const c=S.cfg;F=null;
 $('#dlg').innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="t-reg"><form class="sheet" id="f-reg" novalidate><h2 id="t-reg">Cuéntanos cómo declaras</h2><p class="muted" style="margin:0">Con esto la app te muestra solo los formularios y fechas que te tocan. Puedes cambiarlo en Ajustes.</p>
 <div class="campos">${camposPerfil('g',c)}<div class="campo"><label for="g-razon">Nombre completo o razón social</label><input id="g-razon" value="${esc(c.razon||usuario?.nombre||'')}" autocomplete="off"></div><div class="campo"><label for="g-rnc">Cédula o RNC</label><input id="g-rnc" inputmode="numeric" value="${esc(fmtRNC(c.rnc))}" autocomplete="off"></div></div>
 <p class="ac-e" id="g-err" role="alert" style="margin-top:12px"></p><div class="acciones"><button class="btn" type="submit">Empezar</button><span class="sp"></span><button type="button" class="btn gh" data-act="cuenta-salir">Cerrar sesión</button></div></form></div>`;
 verPerfil('g');$('#g-tipo').focus();
}

/* ---------- escala del ISR de personas físicas ---------- */
const ESC=Y=>+Y>=2027?[480000,[685000,.15],[910000,.2],[4800000,.25],[Infinity,.27]]:[416220,[624329,.15],[867123,.2],[Infinity,.25]];
/* los fijos de cada tramo hasta 2026 son los de la tabla oficial, redondeados */
const FIJO=[0,31216,79776];
function isrPF(x,Y,sinEx){const [ex,...t]=ESC(Y),of=+Y<=2026&&!sinEx;let a=sinEx?0:ex,i=0;for(let k=0;k<t.length;k++){const [h,q]=t[k];if(x<=a)break;if(of)i=FIJO[k];i+=(Math.min(x,h)-a)*q;a=h}return r2(i)}
const topeEdu=Y=>+Y>=2026?r2(ESC(Y)[0]*.3):104055;
const hayEscala=Y=>+Y>=2018&&+Y<=2027;

/* ---------- IR-2: resumen anual de la empresa ---------- */
function calcIR2(Y){
 const r=calcIR1(Y),n=k=>num(r.m[k]),per=Math.min(n('yPer'),Math.max(0,r.antes)),neta=r2(r.antes-per),tasa=+Y>=2026&&+Y<=2028&&r.ing>=1e9?30:27,imp=r2(Math.max(0,neta)*tasa/100);
 const d=r2(imp-r.ant-r.ret-n('yRet')-n('ySaf')),act=r2(n('yAct')*.01),difAct=Math.max(0,r2(act-imp));
 return{...r,per,neta,tasa,imp,pagar:Math.max(0,d),favor:Math.max(0,-d),act,difAct};
}
const anInp=(m,k,ph)=>`<div class="monto"><span>RD$</span><input id="${k}" data-ry="${k}" inputmode="decimal" placeholder="${ph||'0.00'}" value="${m[k]===undefined||m[k]===''?'':m2(m[k])}" aria-labelledby="l-${k}"></div>`;
const anF=(c,t,v,h='')=>`<div class="it-r"><span class="it-c">${c}</span><span class="it-t">${t}${h?`<small>${h}</small>`:''}</span><span class="it-v"><b class="num">${money(v)}</b></span></div>`;
const anI=(m,c,t,k,h='',ph)=>`<div class="it-r es-tu"><span class="it-c">${c}</span><span class="it-t" id="l-${k}">${t}${h?`<small>${h}</small>`:''}</span><span class="it-v">${anInp(m,k,ph)}</span></div>`;
const anSec=(t,i,x)=>`<section class="card it-s"><h2>${t}</h2>${i?`<p class="sm muted it-i">${i}</p>`:''}<div class="it-l">${x}</div></section>`;
const anAv=l=>l.length?`<ul class="errs" style="margin-top:14px">${l.map(t=>`<li class="w">${esc(t)}</li>`).join('')}</ul>`:'';
const anBtn=m=>`<div class="bs" style="margin-top:16px"><button class="btn gh" data-act="csv-a">${BAJAR}Exportar a Excel</button><button class="btn gh" data-act="marcar-a">${m.sir1?'Desmarcar envío':'Ya lo envié'}</button>${m.sir1?`<span class="chip c-o">Enviado ${fEnv(m.sir1)}</span>`:''}</div>`;
function avisosAnuales(r){const av=[];
 if(r.vacios.length)av.push('Sin facturas en '+r.vacios.join(', ')+'. Si hubo movimiento, el resumen está incompleto.');
 if(r.errs)av.push(r.errs+(r.errs===1?' factura del año tiene':' facturas del año tienen')+' errores por corregir.');
 return av}
function vIR2(){
 const Y=S.per.slice(0,4),r=calcIR2(Y),m=r.m,e=ejer(Y),lim=limAnual(Y),av=avisosAnuales(r);
 const b=r.IT.filter(x=>x.d<-1);if(b.length)av.push('En '+b.map(x=>perTxt(x.P)).join(', ')+' hay más ventas registradas que las de tu IT-1. Revisa ese mes: el cálculo usa las facturas.');
 if(r.fCons)av.push('Dejé fuera '+money(r.fCons)+' en facturas de consumo: no sustentan gastos.');
 if(r.fAct)av.push('Compraste '+money(r.fAct)+' en activos. No se restan completos: escribe la depreciación del año.');
 if(r.fSin)av.push('Dejé fuera '+money(r.fSin)+' en pagos sin NCF. Ponlos en nómina y otros gastos solo si tienen sustento.');
 if(r.difAct)av.push('El 1 % de los activos supera el ISR liquidado: la diferencia de '+money(r.difAct)+' se paga como impuesto sobre activos, en dos cuotas.');
 const si=l=>l.filter(x=>x[2]).map(x=>anF('',x[1],x[2])).join('');
 return `<section class="card it-top"><div class="it-tot"><div><span class="lbl">${r.favor?'Saldo a favor de ISR estimado':'ISR a pagar estimado'}</span><div class="big num">${money(r.favor||r.pagar)}</div><p class="sm muted" style="margin:6px 0 0">Ejercicio de ${perTxt(e[0])} a ${perTxt(e[11])}. Vence el ${fDMY(lim)}. Sin recargos ni intereses.</p></div><div class="it-desg"><div><span>Ingresos</span><b class="num">${money(r.ing)}</b></div><div><span>Costos y gastos</span><b class="num">${money(r.gas)}</b></div><div><span>ISR liquidado (${r.tasa} %)</span><b class="num">${money(r.imp)}</b></div></div></div>${anAv(av)}${anBtn(m)}</section>`
 +(lim<hoy()||m.atr||m.rect?`<section class="card">${modoSel('A'+Y,m,'Este año ya venció. ¿Qué vas a hacer con el IR-2 de '+Y+'?')}<p class="sm muted" style="margin:12px 0 0">${m.rect?'Guarda los documentos que sustentan los cambios y confirma en tu administración local si se hace en persona.':'Termina primero los meses del ejercicio. Los recargos e intereses los agrega la DGII.'}</p></section>`:'')
 +vTraer(Y,r)
 +anSec('Ingresos','Sin ITBIS, por la fecha de cada factura. Lo resaltado lo escribes tú.',(si(r.ING)||`<p class="muted">Sin facturas emitidas en este ejercicio.</p>`)+anI(m,'','Otros ingresos que no están en facturas','ySal')+anF('','<b>Total de ingresos</b>',r.ing))
 +anSec('Costos y gastos','Salen de tus facturas recibidas.',(si(r.GAS)||'<p class="muted">Sin facturas recibidas que cuenten en este ejercicio.</p>')+anI(m,'','Inventario inicial','yInvI')+anI(m,'','Inventario final','yInvF','Se resta.')+anI(m,'','Nómina, TSS y otros gastos sustentados que no están en el 606','yNom','No repitas lo que ya salió arriba.')+anI(m,'','Depreciación del año','yDep')+anF('','<b>Total de costos y gastos</b>',r.gas)+anF('','<b>Beneficio o pérdida antes de impuestos</b>',r.ben))
 +anSec('Ajustes fiscales e ISR','',anI(m,'','Ajustes positivos','yNoAd','Gastos no admitidos: multas, recargos, el propio ISR, gastos sin sustento.')+anI(m,'','Ajustes negativos','yExen','Ingresos exentos o no sujetos a ISR.')+anI(m,'','Pérdidas de años anteriores que puedes compensar','yPer','Solo la parte que la ley te permite usar este año. Pídesela a tu contador.')+anF('','<b>Renta neta imponible</b>',r.neta)+anF('',`<b>ISR liquidado (${r.tasa} %)</b>`,r.imp))
 +anSec('Lo que ya pagaste','',anF('','ISR que te retuvieron, según tus facturas',r.ret)+anI(m,'','Otras retenciones','yRet')+anI(m,'','Anticipos pagados','yAnt',r.antAuto?'Tomé '+money(r.antAuto)+' de los pagos registrados como «Anticipo ISR». Escríbelo solo si es distinto.':'',m2(r.antAuto))+anI(m,'','Saldo a favor del año anterior','ySaf')+anF('','<b>'+(r.favor?'Saldo a favor':'Diferencia a pagar')+'</b>',r.favor||r.pagar))
 +anSec('Impuesto sobre activos','Se compara con el ISR liquidado y solo se paga la diferencia.',anI(m,'','Total de activos imponibles','yAct','Sale del balance general.')+anF('','1 % de los activos',r.act)+anF('','<b>Impuesto sobre activos a pagar</b>',r.difAct))
 +`<section class="card"><h2>Lo que completa tu contador</h2><ul style="margin:0;padding-left:20px;display:grid;gap:4px"><li>Balance general y estado de resultados.</li><li>Activos fijos y su depreciación.</li><li>Ajustes fiscales (Anexo G).</li><li>Beneficiario final (Anexos H-1 y H-2), obligatorios en cada declaración.</li></ul><p class="sm muted" style="margin:12px 0 0">Este resumen es la base del IR-2, no la declaración. Los anexos se envían antes que el IR-2.</p></section>`;
}

/* ---------- IR-17: retenciones que hace la empresa ---------- */
const tasaPF=f=>f&&f<'2026-07-01'?10:15;
const R17=[['r17div','Dividendos pagados (10 %)'],['r17comp','Retribuciones complementarias'],['r17otr','Otras retenciones que no están en facturas']];
const man17=P=>{const m=mes(P);return r2(R17.reduce((a,[k])=>a+num(m[k]),0))};
function vIR17(P){
 const m=mes(P),l=S.compras.filter(c=>perDe(c.fechaPago)===P&&num(c.isrRet)>0),x=S.compras.filter(c=>perDe(c.fechaPago||c.fecha)===P&&num(c.retExt)>0),tot=calcIT1(P).isrRetHecho;
 const av=l.filter(c=>[1,2].includes(+c.tipoRet)&&tipoIdDe(c.rnc)===2&&Math.abs(num(c.isrRet)-totC(c)*tasaPF(c.fechaPago)/100)>1).map(c=>(c.nombre||fmtRNC(c.rnc))+': retuviste '+money(c.isrRet)+' y el '+tasaPF(c.fechaPago)+' % sería '+money(totC(c)*tasaPF(c.fechaPago)/100)+'.');
 const grupo=RET.map((t,i)=>{const g=l.filter(c=>+c.tipoRet===i);return i&&g.length?anF('',t,g.reduce((a,c)=>a+num(c.isrRet),0),'Sobre '+money(g.reduce((a,c)=>a+totC(c),0))+', '+g.length+(g.length===1?' factura':' facturas')):''}).join('')+(x.length?anF('','Pagos al exterior',x.reduce((a,c)=>a+num(c.retExt),0),'Sobre '+money(x.reduce((a,c)=>a+totC(c),0))):'');
 return `<section class="card it-top"><div class="it-tot"><div><span class="lbl">ISR retenido por pagar</span><div class="big num">${money(tot)}</div><p class="sm muted" style="margin:6px 0 0">Vence el 10 de ${MESES[+perMas(P,1).slice(4)-1]}. Cuenta por la fecha en que pagaste.</p></div></div>${anAv(av)}<div class="bs" style="margin-top:16px"><button class="btn gh" data-act="marcar" data-k="sir17">${m.sir17?'Desmarcar envío':'Ya lo envié'}</button>${m.sir17?`<span class="chip c-o">Enviado ${fEnv(m.sir17)}</span>`:''}</div></section>`
 +anSec('Retenciones del mes','',(grupo||'<p class="muted">No registraste retenciones en facturas pagadas este mes.</p>')+R17.map(([k,t])=>`<div class="it-r es-tu"><span class="it-c"></span><span class="it-t" id="l-${k}">${t}</span><span class="it-v"><div class="monto"><span>RD$</span><input id="${k}" data-r17="${k}" inputmode="decimal" placeholder="0.00" value="${m[k]===undefined||m[k]===''?'':m2(m[k])}" aria-labelledby="l-${k}"></div></span></div>`).join('')+anF('','<b>Total</b>',tot))
 +`<section class="card"><h2>A quién le retienes</h2><p style="margin:0">A las personas físicas, por honorarios y alquileres: 10 % en pagos hasta junio de 2026 y 15 % desde julio de 2026. Al registrar la factura, la app te ofrece calcularlo. La retención de salarios (IR-3) y la TSS no están incluidas.</p></section>`;
}

/* ---------- RST: RS1, RS2 y RS3 ---------- */
const TOPE={2026:{rsti:12068181.09,rstc:55485890.09}};
function calcRST(Y){
 const m=mes('A'+Y),n=k=>num(m[k]),b=o=>ncfInfo(o.ncf).base,sum=(l,f)=>r2(l.reduce((a,x)=>a+f(x),0)),g=regDe(Y),pf=esPF();
 const vs=S.ventas.filter(v=>anoDe(v.fecha)===Y),cs=S.compras.filter(c=>anoDe(c.fecha)===Y),sg=c=>b(c)==='04'?-1:1,pos=vs.filter(v=>b(v)!=='04'),tg=(...t)=>sum(pos.filter(v=>t.includes(+v.ting||1)),v=>num(v.monto));
 const ING=[[S.cfg.act==='bienes'?'Ventas de bienes':pf?'Servicios y honorarios':'Servicios',tg(1)],['Alquileres',tg(4)],['Otros ingresos',tg(3,6)],['Ingresos financieros',tg(2)],['Venta de activos',tg(5)],['Notas de crédito',-sum(vs.filter(v=>b(v)==='04'),v=>num(v.monto))]];
 const ing=r2(ING.reduce((a,x)=>a+x[1],0)+n('yFal')),ret=sum(S.ventas.filter(v=>anoDe(v.fechaRet)===Y),v=>num(v.isrRet)),cred=r2(ret+n('yRet')+n('yAnt')+n('ySaf'));
 const o={m,g,pf,ING,ing,ret,cred,nV:vs.length,nC:cs.length,vs,cs,errs:cs.filter(c=>valCompra(c).E.length).length+vs.filter(v=>valVenta(v).E.length).length};
 if(g==='rsti'){
  o.grav=Math.max(0,r2(ing-n('yExen')));
  if(pf){o.adm=r2(o.grav*.4);o.topeEd=r2(Math.min(o.grav*.1,topeEdu(Y)));o.edu=Math.min(n('yEdu'),o.topeEd);o.neta=Math.max(0,r2(o.grav-o.adm-o.edu));o.imp=hayEscala(Y)?isrPF(o.neta,Y):0}
  else o.imp=r2(o.grav*.07);
 }else{
  const ok=cs.filter(c=>b(c)!=='02'),val=c=>sg(c)*totC(c);
  o.suj=sum(ok.filter(c=>+c.tbs===9),val);o.noSuj=sum(ok.filter(c=>+c.tbs!==9),val);o.fCons=sum(cs.filter(c=>b(c)==='02'),val);
  o.comp=Math.max(0,r2(o.suj+n('yImp')+n('yAj')));
  const ant=mes('A'+(+Y-1));o.mar=m.yMar===undefined||m.yMar===''?num(ant.yMar):n('yMar');o.pit=num(m.yPit)||num(ant.yPit)||100;
  o.neta=r2(o.comp*o.mar/100);o.isr=pf?isrPF(o.neta,Y,true):r2(o.neta*.27);o.itb=r2(o.neta*.18*o.pit/100);o.imp=r2(o.isr+o.itb);
 }
 const d=r2(o.imp-cred);o.pagar=Math.max(0,d);o.favor=Math.max(0,-d);
 const ms=g==='rsti'&&pf?[2,8]:[3,6,9,12],c=Math.floor(o.pagar/ms.length*100)/100;
 o.cuotas=ms.map((q,i)=>({k:'cuo'+(i+1),f:ultLab(+Y+1,q),m:i===ms.length-1?r2(o.pagar-c*(ms.length-1)):c,hecho:m['cuo'+(i+1)]||''}));
 return o;
}
function vRST(Y){
 const r=calcRST(Y),m=r.m,F_=nomAnual(Y),lim=limAnual(Y),i=r.g==='rsti',av=[],tp=(TOPE[Y]||{})[r.g],base=i?r.ing:r.comp;
 if(r.errs)av.push(r.errs+(r.errs===1?' factura del año tiene':' facturas del año tienen')+' errores por corregir.');
 if(tp&&base>tp)av.push('Pasaste el tope de '+money(tp)+' para seguir en el RST. Consulta en la DGII qué debes hacer.');
 else if(tp&&base>tp*.85)av.push('Vas por '+Math.round(base/tp*100)+' % del tope del RST ('+money(tp)+').');
 if(+Y>=2027)av.push('La Ley 30-26 cambió los topes y las categorías del RST. Confirma en la DGII las reglas de '+Y+' antes de declarar: este cálculo usa las anteriores.');
 if(i&&r.pf&&!hayEscala(Y))av.push('La escala de '+Y+' no está incluida: aquí no se calcula el impuesto.');
 if(i&&!r.pf)av.push('Usé los ingresos sin ITBIS. La tasa del 7 % cubre el ISR y el ITBIS.');
 if(!i&&!r.mar)av.push('Falta el margen de tu actividad: sin él no se calcula el impuesto.');
 if(!i&&r.fCons)av.push('Dejé fuera '+money(r.fCons)+' en facturas de consumo.');
 if(!i&&r.pf&&r.neta>ESC(Y)[1][0])av.push('Apliqué la tasa por tramos y sin la exención. Compárala con la que te ponga la Oficina Virtual.');
 const top=`<section class="card it-top"><div class="it-tot"><div><span class="lbl">${r.favor?'Saldo a favor estimado':'Impuesto a pagar estimado'}</span><div class="big num">${money(r.favor||r.pagar)}</div><p class="sm muted" style="margin:6px 0 0">${F_} de ${Y}. Vence el ${fDMY(lim)}. Sin recargos ni intereses.</p></div><div class="it-desg"><div><span>${i?'Ingresos del año':'Compras que cuentan'}</span><b class="num">${money(base)}</b></div>${i?'':`<div><span>ISR</span><b class="num">${money(r.isr)}</b></div><div><span>ITBIS</span><b class="num">${money(r.itb)}</b></div>`}<div><span>Impuesto liquidado</span><b class="num">${money(r.imp)}</b></div></div></div>${anAv(av)}${anBtn(m)}</section>`;
 const cuo=r.pagar?`<section class="card"><h2>${r.cuotas.length===2?'Dos cuotas':'Cuatro cuotas'}</h2>${r.cuotas.map((c,j)=>`<div class="venc ${c.hecho?'hecho':''}"><span class="d"><b>${+c.f.slice(8)}</b><small>${MESES[+c.f.slice(5,7)-1].slice(0,3)}</small></span><span class="t"><b>Cuota ${j+1} · ${money(c.m)}</b><span>${fDMY(c.f)}</span></span><span class="e">${c.hecho?`<span class="chip c-o">Pagada ${fDMY(c.hecho)}</span>`:diasA(c.f)<0?'<span class="chip c-e">Vencida</span>':''}<button class="btn gh mini" data-act="cuota" data-k="${c.k}">${c.hecho?'Desmarcar':'Ya la pagué'}</button></span></div>`).join('')}<p class="sm muted" style="margin:10px 0 0">Cada fecha es el último día laborable del mes. Revisa si hay feriados.</p></section>`:'';
 const cr=anSec('Lo que ya te retuvieron o pagaste','',anF('','ISR que te retuvieron, según tus facturas',r.ret)+anI(m,'','Otras retenciones','yRet','Con su certificación.')+anI(m,'','Anticipos y pagos a cuenta','yAnt')+anI(m,'','Saldo a favor anterior','ySaf')+anF('','<b>'+(r.favor?'Saldo a favor':'Diferencia a pagar')+'</b>',r.favor||r.pagar));
 let cu='';
 if(i){
  cu=anSec('Ingresos','Por la fecha de cada factura, sin ITBIS. Lo resaltado lo escribes tú.',(r.ING.filter(x=>x[1]).map(x=>anF('',x[0],x[1])).join('')||`<p class="muted">Sin facturas emitidas en ${Y}.</p>`)+anI(m,'','Ingresos que no están en facturas','yFal')+anF('','<b>Total de ingresos</b>',r.ing)+anI(m,r.pf?'10':'','Ingresos exentos incluidos arriba','yExen','Necesitas certificaciones que los avalen.')+anF('','<b>Ingresos gravados</b>',r.grav))
  +(r.pf?anSec('Impuesto','No tienes que sustentar gastos: la ley admite el 40 %.',anF('','40 % de gastos admitidos',-r.adm)+anI(m,'16','Gastos educativos','yEdu','Tope de este año: '+money(r.topeEd)+'.')+anF('','<b>Renta neta, antes de la exención</b>',r.neta,'Exención anual: '+money(ESC(Y)[0])+'.')+anF('','<b>Impuesto liquidado</b>',r.imp)):anSec('Impuesto','',anF('','<b>7 % de los ingresos</b>',r.imp)));
 }else{
  cu=anSec('Compras','Cuentan las que registraste como «parte del costo de venta», sin ITBIS.',anF('','Compras de mercancía',r.suj)+anI(m,'','Importaciones','yImp')+anI(m,'','Ajuste','yAj','Lo que falte o sobre contra el total que trae la DGII. Puede ser negativo.')+anF('7','<b>Compras que cuentan</b>',r.comp)+anF('3','No sujetas: servicios, banco y otros gastos',r.noSuj,'No entran en el cálculo.'))
  +anSec('Impuesto','El margen depende de tu actividad. Está en el Anexo D de la Norma 07-14 y la Oficina Virtual lo pone sola en la casilla 8 del RS3.',`<div class="it-r es-tu"><span class="it-c">8</span><span class="it-t" id="l-yMar">Margen de tu actividad, en %</span><span class="it-v"><input id="yMar" data-ry="yMar" inputmode="decimal" style="width:130px;text-align:right" placeholder="0.00" value="${r.mar||''}" aria-labelledby="l-yMar"></span></div>`+anF('12','<b>Renta neta imponible</b>',r.neta)+anF('',r.pf?'ISR, según tu tramo':'ISR (27 %)',r.isr)+`<div class="it-r es-tu"><span class="it-c"></span><span class="it-t" id="l-yPit">Parte del margen que paga ITBIS</span><span class="it-v"><select id="yPit" data-ry="yPit" style="width:auto" aria-labelledby="l-yPit">${[[100,'100 %, general'],[60,'60 %, sobre todo alimentos'],[25,'25 %, farmacia']].map(([v,t])=>`<option value="${v}" ${r.pit===v?'selected':''}>${t}</option>`).join('')}</select></span></div>`+anF('','ITBIS (18 %)',r.itb)+anF('','<b>Impuesto liquidado</b>',r.imp));
 }
 return top+cuo+cu+cr+`<section class="card"><h2>Lo que te ahorra el RST</h2><p style="margin:0">No envías 606, 607 ni IT-1 cada mes, y no pagas anticipos. Sigues emitiendo tus facturas con NCF y guardando las de tus compras. Si le retienes a alguien, consulta en la DGII si te toca el IR-17.</p><p class="sm muted" style="margin:10px 0 0">Es una guía: compara el resultado con el ${F_} de la Oficina Virtual antes de enviarlo.</p></section>`;
}
function csvRST(Y){const r=calcRST(Y),f=m2,R=[['Resumen '+nomAnual(Y),Y],['Contribuyente',S.cfg.razon||'',fmtRNC(S.cfg.rnc)],[]];
 if(r.g==='rsti')R.push(...r.ING.filter(x=>x[1]).map(x=>[x[0],f(x[1])]),['Ingresos sin factura',f(num(r.m.yFal))],['Total de ingresos',f(r.ing)],['Ingresos gravados',f(r.grav)],...(r.pf?[['40 % admitido',f(-r.adm)],['Gastos educativos',f(-r.edu)],['Renta neta',f(r.neta)]]:[]));
 else R.push(['Compras que cuentan',f(r.comp)],['No sujetas',f(r.noSuj)],['Margen %',r.mar],['Renta neta imponible',f(r.neta)],['ISR',f(r.isr)],['ITBIS',f(r.itb)]);
 R.push(['Impuesto liquidado',f(r.imp)],['Retenciones y pagos',f(r.cred)],['Diferencia a pagar',f(r.pagar)],['Saldo a favor',f(r.favor)],[],['Facturas emitidas'],['Fecha','Cliente','RNC/Cédula','NCF','Monto','ITBIS','ISR retenido']);
 const o=l=>l.slice().sort((a,b)=>(a.fecha||'').localeCompare(b.fecha||''));
 o(r.vs).forEach(v=>R.push([fDMY(v.fecha),v.nombre,+v.tid===3?v.rnc:fmtRNC(v.rnc),ncfL(v.ncf),f(sgV(v)*num(v.monto)),f(sgV(v)*num(v.itbis)),f(num(v.isrRet))]));
 R.push([],['Facturas recibidas'],['Fecha','Suplidor','RNC/Cédula','NCF','Tipo de gasto','Monto sin ITBIS']);o(r.cs).forEach(c=>R.push([fDMY(c.fecha),c.nombre,fmtRNC(c.rnc),ncfL(c.ncf),TBS[+c.tbs]||'',f(sgV(c)*totC(c))]));
 return '\ufeff'+R.map(x=>x.map(csvEsc).join(',')).join('\r\n')}
/* avisos de la declaración anual y de las cuotas */
function alAnual(){
 const al=[],y=+hoy().slice(0,4);if(S.cfg.reg==='ns')al.push(['','Confirma si estás en el RST','De eso depende lo que declaras. Cámbialo en Ajustes','Ajustes','ajustes']);
 for(let Y=y-1;Y<=y;Y++){const k=mes('A'+Y),l=limAnual(Y),fin=ejer(String(Y))[11]<perDe(hoy()),d=diasA(l);
  if(fin&&!k.sir1&&d>=0&&d<=92)al.push([d<=10?'r':'',nomAnual(Y)+' de '+Y+': vence el '+fDMY(l),'Revisa el resumen del año',nomAnual(Y),'reportes']);
  if(fin&&regDe(Y)!=='ord'){const r=calcRST(String(Y));if(r.pagar)r.cuotas.forEach((c,i)=>{const q=diasA(c.f);if(!c.hecho&&q<=30)al.push([q<=5?'r':'','Cuota '+(i+1)+' del RST: '+money(c.m),q<0?'Venció el '+fDMY(c.f):'Vence el '+fDMY(c.f),nomAnual(Y),'reportes'])})}}
 return al}
function vInicioRST(P){
 const Y=P.slice(0,4),r=calcRST(Y),i=r.g==='rsti',h=new Date().getHours(),sal=h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches',al=[];
 if(!rncOk())al.push(['r','Completa tus datos','Falta tu cédula o RNC','Ajustes','ajustes']);al.push(...alAnual());
 const ec=S.compras.filter(c=>perDe(c.fecha)===P&&valCompra(c).E.length).length,ev=S.ventas.filter(v=>perDe(v.fecha)===P&&valVenta(v).E.length).length;
 if(ec)al.push(['r',ec+(ec===1?' factura recibida con errores':' facturas recibidas con errores'),'Corrígelas','Recibidas','compras']);if(ev)al.push(['r',ev+(ev===1?' factura emitida con errores':' facturas emitidas con errores'),'Corrígelas','Emitidas','ventas']);
 const xc=S.ventas.filter(v=>ncfInfo(v.ncf).base!=='04'&&totV(v)-cobradoV(v)>.009);if(xc.length)al.push(['g',xc.length+(xc.length===1?' factura por cobrar':' facturas por cobrar'),money(xc.reduce((a,v)=>a+totV(v)-cobradoV(v),0))+' pendiente en total','Emitidas','ventas']);
 S.secuencias.forEach(q=>{const e=estadoSeq(q);if(e.nivel!=='ok')al.push([e.nivel==='r'?'r':'','Secuencia '+q.tipo+': '+e.txt.toLowerCase(),'Solicita una nueva en la Oficina Virtual','Ajustes','ajustes'])});
 const rp=recPendientes();if(rp.length)al.push(['',rp.length+(rp.length===1?' pago recurrente por confirmar':' pagos recurrentes por confirmar'),rp.map(x=>x.r.nombre).join(', '),'Recurrentes','recurrentes']);
 const vm=r2(S.ventas.filter(v=>perDe(v.fecha)===P).reduce((a,v)=>a+sgV(v)*num(v.monto),0)),cm=r2(S.compras.filter(c=>perDe(c.fecha)===P).reduce((a,c)=>a+sgV(c)*totC(c),0)),ret=calcIT1(P).isrRetHecho;
 const fe=[{f:limAnual(Y),t:nomAnual(Y)+' · declaración de '+Y,s:'Una sola declaración al año'},...r.cuotas.map((c,j)=>({f:c.f,t:'Cuota '+(j+1),s:r.pagar?'Estimada: '+money(c.m):'Según lo que resulte a pagar'}))];
 return `<section class="card hero"><div class="t"><span class="chip" style="align-self:flex-start">${regTxt(Y)}</span><h1>${S.cfg.nombre?`${sal}, <span class="acc">${esc(S.cfg.nombre)}</span>`:sal}</h1><p>No envías reportes cada mes. Registra tus ${i?'ventas':'compras'} y la app va armando tu ${nomAnual(Y)}.</p><div class="bs" style="padding-top:4px">${perSel()}<button class="btn ${i?'gh':''}" data-act="nueva-compra">${ABAJO}Factura recibida</button><button class="btn ${i?'':'gh'}" data-act="nueva-venta">${ARRIBA}Factura emitida</button></div></div>
 <div class="res"><span class="lbl">Impuesto de ${Y}, hasta ahora</span><strong class="num">${money(r.pagar)}</strong><span class="sm muted">${nomAnual(Y)}, vence el ${fDMY(limAnual(Y))}</span><div class="cif"><div><b class="num">${money(i?r.ing:r.comp)}</b><span>${i?'Ingresos':'Compras que cuentan'} del año</span></div><div><b class="num">${money(r.cred)}</b><span>Retenciones y pagos</span></div><div><b class="num">${money(vm)}</b><span>Ventas de ${perTxt(P)}</span></div><div><b class="num">${money(cm)}</b><span>Compras de ${perTxt(P)}</span></div></div></div></section>
 <div class="grid" style="margin-top:18px;align-items:start"><section class="card"><h2>Fechas de ${nomAnual(Y)} ${Y}</h2>${!listo()?cargando:fe.map(x=>`<div class="venc"><span class="d"><b>${+x.f.slice(8)}</b><small>${MESES[+x.f.slice(5,7)-1].slice(0,3)}</small></span><span class="t"><b>${x.t}</b><span>${x.s}</span></span><span class="e"><span class="sm muted num">${x.f.slice(0,4)}</span></span></div>`).join('')}${ret?`<p class="sm muted" style="margin:10px 0 0">Retuviste ${money(ret)} de ISR en ${perTxt(P)}. Consulta en la DGII si debes declararlo en el IR-17, a más tardar el día 10.</p>`:''}</section>
 <section class="card"><h2>Requiere atención</h2>${!listo()?cargando:al.length?al.map(([c,t,s,sec,v])=>`<button class="alerta" data-ir="${v}"><span class="dot ${c}"></span><span class="t"><b>${esc(t)}</b><span>${esc(s)}</span></span><i>${sec} ›</i></button>`).join(''):'<p class="muted" style="margin:0">Todo en orden.</p>'}</section></div>${listo()?vGastosMes(P):''}`;
}
/* ---------- IR-1: resumen anual de persona física ---------- */
const anoDe=f=>String(f||'').slice(0,4);
function calcIR1(Y){
 const m=mes('A'+Y),n=k=>num(m[k]),b=o=>ncfInfo(o.ncf).base,sum=(l,f)=>r2(l.reduce((a,x)=>a+f(x),0));
 const ej=ejer(Y),def=v=>esPF()&&+v.ting===4&&num(v.isrRet)>0&&(v.fechaRet||'')>='2026-07-01';
 const vs=S.ventas.filter(v=>enEj(v.fecha,Y)),pos=vs.filter(v=>b(v)!=='04'),loc=pos.filter(v=>b(v)!=='16'&&!def(v)),tg=(...t)=>sum(loc.filter(v=>t.includes(+v.ting||1)),v=>num(v.monto));
 const IT=ej.map(P=>{const op=mes(P).opIT1,hay=op!==undefined&&op!=='',reg=sum(vs.filter(v=>perDe(v.fecha)===P),v=>sgV(v)*num(v.monto));return{P,hay,op:num(op),reg,d:hay?r2(num(op)-reg):0}}),extra=r2(IT.reduce((a,x)=>a+(x.d>1?x.d:0),0));
 const ING=[[S.cfg.act==='bienes'?'1':'3 o 4',S.cfg.act==='bienes'?'Ventas de bienes locales':'Servicios (3) u honorarios profesionales (4)',tg(1)],[S.cfg.act==='bienes'?'1':'3 o 4','Ventas sin detalle, según tus IT-1',extra],['2','Exportaciones',sum(pos.filter(v=>b(v)==='16'),v=>num(v.monto))],['5','Alquileres',tg(4)],['6','Otros ingresos',tg(3,6)],['10 u 11','Intereses y otros ingresos financieros',tg(2)],['12','Ventas de bienes de capital',tg(5)],['7','Devoluciones (notas de crédito)',-sum(vs.filter(v=>b(v)==='04'),v=>num(v.monto))]];
 const ing=r2(ING.reduce((a,x)=>a+x[2],0)+n('ySal'));
 const cs=S.compras.filter(c=>enEj(c.fecha,Y)),sg=c=>b(c)==='04'?-1:1,ok=cs.filter(c=>b(c)!=='02'&&+c.tbs!==10),val=c=>sg(c)*(totC(c)+num(c.isc)+num(c.otros)+num(c.propina)),tb=(...t)=>sum(ok.filter(c=>t.includes(+c.tbs)),val);
 const GAS=[['16 y 17','Compras para el costo de venta',tb(9)],['18','ITBIS llevado al costo',sum(ok,c=>sg(c)*num(c.itbisCosto))],['21 a 26','Gastos de personal',tb(1)],['28 a 35','Trabajos, suministros y servicios',tb(2)],['37','Arrendamientos',tb(3)],['41 a 43','Reparación y mantenimiento de activos',tb(4)],['46 a 50','Gastos de representación',tb(5)],['52','Seguros',tb(11)],['53 y 54','Otras deducciones admitidas',tb(6)],['56 a 62','Gastos financieros',tb(7)],['64 y 65','Gastos extraordinarios',tb(8)]];
 const gas=r2(GAS.reduce((a,x)=>a+x[2],0)+n('yInvI')-n('yInvF')+n('yNom')+n('yDep'));
 const ben=r2(ing-gas),antes=r2(ben+n('yNoAd')-n('yExen')),topeEd=r2(Math.max(0,Math.min(antes*.1,topeEdu(Y)))),edu=Math.min(n('yEdu'),topeEd),neta=r2(antes-edu);
 const hayEsc=hayEscala(Y),imp=hayEsc?isrPF(Math.max(0,neta),Y):0;
 const ret=sum(S.ventas.filter(v=>enEj(v.fechaRet,Y)&&!def(v)),v=>num(v.isrRet)),antAuto=sum(S.gastos.filter(g=>g.cat==='impuestos'&&g.imp==='Anticipo ISR'&&enPer(g.impPer,Y)),montoG),ant=m.yAnt===undefined||m.yAnt===''?antAuto:n('yAnt');
 const dif=r2(imp-ant-ret-n('yRet')-n('ySaf'));
 return{IT,m,ING,GAS,ing,gas,ben,antes,topeEd,edu,neta,hayEsc,imp,ret,antAuto,ant,pagar:Math.max(0,dif),favor:Math.max(0,-dif),nV:vs.length,nC:cs.length,ok,vs,
  fCons:sum(cs.filter(c=>b(c)==='02'),val),fAct:sum(cs.filter(c=>+c.tbs===10),val),fSin:sum(S.gastos.filter(g=>enEj(g.fecha,Y)&&g.cat!=='impuestos'),montoG),
  errs:cs.filter(c=>valCompra(c).E.length).length+vs.filter(v=>valVenta(v).E.length).length,alqDef:sum(pos.filter(def),v=>num(v.monto)),
  vacios:ej.filter((P,i)=>P<=perDe(hoy())&&!vs.concat(cs).some(x=>perDe(x.fecha)===P)&&!IT[i].hay&&!mes(P).imp606&&!mes(P).imp607).map(P=>MESES[+P.slice(4)-1])};
}
function vIR1(){
 const Y=S.per.slice(0,4),r=calcIR1(Y),m=r.m,lim=(+Y+1)+'-03-31',viejo=(+Y+4)+'-03-31'<hoy();
 const inp=(k,ph)=>`<div class="monto"><span>RD$</span><input id="${k}" data-ry="${k}" inputmode="decimal" placeholder="${ph||'0.00'}" value="${m[k]===undefined||m[k]===''?'':m2(m[k])}" aria-labelledby="l-${k}"></div>`;
 const fl=(c,t,v,cl='')=>`<div class="it-r ${cl}"><span class="it-c">${c}</span><span class="it-t">${t}</span><span class="it-v"><b class="num">${money(v)}</b></span></div>`;
 const fi=(c,t,k,h='',ph)=>`<div class="it-r es-tu"><span class="it-c">${c}</span><span class="it-t" id="l-${k}">${t}${h?`<small>${h}</small>`:''}</span><span class="it-v">${inp(k,ph)}</span></div>`;
 const si=l=>l.filter(x=>x[2]).map(x=>fl(...x)).join('');
 const av=[];
 if(r.vacios.length)av.push('Sin facturas en '+r.vacios.join(', ')+'. Si hubo movimiento, el resumen está incompleto.');
 {const b=r.IT.filter(x=>x.d<-1);if(b.length)av.push('En '+b.map(x=>MESES[+x.P.slice(4)-1]).join(', ')+' hay más ventas registradas que las de tu IT-1. Revisa ese mes: el cálculo usa las facturas.')}
 if(r.errs)av.push(r.errs+(r.errs===1?' factura del año tiene':' facturas del año tienen')+' errores por corregir.');
 if(r.fCons)av.push('Dejé fuera '+money(r.fCons)+' en facturas de consumo: no sustentan gastos.');
 if(r.fAct)av.push('Compraste '+money(r.fAct)+' en activos. No se restan completos: escribe la depreciación del año.');
 if(r.fSin)av.push('Dejé fuera '+money(r.fSin)+' en pagos sin NCF: no son deducibles sin comprobante.');
 if(num(m.yEdu)>r.topeEd)av.push('Los gastos educativos pasan del tope. Usé '+money(r.edu)+'.');
 if(r.alqDef)av.push('No sumé '+money(r.alqDef)+' de alquileres: desde julio de 2026 la retención que te hicieron es el pago definitivo.');
 if(+Y===2027)av.push('La escala de 2027 es la de la Ley 30-26. Confirma que la DGII no la haya ajustado.');
 if(!r.gas&&r.ing)av.push('No hay gastos. Sin contabilidad organizada, la Oficina Virtual maneja la exención en su propia casilla: usa el impuesto que ella calcule.');
 if(!r.hayEsc)av.push('La escala de '+Y+' no está incluida: aquí no se calcula el impuesto.');
 const res=`<section class="card it-top"><div class="it-tot"><div><span class="lbl">${!r.hayEsc?'Renta neta imponible':r.favor?'Saldo a favor estimado':'Diferencia a pagar estimada'}</span><div class="big num">${money(!r.hayEsc?r.neta:r.favor||r.pagar)}</div><p class="sm muted" style="margin:6px 0 0">Ejercicio ${Y}. Vence el ${fDMY(lim)}. Sin recargos ni intereses.</p></div><div class="it-desg"><div><span>Ingresos</span><b class="num">${money(r.ing)}</b></div><div><span>Costos y gastos</span><b class="num">${money(r.gas)}</b></div><div><span>Impuesto liquidado</span><b class="num">${r.hayEsc?money(r.imp):'—'}</b></div></div></div>
 ${av.length?`<ul class="errs" style="margin-top:14px">${av.map(t=>`<li class="w">${esc(t)}</li>`).join('')}</ul>`:''}
 <div class="bs" style="margin-top:16px"><button class="btn gh" data-act="csv-a">${BAJAR}Exportar a Excel</button><button class="btn gh" data-act="marcar-a">${m.sir1?'Desmarcar envío':'Ya lo envié'}</button>${m.sir1?`<span class="chip c-o">Enviado ${fEnv(m.sir1)}</span>`:''}</div></section>`;
 const FR=[['zIng','Ingresos',r.ing],['zBen','Beneficio del año (casilla 67 del Anexo B)',r.ben],['zImp','Impuesto liquidado',r.imp],['zPag','Diferencia a pagar',r.pagar],['zFav','Saldo a favor',r.favor]],hay=k=>m[k]!==undefined&&m[k]!=='';
 const rect=lim<hoy()||m.rect||m.atr?`<section class="card">${m.rect?'<h2>Rectificativa del IR-1</h2>':''}${modoSel('A'+Y,m,'Este año ya venció. ¿Qué vas a hacer con el IR-1 de '+Y+'?')}${m.atr?'<p class="sm muted" style="margin:12px 0 0">Se presenta como una declaración normal, eligiendo este año. Los recargos e intereses los agrega la DGII: aquí no se suman. Termina primero los meses del año, y ve del año más viejo al más nuevo.</p>':''}${m.rect?`<div class="tw" style="margin-top:12px"><table class="stack rx"><thead><tr><th>Renglón</th><th class="r">Lo que declaraste</th><th class="r">Corregido</th><th class="r">Diferencia</th></tr></thead><tbody>${FR.map(([k,t,v])=>`<tr><td id="l-${k}">${t}</td><td class="r"><input id="${k}" data-ry="${k}" inputmode="decimal" placeholder="0.00" value="${hay(k)?m2(m[k]):''}" aria-labelledby="l-${k}"></td><td class="r num">${money(v)}</td><td class="r num"><b>${hay(k)?money(v-num(m[k])):'—'}</b></td></tr>`).join('')}</tbody></table></div>
 ${viejo?'<p class="banner c-e" style="margin:14px 0 0">Pasaron más de 3 años desde el vencimiento: puede estar prescrito. Consulta en tu administración local antes de prepararlo.</p>':''}
 <p style="margin:16px 0 6px"><b>Se deposita en persona</b>, en tu administración local, con:</p><ul style="margin:0;padding-left:20px;display:grid;gap:4px"><li>Formulario de Solicitud de Rectificativa (FI-ADML-012), lleno y firmado.</li><li>El IR-1 y sus anexos corregidos, en original y copia.</li><li>Documentos que sustenten los cambios: ingresos, gastos y certificaciones de retenciones.</li></ul><p class="sm muted" style="margin:10px 0 0">Confirma los requisitos con la DGII antes de ir. Termina primero los 606, 607 e IT-1 del año, porque el IR-1 sale de esos montos. Si cambia el saldo a favor, revisa también el IR-1 del año siguiente.</p>`:''}</section>`:'';
 const sec=(t,i,x)=>`<section class="card it-s"><h2>${t}</h2>${i?`<p class="sm muted it-i">${i}</p>`:''}<div class="it-l">${x}</div></section>`;
 return res+vTraer(Y,r)+rect
 +sec('Anexo B · Ingresos','Sin ITBIS, por la fecha de cada factura. Lo resaltado lo escribes tú.',(si(r.ING)||'<p class="muted">Sin facturas emitidas en '+Y+'.</p>')+fi('9','Salarios y otros ingresos no facturados','ySal')+fl('14','<b>Total de ingresos</b>',r.ing))
 +sec('Anexo B · Costos y gastos','Salen de tus facturas recibidas. Donde hay varias casillas, reparte el monto según lo que compraste.',(si(r.GAS)||'<p class="muted">Sin facturas recibidas que cuenten en '+Y+'.</p>')+fi('15','Inventario inicial','yInvI')+fi('19','Inventario final','yInvF','Se resta.')+fi('21 a 26','Nómina, TSS y otros gastos sustentados que no están en el 606','yNom','No repitas lo que ya salió arriba.')+fi('38 a 40','Depreciación del año','yDep')+fl('','<b>Total de costos y gastos</b>',r.gas)+fl('67','<b>Beneficio o pérdida</b>',r.ben))
 +sec('IR-1 · Renta neta e impuesto','',fi('','Gastos no admitidos incluidos arriba','yNoAd','Personales, multas, recargos o el propio ISR. Se devuelven a la renta.')+fi('','Ingresos exentos incluidos arriba','yExen','Por ejemplo, el salario 13 o los aportes a la TSS.')+fi('7','Gastos educativos (Ley 179-09)','yEdu','Tope de este año: '+money(r.topeEd)+'. Tienen que estar registrados en la Oficina Virtual.')+fl('10','<b>Renta neta imponible</b>',r.neta)+(r.hayEsc?fl('11','<b>Impuesto liquidado</b>',r.imp):''))
 +sec('IR-1 · Lo que ya pagaste','',fl('24 a 27','ISR que te retuvieron, según tus facturas (Anexo A)',r.ret)+fi('23 a 27','Otras retenciones: salarios, intereses','yRet')+fi('12','Anticipos pagados','yAnt',r.antAuto?'Tomé '+money(r.antAuto)+' de los pagos que registraste como «Anticipo ISR». Escríbelo solo si es distinto.':'',m2(r.antAuto))+fi('15','Saldo a favor del año anterior','ySaf')+(r.hayEsc?fl(r.favor?'17':'16','<b>'+(r.favor?'Saldo a favor':'Diferencia a pagar')+'</b>',r.favor||r.pagar):''))
 +`<p class="sm muted" style="margin:16px 4px 0">Es una guía, no la declaración. Los números de casilla son los del instructivo de la DGII de 2018: compáralos con el formulario del año que vas a declarar. No sirve para quien está en el Régimen Simplificado (RST).</p>`;
}
/* ---------- traer lo que ya se envió fuera de la app: TXT del 606 y 607, y XML de ventas ---------- */
function vTraer(Y,r){
 const f=(p,k,n)=>{const m=mes(p);return n?`${n} ${n===1?'factura':'facturas'}`:m[k]?'En cero':'<span class="muted">—</span>'};
 const cu=(l,P)=>l.filter(x=>perDe(x.fecha)===P).length,x=S.traido;
 return `<section class="card"><h2>¿Ya enviaste tus 606 y 607 sin la app?</h2><p style="margin:0 0 14px">Sube aquí los mismos archivos TXT que enviaste a la DGII, todos juntos. La app saca las facturas de ahí y llena tu declaración anual. Lo que ya esté registrado no se repite.</p>
 <div class="bs"><button class="btn" data-act="traer">${ARRIBA}Subir archivos</button><span class="sm muted">TXT del 606 y del 607. También XML de tus e-CF de venta.</span></div>
 ${x?`<div role="status" style="margin-top:14px"><p style="margin:0"><b>${esc(x.ok)}</b></p>${x.mal.length?`<ul class="errs" style="margin-top:8px">${x.mal.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}</div>`:''}
 <h3 style="font-size:16px;margin:22px 0 4px">Lo que hay de ${Y}</h3><p class="sm muted" style="margin:0 0 8px">En la última columna copia la <b>casilla 1</b> de cada IT-1 que enviaste. Completa las ventas que no salen en el 607, como los e-CF y las facturas de consumo menores de RD$250,000. Si no la llenas, cuentan solo las facturas.</p>
 <div class="tw"><table class="stack rx"><thead><tr><th>Mes</th><th>606</th><th>607</th><th class="r">Ventas</th><th class="r">Casilla 1</th></tr></thead><tbody>${r.IT.map(i=>`<tr><td>${MESES[+i.P.slice(4)-1][0].toUpperCase()+MESES[+i.P.slice(4)-1].slice(1)+(cierreM()===12?'':' '+i.P.slice(0,4))}</td><td>${f(i.P,'imp606',cu(S.compras,i.P))}</td><td>${f(i.P,'imp607',cu(S.ventas,i.P))}</td><td class="r num">${money(i.reg)}</td><td class="r"><input id="op-${i.P}" data-op="${i.P}" inputmode="decimal" placeholder="Opcional" value="${i.hay?m2(i.op):''}" aria-label="Casilla 1 del IT-1 de ${perTxt(i.P)}"></td></tr>`).join('')}</tbody></table></div></section>`;
}
const fTXT=x=>/^\d{8}$/.test(x)&&+x.slice(4,6)>=1&&+x.slice(4,6)<=12&&+x.slice(6)>=1&&+x.slice(6)<=31?x.slice(0,4)+'-'+x.slice(4,6)+'-'+x.slice(6):'';
function leerTXT(t){
 const l=t.replace(/^\ufeff/,'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),h=(l[0]||'').split('|').map(x=>x.trim());
 if(!['606','607'].includes(h[0])||!/^\d{6}$/.test(h[2]||''))throw new Error('no parece un TXT del 606 o del 607');
 if(dig(h[1]).replace(/^0+/,'')!==RNC().replace(/^0+/,''))throw new Error('es de otro contribuyente ('+fmtRNC(h[1])+')');
 const filas=l.slice(1).map((x,i)=>{
  const c=x.split('|').map(y=>y.trim());while(c.length>23&&!c[c.length-1])c.pop();
  if(c.length!==23)throw new Error('la línea '+(i+2)+' tiene '+c.length+' columnas y deben ser 23. Puede ser de un formato viejo');
  const n=k=>num(c[k]);
  const o=h[0]==='606'?{nombre:'',rnc:dig(c[0]),tbs:parseInt(c[2])||'',ncf:ncfL(c[3]),ncfMod:ncfL(c[4]),fecha:fTXT(c[5]),fechaPago:fTXT(c[6]),serv:n(7),bienes:n(8),itbis:n(10),itbisRet:n(11),itbisProp:n(12),itbisCosto:n(13),tipoRet:parseInt(c[16])||'',isrRet:n(17),isc:n(19),otros:n(20),propina:n(21),fp:parseInt(c[22])||'',concepto:'',notas:'',pagadoPor:'',reembolsado:'',retExt:0,adj:null}
   :{nombre:'',rnc:+c[1]===3?c[0]:dig(c[0]),tid:+c[1]===3?3:'',ncf:ncfL(c[2]),ncfMod:ncfL(c[3]),ting:parseInt(c[4])||1,fecha:fTXT(c[5]),fechaRet:fTXT(c[6]),monto:n(7),itbis:n(8),itbisRet:n(9),isrRet:n(11),isc:n(13),otros:n(14),propina:n(15),split:Object.fromEntries(FP7.map(([k],j)=>[k,n(16+j)]).filter(y=>y[1])),concepto:'',notas:'',adj:null};
  if(!o.fecha||!o.ncf)throw new Error('la línea '+(i+2)+' no tiene fecha o NCF');
  if(o.split){o.fp=Object.keys(o.split)[0]||'cr';if(Object.keys(o.split).length<2)o.split=null}
  return o});
 if(dig(h[3])!==''&&+h[3]!==filas.length)throw new Error('dice que trae '+(+h[3])+' registros, pero tiene '+filas.length+'. Puede estar incompleto');
 return{tipo:h[0],per:h[2],filas};
}
async function traerArchivos(files){
 if(!rncOk()){toast('Primero pon tu cédula o RNC en Ajustes');ir('ajustes');return}
 if(!listo()||!navigator.onLine){toast('Necesitas conexión para subir archivos');return}
 const mal=[],txts=[],xmls=[];
 for(const f of files){try{const t=await f.text();if(/\.xml$/i.test(f.name)||/^\s*(\ufeff)?</.test(t)){const x=leerXML(t);if(!x.esVenta)throw new Error('es una compra: ya viene en el 606');if(!x.fecha)throw new Error('no tiene fecha');xmls.push(x)}else txts.push({...leerTXT(t),n:f.name})}catch(e){mal.push(f.name+': '+e.message+'.')}}
 const rep={};txts.forEach(a=>{const k=a.tipo+a.per;(rep[k]=rep[k]||[]).push(a)});
 for(const [k,l] of Object.entries(rep))if(l.length>1&&new Set(l.map(a=>JSON.stringify(a.filas))).size>1){mal.push('Hay '+l.length+' archivos distintos del '+k.slice(0,3)+' de '+perTxt(k.slice(3))+'. Sube solo el último que enviaste.');l.forEach(a=>txts.splice(txts.indexOf(a),1))}
 txts.sort((a,b)=>a.per.localeCompare(b.per));
 const kC=c=>dig(c.rnc)+'|'+ncfL(c.ncf),C=new Map(S.compras.map(c=>[kC(c),c])),V=new Map(S.ventas.map(v=>[ncfL(v.ncf),v])),w=new Map(),M=new Map();let nC=0,nV=0,nR=0;
 const nom=(t,r)=>S.contactos.find(k=>k.tipo===t&&dig(k.rnc)===dig(r)&&dig(r))?.nombre||'';
 /* una factura puede volver en un mes posterior solo para reportar el pago o la retención */
 const une=(col,v,o,ks)=>{const c={};ks.forEach(k=>{if(o[k]&&!v[k])c[k]=o[k]});if(Object.keys(c).length){Object.assign(v,c);w.set(col+'/'+v.id,[col,v]);nR++}};
 const base=()=>({creado:Date.now(),imp:true});
 for(const a of txts){
  M.set(a.per,{...M.get(a.per),['imp'+a.tipo]:true,...(mes(a.per)['s'+a.tipo]?{}:{['s'+a.tipo]:'antes'})});
  for(const o of a.filas){
   if(a.tipo==='606'){const k=kC(o),v=C.get(k);if(v){if(!w.has('compras/'+v.id))C.set(k,{...v});une('compras',C.get(k),o,['fechaPago','itbisRet','tipoRet','isrRet']);continue}
    const d={...o,...base(),nombre:nom('suplidor',o.rnc),id:'i606-'+dig(o.rnc)+'-'+o.ncf};C.set(k,d);w.set('compras/'+d.id,['compras',d]);nC++}
   else{const v=V.get(o.ncf);if(v){if(!w.has('ventas/'+v.id))V.set(o.ncf,{...v});une('ventas',V.get(o.ncf),o,['fechaRet','itbisRet','isrRet']);continue}
    const d={...o,...base(),nombre:nom('cliente',o.rnc),cobrado:totV(o),id:'i607-'+o.ncf};V.set(o.ncf,d);w.set('ventas/'+d.id,['ventas',d]);nV++}
  }}
 for(const x of xmls){const n=ncfL(x.ncf);if(V.has(n))continue;const o={nombre:x.nombre,rnc:dig(x.rnc),tid:'',ncf:n,ncfMod:ncfL(x.mod),ting:1,fecha:x.fecha,fechaRet:'',monto:x.base,itbis:x.itbis,itbisRet:0,isrRet:0,isc:0,otros:0,propina:0,fp:'cr',split:null,concepto:'',notas:'',adj:null,...base(),id:'i607-'+n};o.cobrado=totV(o);V.set(n,o);w.set('ventas/'+o.id,['ventas',o]);nV++}
 const pl=(n,a,b)=>n+' '+(n===1?a:b);
 if(!txts.length&&!xmls.length){S.traido={ok:'No se pudo usar ningún archivo.',mal};render();return}
 if(!await confirmar('¿Agregar estas facturas?',pl(nC,'compra nueva','compras nuevas')+' y '+pl(nV,'venta nueva','ventas nuevas')+', de '+pl(txts.length+xmls.length,'archivo','archivos')+'.'+(nR?(nR===1?' Se completa 1 factura con su pago o retención.':' Se completan '+nR+' facturas con su pago o retención.'):'')+(nV?' Las ventas quedan como cobradas.':'')+(mal.length?' '+pl(mal.length,'problema queda','problemas quedan')+' fuera: los verás en la lista.':''),'Agregar'))return;
 try{
  toast('Agregando…');const l=[...w.values()];
  for(let i=0;i<l.length;i+=400){const b=db.batch();l.slice(i,i+400).forEach(([c,o])=>b.set(db.collection(c).doc(o.id),sinId(o)));await b.commit()}
  const b=db.batch();for(const [p,c] of M)b.set(db.collection('meses').doc(p),{...sinId(mes(p)),...c});await b.commit();
  S.traido={ok:'Listo: '+pl(nC,'compra','compras')+' y '+pl(nV,'venta','ventas')+' agregadas.',mal};
  const ys=[...new Set(txts.map(a=>a.per.slice(0,4)).concat(xmls.map(x=>x.fecha.slice(0,4))))];if(!ys.includes(S.per.slice(0,4)))S.per=ys.sort().pop()+'12';
  render();toast('Facturas agregadas');
 }catch(e){S.traido={ok:'Se cortó antes de terminar. Súbelos otra vez: lo que ya entró no se repite.',mal};render()}
}
function csvIR1(Y){
 if(regDe(Y)!=='ord')return csvRST(Y);
 const em=!esPF(),r=em?calcIR2(Y):calcIR1(Y),f=n=>m2(n),R=[['Resumen '+nomAnual(Y),Y],['Contribuyente',S.cfg.razon||'',fmtRNC(S.cfg.rnc)],[],['Ingresos'],...r.ING.filter(x=>x[2]).map(x=>[x[1],f(x[2])]),[em?'Otros ingresos no facturados':'Salarios y otros no facturados',f(num(r.m.ySal))],['Total de ingresos',f(r.ing)],[],['Costos y gastos'],...r.GAS.filter(x=>x[2]).map(x=>[x[1],f(x[2])]),['Inventario inicial',f(num(r.m.yInvI))],['Inventario final',f(-num(r.m.yInvF))],['Nómina, TSS y otros',f(num(r.m.yNom))],['Depreciación',f(num(r.m.yDep))],['Total de costos y gastos',f(r.gas)],[],['Beneficio o pérdida',f(r.ben)],[em?'Ajustes positivos':'Gastos no admitidos',f(num(r.m.yNoAd))],[em?'Ajustes negativos':'Ingresos exentos',f(-num(r.m.yExen))],em?['Pérdidas compensadas',f(-r.per)]:['Gastos educativos',f(-r.edu)],['Renta neta imponible',f(r.neta)],['Impuesto liquidado',em||r.hayEsc?f(r.imp):''],['Retenciones',f(r.ret+num(r.m.yRet))],['Anticipos',f(r.ant)],['Saldo a favor anterior',f(num(r.m.ySaf))],...(em?[['Impuesto sobre activos a pagar',f(r.difAct)]]:[]),...(em||r.hayEsc?[['Diferencia a pagar',f(r.pagar)],['Saldo a favor',f(r.favor)]]:[]),[],['Facturas emitidas'],['Fecha','Cliente','RNC/Cédula','NCF','Monto','ITBIS','ISR retenido','Fecha retención']];
 const o=l=>l.slice().sort((a,b)=>(a.fecha||'').localeCompare(b.fecha||''));
 o(r.vs).forEach(v=>R.push([fDMY(v.fecha),v.nombre,+v.tid===3?v.rnc:fmtRNC(v.rnc),ncfL(v.ncf),f(sgV(v)*num(v.monto)),f(sgV(v)*num(v.itbis)),f(num(v.isrRet)),fDMY(v.fechaRet)]));
 R.push([],['Facturas recibidas que cuentan como gasto'],['Fecha','Suplidor','RNC/Cédula','NCF','Tipo de gasto','Monto sin ITBIS','ITBIS al costo']);
 o(r.ok).forEach(c=>R.push([fDMY(c.fecha),c.nombre,fmtRNC(c.rnc),ncfL(c.ncf),TBS[+c.tbs]||'',f(sgV(c)*(totC(c)+num(c.isc)+num(c.otros)+num(c.propina))),f(sgV(c)*num(c.itbisCosto))]));
 return '\ufeff'+R.map(x=>x.map(csvEsc).join(',')).join('\r\n');
}
/* ---------- rectificativas ---------- */
const modoSel=(k,m,t)=>`<p style="margin:0 0 8px"><b>${t}</b></p><div class="bs">${[['atr','Nunca la presenté'],['rect','Ya la presenté y la corrijo']].map(([v,l])=>`<button type="button" class="btn mini ${m[v]?'':'gh'}" aria-pressed="${!!m[v]}" data-act="modo" data-k="${k}" data-m="${v}">${l}</button>`).join('')}</div>`;
function vRect(P){
 const NP=perMas(P,1),lim=NP.slice(0,4)+'-'+NP.slice(4)+'-20',m=mes(P);
 if(lim>=hoy()&&!m.rect&&!m.atr)return'';
 const chk=modoSel(P,m,'Este mes ya venció. ¿Qué vas a hacer con '+perTxt(P)+'?');
 if(!m.rect){const cero=!S.ventas.concat(S.compras).some(x=>perDe(x.fecha)===P),tx=!m.atr?'':cero?'No hay facturas registradas en este mes. Si de verdad no hubo movimiento, se presenta en cero. Si lo hubo, regístralo primero.':S.tabR==='it1'?'Se presenta como una declaración normal del IT-1, eligiendo este período. La Oficina Virtual agrega los recargos e intereses: aquí no se suman. Ve del mes más viejo al más nuevo, porque el saldo a favor pasa al mes siguiente.':'Se envía igual que un mes corriente, eligiendo este período. Hazlo antes que el IT-1.';
  return `<section class="card" style="margin-bottom:18px">${chk}${tx?`<p class="sm muted" style="margin:12px 0 0">${tx}</p>`:''}</section>`}
 const viejo=(+lim.slice(0,4)+3)+lim.slice(4)<hoy();
 if(S.tabR!=='it1')return `<section class="card" style="margin-bottom:18px">${chk}<p class="sm muted" style="margin:10px 0 0">El archivo nuevo reemplaza al que enviaste. Registra <b>todas</b> las facturas del mes, no solo la que faltaba, y envíalo igual que siempre. Después rectifica el IT-1 si cambió algún monto.</p></section>`;
 const r=calcIT1(P),F4=[['rx10','10','Operaciones gravadas',r.i10],['rx25','25','ITBIS deducible',r.i25],['rx34','34','Nuevo saldo a favor',r.i34],['rx68','68','Total general',r.i68]];
 const hay=k=>m[k]!==undefined&&m[k]!=='',dif=(k,n)=>r2(n-num(m[k])),todo=F4.every(x=>hay(x[0]));
 const contra=todo&&(dif('rx10',r.i10)<0||dif('rx25',r.i25)>0||dif('rx34',r.i34)>0),igual=todo&&F4.every(x=>!dif(x[0],x[3]));
 const msg=viejo?['c-e','Pasaron más de 3 años desde el vencimiento: la Oficina Virtual no la acepta. Consulta en tu administración local.']:!todo?['c-w','Copia las cuatro casillas del IT-1 que ya enviaste (pon 0 si estaban en cero) para ver la diferencia.']:igual?['c-o','Estas casillas no cambian.']:contra?['c-w','Bajan los ingresos, o suben el ITBIS deducible o el saldo a favor: probablemente toca hacerla presencial, con el formulario FI-ADML-012 y los documentos que lo justifican.']:['c-o','Por los montos, podría hacerse por la Oficina Virtual: Declaraciones Juradas › Declaraciones Rectificativas › IT-1.'];
 const sube=todo?dif('rx68',r.i68):0;
 return `<section class="card" style="margin-bottom:18px"><h2>Rectificativa del IT-1</h2>${chk}<div class="tw" style="margin-top:12px"><table class="stack rx"><thead><tr><th>Casilla</th><th class="r">Lo que declaraste</th><th class="r">Corregido</th><th class="r">Diferencia</th></tr></thead><tbody>${F4.map(([k,c,t,n])=>`<tr><td><b>${c}</b> · ${t}</td><td class="r"><input id="${k}" data-rx="${k}" inputmode="decimal" placeholder="0.00" value="${hay(k)?m2(m[k]):''}" aria-label="${t} que declaraste"></td><td class="r num">${money(n)}</td><td class="r num"><b>${hay(k)?money(dif(k,n)):'—'}</b></td></tr>`).join('')}</tbody></table></div>
 <p class="banner ${msg[0]}" style="margin:14px 0 0">${msg[1]}</p>${sube>0?`<p class="sm muted" style="margin:10px 0 0">Pagarías ${money(sube)} más de impuesto, y sobre esa diferencia corren recargos e intereses desde el vencimiento original. Calcúlalos en la calculadora de la DGII: aquí no se suman.</p>`:''}
 <p class="sm muted" style="margin:10px 0 0">Revisa el saldo a favor anterior (casilla 29): si no registraste los meses de antes, escríbelo a mano. Si cambia la casilla 34, también cambia el IT-1 del mes siguiente. Rectifica del mes más viejo al más nuevo.</p></section>`;
}
function vReportes(){
 const P=S.per,m=mes(P),rst=esRST(),TB=rst?[]:[['606','Formato 606'],['607','Formato 607'],['it1','Guía del IT-1'],...(!esPF()||calcIT1(P).isrRetHecho?[['ir17','IR-17']]:[]),esPF()?['ir1','IR-1 anual']:['ir2','IR-2 anual']];
 if(!rst&&!TB.some(x=>x[0]===S.tabR))S.tabR=/^ir[12]$/.test(S.tabR)?(esPF()?'ir1':'ir2'):'606';
 if(rst)S.tabR=esPF()?'ir1':'ir2';
 const t=rst?'rst':S.tabR;
 const tabs=`<div class="tabs" role="tablist">${TB.map(([k,l])=>`<button class="${t===k?'on':''}" data-act="tab-r" data-t="${k}">${l}</button>`).join('')}</div>`;
 if(t==='ir1'||t==='ir2'||rst){const Y=P.slice(0,4),fx=d=>`<button data-act="per" data-d="${d*12}" aria-label="Año ${d<0?'anterior':'siguiente'}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${d<0?'M15 6l-6 6 6 6':'M9 6l6 6-6 6'}"/></svg></button>`;
  return `<div class="head"><div><h1>${nomAnual(Y)} de <span class="acc">${Y}</span></h1><p>${rst?'Tu única declaración del año en el RST.':esPF()?'Tu declaración anual como persona física, armada con las facturas del año.':'El resumen anual de tu empresa, armado con las facturas del ejercicio.'}</p></div><div class="per">${fx(-1)}<b style="min-width:70px">${Y}</b>${fx(1)}</div></div>${rst?'':tabs}${listo()?(rst?vRST(Y):esPF()?vIR1():vIR2()):cargando}`}
 let cuerpo='';
 if(!listo())cuerpo=cargando;
 else if(t==='ir17')cuerpo=vIR17(P);
 else if(t==='606'){
  const f=filas606(P),be=bloqueErrores(f.map(x=>x.c),'c'),tx=txt606(P),re=f.filter(x=>x.re).length;
  cuerpo=`<section class="card"><h2>606 de ${perTxt(P)}<span class="sp"></span>${m.s606?`<span class="chip c-o">Enviado ${fEnv(m.s606)}</span>`:''}</h2>
  ${f.length?`<p style="margin:0">${f.length} ${f.length===1?'registro':'registros'}${re?` (incluye ${re} ${re===1?'reenvío':'reenvíos'} por retención pagada este mes)`:''} · total facturado <b class="num">${money(f.reduce((a,x)=>a+totC(x.c),0))}</b> · ITBIS por adelantar <b class="num">${money(f.reduce((a,x)=>a+(x.re?0:adelC(x.c)),0))}</b></p>
  ${be.E.length?`<p class="chip c-e" style="margin-top:12px">Corrige ${be.E.length} ${be.E.length===1?'error':'errores'} para generar el archivo</p>`:''}${be.html}
  <div class="bs" style="margin-top:16px"><button class="btn" data-act="bajar" data-f="606" ${be.E.length?'disabled':''}>${BAJAR}Descargar TXT</button><button class="btn gh" data-act="copiar" data-f="606" ${be.E.length?'disabled':''}>Copiar contenido</button><button class="btn gh" data-act="csv" data-f="606">Exportar a Excel</button><button class="btn gh" data-act="marcar" data-k="s606">${m.s606?'Desmarcar envío':'Ya lo envié'}</button></div>
  <p class="lbl" style="margin:18px 0 8px">Vista previa del archivo</p><div class="txtprev">${esc(tx)}</div>`
  :`<div class="vacio"><b>Sin compras en ${perTxt(P)}</b>Envía el 606 en cero: Oficina Virtual › Declaraciones Juradas › Declaraciones en cero › 606.<br><button class="btn gh" data-act="marcar" data-k="s606">${m.s606?'Desmarcar envío':'Ya lo envié en cero'}</button></div>`}</section>
  <section class="card"><h2>Cómo enviarlo</h2><ol style="margin:0;padding-left:20px;display:grid;gap:6px"><li>Descarga el TXT. El nombre ya sigue el formato de la DGII.</li><li>Pásalo por la <b>Herramienta de Pre-validación</b> de la DGII (dgii.gov.do › Formularios). Hazlo siempre la primera vez que uses este archivo.</li><li>Oficina Virtual › Enviar Archivos › 606 – Compras de Bienes y Servicios › período ${P} › adjunta el TXT.</li><li>A los 30 minutos revisa «Consulta Envíos 606»: debe decir Completado.</li></ol></section>`;
 }else if(t==='607'){
  const e=estado607(P),f=filas607(P),be=bloqueErrores(f.map(x=>x.v),'v'),tx=txt607(P),hayE=S.ventas.some(v=>perDe(v.fecha)===P&&ncfInfo(v.ncf).e);
  const cons=S.ventas.filter(v=>perDe(v.fecha)===P&&consumoMenor(v));
  cuerpo=`<section class="card"><h2>607 de ${perTxt(P)}<span class="sp"></span>${m.s607?`<span class="chip c-o">Enviado ${fEnv(m.s607)}</span>`:e.req?'<span class="chip c-w">Obligatorio</span>':'<span class="chip">No obligatorio</span>'}</h2><p style="margin:0">${esc(e.t)}</p>
  ${e.req&&!e.cero&&hayE?`<label class="check" style="margin-top:12px"><input type="checkbox" data-act="incl-e" ${m.inclE===true?'checked':''}>Incluir también las facturas electrónicas (E) del mes</label><p class="sm muted" style="margin:4px 0 0 32px">Déjala desmarcada: los e-CF no van en el 607. La DGII indica que quien factura electrónico no tiene la obligación de remitir el 607 por esas facturas. Solo van las de NCF de papel (B).</p>`:''}
  ${f.length&&(e.req&&!e.cero)?`${be.E.length?`<p class="chip c-e" style="margin-top:12px">Corrige ${be.E.length} ${be.E.length===1?'error':'errores'} para generar el archivo</p>`:''}${be.html}
  <div class="bs" style="margin-top:16px"><button class="btn" data-act="bajar" data-f="607" ${be.E.length?'disabled':''}>${BAJAR}Descargar TXT</button><button class="btn gh" data-act="copiar" data-f="607" ${be.E.length?'disabled':''}>Copiar contenido</button><button class="btn gh" data-act="csv" data-f="607">Exportar a Excel</button><button class="btn gh" data-act="marcar" data-k="s607">${m.s607?'Desmarcar envío':'Ya lo envié'}</button></div>
  <p class="lbl" style="margin:18px 0 8px">Vista previa del archivo · ${f.length} ${f.length===1?'registro':'registros'}</p><div class="txtprev">${esc(tx)}</div>`:e.cero?`<div class="bs" style="margin-top:14px"><button class="btn gh" data-act="marcar" data-k="s607">${m.s607?'Desmarcar envío':'Ya lo envié en cero'}</button></div>`:''}</section>
  ${e.req&&!e.cero?`<section class="card"><h2>Resumen de facturas de consumo</h2><p class="sm muted" style="margin:0 0 10px">Las facturas de consumo menores de RD$250,000 no van en el TXT: se escriben en la Oficina Virtual al enviar el 607. Si no tienes, pon todo en cero.</p><div class="kv"><span class="c"></span><span>Cantidad de facturas</span><span class="m num">${cons.length}</span><span class="c"></span><span>Monto facturado</span><span class="m num">${money(cons.reduce((a,v)=>a+num(v.monto),0))}</span><span class="c"></span><span>ITBIS facturado</span><span class="m num">${money(cons.reduce((a,v)=>a+num(v.itbis),0))}</span></div></section>`:''}`;
 }else{
  cuerpo=vIT1(P);
 }
 return `<div class="head"><div><h1>Reportes de <span class="acc">${perTxt(P)}</span></h1><p>Los archivos y las cifras salen de las facturas que registraste.</p></div>${perSel()}</div>${tabs}${listo()&&t!=='ir17'?vRect(P):''}${cuerpo}`;
}

/* ---------- vista: contactos ---------- */
function vContactos(){
 const t=S.tabK,l=S.contactos.filter(c=>c.tipo===t).sort((a,b)=>(a.nombre||'').localeCompare(b.nombre||'','es'));
 const uso=c=>(t==='suplidor'?S.compras:S.ventas).filter(x=>dig(x.rnc)&&dig(x.rnc)===dig(c.rnc)).length;
 return `<div class="head"><div><h1>Suplidores y <span class="acc">clientes</span></h1><p>Se guardan solos al registrar una factura. Así el RNC y el tipo de gasto se llenan la próxima vez.</p></div><button class="btn" data-act="nuevo-k">${MAS}Agregar</button></div>
 <div class="tabs">${[['suplidor','Suplidores'],['cliente','Clientes']].map(([k,l2])=>`<button class="${t===k?'on':''}" data-act="tab-k" data-t="${k}">${l2}</button>`).join('')}</div>
 <section class="card" style="padding:10px 14px">${!listo()?cargando:l.length?`<div class="tw"><table class="stack"><thead><tr><th>Nombre</th><th>RNC o cédula</th>${t==='suplidor'?'<th>Tipo de gasto habitual</th>':''}<th class="r">Facturas</th></tr></thead><tbody>${l.map(c=>`<tr class="k" data-act="ed-k" data-id="${c.id}"><td><b>${esc(c.nombre)}</b></td><td class="num">${esc(fmtRNC(c.rnc))}</td>${t==='suplidor'?`<td>${esc(TBS[+c.tbs]||'—')}</td>`:''}<td class="r num">${uso(c)}</td></tr>`).join('')}</tbody></table></div>`:`<div class="vacio"><b>Aún no hay ${t==='suplidor'?'suplidores':'clientes'}</b>Aparecerán aquí cuando registres facturas.</div>`}</section>`;
}

/* ---------- vista: ajustes ---------- */
function vAjustes(){
 const c=S.cfg;
 return `<div class="head"><div><h1>Ajustes</h1><p>Los datos que van en los archivos de la DGII.</p></div></div>
 <form class="card" id="f-cfg" style="max-width:720px"><div class="campos" style="margin-top:0"><div class="campo"><label for="c-razon">Nombre completo o razón social</label><input id="c-razon" value="${esc(c.razon)}"></div><div class="campo"><label for="c-rnc">Cédula o RNC</label><input id="c-rnc" inputmode="numeric" value="${esc(fmtRNC(c.rnc))}"><span class="h">Va en el encabezado del 606 y del 607.</span></div><div class="campo"><label for="c-nom">Tu nombre (saludo)</label><input id="c-nom" value="${esc(c.nombre)}"></div>${camposPerfil('c',c)}<div class="campo soc"><label for="c-antic">Anticipo de ISR por mes</label><div class="monto"><span>RD$</span><input id="c-antic" inputmode="decimal" placeholder="0.00" value="${num(c.anticipo)?m2(c.anticipo):''}"></div><span class="h">Solo si la DGII te fijó cuotas mensuales. Te lo recuerdo el día 15.</span></div><div class="campo soc" ${esPF()?'hidden':''}><label for="c-s1">Socio o dueño 1</label><input id="c-s1" value="${esc(c.socio1)}"></div><div class="campo soc" ${esPF()?'hidden':''}><label for="c-s2">Socio 2 (opcional)</label><input id="c-s2" value="${esc(c.socio2)}"></div><p class="sm muted campo full soc" ${esPF()?'hidden':''} style="margin:0">Los socios salen en «Pagado por», para llevar lo que la empresa le debe a cada uno.</p></div><div class="acciones"><button class="btn" type="submit">Guardar</button></div></form>
 ${listo()?vSecuencias():''}
 <section class="card" style="max-width:720px"><h2>Tu cuenta</h2><p style="margin:0"><b>${esc(usuario?.email||'')}</b></p><div style="margin-top:14px" class="bs"><button class="btn gh" data-act="cuenta-clave">Cambiar contraseña</button><button class="btn del" data-act="cuenta-borrar">Eliminar cuenta</button></div><p class="sm muted" style="margin:14px 0 0"><a href="privacidad.html" style="color:inherit">Privacidad</a> · <a href="terminos.html" style="color:inherit">Términos</a></p></section>
 <section class="card" style="max-width:720px" id="inst" hidden><h2>Instalar la app</h2><p class="muted" style="margin:0 0 14px">Instálala para abrirla en su propia ventana, con su ícono.</p><button class="btn" data-act="instalar">Instalar como app</button></section>
 <section class="card" style="max-width:720px"><h2>Respaldo</h2><p class="muted" style="margin:0 0 14px">Descarga en un archivo todas tus facturas, sus PDF, contactos, envíos y ajustes.</p><div class="bs"><button class="btn gh" data-act="respaldo">${BAJAR}Descargar respaldo</button><button class="btn gh" data-act="restaurar">Restaurar desde respaldo</button></div></section>
 <section class="card" style="max-width:720px"><h2>Fuentes</h2><p class="sm muted" style="margin:0">Instructivos de la DGII: Formato 606 (julio 2025), Formato 607 (septiembre 2020) IT-1 (enero 2023) e IR-1 (2018). RST: Reglamento 265-19, Norma 07-14 e instructivos RS1, RS2 y RS3. Ley 30-26 para la escala de 2027 y las retenciones desde julio de 2026. Exclusión del 607 para facturación 100 % electrónica: infografía «Beneficios de la Facturación Electrónica» de la DGII.</p></section>`;
}

/* ---------- formularios ---------- */
const campoM=(id,label,v,extra='')=>`<div class="campo ${extra}"><label for="${id}">${label}</label><div class="monto"><span>RD$</span><input id="${id}" inputmode="decimal" placeholder="0.00" value="${num(v)?m2(v):''}" autocomplete="off"></div></div>`;
const opts=(arr,sel,ph)=>(ph?`<option value="" ${+sel?'':'selected'}>${ph}</option>`:'')+arr.map((t,i)=>i?`<option value="${i}" ${+sel===i?'selected':''}>${i} · ${esc(t)}</option>`:'').join('');
const dlist=(id,tipo)=>`<datalist id="${id}">${S.contactos.filter(c=>c.tipo===tipo).map(c=>`<option value="${esc(c.nombre)}">${esc(fmtRNC(c.rnc))}</option>`).join('')}</datalist>`;
const esPDF=a=>/pdf/i.test(a?.type||'')||/\.pdf$/i.test(a?.name||'');
function pintarImgs(){document.querySelectorAll('img[data-arch]').forEach(async i=>{const id=i.dataset.arch;delete i.dataset.arch;i.removeAttribute('data-arch');try{i.src=await assets.url({id})}catch{}})}
new MutationObserver(pintarImgs).observe(document.documentElement,{childList:true,subtree:true});
const NOTA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5M8.5 9h7M8.5 12.5h4"/></svg>';
const notaL=o=>o.notas?`<span class="nota-l" title="${esc(o.notas)}"><span class="nota-i">${NOTA}</span><span>${esc(o.notas.replace(/\s*\n+\s*/g,' · '))}</span></span>`:'';
const OJO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const botonOjo=(o,t)=>`<button class="clip ojo" data-act="resumen" data-t="${t}" data-id="${o.id}" aria-label="Ver resumen de la factura de ${esc(o.nombre||'')}" title="Ver resumen">${OJO}</button>`;
function abrirResumen(t,id){
 const esC=t==='c',o=(esC?S.compras:S.ventas).find(x=>x.id===id);if(!o)return;
 const i=ncfInfo(o.ncf),r=esC?valCompra(o):valVenta(o),nc=i.base==='04';
 const fila=(l,m,cl='')=>num(m)?`<div class="rf ${cl}"><span>${esc(l)}</span><b class="num">${money(m)}</b></div>`:'';
 const dato=(l,v)=>v?`<div><span>${esc(l)}</span><b>${v}</b></div>`:'';
 const tot=esC?totFC(o):totV(o),pend=esC?0:r2(totV(o)-cobradoV(o));
 const desg=esC?fila('Servicios',o.serv)+fila('Bienes',o.bienes)+`<div class="rf sub"><span>Subtotal</span><b class="num">${money(totC(o))}</b></div>`+fila('ITBIS (18 %)',o.itbis)+fila('Propina legal',o.propina)+fila('Impuesto selectivo',o.isc)+fila('Otros impuestos',o.otros)
  :`<div class="rf sub"><span>Subtotal</span><b class="num">${money(o.monto)}</b></div>`+fila('ITBIS (18 %)',o.itbis)+fila('Propina legal',o.propina)+fila('Impuesto selectivo',o.isc)+fila('Otros impuestos',o.otros);
 const ret=esC?fila('ITBIS retenido',o.itbisRet)+fila('ISR retenido'+(+o.tipoRet?' · '+RET[+o.tipoRet]:''),o.isrRet)+fila('ITBIS llevado al costo',o.itbisCosto)+fila('ITBIS con proporcionalidad',o.itbisProp)
  :fila('ITBIS que te retuvieron',o.itbisRet)+fila('ISR que te retuvieron',o.isrRet);
 const cobros=!esC&&Array.isArray(o.cobros)&&o.cobros.length?o.cobros.map(c=>`<div class="rf"><span>${c.fecha?fDMY(c.fecha):'Sin fecha'}${c.nota?' · '+esc(c.nota):''}</span><b class="num">${money(c.monto)}</b></div>`).join(''):'';
 const fp=esC?FP6[+o.fp]||'':(o.split&&Object.values(o.split).some(x=>num(x))?'Varias formas':(FP7.find(([k])=>k===(o.fp||'cr'))||[])[1]);
 $('#dlg').innerHTML=`<div class="modal resm" role="dialog" aria-modal="true" aria-labelledby="t-res"><article class="sheet carta">
 <div class="shh"><div><span class="lbl">${esC?'Factura recibida':'Factura emitida'}${nc?' · nota de crédito':''}</span><h2 id="t-res">${esc(o.nombre||'Sin nombre')}</h2><p class="muted sm num" style="margin:2px 0 0">${+o.tid===3?'Pasaporte '+esc(o.rnc):o.rnc?(tipoIdDe(o.rnc)===2?'Cédula ':'RNC ')+esc(fmtRNC(o.rnc)):'Sin RNC'}</p></div><button type="button" class="x" data-act="res-cerrar" aria-label="Cerrar">${EQUIS}</button></div>
 <div class="rgrid">${dato('NCF','<span class="ncf">'+esc(ncfL(o.ncf)||'—')+'</span>')}${dato('Tipo',esc(i.ok?NCFT[i.base]+(i.e?' · electrónico':' · papel'):'NCF no válido'))}${dato('Fecha',fDMY(o.fecha))}${esC?dato('Fecha de pago',o.fechaPago?fDMY(o.fechaPago):'Pendiente'):dato('Tipo de ingreso',esc(TING[+o.ting||1]))}${esC?dato('Tipo de gasto',esc(TBS[+o.tbs]||'—')):''}${dato('Forma de pago',esc(fp||'—'))}${ncfL(o.ncfMod)?dato('Modifica a','<span class="ncf">'+esc(ncfL(o.ncfMod))+'</span>'):''}${dato('Va en',esc(regDe(anoDe(o.fecha))!=='ord'?nomAnual(anoDe(o.fecha))+' de '+anoDe(o.fecha):(esC?'606':'IT-1')+' de '+perTxt(perDe(o.fecha))))}</div>
 ${o.concepto?`<p class="rcon">${esc(o.concepto)}</p>`:''}${o.notas?`<div class="nota-box"><span class="nota-i">${NOTA}</span><div><b>Notas</b><p>${esc(o.notas)}</p></div></div>`:''}
 <div class="rbloque">${desg}<div class="rf rtot"><span>Total de la factura</span><b class="num">${nc?'−':''}${money(tot)}</b></div></div>
 ${ret?`<p class="lbl" style="margin:18px 0 6px">Retenciones y ajustes</p><div class="rbloque">${ret}</div>`:''}
 ${esC?`<div class="rbloque" style="margin-top:12px">${fila('ITBIS por adelantar',adelC(o),'dest')||'<div class="rf"><span>ITBIS por adelantar</span><b class="num">RD$ 0.00</b></div>'}</div>`:''}
 ${!esC&&!nc?`<p class="lbl" style="margin:18px 0 6px">Cobros</p><div class="rbloque">${cobros||'<p class="muted sm" style="margin:4px 0">Sin cobros registrados.</p>'}<div class="rf rtot"><span>${pend>.009?'Por cobrar':'Cobrada completa'}</span><b class="num">${money(Math.max(0,pend))}</b></div></div>`:''}
 <div class="rest">${chipVal(r)}${o.adj?`<button type="button" class="btn gh mini" data-act="ver-adj" data-id="${o.id}">Ver factura adjunta</button>`:'<span class="chip">Sin PDF adjunto</span>'}</div>
 ${r.E.length||r.W.length?`<ul class="errs" style="margin-top:10px">${r.E.map(e=>`<li>${esc(e)}</li>`).join('')}${r.W.map(w=>`<li class="w">${esc(w)}</li>`).join('')}</ul>`:''}
 <div class="acciones"><button type="button" class="btn" data-act="res-editar" data-t="${t}" data-id="${o.id}">Editar</button><button type="button" class="btn gh" data-act="res-cerrar">Cerrar</button></div></article></div>`;
 $('#dlg .x').focus();
}
const botonAdj=o=>o.adj&&o.adj.id?`<button class="clip" data-act="ver-adj" data-id="${o.id}" aria-label="Ver factura de ${esc(o.nombre||'')}" title="Ver factura">${CLIP}</button>`:'';
const adjHTML=a=>a&&a.id?`<div class="adj">${esPDF(a)?'<span class="mini-pdf">PDF</span>':`<img class="mini-img" data-arch="${esc(a.id)}" alt="">`}<button type="button" class="t lnk" data-act="ver-adj-f">${esc(a.name||'Factura')}<small>Toca para ver</small></button><button type="button" class="btn gh mini" data-act="adj-quitar">Quitar</button></div>`:`<button type="button" class="btn gh" data-act="adj-subir" style="width:100%;border-style:dashed">Adjuntar factura (PDF o foto)</button>`;
let F=null; // formulario abierto: {tipo, orig, adj, itbisManual}
/* cargos y retenciones de una factura recibida: se ven si tienen valor, si el suplidor los suele usar o si los agregas */
const EXC=[
 ['propina','Propina legal',v=>`${campoM('f-prop10','Propina legal (10 %)',v.propina)}<div class="campo"><span class="l">&nbsp;</span><button type="button" class="btn gh" data-act="propina10">Calcular el 10 %</button></div>`],
 ['ret','Retenciones',v=>`${campoM('f-iret','ITBIS retenido',v.itbisRet)}<div class="campo"><label for="f-tret">Tipo de retención ISR</label><select id="f-tret">${opts(RET,v.tipoRet,'Ninguna')}</select></div>${campoM('f-isr','ISR retenido',v.isrRet)}`],
 ['costo','ITBIS llevado al costo',v=>campoM('f-costo','ITBIS llevado al costo',v.itbisCosto)],
 ['prop','ITBIS con proporcionalidad',v=>campoM('f-prop','ITBIS sujeto a proporcionalidad',v.itbisProp)],
 ['isc','Impuesto selectivo',v=>campoM('f-isc','Impuesto selectivo',v.isc)],
 ['otros','Otros impuestos o tasas',v=>campoM('f-otros','Otros impuestos o tasas',v.otros)]];
const EXT_ID={propina:['f-prop10'],ret:['f-iret','f-tret','f-isr'],costo:['f-costo'],prop:['f-prop'],isc:['f-isc'],otros:['f-otros']};
const extUsados=c=>[num(c.propina)&&'propina',(num(c.itbisRet)||num(c.isrRet)||+c.tipoRet)&&'ret',num(c.itbisCosto)&&'costo',num(c.itbisProp)&&'prop',num(c.isc)&&'isc',num(c.otros)&&'otros'].filter(Boolean);
function pintarExt(){
 document.querySelectorAll('.ext').forEach(e=>e.hidden=!F.ext.has(e.dataset.x));
 const faltan=EXC.filter(([k])=>!F.ext.has(k));
 $('#ext-add').innerHTML=faltan.length?faltan.map(([k,t])=>`<button type="button" class="btn gh mini" data-act="ext-add" data-x="${k}">+ ${t}</button>`).join(''):'<span class="sm muted">Todos los campos están a la vista.</span>';
}
function mostrarExt(keys){let n=0;(keys||[]).forEach(k=>{if(EXT_ID[k]&&!F.ext.has(k)){F.ext.add(k);n++}});if(n)pintarExt()}
function abrirCompra(c,pre,extra){
 const v=c||{fecha:hoy(),fp:2,tbs:'',...(pre||{})},ed=!!c;
 F={tipo:'c',orig:c,adj:v.adj||null,itbisManual:ed||!!(pre&&pre.itbis),extra:extra||null,retAuto:!ed&&!!(pre&&pre.retExtOn)};
 $('#dlg').innerHTML=ad`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="t-f"><form class="sheet" id="f-c" novalidate>
 <div class="shh"><div><h2 id="t-f">${ed?'Factura recibida':'Nuevo gasto'}</h2><p class="muted sm" style="margin:0">${ed?'Compra o gasto del negocio. Va en el 606.':'Con NCF va en el 606. Sin NCF queda solo para tu control.'}</p></div><button type="button" class="x" data-act="cerrar" aria-label="Cerrar">${EQUIS}</button></div>${ed?'':ftabs('c')}
 <div class="campos">
  <div class="campo full"><label for="f-nombre">Suplidor</label><input id="f-nombre" list="dl-s" value="${esc(v.nombre)}" placeholder="Nombre o empresa" autocomplete="off">${dlist('dl-s','suplidor')}</div>
  <div class="campo"><label for="f-rnc">RNC o cédula</label><input id="f-rnc" inputmode="numeric" value="${esc(fmtRNC(v.rnc))}" autocomplete="off"><span class="h" id="h-rnc"></span></div>
  <div class="campo"><label for="f-ncf">NCF</label><input id="f-ncf" value="${esc(ncfL(v.ncf))}" placeholder="E310000000001" autocomplete="off" style="text-transform:uppercase"><span class="h" id="h-ncf"></span></div>
  <div class="campo full" id="c-mod"><label for="f-mod">NCF que modifica</label><input id="f-mod" value="${esc(ncfL(v.ncfMod))}" autocomplete="off" style="text-transform:uppercase"></div>
  <div class="campo"><label for="f-fecha">Fecha del comprobante</label><input id="f-fecha" type="date" value="${esc(v.fecha)}"></div>
  <div class="campo"><label for="f-pago">Fecha de pago</label><input id="f-pago" type="date" value="${esc(v.fechaPago||'')}"><span class="h">Déjala vacía si aún no la pagas.</span></div>
  <div class="campo full"><label for="f-tbs">Tipo de gasto</label><select id="f-tbs">${opts(TBS,v.tbs,'Elige el tipo')}</select></div>
  ${campoM('f-serv','Monto en servicios (sin ITBIS)',v.serv)}${campoM('f-bienes','Monto en bienes (sin ITBIS)',v.bienes)}
  <div class="campo"><label for="f-itbis">ITBIS facturado</label><div class="monto"><span>RD$</span><input id="f-itbis" inputmode="decimal" placeholder="0.00" value="${num(v.itbis)?m2(v.itbis):''}" autocomplete="off"></div><span class="h" id="h-itbis"></span></div>
  <div class="campo"><label for="f-fp">Forma de pago</label><select id="f-fp">${opts(FP6,v.fp,'Elige')}</select></div>
  <div class="campo"><label for="f-pp">Pagado por</label><select id="f-pp">${optsQuien(v.pagadoPor)}</select><label class="check sm" id="c-reemb"><input type="checkbox" id="f-reemb" ${v.reembolsado?'checked':''}>Ya se le reembolsó</label></div>
  <div class="campo" id="c-rext"><label for="f-rext">Retención ISR pago al exterior</label><div class="monto"><span>RD$</span><input id="f-rext" inputmode="decimal" placeholder="0.00" value="${num(v.retExt)?m2(v.retExt):''}" autocomplete="off"></div><span class="h">No va en el 606: se declara en el IR-17 (día 10). <button type="button" class="sug" data-act="rext15">Calcular 15 %</button></span></div>
  <div class="campo full"><label for="f-con">Concepto (para ti, no va a la DGII)</label><input id="f-con" value="${esc(v.concepto)}" placeholder="Ej.: Materiales de oficina" autocomplete="off"></div>
  <div class="campo full nota-c"><label for="f-notas"><span class="nota-i">${NOTA}</span>Notas</label><textarea id="f-notas" rows="3" placeholder="Lo que quieras recordar: acuerdos, pendientes, a qué proyecto pertenece…">${esc(v.notas||'')}</textarea></div>
  <div class="campo full aviso-ncf" id="c-retemp" hidden><span>Le pagas a una persona física: por servicios o alquiler, la empresa le retiene ISR y el ITBIS.</span><button type="button" class="btn gh mini" data-act="ret-emp">Calcular retenciones</button></div>
  <div class="campo full"><span class="l">Otros cargos y retenciones</span><div class="bs" id="ext-add"></div></div>
  ${EXC.map(([k,t,cuerpo])=>`<div class="ext" data-x="${k}" hidden><div class="ext-h"><b>${t}</b><button type="button" class="btn gh mini" data-act="ext-quitar" data-x="${k}">Quitar</button></div><div class="campos tres" style="margin-top:8px">${cuerpo(v)}</div></div>`).join('')}
  <div class="campo full"><span class="l">Factura</span><div id="adj-box">${adjHTML(F.adj)}</div></div>
  <div class="resumen" id="res"></div>
  <div class="campo full"><ul class="errs" id="v-errs"></ul></div>
 </div>
 <div class="acciones"><button class="btn" type="submit">${ed?'Guardar cambios':'Guardar factura'}</button><button type="button" class="btn gh" data-act="cerrar">Cancelar</button>${ed?`<span class="sp"></span><button type="button" class="btn del" data-act="borrar-c">Eliminar</button>`:''}</div></form></div>`;
 F.ext=new Set(extUsados(v));if(+v.tbs===5)F.ext.add('propina');if(!ed&&v.nombre){const k=S.contactos.find(x=>x.tipo==='suplidor'&&x.nombre===v.nombre);if(k)(k.extras||[]).forEach(x=>F.ext.add(x))}pintarExt();
 vivoC();F.snap=foto();if(!ed)$('#f-nombre').focus();
}
function leerC(){const g=id=>$(id)?.value??'';return{nombre:g('#f-nombre').trim(),rnc:dig(g('#f-rnc')),ncf:ncfL(g('#f-ncf')),ncfMod:ncfL(g('#f-mod')),fecha:g('#f-fecha'),fechaPago:g('#f-pago'),tbs:+g('#f-tbs')||'',serv:num(g('#f-serv')),bienes:num(g('#f-bienes')),itbis:num(g('#f-itbis')),fp:+g('#f-fp')||'',concepto:g('#f-con').trim(),notas:g('#f-notas').trim(),itbisRet:num(g('#f-iret')),tipoRet:+g('#f-tret')||'',isrRet:num(g('#f-isr')),itbisCosto:num(g('#f-costo')),itbisProp:num(g('#f-prop')),isc:num(g('#f-isc')),otros:num(g('#f-otros')),propina:num(g('#f-prop10')),pagadoPor:g('#f-pp'),reembolsado:['s1','s2'].includes(g('#f-pp'))&&$('#f-reemb')?.checked?(F.orig?.reembolsado||hoy()):'',retExt:ncfInfo(g('#f-ncf')).base==='17'?num(g('#f-rext')):0,adj:F.adj||null}}
function vivoC(){
 const c={...leerC(),id:F.orig?.id},i=ncfInfo(c.ncf),ext=i.base==='17';
 const t=tipoIdDe(c.rnc),hr=$('#h-rnc');hr.textContent=ext?'Pago al exterior: se usa tu cédula o RNC':!c.rnc?'':t===1?'RNC ✓':t===2?'Cédula ✓':'Debe tener 9 (RNC) u 11 dígitos (cédula)';hr.className='h '+(ext||t?'ok':c.rnc?'mal':'');
 const hn=$('#h-ncf');hn.textContent=c.ncf?(i.ok?ncfTxt(c.ncf):'B + 10 dígitos o E + 12 dígitos'):'';hn.className='h '+(c.ncf?(i.ok?'ok':'mal'):'');
 $('#c-mod').hidden=!['03','04'].includes(i.base)&&!c.ncfMod;
 if(!F.itbisManual){const v=ext?0:r2((c.serv+c.bienes)*.18);$('#f-itbis').value=v?m2(v):'';c.itbis=v}
 $('#c-retemp').hidden=esPF()||esRST()||ext||t!==2||!c.serv;$('#c-rext').hidden=!ext;$('#c-reemb').hidden=!['s1','s2'].includes(c.pagadoPor);
 if(ext&&F.retAuto){const x=r2((c.serv+c.bienes)*.15);$('#f-rext').value=x?m2(x):'';c.retExt=x}
 $('#h-itbis').textContent=F.itbisManual?'':'Calculado al 18 %; puedes cambiarlo';
 $('#res').innerHTML=ad`<div><span>Total facturado</span><b class="num">${money(totC(c))}</b></div><div><span>ITBIS por adelantar</span><b class="num">${money(ext?c.itbis:adelC(c))}</b></div><div><span>Total de la factura</span><b class="num">${money(totC(c)+c.itbis+c.isc+c.otros+c.propina)}</b></div><div><span>Va en el 606 de</span><b>${c.fecha?perTxt(perDe(c.fecha)):'—'}</b></div>${ext&&num(c.retExt)?`<div><span>Retención al IR-17</span><b class="num">${money(c.retExt)}</b></div>`:''}`;
 const r=valCompra(c);$('#v-errs').innerHTML=r.E.map(e=>`<li>${esc(e)}</li>`).join('')+r.W.map(w=>`<li class="w">${esc(w)}</li>`).join('');
}
function abrirVenta(v0,pre){
 const v=v0||{fecha:hoy(),ting:1,fp:'cr',...(pre||{})},ed=!!v0,sp=v.split||{};
 F={tipo:'v',orig:v0,adj:v.adj||null,itbisManual:ed||!!(pre&&pre.itbis),cobros:Array.isArray(v.cobros)?v.cobros.map(c=>({...c})):num(v.cobrado)?[{id:nuevoId(),fecha:'',monto:num(v.cobrado),nota:'Registrado antes'}]:[]};
 const sug=sigNCF();
 $('#dlg').innerHTML=ad`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="t-f"><form class="sheet" id="f-v" novalidate>
 <div class="shh"><div><h2 id="t-f">${ed?'Factura emitida':'Nueva factura emitida'}</h2><p class="muted sm" style="margin:0">Venta del negocio. Va en el IT-1 y, si es NCF de papel, en el 607.</p></div><button type="button" class="x" data-act="cerrar" aria-label="Cerrar">${EQUIS}</button></div>
 <div class="campos">
  <div class="campo full"><label for="f-nombre">Cliente</label><input id="f-nombre" list="dl-k" value="${esc(v.nombre)}" placeholder="Nombre o empresa" autocomplete="off">${dlist('dl-k','cliente')}</div>
  <div class="campo"><label for="f-rnc">${+v.tid===3?'Pasaporte o ID extranjera':'RNC o cédula'}</label><input id="f-rnc" value="${esc(+v.tid===3?v.rnc:fmtRNC(v.rnc))}" autocomplete="off"><span class="h" id="h-rnc"></span><label class="check sm"><input type="checkbox" id="f-pas" ${+v.tid===3?'checked':''}>Es pasaporte o ID extranjera</label></div>
  <div class="campo"><label for="f-ncf">NCF</label><input id="f-ncf" value="${esc(ncfL(v.ncf))}" placeholder="E310000000001" autocomplete="off" style="text-transform:uppercase"><span class="h" id="h-ncf"></span>${!ed&&sug?`<button type="button" class="sug" data-act="usar-ncf" data-n="${sug}">Usar el siguiente: ${sug}</button>`:''}</div>
  <div class="campo full" id="c-mod"><label for="f-mod">NCF que modifica</label><input id="f-mod" value="${esc(ncfL(v.ncfMod))}" autocomplete="off" style="text-transform:uppercase"></div>
  <div class="campo"><label for="f-fecha">Fecha de la factura</label><input id="f-fecha" type="date" value="${esc(v.fecha)}"></div>
  <div class="campo"><label for="f-ting">Tipo de ingreso</label><select id="f-ting">${opts(TING,v.ting||1)}</select></div>
  ${campoM('f-monto','Monto facturado (sin ITBIS)',v.monto)}
  <div class="campo"><label for="f-itbis">ITBIS facturado</label><div class="monto"><span>RD$</span><input id="f-itbis" inputmode="decimal" placeholder="0.00" value="${num(v.itbis)?m2(v.itbis):''}" autocomplete="off"></div><span class="h" id="h-itbis"></span></div>
  <div class="campo"><label for="f-fp">Forma de pago</label><select id="f-fp">${FP7.map(([k,t])=>`<option value="${k}" ${(v.fp||'cr')===k?'selected':''}>${t}</option>`).join('')}</select></div>
  <div class="campo full"><span class="l">Cobros</span><div id="cob-box"></div><div class="bs" style="margin-top:4px"><button type="button" class="btn gh mini" data-act="cob-add" data-t="50">+ Anticipo 50 %</button><button type="button" class="btn gh mini" data-act="cob-add" data-t="resto">+ Cobrar el balance</button><button type="button" class="btn gh mini" data-act="cob-add" data-t="otro">+ Otro monto</button></div></div>
  <div class="campo full"><label for="f-con">Concepto (para ti)</label><input id="f-con" value="${esc(v.concepto)}" placeholder="Ej.: Servicio de octubre" autocomplete="off"></div>
  <div class="campo full nota-c"><label for="f-notas"><span class="nota-i">${NOTA}</span>Notas</label><textarea id="f-notas" rows="3" placeholder="Lo que quieras recordar: acuerdos con el cliente, fechas de entrega, pendientes…">${esc(v.notas||'')}</textarea></div>
  ${esPF()?`<div class="campo full aviso-ncf"><span>¿Te pagó una empresa por un servicio? Suele retenerte todo el ITBIS y una parte de ISR.</span><button type="button" class="btn gh mini" data-act="ret-pf">Calcular retenciones</button></div>`:''}
  <details class="mas" ${num(v.itbisRet)||num(v.isrRet)||num(v.isc)||num(v.otros)||num(v.propina)||Object.values(sp).some(x=>num(x))?'open':''}><summary>Retenciones, otros impuestos y pago dividido</summary><div class="campos tres" style="margin-top:8px">
   ${campoM('f-iret','ITBIS que te retuvieron',v.itbisRet)}${campoM('f-isr','ISR que te retuvieron',v.isrRet)}<div class="campo"><label for="f-fret">Fecha de la retención</label><input id="f-fret" type="date" value="${esc(v.fechaRet||'')}"></div>
   ${campoM('f-isc','Impuesto selectivo',v.isc)}${campoM('f-otros','Otros impuestos o tasas',v.otros)}${campoM('f-prop10','Propina legal (10 %)',v.propina)}
   <p class="sm muted full" style="grid-column:1/-1;margin:6px 0 0">Si el cliente pagó con varias formas, reparte el total aquí (con impuestos). Si lo dejas vacío, todo va a la forma de pago elegida.</p>
   ${FP7.map(([k,t])=>campoM('f-sp-'+k,t,sp[k])).join('')}</div></details>
  <div class="campo full"><span class="l">Factura</span><div id="adj-box">${adjHTML(F.adj)}</div></div>
  <div class="resumen" id="res"></div>
  <div class="campo full"><ul class="errs" id="v-errs"></ul></div>
 </div>
 <div class="acciones"><button class="btn" type="submit">${ed?'Guardar cambios':'Guardar factura'}</button><button type="button" class="btn gh" data-act="cerrar">Cancelar</button>${ed?`<span class="sp"></span><button type="button" class="btn del" data-act="borrar-v">Eliminar</button>`:''}</div></form></div>`;
 pintarCobros();vivoV();F.snap=foto();if(!ed)$('#f-nombre').focus();
}
function pintarCobros(){
 const b=$('#cob-box');if(!b)return;
 b.innerHTML=F.cobros.length?F.cobros.map((c,i)=>`<div class="cob"><input type="date" class="cob-f" data-i="${i}" value="${esc(c.fecha||'')}" aria-label="Fecha del cobro"><div class="monto"><span>RD$</span><input class="cob-m" data-i="${i}" inputmode="decimal" value="${num(c.monto)?m2(c.monto):''}" placeholder="0.00" aria-label="Monto cobrado"></div><input class="cob-n" data-i="${i}" value="${esc(c.nota||'')}" placeholder="Nota (opcional)" aria-label="Nota del cobro"><button type="button" class="x" data-act="cob-quitar" data-i="${i}" aria-label="Quitar cobro">${EQUIS}</button></div>`).join(''):'<p class="muted sm" style="margin:0 0 6px">Aún no registras cobros de esta factura.</p>';
}
function sigNCF(){
 const pref=(()=>{const l=S.ventas.filter(v=>ncfInfo(v.ncf).ok&&['01','02'].includes(ncfInfo(v.ncf).base)).sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')||(b.creado||0)-(a.creado||0));const ult=l.length?ncfInfo(l[0].ncf).pre:'',act=t=>S.secuencias.some(q=>q.tipo===t&&estadoSeq(q).sig&&!(q.vence&&diasA(q.vence)<0));if(ult&&act(ult))return ult;const otra=['E31','E32','B01','B02'].find(act);return otra||ult})();
 if(pref){const qs=S.secuencias.filter(q=>q.tipo===pref).sort((a,b)=>+a.desde-+b.desde);for(const q of qs){const e=estadoSeq(q);if(e.sig&&!(e.dv!==null&&e.dv<0))return pref+String(e.sig).padStart(pref[0]==='E'?10:8,'0')}}
 const l=S.ventas.filter(v=>ncfInfo(v.ncf).ok&&['01','02'].includes(ncfInfo(v.ncf).base)).sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')||(b.creado||0)-(a.creado||0));
 if(!l.length)return'';const pre=ncfInfo(l[0].ncf).pre,len=pre[0]==='E'?10:8;
 const max=Math.max(...S.ventas.filter(v=>ncfL(v.ncf).startsWith(pre)).map(v=>+ncfL(v.ncf).slice(3)||0));
 return pre+String(max+1).padStart(len,'0');
}
function leerV(){const g=id=>$(id)?.value??'',pas=$('#f-pas').checked,split={};FP7.forEach(([k])=>{const x=num(g('#f-sp-'+k));if(x)split[k]=x});
 return{nombre:g('#f-nombre').trim(),tid:pas?3:'',rnc:pas?g('#f-rnc').trim():dig(g('#f-rnc')),ncf:ncfL(g('#f-ncf')),ncfMod:ncfL(g('#f-mod')),fecha:g('#f-fecha'),ting:+g('#f-ting')||1,monto:num(g('#f-monto')),itbis:num(g('#f-itbis')),fp:g('#f-fp')||'cr',cobros:(F.cobros||[]).filter(c=>num(c.monto)).map(c=>({id:c.id,fecha:c.fecha||'',monto:num(c.monto),nota:(c.nota||'').trim()})),cobrado:r2((F.cobros||[]).reduce((a,c)=>a+num(c.monto),0)),concepto:g('#f-con').trim(),notas:g('#f-notas').trim(),itbisRet:num(g('#f-iret')),isrRet:num(g('#f-isr')),fechaRet:g('#f-fret'),isc:num(g('#f-isc')),otros:num(g('#f-otros')),propina:num(g('#f-prop10')),split:Object.keys(split).length?split:null,adj:F.adj||null}}
function vivoV(){
 const v={...leerV(),id:F.orig?.id},i=ncfInfo(v.ncf),t=tipoIdDe(v.rnc),hr=$('#h-rnc');
 hr.textContent=v.tid===3?(v.rnc?'Pasaporte o ID extranjera':''):!v.rnc?(i.base==='02'?'Opcional en facturas de consumo':''):t===1?'RNC ✓':t===2?'Cédula ✓':'Debe tener 9 (RNC) u 11 dígitos (cédula)';hr.className='h '+(v.tid===3||t?'ok':v.rnc?'mal':'');
 const hn=$('#h-ncf');hn.textContent=v.ncf?(i.ok?ncfTxt(v.ncf):'B + 10 dígitos o E + 12 dígitos'):'';hn.className='h '+(v.ncf?(i.ok?'ok':'mal'):'');
 $('#c-mod').hidden=!['03','04'].includes(i.base)&&!v.ncfMod;
 if(!F.itbisManual){const x=r2(v.monto*.18);$('#f-itbis').value=x?m2(x):'';v.itbis=x}
 $('#h-itbis').textContent=F.itbisManual?'':'Calculado al 18 %; puedes cambiarlo';
 const tot=totV(v),pend=r2(tot-cobradoV(v));
 $('#res').innerHTML=ad`<div><span>Total de la factura</span><b class="num">${money(tot)}</b></div><div><span>Por cobrar</span><b class="num">${money(pend)}</b></div><div><span>Mes del ITBIS</span><b>${v.fecha?perTxt(perDe(v.fecha)):'—'}</b></div><div><span>Comprobante</span><b>${i.ok?(i.e?'Electrónico':'Papel · va en el 607'):'—'}</b></div>`;
 const r=valVenta(v);$('#v-errs').innerHTML=r.E.map(e=>`<li>${esc(e)}</li>`).join('')+r.W.map(w=>`<li class="w">${esc(w)}</li>`).join('');
}
function abrirContacto(k){
 const v=k||{tipo:S.tabK,nombre:'',rnc:'',tbs:''},ed=!!k;
 $('#dlg').innerHTML=`<div class="modal" role="dialog" aria-modal="true"><form class="sheet chico" id="f-k" novalidate><div class="shh"><h2>${ed?esc(v.nombre):'Nuevo '+(v.tipo==='suplidor'?'suplidor':'cliente')}</h2><button type="button" class="x" data-act="cerrar" aria-label="Cerrar">${EQUIS}</button></div><div class="campos" style="grid-template-columns:minmax(0,1fr)"><div class="campo"><label for="k-nom">Nombre</label><input id="k-nom" value="${esc(v.nombre)}"></div><div class="campo"><label for="k-rnc">RNC o cédula</label><input id="k-rnc" inputmode="numeric" value="${esc(fmtRNC(v.rnc))}"></div>${v.tipo==='suplidor'?`<div class="campo"><label for="k-tbs">Tipo de gasto habitual</label><select id="k-tbs">${opts(TBS,v.tbs,'Sin definir')}</select></div>`:''}</div><div class="msg muted sm" id="k-err"></div><div class="acciones"><button class="btn" type="submit">Guardar</button><button type="button" class="btn gh" data-act="cerrar">Cancelar</button>${ed?`<span class="sp"></span><button type="button" class="btn del" data-act="borrar-k" data-id="${v.id}">Eliminar</button>`:''}</div></form></div>`;
 F={tipo:'k',orig:k,ktipo:v.tipo};F.snap=foto();
}
async function guardarContacto(tipo,nombre,rnc,tbs,extras){
 if(!nombre&&!rnc)return;const d=dig(rnc);
 const ex=S.contactos.find(c=>c.tipo===tipo&&((d&&dig(c.rnc)===d)||(!d&&c.nombre===nombre)));
 const data={tipo,nombre:nombre||ex?.nombre||'',rnc:d||ex?.rnc||'',tbs:tipo==='suplidor'?(tbs||ex?.tbs||''):''};
 if(tipo==='suplidor')data.extras=[...new Set([...(ex?.extras||[]),...(extras||[])])];
 if(ex&&ex.nombre===data.nombre&&ex.rnc===data.rnc&&String(ex.tbs||'')===String(data.tbs||'')&&JSON.stringify(ex.extras||[])===JSON.stringify(data.extras||[]))return;
 await guardar('contactos',ex?ex.id:nuevoId(),data);
}
const cerrar=()=>{$('#dlg').innerHTML='';$('#dlg2').innerHTML='';F=null};
const leerK=()=>({n:$('#k-nom')?.value.trim(),r:dig($('#k-rnc')?.value),t:$('#k-tbs')?.value||''});
const foto=()=>!F?'':JSON.stringify(F.tipo==='c'?leerC():F.tipo==='v'?leerV():F.tipo==='s'?leerS():F.tipo==='g'?leerG():F.tipo==='r'?leerR():leerK());
const sucio=()=>!!F&&!!$('#dlg form.sheet')&&foto()!==F.snap;
async function descartar(){if(F&&F.adj&&F.adj.id!==F.orig?.adj?.id&&assets){try{await assets.delete(F.adj.id)}catch{}}cerrar()}
function intentarCerrar(){
 if(!F)return;if(!sucio()){cerrar();return}
 const d=$('#dlg2');d.innerHTML=`<div class="modal capa" role="alertdialog" aria-modal="true" aria-labelledby="t-cs"><div class="sheet chico"><h2 id="t-cs">Cambios sin guardar</h2><p class="muted" style="margin:6px 0 0">Hiciste cambios en este formulario. ¿Qué quieres hacer?</p><div class="acciones tres-b"><button class="btn" data-cs="g">Guardar</button><button class="btn del" data-cs="d">Descartar</button><button class="btn gh" data-cs="r">Regresar</button></div></div></div>`;
 d.querySelector('[data-cs="g"]').focus();
}


/* ---------- visor de facturas adjuntas ---------- */
function cargarScript(src){return new Promise((ok,no)=>{const x=document.createElement('script');x.src=src;x.onload=ok;x.onerror=()=>no(new Error('visor'));document.head.appendChild(x)})}
async function pdfLib(){if(!window.pdfjsLib)await cargarScript('lib/pdf.min.js');window.pdfjsLib.GlobalWorkerOptions.workerSrc='lib/pdf.worker.min.js';return window.pdfjsLib}
async function verAdj(a,o){
 const v=$('#visor'),tit=o?(o.nombre||'Factura')+(ncfL(o.ncf)?' · '+ncfL(o.ncf):''):(a.name||'Factura');
 v.innerHTML=`<div class="modal vis" role="dialog" aria-modal="true" aria-label="Vista de la factura"><div class="visbox"><div class="vish"><div class="t"><b>${esc(tit)}</b><span>${esc(a.name||'')}</span></div><a class="btn gh mini" id="vis-ap" target="_blank" rel="noopener">Abrir aparte</a><button type="button" class="x" data-act="visor-cerrar" aria-label="Cerrar">${EQUIS}</button></div><div class="visc" id="visc">${esPDF(a)?'<p class="muted" style="padding:40px 0">Cargando el PDF…</p>':`<img data-arch="${esc(a.id)}" alt="Factura">`}</div></div></div>`;
 v.querySelector('.x').focus();
 let u;try{u=await assets.url(a)}catch{const c=$('#visc');if(c)c.innerHTML='<p class="muted" style="padding:30px 0">No se pudo abrir el archivo. Revisa tu conexión.</p>';return}
 const ap=$('#vis-ap');if(!ap)return;ap.href=u;
 if(!esPDF(a))return;
 try{
  const lib=await pdfLib(),r=await fetch(u);
  const doc=await lib.getDocument({data:new Uint8Array(await r.arrayBuffer()),isEvalSupported:false}).promise;
  const c=$('#visc');if(!c)return;c.innerHTML='';const W=Math.max(280,c.clientWidth-28),dpr=Math.min(2,window.devicePixelRatio||1);
  for(let i=1;i<=Math.min(doc.numPages,10);i++){
   const p=await doc.getPage(i),sc=W/p.getViewport({scale:1}).width,vp=p.getViewport({scale:sc*dpr}),cv=document.createElement('canvas');
   cv.width=Math.floor(vp.width);cv.height=Math.floor(vp.height);cv.style.width=W+'px';
   await p.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;if(!$('#visc'))return;c.appendChild(cv);
  }
  if(doc.numPages>10)c.insertAdjacentHTML('beforeend','<p class="muted sm">Se muestran las primeras 10 páginas. Usa «Abrir aparte» para verlo completo.</p>');
 }catch(e){const c=$('#visc');if(c)c.innerHTML='<p class="muted" style="padding:30px 0;text-align:center">No se pudo mostrar el PDF aquí. Usa «Abrir aparte».</p>'}
}

/* ---------- importar XML de e-CF ---------- */
function leerXML(txt){
 const d=new DOMParser().parseFromString(txt,'application/xml');if(d.getElementsByTagName('parsererror').length)throw new Error('El archivo no es un XML válido');
 const g=t=>{const e=d.getElementsByTagName(t)[0];return e?e.textContent.trim():''};
 const ncf=g('eNCF');if(!ncf)throw new Error('No parece un e-CF: no tiene eNCF');
 const fm=g('FechaEmision').match(/^(\d{2})-(\d{2})-(\d{4})$/),fecha=fm?fm[3]+'-'+fm[2]+'-'+fm[1]:'';
 const tot=num(g('MontoTotal')),itbis=num(g('TotalITBIS')),base=r2(tot-itbis>0?tot-itbis:num(g('MontoGravadoTotal'))+num(g('MontoExento')));
 let ib=0,is=0;[...d.getElementsByTagName('Item')].forEach(it=>{const ind=(it.getElementsByTagName('IndicadorBienoServicio')[0]?.textContent||'').trim(),m=num(it.getElementsByTagName('MontoItem')[0]?.textContent);if(ind==='1')ib+=m;else is+=m});
 const fb=ib+is?ib/(ib+is):0;
 const emisor=dig(g('RNCEmisor')),esVenta=emisor===RNC();
 return{esVenta,ncf,fecha,itbis,base,bienes:r2(base*fb),serv:r2(base-r2(base*fb)),mod:g('NCFModificado'),
  nombre:esVenta?g('RazonSocialComprador'):g('RazonSocialEmisor'),rnc:esVenta?g('RNCComprador'):emisor};
}

/* ---------- descargas ---------- */
async function bajar(nombre,data){
 if(downloads){try{await downloads.save({filename:nombre,data});return true}catch(e){if(e&&/cancel|declin|abort/i.test(e.code||e.message||''))return false}}
 try{await navigator.clipboard.writeText(data);toast('No se pudo descargar; copié el contenido al portapapeles');}catch{toast('No se pudo descargar ni copiar')}
 return false;
}
const csvEsc=s=>{s=String(s??'');return /[",;\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
function csv(f,P){
 let rows;
 if(f==='606'){rows=[['Fecha','Suplidor','RNC/Cédula','NCF','NCF modificado','Tipo de gasto','Servicios','Bienes','Total facturado','ITBIS facturado','ITBIS retenido','ITBIS al costo','ITBIS por adelantar','Tipo ret. ISR','ISR retenido','Fecha pago','Forma de pago','Concepto','Reenvío','Notas']];filas606(P).forEach(({c,re})=>rows.push([fDMY(c.fecha),c.nombre,fmtRNC(c.rnc),ncfL(c.ncf),ncfL(c.ncfMod),TBS[+c.tbs]||'',m2(num(c.serv)),m2(num(c.bienes)),m2(totC(c)),m2(num(c.itbis)),m2(num(c.itbisRet)),m2(num(c.itbisCosto)),m2(adelC(c)),RET[+c.tipoRet]||'',m2(num(c.isrRet)),fDMY(c.fechaPago),FP6[+c.fp]||'',c.concepto||'',re?'Sí':'',c.notas||'']))}
 else{rows=[['Fecha','Cliente','RNC/Cédula','NCF','NCF modificado','Tipo de ingreso','Monto','ITBIS','ITBIS retenido','ISR retenido','Fecha retención','Total','Cobrado','Concepto','Notas']];S.ventas.filter(v=>perDe(v.fecha)===P).sort((a,b)=>(a.fecha||'').localeCompare(b.fecha||'')).forEach(v=>rows.push([fDMY(v.fecha),v.nombre,+v.tid===3?v.rnc:fmtRNC(v.rnc),ncfL(v.ncf),ncfL(v.ncfMod),TING[+v.ting||1],m2(sgV(v)*num(v.monto)),m2(sgV(v)*num(v.itbis)),m2(num(v.itbisRet)),m2(num(v.isrRet)),fDMY(v.fechaRet),m2(sgV(v)*totV(v)),m2(cobradoV(v)),v.concepto||'',v.notas||'']))}
 return '﻿'+rows.map(r=>r.map(csvEsc).join(',')).join('\r\n');
}

/* ---------- render y rutas ---------- */
const VISTAS={inicio:vInicio,pendientes:vPendientes,compras:vCompras,ventas:vVentas,recurrentes:vRecurrentes,reportes:vReportes,contactos:vContactos,ajustes:vAjustes};
function render(){
 memoIT=new Map();
 const a=document.activeElement,aid=a&&a.id&&$('#vista').contains(a)?a.id:null,ss=aid&&a.selectionStart;
 $('#emp').textContent=S.cfg.razon||'';{const a=$('.side a[data-v=reportes]'),x=esRST()?'Declaración '+nomAnual(S.per.slice(0,4)):'606 · 607 · IT-1',q=$('.side a[data-v=inicio]'),z=esRST()?'Inicio':'Cierre del mes';a.title=a.querySelector('span').textContent=x;q.title=q.querySelector('span').textContent=z}
 /* lo escrito en Ajustes y sin guardar se conserva al redibujar */
 const esc0=S.cfgSucio&&$('#f-cfg')?[...$('#f-cfg').querySelectorAll('input,select')].map(i=>[i.id,i.value]):[];
 $('#vista').innerHTML=adap((VISTAS[S.vista]||vInicio)());
 esc0.forEach(([i,v])=>{const c=document.getElementById(i);if(c)c.value=v});if(S.vista==='ajustes')verPerfil('c');
 document.querySelectorAll('.side a[data-v]').forEach(x=>x.classList.toggle('on',x.dataset.v===S.vista));
 if(usuario){const n=S.cfg.nombre||usuario.nombre||usuario.email;$('#cta-n').textContent=n;$('#cta-e').textContent=$('#cta-c').textContent=usuario.email;$('#cta-i').textContent=n.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()}
 $('#cta').classList.toggle('on',S.vista==='ajustes');
 if(S.vista==='ajustes')verInstalar();
 if(aid){const n=document.getElementById(aid);if(n){n.focus();if(a.matches('[data-op],[data-ry],[data-rx],#saldo-ant')&&n.value!==a.value){const v=n.value=a.value;n.addEventListener('blur',()=>{if(n.value===v)n.dispatchEvent(new Event('change',{bubbles:true}))},{once:true})}try{n.setSelectionRange(ss,ss)}catch{}}}
}
function ruta(){S.cfgSucio=false;let h=location.hash.slice(1);if(h==='gastos'){h='compras';S.tabC='gastos'}else if(h==='compras'&&S.vista!=='compras')S.tabC=S.tabC||'fact';S.vista=VISTAS[h]?h:'inicio';cerrarMenu();render();window.scrollTo(0,0)}
function ir(v){if(location.hash.slice(1)===v)ruta();else location.hash=v}
const cerrarMenu=()=>{$('#side').classList.remove('open');$('#scrim').classList.remove('on');$('#hb2').setAttribute('aria-expanded','false')};

/* ---------- eventos ---------- */
try{if(localStorage.getItem('dgii-mini')==='1')document.body.classList.add('mini')}catch{}
$('#hb').addEventListener('click',()=>{if(innerWidth<=860){cerrarMenu();return}const m=document.body.classList.toggle('mini');try{localStorage.setItem('dgii-mini',m?'1':'0')}catch{}});
$('#hb2').addEventListener('click',()=>{$('#side').classList.add('open');$('#scrim').classList.add('on');$('#hb2').setAttribute('aria-expanded','true')});
$('#scrim').addEventListener('click',cerrarMenu);
/* menú de la cuenta */
const menuCuenta=on=>{$('#cta-m').hidden=!on;$('#cta').setAttribute('aria-expanded',String(on));if(on)$('#cta-m a').focus({focusVisible:false})};
document.addEventListener('click',e=>{menuCuenta(!!e.target.closest('#cta')&&$('#cta-m').hidden)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#cta-m').hidden){menuCuenta(false);$('#cta').focus()}});
window.addEventListener('hashchange',ruta);

document.addEventListener('click',async e=>{
 const ira=e.target.closest('[data-ir]');if(ira){ir(ira.dataset.ir);return}
 const b=e.target.closest('[data-act]');if(!b)return;
 const act=b.dataset.act,id=b.dataset.id;
 if(b.tagName==='A')e.preventDefault();
 if(act==='per'){S.per=perMas(S.per,+b.dataset.d);render()}
 else if(act==='nueva-compra')abrirCompra(null);
 else if(act==='nueva-venta')abrirVenta(null);
 else if(act==='ed-compra'){const c=S.compras.find(x=>x.id===id);if(c)abrirCompra(c)}
 else if(act==='ed-venta'){const v=S.ventas.find(x=>x.id===id);if(v)abrirVenta(v)}
 else if(act==='cerrar')intentarCerrar();
 else if(act==='tab-c'){S.tabC=b.dataset.t;render()}
 else if(act==='ftab'){const t=b.dataset.t;if(!F||F.tipo===t)return;const ex=F.extra;
  if(t==='g'){const c=leerC();F.adj=null;abrirGasto(null,{fecha:c.fecha,aQuien:c.nombre,monto:r2(c.serv+c.bienes+c.itbis+c.isc+c.otros+c.propina)||'',pagadoPor:c.pagadoPor,concepto:c.concepto,notas:c.notas,adj:c.adj,cat:'menores'},ex)}
  else{const g=leerG();F.adj=null;abrirCompra(null,{nombre:g.aQuien,fecha:g.fecha,serv:g.monto?r2(g.monto/1.18):'',fp:2,pagadoPor:g.pagadoPor,concepto:g.concepto,notas:g.notas,adj:g.adj},ex)}}
 else if(act==='nuevo-gasto')abrirGasto(null);
 else if(act==='ed-gasto'){const g=S.gastos.find(x=>x.id===id);if(g)abrirGasto(g)}
 else if(act==='nuevo-rec')abrirRec(null);
 else if(act==='ed-rec'){const r=S.recurrentes.find(x=>x.id===id);if(r)abrirRec(r)}
 else if(act==='rec-conf'){const r=S.recurrentes.find(x=>x.id===id);if(r)confirmarRec(r,b.dataset.p)}
 else if(act==='rec-saltar'){const r=S.recurrentes.find(x=>x.id===id);if(r){await guardar('recurrentes',r.id,{...sinId(r),saltados:[...(r.saltados||[]),b.dataset.p]});toast('Saltado este período')}}
 else if(act==='reembolsar'){const k=b.dataset.k,l=deudas()[k];if(await confirmar('¿Ya le reembolsaron a '+quienTxt(k)+'?','Se marcan como reembolsados '+l.length+(l.length===1?' pago':' pagos')+' por '+money(sumD(l))+'.','Marcar reembolsado')){for(const x of l)await guardar(x.col,x.o.id,{...sinId(x.o),reembolsado:hoy()});toast('Marcado como reembolsado')}}
 else if(act==='csv-g'){if(await bajar('Pagos y gastos '+(S.todoG?'todos':perTxt(S.per))+'.csv',csvGastos(S.per)))toast('Archivo listo')}
 else if(act==='todo-g'){S.todoG=b.checked;render()}
 else if(act==='g-a-factura'){const g=leerG(),conv=F.orig?.id||null;F.adj=null;abrirCompra(null,{nombre:g.aQuien,fecha:g.fecha,fechaPago:g.fecha,serv:r2(g.monto/1.18),tbs:2,fp:2,pagadoPor:g.pagadoPor,reembolsado:g.reembolsado,concepto:g.concepto,notas:g.notas,adj:g.adj},{convDe:conv});toast('Supuse que lo pagado incluye ITBIS: revisa el monto y pon el NCF')}
 else if(act==='borrar-g'){const g=F.orig;if(await confirmar('¿Eliminar este pago?',(g.aQuien||catTxt(g.cat))+' · '+money(g.monto)+'. No se puede deshacer.','Eliminar')){await borrar('gastos',g.id);if(g.adj&&assets){try{await assets.delete(g.adj.id)}catch{}}toast('Pago eliminado')}else abrirGasto(g)}
 else if(act==='borrar-r'){const r=F.orig;if(await confirmar('¿Eliminar '+(r.nombre||'este pago recurrente')+'?','Los pagos ya registrados no se borran.','Eliminar')){await borrar('recurrentes',r.id);toast('Eliminado')}else abrirRec(r)}
 else if(act==='rext15'){const c=leerC(),x=r2((c.serv+c.bienes)*.15);$('#f-rext').value=x?m2(x):'';F.retAuto=false;vivoC()}
 else if(act==='pagar-imp'){const k=b.dataset.k,r=calcIT1(S.per);abrirGasto(null,{cat:'impuestos',imp:impDe(k),impPer:S.per,fecha:hoy(),aQuien:'DGII',monto:k==='sit1'?r.total:k==='santi'?num(S.cfg.anticipo):r.isrRetHecho,concepto:impDe(k)+' de '+perTxt(S.per)})}
 else if(act==='resumen')abrirResumen(b.dataset.t,id);
 else if(act==='res-cerrar')$('#dlg').innerHTML='';
 else if(act==='res-editar'){$('#dlg').innerHTML='';const o=(b.dataset.t==='c'?S.compras:S.ventas).find(x=>x.id===id);if(o)(b.dataset.t==='c'?abrirCompra:abrirVenta)(o)}
 else if(act==='ver-adj'){const o=S.compras.find(x=>x.id===id)||S.ventas.find(x=>x.id===id)||S.gastos.find(x=>x.id===id);if(o&&o.adj)verAdj(o.adj,o)}
 else if(act==='ver-adj-f'){if(F&&F.adj)verAdj(F.adj)}
 else if(act==='visor-cerrar')$('#visor').innerHTML='';
 else if(act==='tab-r'){S.tabR=b.dataset.t;render()}
 else if(act==='tab-i'){S.tabI=b.dataset.t;render()}
 else if(act==='saldo-auto'){await guardarMes(S.per,{saldoAnt:''})}
 else if(act==='tab-k'){S.tabK=b.dataset.t;render()}
 else if(act==='nuevo-k')abrirContacto(null);
 else if(act==='ed-k'){const k=S.contactos.find(x=>x.id===id);if(k)abrirContacto(k)}
 else if(act==='todo-c'){S.todoC=b.checked;render()}
 else if(act==='todo-v'){S.todoV=b.checked;render()}
 else if(act==='ext-add'){F.ext.add(b.dataset.x);pintarExt();const i=$('#'+EXT_ID[b.dataset.x][0]);if(i)i.focus()}
 else if(act==='ext-quitar'){const k=b.dataset.x;EXT_ID[k].forEach(id=>{const i=$('#'+id);if(i)i.value=''});F.ext.delete(k);pintarExt();vivoC()}
 else if(act==='propina10'){const c=leerC(),x=r2((c.serv+c.bienes)*.1);$('#f-prop10').value=x?m2(x):'';vivoC();if(!x)toast('Primero pon el monto de la factura')}
 else if(act==='ret-emp'){const c=leerC(),f=c.fechaPago||c.fecha||hoy(),q=tasaPF(f);mostrarExt(['ret']);$('#f-pago').value=f;$('#f-iret').value=c.itbis?m2(c.itbis):'';$('#f-isr').value=m2(c.serv*q/100);$('#f-tret').value=c.tbs===3?1:2;vivoC();toast('ITBIS completo e ISR al '+q+' %')}
 else if(act==='cuota'){const k='A'+S.per.slice(0,4),q=b.dataset.k;await guardarMes(k,{[q]:mes(k)[q]?'':hoy()})}
 else if(act==='ret-pf'){const v=leerV();if(!v.monto){toast('Primero pon el monto de la factura');return}const f=v.fechaRet||v.fecha||hoy(),p=f<'2026-07-01'?10:15;$('#f-iret').value=v.itbis?m2(v.itbis):'';$('#f-isr').value=m2(v.monto*p/100);$('#f-fret').value=f;$('#f-iret').closest('details').open=true;vivoV();toast('ITBIS completo e ISR al '+p+' %. Compáralo con tu comprobante de retención')}
 else if(act==='sin-c'){S.sinC=b.checked;render()}
 else if(act==='sin-v'){S.sinV=b.checked;render()}
 else if(act==='cob-add'){const v=leerV(),tot=totV(v),pend=r2(tot-cobradoV(v)),t=b.dataset.t;F.cobros.push({id:nuevoId(),fecha:hoy(),monto:t==='50'?r2(tot*.5):t==='resto'?Math.max(0,pend):0,nota:t==='50'?'Anticipo 50 %':t==='resto'?'Balance':''});pintarCobros();vivoV();const m=[...document.querySelectorAll('.cob-m')].pop();if(m&&t==='otro')m.focus()}
 else if(act==='cob-quitar'){F.cobros.splice(+b.dataset.i,1);pintarCobros();vivoV()}
 else if(act==='nueva-seq')abrirSeq(null);
 else if(act==='ed-seq'){const q=S.secuencias.find(x=>x.id===id);if(q)abrirSeq(q)}
 else if(act==='borrar-seq'){const q=F.orig;if(await confirmar('¿Eliminar la secuencia '+q.tipo+'?','Tus facturas no se borran.','Eliminar')){await borrar('secuencias',q.id);toast('Secuencia eliminada')}else abrirSeq(q)}
 else if(act==='modo'){const m=mes(b.dataset.k),v=b.dataset.m,on=!m[v];await guardarMes(b.dataset.k,{atr:v==='atr'&&on,rect:v==='rect'&&on})}
 else if(act==='pend-add'){const a=$('#p-a').value+$('#p-m').value,z=ultVencido();if(a>z){toast('Elige un mes que ya haya vencido');return}
  b.disabled=true;b.textContent='Agregando…';const l=[];for(let p=a;p<=z;p=perMas(p,1))if(regDe(p.slice(0,4))==='ord')l.push(p);for(let y=+a.slice(0,4);limAnual(y)<hoy();y++)l.push('A'+y);
  try{for(const p of l){const m=mes(p);if(!m.atr&&!m.rect)await guardarMes(p,{atr:true})}render();toast('Lista creada')}catch(err){render();toast('No se pudo completar la lista: '+(err.message||'error'))}}
 else if(act==='pend-del'){const k=b.dataset.k;if(await confirmar('¿Quitar '+(k[0]==='A'?nomAnual(k.slice(1))+' de '+k.slice(1):perTxt(k))+' de la lista?','Tus facturas no se borran.','Quitar'))await guardarMes(k,{atr:false,rect:false})}
 else if(act==='pend-ir'){const k=b.dataset.k;if(k[0]==='A'){S.per=k.slice(1)+'12';S.tabR=esPF()?'ir1':'ir2'}else{S.per=k;S.tabR='606'}ir('reportes')}
 else if(act==='marcar-a'){const k='A'+S.per.slice(0,4),m=mes(k);await guardarMes(k,{sir1:m.sir1?'':hoy()});toast(m.sir1?'Envío desmarcado':'Marcado como enviado')}
 else if(act==='csv-a'){const Y=S.per.slice(0,4);if(await bajar('Resumen '+nomAnual(Y)+' '+Y+'.csv',csvIR1(Y)))toast('Archivo listo')}
 else if(act==='incl-e'){await guardarMes(S.per,{inclE:b.checked})}
 else if(act==='usar-ncf'){$('#f-ncf').value=b.dataset.n;b.remove();vivoV()}
 else if(act==='marcar'){const k=b.dataset.k,m=mes(S.per);await guardarMes(S.per,{[k]:m[k]?'':hoy()});toast(m[k]?'Envío desmarcado':'Marcado como enviado')}
 else if(act==='traer'){$('#txt-in').value='';$('#txt-in').click()}
 else if(act==='xml'){$('#xml-in').value='';$('#xml-in').click()}
 else if(act==='bajar'||act==='copiar'){const f=b.dataset.f,tx=f==='606'?txt606(S.per):txt607(S.per);
  if(act==='copiar'){try{await navigator.clipboard.writeText(tx);toast('Contenido copiado')}catch{toast('No se pudo copiar')}}
  else if(await bajar('DGII_F_'+f+'_'+RNC()+'_'+S.per+'.TXT',tx))toast('Archivo listo')}
 else if(act==='csv'){const f=b.dataset.f;if(await bajar('Formato '+f+' '+perTxt(S.per)+'.csv',csv(f,S.per)))toast('Archivo listo')}
 else if(act==='respaldo'){b.disabled=true;try{const archivos=await assets.exportar([...S.compras,...S.ventas,...S.gastos].map(x=>x.adj).filter(Boolean));const data=JSON.stringify({app:'reportes-dgii',v:2,fecha:hoy(),cfg:S.cfg,...Object.fromEntries(COLS.map(c=>[c,S[c]])),archivos});if(await bajar('Respaldo Reportes DGII '+hoy()+'.json',data))toast('Respaldo listo')}catch(err){toast('No se pudo crear el respaldo. Revisa tu conexión.')}finally{b.disabled=false}}
 else if(act==='instalar'){if(!instalarEv)return;instalarEv.prompt();await instalarEv.userChoice;instalarEv=null;render()}
 else if(act==='cuenta-salir')window.Acceso.salir();
 else if(act==='cuenta-clave')window.Acceso.cambiarClave();
 else if(act==='cuenta-borrar')window.Acceso.eliminar();
 else if(act==='restaurar'){$('#json-in').value='';$('#json-in').click()}
 else if(act==='adj-subir'){if(!assets){toast('Adjuntar no está disponible aquí');return}const inp=document.createElement('input');inp.type='file';inp.accept='application/pdf,image/*';inp.onchange=async()=>{const f=inp.files[0];if(!f)return;const box=$('#adj-box');box.innerHTML='<p class="muted sm" style="margin:0">Subiendo…</p>';try{const r=await assets.upload(f);F.adj={id:r.id,name:f.name,type:r.contentType||f.type};box.innerHTML=adjHTML(F.adj)}catch(err){box.innerHTML=adjHTML(F.adj);toast('No se pudo subir: '+(err.message||'error'))}};inp.click()}
 else if(act==='adj-quitar'){F.adj=null;$('#adj-box').innerHTML=adjHTML(null)}
 else if(act==='borrar-c'||act==='borrar-v'){const col=act==='borrar-c'?'compras':'ventas',o=F.orig;if(await confirmar('¿Eliminar esta factura?',(o.nombre||'')+' · '+ncfL(o.ncf)+'. No se puede deshacer.','Eliminar')){await borrar(col,o.id);if(o.adj&&assets){try{await assets.delete(o.adj.id)}catch{}}toast('Factura eliminada')}else{(col==='compras'?abrirCompra:abrirVenta)(o)}}
 else if(act==='borrar-k'){const k=F.orig;if(await confirmar('¿Eliminar a '+(k.nombre||'este contacto')+'?','Sus facturas no se borran.','Eliminar')){await borrar('contactos',k.id);toast('Eliminado')}else abrirContacto(k)}
});
document.addEventListener('click',e=>{
 const cs=e.target.closest('[data-cs]');
 if(cs){const k=cs.dataset.cs;$('#dlg2').innerHTML='';if(k==='g'){const f=$('#dlg form.sheet');if(f)f.requestSubmit()}else if(k==='d')descartar();return}
 if(!e.target.classList||!e.target.classList.contains('modal'))return;
 if(e.target.closest('#visor')){$('#visor').innerHTML='';return}
 if(e.target.closest('#dlg2')){$('#dlg2').innerHTML='';return}
 if(e.target.closest('#dlg')&&e.target.classList.contains('resm')){$('#dlg').innerHTML='';return}
 if(e.target.closest('#dlg')&&e.target.querySelector(':scope>form.sheet'))intentarCerrar();
});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('#visor').innerHTML){$('#visor').innerHTML='';return}if($('#dlg2').innerHTML){$('#dlg2').innerHTML='';return}if($('#dlg .resm')){$('#dlg').innerHTML='';return}if(F)intentarCerrar()});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.closest('#f-cfg'))S.cfgSucio=true;
 if(t.id==='q-c'){S.qC=t.value;render();return}
 if(t.id==='q-v'){S.qV=t.value;render();return}
 if(t.id==='q-g'){S.qG=t.value;render();return}
 if(!F)return;
 if(t.id==='f-itbis')F.itbisManual=t.value.trim()!=='';
 if(t.id==='f-rext')F.retAuto=false;
 if(t.classList.contains('cob-f')||t.classList.contains('cob-m')||t.classList.contains('cob-n')){const c=F.cobros[+t.dataset.i];if(c){if(t.classList.contains('cob-f'))c.fecha=t.value;else if(t.classList.contains('cob-m'))c.monto=num(t.value);else c.nota=t.value}}
 if(t.id==='f-nombre'&&F.tipo!=='k'){const k=S.contactos.find(c=>c.tipo===(F.tipo==='c'?'suplidor':'cliente')&&c.nombre.toLowerCase()===t.value.trim().toLowerCase());if(k){if(!dig($('#f-rnc').value))$('#f-rnc').value=+k.tid===3?k.rnc:fmtRNC(k.rnc);if(F.tipo==='c'&&k.tbs&&!$('#f-tbs').value)$('#f-tbs').value=k.tbs;if(F.tipo==='c'){mostrarExt(k.extras);if(+$('#f-tbs').value===5)mostrarExt(['propina'])}}}
 if(F.tipo==='c')vivoC();else if(F.tipo==='v')vivoV();else if(F.tipo==='g')vivoG();else if(F.tipo==='r')vivoR();
});
document.addEventListener('change',async e=>{
 const t=e.target;
 if(t.dataset.per){S.per=t.dataset.per==='a'?t.value+S.per.slice(4):S.per.slice(0,4)+t.value;render();return}
 if(/^[cg]-(tipo|reg)$/.test(t.id)){verPerfil(t.id[0]);return}
 if(t.dataset.r17){await guardarMes(S.per,{[t.dataset.r17]:t.value.trim()===''?'':num(t.value)});return}
 if(t.dataset.pend){const[k,c]=t.dataset.pend.split('|');await guardarMes(k,{[c]:t.value==='e'?(mes(k)[c]||hoy()):'',['na_'+c]:t.value==='n'});return}
 if(t.dataset.op){const p=t.dataset.op,v=t.value.trim();await guardarMes(p,{opIT1:v===''?'':num(v),...(v!==''&&!mes(p).sit1?{sit1:'antes'}:{})});return}
 if(t.dataset.ry){await guardarMes('A'+S.per.slice(0,4),{[t.dataset.ry]:t.value.trim()===''?'':num(t.value)});return}
 if(t.dataset.rx){await guardarMes(S.per,{[t.dataset.rx]:t.value.trim()===''?'':num(t.value)});return}
 if(t.id==='saldo-ant'){await guardarMes(S.per,{saldoAnt:t.value.trim()===''?'':num(t.value)});return}
 if(!F)return;
 if(t.id==='f-rnc'&&!(F.tipo==='v'&&$('#f-pas').checked)){const d=dig(t.value);if(d.length===9||d.length===11)t.value=fmtRNC(d);const k=S.contactos.find(c=>c.tipo===(F.tipo==='c'?'suplidor':'cliente')&&dig(c.rnc)===d);if(k){if(!$('#f-nombre').value.trim())$('#f-nombre').value=k.nombre;if(F.tipo==='c'&&k.tbs&&!$('#f-tbs').value)$('#f-tbs').value=k.tbs;if(F.tipo==='c'){mostrarExt(k.extras);if(+$('#f-tbs').value===5)mostrarExt(['propina'])}}}
 if(t.id==='f-tbs'&&F.tipo==='c'&&+t.value===5)mostrarExt(['propina']);
 if(t.id==='f-pas'){t.closest('.campo').querySelector('label').textContent=t.checked?'Pasaporte o ID extranjera':'RNC o cédula'}
 if(t.id==='f-ncf'||t.id==='f-mod')t.value=ncfL(t.value);
 if(F.tipo==='c')vivoC();else if(F.tipo==='v')vivoV();else if(F.tipo==='g')vivoG();else if(F.tipo==='r')vivoR();
});
document.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target;
 if(f.id==='f-c'||f.id==='f-v'){
  const esC=f.id==='f-c',o=esC?leerC():leerV();
  if(!o.fecha){toast('Pon la fecha: decide a qué mes va la factura');$('#f-fecha').focus();return}
  const ex={...(F.extra||{})},conv=ex.convDe;delete ex.convDe;
  const ant=F.orig,id=ant?ant.id:nuevoId(),data={...o,...ex,creado:ant?.creado||Date.now()};
  if(ant?.adj&&(!o.adj||o.adj.id!==ant.adj.id)&&assets){try{await assets.delete(ant.adj.id)}catch{}}
  const btn=f.querySelector('[type=submit]');btn.disabled=true;
  try{await guardar(esC?'compras':'ventas',id,data);await guardarContacto(esC?'suplidor':'cliente',o.nombre,o.tid===3?'':o.rnc,esC?o.tbs:'',esC?extUsados(o):null);
   if(conv)await borrar('gastos',conv);
   const r=esC?valCompra({...data,id}):valVenta({...data,id});cerrar();
   if(perDe(o.fecha)!==S.per&&!(esC?S.todoC:S.todoV)){S.per=perDe(o.fecha);render()}
   toast(r.E.length?'Guardada con '+r.E.length+(r.E.length===1?' error por corregir':' errores por corregir'):'Factura guardada');
  }catch(err){btn.disabled=false;toast('No se pudo guardar: '+(err.message||'error'))}
 }else if(f.id==='f-g'){
  const o=leerG();if(!o.fecha){toast('Pon la fecha del pago');$('#g-fecha').focus();return}
  if(!o.monto){toast(o.moneda==='USD'?'Escribe lo que te cobraron en pesos':'Escribe el monto');$('#g-m').focus();return}
  const ant=F.orig,id=ant?ant.id:nuevoId(),data={...o,...(F.extra||{}),creado:ant?.creado||Date.now()};
  if(ant?.adj&&(!o.adj||o.adj.id!==ant.adj.id)&&assets){try{await assets.delete(ant.adj.id)}catch{}}
  await guardar('gastos',id,data);cerrar();if(perDe(o.fecha)!==S.per&&!S.todoG){S.per=perDe(o.fecha)}S.tabC='gastos';if(S.vista==='compras')render();toast('Pago guardado');
 }else if(f.id==='f-r'){
  const o=leerR();if(!o.nombre){$('#r-err').textContent='Ponle un nombre.';return}if(!o.monto){$('#r-err').textContent='Escribe el monto de cada pago.';return}
  await guardar('recurrentes',F.orig?F.orig.id:nuevoId(),{...o,saltados:F.orig?.saltados||[],creado:F.orig?.creado||Date.now()});cerrar();toast('Pago recurrente guardado');
 }else if(f.id==='f-s'){
  const x=leerS(),d=+x.d,h=+x.h,er=$('#s-err');
  if(!d||!h||h<d){er.textContent='Revisa el rango: «hasta» debe ser mayor o igual que «desde».';return}
  if(S.secuencias.some(q=>q.id!==F.orig?.id&&q.tipo===x.t&&d<=+q.hasta&&h>=+q.desde)){er.textContent='Ese rango se cruza con otra secuencia '+x.t+'.';return}
  await guardar('secuencias',F.orig?F.orig.id:nuevoId(),{tipo:x.t,desde:d,hasta:h,vence:x.v});cerrar();toast('Secuencia guardada');
 }else if(f.id==='f-k'){
  const nombre=$('#k-nom').value.trim(),rnc=dig($('#k-rnc').value);if(!nombre){$('#k-err').textContent='Pon el nombre.';return}
  if(rnc&&!tipoIdDe(rnc)){$('#k-err').textContent='El RNC o cédula debe tener 9 u 11 dígitos.';return}
  await guardar('contactos',F.orig?F.orig.id:nuevoId(),{tipo:F.ktipo,nombre,rnc,tbs:F.ktipo==='suplidor'?(+$('#k-tbs').value||''):''});cerrar();toast('Guardado');
 }else if(f.id==='f-reg'){
  const rnc=dig($('#g-rnc').value),er=$('#g-err'),mal=$('#g-reg').value==='?'?'Dinos si estás en el RST. Si no lo sabes, elige «No sé».':!$('#g-razon').value.trim()?'Escribe tu nombre o la razón social.':malRNC(rnc,$('#g-tipo').value);
  if(mal){er.textContent=mal;return}
  S.cfg={...S.cfg,...leerPerfil('g'),razon:$('#g-razon').value.trim(),rnc};f.querySelector('[type=submit]').disabled=true;
  try{await enCola(db.doc('config/main').set(S.cfg));$('#dlg').innerHTML='';render();toast('Listo: la app quedó ajustada a tu registro')}catch{er.textContent='No se pudo guardar. Revisa tu conexión.';f.querySelector('[type=submit]').disabled=false}
 }else if(f.id==='f-cfg'){
  const rnc=dig($('#c-rnc').value),mal=malRNC(rnc,$('#c-tipo').value);if(mal){toast(mal);$('#c-rnc').focus();return}
  S.cfg={...S.cfg,...leerPerfil('c'),razon:$('#c-razon').value.trim(),rnc,nombre:$('#c-nom').value.trim(),socio1:$('#c-s1').value.trim(),socio2:$('#c-s2').value.trim(),anticipo:String(num($('#c-antic').value)||'')};
  try{S.cfgSucio=false;await enCola(db.doc('config/main').set(S.cfg));render();toast('Ajustes guardados')}catch(err){toast('No se pudieron guardar los ajustes')}
 }
});
$('#txt-in').addEventListener('change',e=>{const l=[...e.target.files];if(l.length)traerArchivos(l).catch(()=>toast('No se pudieron leer los archivos'))});
$('#xml-in').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f)return;
 try{const x=leerXML(await f.text());
  if(x.esVenta)abrirVenta(null,{nombre:x.nombre,rnc:dig(x.rnc),ncf:x.ncf,ncfMod:x.mod,fecha:x.fecha,monto:x.base,itbis:x.itbis,ting:1,fp:'cr'});
  else{const k=S.contactos.find(c=>c.tipo==='suplidor'&&dig(c.rnc)===dig(x.rnc));abrirCompra(null,{nombre:x.nombre||k?.nombre||'',rnc:dig(x.rnc),ncf:x.ncf,ncfMod:x.mod,fecha:x.fecha,serv:x.serv,bienes:x.bienes,itbis:x.itbis,tbs:k?.tbs||2,fp:2})}
  toast(x.esVenta?'Es una factura que emitiste: revisa y guarda':'Es una factura recibida: revisa y guarda');
 }catch(err){toast(err.message||'No se pudo leer el XML')}
});
$('#json-in').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f)return;
 try{const d=JSON.parse(await f.text());if(d.app!=='reportes-dgii')throw new Error('Ese archivo no es un respaldo de esta app');
  const idOk=x=>x&&typeof x==='object'&&/^[\w-]{1,80}$/.test(x.id||'')&&(!x.adj||/^[\w-]{1,80}$/.test(x.adj.id||''));
  const lista=COLS.flatMap(col=>(Array.isArray(d[col])?d[col]:[]).filter(idOk).map(x=>[col,x]));
  const nF=lista.filter(([c])=>c==='compras'||c==='ventas').length,nK=lista.filter(([c])=>c==='contactos').length;
  if(!await confirmar('¿Restaurar el respaldo?','Se agregan o reemplazan '+nF+' facturas, '+nK+' contactos y tus ajustes con los del archivo del '+fDMY(d.fecha)+'. Lo que no esté en el respaldo se queda.','Restaurar'))return;
  toast('Restaurando…');
  await assets.importar((Array.isArray(d.archivos)?d.archivos:[]).filter(idOk));
  for(let i=0;i<lista.length;i+=400){const l=db.batch();lista.slice(i,i+400).forEach(([col,x])=>l.set(db.collection(col).doc(x.id),sinId(x)));await l.commit()}
  if(d.cfg&&typeof d.cfg==='object'){const c={};for(const k of Object.keys(DEF))c[k]=typeof d.cfg[k]==='string'?d.cfg[k]:DEF[k];await db.doc('config/main').set(c)}
  toast('Respaldo restaurado');
 }catch(err){toast(/respaldo/.test(err.message)?err.message:'No se pudo restaurar. Revisa el archivo y tu conexión.')}
});

/* ---------- arranque: acceso.js llama a iniciar cuando hay sesión ---------- */
window.App={toast,confirmar,iniciar(n){
 db=n.db;assets=n.archivos;downloads=n.descargas;usuario=n.usuario;S.cfg={...DEF,nombre:(usuario.nombre||'').split(' ')[0]};
 ruta();
 const espera=setTimeout(()=>{if(!listo())setBanner(navigator.onLine?'Está tardando en cargar. Revisa tu conexión; tus datos están a salvo.':'Estás sin conexión. Verás tus datos cuando vuelva el internet.')},10000);
 COLS.forEach(col=>db.collection(col).onSnapshot({includeMetadataChanges:true},s=>{
  const firme=!s.metadata.fromCache||!navigator.onLine||s.size>0;
  if(!s.docChanges().length&&(S.carg[col]||!firme))return;
  S[col]=s.docs.map(d=>({id:d.id,...d.data()}));if(firme)S.carg[col]=true;
  if(listo()){clearTimeout(espera);setBanner('')}render();
 },()=>{clearTimeout(espera);setBanner('No se pudieron cargar los datos. Recarga la página.')}));
 db.doc('config/main').onSnapshot({includeMetadataChanges:true},s=>{const n=s.exists?{...DEF,...s.data()}:S.cfg,cam=JSON.stringify(n)!==JSON.stringify(S.cfg);S.cfg=n;if(cam)render();if(!S.preg&&(!s.metadata.fromCache||(s.exists&&!navigator.onLine))){S.preg=true;if(!S.cfg.perfil)abrirRegistro()}},()=>{});
}};
}
