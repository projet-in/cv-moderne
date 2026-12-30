const fs=require('fs'),assert=require('assert'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../docs/index.html'),'utf8');
const core=html.split('/*CORE_START*/')[1].split('/*CORE_END*/')[0];
const api=new Function(core+';return{TEMPLATES,createBlank,createExample,moveItem,parseImport,normalizeCv,formatMonth,dateRange,fullName,esc,lines};')();
assert.strictEqual(api.TEMPLATES.length,12);
assert.strictEqual(new Set(api.TEMPLATES.map(t=>t.id)).size,12);
['modern','minimal','creative','classic','sidebar','timeline','serif','tech','health','sales','academic','banner'].forEach(id=>{
 assert(api.TEMPLATES.some(t=>t.id===id),'modèle manquant '+id);
 assert.strictEqual(api.normalizeCv({template:id}).template,id);
});
api.TEMPLATES.forEach(t=>{assert(t.name&&t.desc&&t.swatch)});
const blank=api.createBlank('Test');assert.strictEqual(blank.template,'modern');assert(blank.id);
const ex=api.createExample();assert.match(ex.name,/Exemple fictif/);assert.strictEqual(api.fullName(ex),'Camille Exemple');
assert.strictEqual(api.dateRange(ex.experiences[0]),'mars 2022 — Aujourd’hui');
const arr=['a','b','c'];api.moveItem(arr,2,-1);assert.deepStrictEqual(arr,['a','c','b']);
api.moveItem(arr,0,-1);assert.deepStrictEqual(arr,['a','c','b']);
const imported=api.parseImport(JSON.stringify({cvs:[ex]}));assert.strictEqual(imported.length,1);
assert.strictEqual(api.normalizeCv({template:'inconnu',color:'rouge'}).template,'modern');
assert.strictEqual(api.esc('<b>"x"</b>'),'&lt;b&gt;&quot;x&quot;&lt;/b&gt;');
assert.deepStrictEqual(api.lines(' a \n\n b '),['a','b']);
assert.strictEqual(api.formatMonth('2026-12'),'déc. 2026');
assert.throws(()=>api.parseImport('{"cvs":[]}'));
console.log('core tests OK (12 modèles)');

// --- Postes pré-remplis ---
const api2=new Function(core+';return{JOBS,findJob,searchJobs,toggleSkill,toggleMission,toggleCert,applyJobPreset,createBlank,normalizeCv,hasNamed};')();
assert(api2.JOBS.length>=25,'au moins 25 postes');
assert.strictEqual(new Set(api2.JOBS.map(j=>j.id)).size,api2.JOBS.length);
['electricien','ouvrier-production','technicien-maintenance','soudeur','magasinier-cariste','chauffeur-livreur','vendeur','caissier','aide-soignant','infirmier','educateur','enseignant','secretaire','comptable','developpeur','technicien-it','macon','plombier','menuisier','cuisinier','serveur','agent-nettoyage','agent-securite','mecanicien-auto','coiffeur','commercial','employe-logistique','operateur-machine','controle-qualite','receptionniste'].forEach(id=>assert(api2.findJob(id),'poste manquant '+id));
api2.JOBS.forEach(j=>{assert(j.title&&j.category&&j.summary.length>40,j.id);assert(j.skills.length>=5&&j.qualities.length>=4&&j.missions.length>=4&&j.certs.length>=2,j.id)});
assert(api2.searchJobs('electricien').some(j=>j.id==='electricien'));
assert(api2.searchJobs('SOIGNANT').some(j=>j.id==='aide-soignant'));
assert.strictEqual(api2.searchJobs('').length,api2.JOBS.length);
// sélection / désélection compétences et qualités
const cv1=api2.createBlank('T');const elec=api2.findJob('electricien');
api2.toggleSkill(cv1,elec.skills[0],true);
assert(api2.hasNamed(cv1.skills,elec.skills[0]));
api2.toggleSkill(cv1,elec.skills[0],true);
assert.strictEqual(cv1.skills.filter(s=>s.name===elec.skills[0]).length,1,'pas de doublon');
api2.toggleSkill(cv1,elec.qualities[0],true);
assert(api2.hasNamed(cv1.skills,elec.qualities[0]));
api2.toggleSkill(cv1,elec.skills[0],false);
assert(!api2.hasNamed(cv1.skills,elec.skills[0]));
assert(api2.hasNamed(cv1.skills,elec.qualities[0]),'le reste est conservé');
// missions dans une expérience
api2.toggleMission(cv1,0,elec.missions[0],true);
assert(cv1.experiences[0].bullets.includes(elec.missions[0]));
api2.toggleMission(cv1,0,elec.missions[0],true);
assert.strictEqual(cv1.experiences[0].bullets.split(elec.missions[0]).length-1,1);
api2.toggleMission(cv1,0,elec.missions[0],false);
assert(!cv1.experiences[0].bullets.includes(elec.missions[0]));
// certifications
api2.toggleCert(cv1,elec.certs[0],true);
assert(cv1.education.some(e=>e.title===elec.certs[0]));
api2.toggleCert(cv1,elec.certs[0],false);
assert(!cv1.education.some(e=>e.title===elec.certs[0]));
// application poste : pré-remplissage sans écrasement
const cv2=api2.createBlank('T2');
let r=api2.applyJobPreset(cv2,'electricien');
assert(r.ok&&!r.needsTitleConfirm&&!r.needsSummaryConfirm);
assert.strictEqual(cv2.identity.role,'Électricien');
assert.strictEqual(cv2.summary,elec.summary);
// changement de poste : titre/accroche types remplacés, compétences choisies conservées
api2.toggleSkill(cv2,elec.skills[1],true);
r=api2.applyJobPreset(cv2,'vendeur');
assert.strictEqual(cv2.identity.role,'Vendeur / Vendeuse');
assert(api2.hasNamed(cv2.skills,elec.skills[1]),'compétence déjà choisie conservée');
// textes personnels : jamais écrasés sans force
const cv3=api2.createBlank('T3');cv3.identity.role='Mon titre perso';cv3.summary='Mon accroche perso.';
r=api2.applyJobPreset(cv3,'electricien');
assert(r.needsTitleConfirm&&r.needsSummaryConfirm);
assert.strictEqual(cv3.identity.role,'Mon titre perso');
assert.strictEqual(cv3.summary,'Mon accroche perso.');
r=api2.applyJobPreset(cv3,'electricien',{forceTitle:true,forceSummary:true});
assert.strictEqual(cv3.identity.role,'Électricien');
assert.strictEqual(cv3.summary,elec.summary);
// normalisation jobId
assert.strictEqual(api2.normalizeCv({jobId:'electricien'}).jobId,'electricien');
assert.strictEqual(api2.normalizeCv({jobId:'inconnu'}).jobId,'');
console.log('postes tests OK ('+api2.JOBS.length+' postes)');

// --- Compétences séparées, niveau optionnel (défaut 2026-12-30) ---
const api3=new Function(core+';return{createBlank,toggleSkill,normalizeCv,splitSkillEntries,blankEntry};')();
assert.strictEqual(api3.blankEntry('skills').level,null,'pas de niveau par défaut');
const cv4=api3.createBlank('T4');
api3.toggleSkill(cv4,'Accueil et écoute client',true);
api3.toggleSkill(cv4,'Sens du contact',true);
api3.toggleSkill(cv4,'Ponctualité',true);
assert.deepStrictEqual(cv4.skills.map(s=>s.name),['Accueil et écoute client','Sens du contact','Ponctualité'],'une entrée par compétence cochée');
assert(cv4.skills.every(s=>s.level===null),'aucun pourcentage par défaut');
// migration d'une compétence fusionnée à virgules (capture David)
const mig=api3.normalizeCv({skills:[{name:'accueil et écoute client, sens du contact, rangement et mise en rayon, travail en équipe, ponctualité.',level:80}]});
assert.deepStrictEqual(mig.skills.map(s=>s.name),['Accueil et écoute client','Sens du contact','Rangement et mise en rayon','Travail en équipe','Ponctualité']);
assert(mig.skills.every(s=>s.level===null),'le 80 % par défaut disparaît');
// niveau explicitement réglé conservé, 80 ancien défaut retiré, doublons fusionnés
const mig2=api3.normalizeCv({skills:[{name:'Excel',level:92},{name:'Rigueur',level:80},{name:'excel',level:50}]});
assert.deepStrictEqual(mig2.skills,[{name:'Excel',level:92},{name:'Rigueur',level:null}]);
console.log('compétences tests OK (séparées, niveau optionnel, migration)');

// --- Conseils photo selon le poste (2026-12-30) ---
const api4=new Function(core+';return{JOBS,photoAdvice};')();
const gen=api4.photoAdvice('');
assert.match(gen.title,/conseils généraux/);
assert.match(gen.fond,/neutre/);assert.match(gen.cadrage,/buste/);assert.match(gen.eviter,/lunettes de soleil/);
assert.strictEqual(api4.photoAdvice('inconnu').jobTitle,'');
const vend=api4.photoAdvice('vendeur');
assert.match(vend.title,/Photo conseillée pour ce poste : Vendeur/);
assert.match(vend.tenue,/chemisier|blazer/);assert.match(vend.tenue,/Sourire franc/);
const ouvr=api4.photoAdvice('ouvrier-production');
assert.match(ouvr.tenue,/tenue de travail propre/);assert.match(ouvr.tenue,/Pas de casque/);
const elec2=api4.photoAdvice('electricien');
assert.match(elec2.tenue,/Pas de casque/);
const sante=api4.photoAdvice('aide-soignant');
assert.match(sante.tenue,/sobre et rassurante/);assert.match(sante.sourire,/bienveillant/);
const bureau=api4.photoAdvice('secretaire');
assert.match(bureau.tenue,/chemise ou chemisier/);
const horeca=api4.photoAdvice('serveur');
assert.match(horeca.tenue,/Tablier seulement/);
api4.JOBS.forEach(j=>{
 const a=api4.photoAdvice(j.id);
 assert(a.tenue&&a.sourire&&a.fond&&a.cadrage&&a.eviter,'conseils photo incomplets '+j.id);
 assert.strictEqual(a.category,j.category);
});
assert(html.includes('id="photoAdvice"')&&html.includes('Choisir ma photo'),'encadré conseils + bouton photo');
assert(html.includes('Photo ajoutée — vérifiez'),'rappel après ajout de la photo');
console.log('conseils photo tests OK ('+api4.JOBS.length+' postes)');

// --- Export PDF fichier (2026-12-30, correctif iPhone) ---
const api5=new Function(core+';return{nomFichierPdf,pdfDepuisJpegs,createExample};')();
assert.strictEqual(api5.nomFichierPdf(api5.createExample()),'CV-Camille-Exemple.pdf');
assert.strictEqual(api5.nomFichierPdf({identity:{firstName:'Élise',lastName:"De Vroe--L'Hoest"}}),'CV-Elise-De-Vroe-L-Hoest.pdf');
assert.strictEqual(api5.nomFichierPdf({identity:{firstName:'',lastName:''}}),'CV.pdf');
assert.strictEqual(api5.nomFichierPdf({}),'CV.pdf');
assert(html.includes('Génération du PDF…')&&html.includes('Partager / enregistrer le PDF')&&html.includes('Ouvrir l’impression'),'panneau PDF présent');
assert(!html.includes('setTimeout(()=>window.print()'),'plus de print différé (ignoré par iOS)');
(async()=>{
 const jpeg='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAADAAQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDwKiiiv7NPtT//2Q==';
 const blob=api5.pdfDepuisJpegs([{data:jpeg,w:1588,h:2246}]);
 assert.strictEqual(blob.type,'application/pdf');
 const buf=Buffer.from(await blob.arrayBuffer());
 assert.strictEqual(buf.slice(0,5).toString(),'%PDF-');
 const txt=buf.toString('latin1');
 assert(txt.includes('/MediaBox [0 0 595.28 841.89]'),'page A4');
 assert(txt.includes('/Filter /DCTDecode')&&txt.includes('/Width 1588 /Height 2246'),'image JPEG pleine page');
 assert(txt.trimEnd().endsWith('%%EOF'));
 const xrefPos=Number(/startxref\n(\d+)/.exec(txt)[1]);
 assert.strictEqual(txt.slice(xrefPos,xrefPos+4),'xref','startxref pointe sur xref');
 const entries=[...txt.slice(xrefPos).matchAll(/^(\d{10}) 00000 n $/gm)].map(m=>Number(m[1]));
 assert.strictEqual(entries.length,5,'5 objets');
 entries.forEach((off,i)=>assert.strictEqual(txt.slice(off,off+7),(i+1)+' 0 obj','offset objet '+(i+1)));
 console.log('export PDF tests OK (nom de fichier, %PDF, A4, xref, '+buf.length+' octets)');
})().catch(e=>{console.error(e);process.exit(1)});
