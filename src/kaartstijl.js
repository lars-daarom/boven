export const leeg={type:"FeatureCollection",features:[]};
export const PALET={licht:{zee:'#7dbde3',land:'#c3d8ae',bos:'#b1cc9c',stad:'#cbd6bd',zand:'#e2dcb8',ijs:'#eef4f4',weg:'#dbe5cd',weg2:'#d2dec2',grens:'#7f9b76',baan:'#8b9a92',veld:'#cdd9c6',pand:'#bccbad',tekst:'#29443a',halo:'#d3e3c2',zeet:'#2c6d94',route:'#ff5a1f'},
 donker:{zee:'#0b2233',land:'#173543',bos:'#143a40',stad:'#1d3f4e',zand:'#24434a',ijs:'#2b4a59',weg:'#21485a',weg2:'#1b3f4f',grens:'#3f6b7f',baan:'#6d93a5',veld:'#1c4150',pand:'#1f4454',tekst:'#c4dbe6',halo:'#12303d',zeet:'#5f94b0',route:'#ff7a3d'}};
export function stijl(t){const k=PALET[t],v=(id,sl,type,paint,x={})=>({id,source:'o','source-layer':sl,type,paint,...x}),nm=['coalesce',['get','name:nl'],['get','name:latin'],['get','name']],F=['-apple-system','system-ui','Allo','sans-serif'],z=(...a)=>['interpolate',['linear'],['zoom'],...a],kl=(...c)=>['in',['get','class'],['literal',c]];
 const tk=(id,sl,f,size,x={},p={})=>v(id,sl,'symbol',{'text-color':k.tekst,'text-halo-color':k.halo,'text-halo-width':1.4,'text-halo-blur':.4,...p},{filter:f,layout:{'text-field':nm,'text-font':F,'text-size':size,'text-max-width':8,'text-padding':8,...x}});
 return{version:8,projection:{type:'globe'},sky:{'atmosphere-blend':['interpolate',['linear'],['zoom'],0,t==='donker'?.6:.25,4,.2,5.5,0]},light:{anchor:'map',position:[1.5,320,60]},
 sources:{o:{type:'vector',url:'https://tiles.openfreemap.org/planet'},route:{type:'geojson',data:leeg},spoor:{type:'geojson',data:leeg},ik:{type:'geojson',data:leeg}},
 layers:[{id:'bg',type:'background',paint:{'background-color':k.land}},
 v('bos','landcover','fill',{'fill-color':['match',['get','class'],'wood',k.bos,'ice',k.ijs,'sand',k.zand,k.land],'fill-opacity':z(4,.9,9,1)},{filter:kl('wood','ice','sand')}),
 v('stad','landuse','fill',{'fill-color':k.stad,'fill-opacity':z(5,0,7,.9)},{filter:kl('residential','commercial','industrial','retail','suburb')}),
 v('water','water','fill',{'fill-color':k.zee,'fill-antialias':true}),v('rivier','waterway','line',{'line-color':k.zee,'line-width':z(8,.6,14,4)},{minzoom:7,filter:kl('river','canal')}),
 v('veld','aeroway','fill',{'fill-color':k.veld},{minzoom:9,filter:['==',['geometry-type'],'Polygon']}),
 v('weg2','transportation','line',{'line-color':k.weg2,'line-width':z(9,.5,14,3)},{minzoom:9,filter:kl('secondary','tertiary'),layout:{'line-cap':'round','line-join':'round'}}),
 v('weg','transportation','line',{'line-color':k.weg,'line-width':z(5,.5,8,1.1,14,6)},{minzoom:5.5,filter:kl('motorway','trunk','primary'),layout:{'line-cap':'round','line-join':'round'}}),
 v('taxi','aeroway','line',{'line-color':k.baan,'line-opacity':.5,'line-width':['interpolate',['exponential',2],['zoom'],10,.4,16,22]},{minzoom:10.5,filter:kl('taxiway')}),
 v('baan','aeroway','line',{'line-color':k.baan,'line-width':['interpolate',['exponential',2],['zoom'],8,1.2,10,1.8,16,58]},{minzoom:8,filter:kl('runway')}),
 v('pand','building','fill',{'fill-color':k.pand,'fill-opacity':z(13,0,14,1)},{minzoom:13}),
 v('grens','boundary','line',{'line-color':k.grens,'line-width':z(1,.5,6,1.1,10,1.6),'line-opacity':z(1,.4,5,.8)},{filter:['all',['==',['get','admin_level'],2],['!=',['get','maritime'],1]],layout:{'line-join':'round'}}),
 {id:'routeR',source:'route',type:'line',filter:['==',['get','d'],'rest'],paint:{'line-color':k.route,'line-width':2.4,'line-opacity':.65,'line-dasharray':[.1,2.2]},layout:{'line-cap':'round'}},{id:'routeG',source:'route',type:'line',filter:['==',['get','d'],'weg'],paint:{'line-color':k.route,'line-width':2.6,'line-opacity':.35},layout:{'line-cap':'round'}},
 {id:'spoor',source:'spoor',type:'line',paint:{'line-color':k.route,'line-width':3.4},layout:{'line-cap':'round','line-join':'round'}},
 {id:'ikh',source:'ik',type:'circle',paint:{'circle-radius':18,'circle-color':'#1677ff','circle-opacity':.18}},{id:'ik',source:'ik',type:'circle',paint:{'circle-radius':7,'circle-color':'#1677ff','circle-stroke-color':'#fff','circle-stroke-width':3}},
 tk('zeen','water_name',kl('ocean','sea'),z(1,11,6,15),{'text-letter-spacing':.06},{'text-color':k.zeet,'text-halo-width':0,'text-opacity':z(2.2,0,3.2,1)}),
 tk('dorp','place',kl('town'),z(8,11,12,14),{},{'text-opacity':.8}),
 tk('plaats','place',kl('city'),['interpolate',['linear'],['zoom'],4,['case',['<',['coalesce',['get','rank'],9],4],12,10],10,17],{'symbol-sort-key':['get','rank']}),
 tk('haven','aerodrome_label',['has','iata'],z(8,11,13,14),{'text-field':['get','iata'],'text-offset':[0,.9],'text-anchor':'top'},{'text-color':k.zeet}),
 tk('land','place',kl('country'),z(1,10,5,17),{'text-letter-spacing':.02,'symbol-sort-key':['get','rank']},{'text-opacity':z(2.2,0,3,.9,6,.9,7,0)})]}}


