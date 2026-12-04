import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const ui=readFileSync(new URL('../src.jsx',import.meta.url),'utf8');
const enhancer=readFileSync(new URL('../gift-brands.js',import.meta.url),'utf8');
const api=readFileSync(new URL('../supabase/functions/invite-api/index.ts',import.meta.url),'utf8');
const css=readFileSync(new URL('../style.css',import.meta.url),'utf8');

test('um convidado sozinho pode selecionar de 1 a 20 pacotes independentemente do núcleo',()=>{
 assert.match(ui,/Array\.from\(\{length:20\}/);
 assert.match(ui,/value=\{diaperQuantity\}/);
 assert.match(ui,/onChange=\{e=>setDiaperQuantity\(Number\(e\.target\.value\)\)\}/);
 assert.match(ui,/Uma pessoa pode escolher mais de um pacote/);
 assert.doesNotMatch(enhancer,/getAttendingAdults|setReactGiftMode|oliverDiaperQty|sessionStorage/);
 assert.match(css,/\.giftChoice \.diaperQuantityChoice\{/);
});

test('quantidade selecionada é enviada ao servidor e restaurada da atribuição persistida',()=>{
 assert.match(ui,/diaperQuantity:giftMode==='unknown'\?undefined:diaperQuantity/);
 assert.match(ui,/setDiaperQuantity\(Math\.max\(1,d\.diapers\?\.length\|\|1\)\)/);
 assert.match(ui,/const gifts=giftMode==='unknown'\?0:diapers\.length/);
 assert.match(api,/hasDiaperQuantity=body\.diaperQuantity!==undefined/);
 assert.match(api,/requestedDiaperQuantity<1\|\|requestedDiaperQuantity>20/);
 assert.match(api,/giftMode==="family"\?\(hasDiaperQuantity\?requestedDiaperQuantity:1\)/);
});

test('backend preserva tamanhos atribuídos ao aumentar a quantidade e mantém compatibilidade legada',()=>{
 assert.match(api,/const assigned:any\[\]=\(existing\|\|\[\]\)\.slice\(0,slots\)/);
 assert.match(api,/if\(assigned\.length<slots\)/);
 assert.match(api,/assigned\.push\(entry\)/);
 assert.match(api,/giftMode==="adult"\?adults/);
 assert.match(api,/Math\.max\(1,\(assigned\|\|\[\]\)\.length\)/);
});

test('prévia não grava respostas reais enquanto API de produção aguarda ativação',()=>{
 assert.match(ui,/const isInvitePreview=/);
 assert.match(ui,/if\(isInvitePreview\)\{setError\('Esta é uma prévia de navegação/);
 assert.match(ui,/className="giftPreviewNotice"/);
});

test('Meu Convite diferencia presença e presente antes do acesso por código',()=>{
 assert.match(ui,/>Como podemos ajudar\?/);
 assert.match(ui,/className="inviteEntryChoices"/);
 assert.match(ui,/Confirmar ou alterar presença/);
 assert.match(ui,/Consultar meu presente/);
 assert.match(ui,/entryChoice&&<><p className="inviteSearchHeading"/);
 assert.match(ui,/setEntryChoice\('gift'\)/);
 assert.match(ui,/setEntryChoice\('presence'\)/);
});

test('acesso existente abre resumo sem exigir novo salvamento',()=>{
 assert.match(ui,/setInviteView\(d\.family\.status==='invited'\?'presence':'summary'\)/);
 assert.match(ui,/submitted&&inviteView==='summary'&&<div className="inviteSummary"/);
 assert.match(ui,/submitted&&inviteView==='summary'&&<Result/);
 assert.match(ui,/Sem presenças confirmadas no núcleo/);
 assert.match(ui,/inviteView!=='summary'&&<>/);
 assert.match(ui,/Consulte suas informações sem precisar salvar novamente/);
});

test('edição de presença e fraldas são áreas separadas com cancelamento seguro',()=>{
 assert.match(ui,/inviteView==='presence'&&<div className="people"/);
 assert.match(ui,/attending>0&&\(inviteView==='gift'\|\|!submitted\)/);
 assert.match(ui,/setInviteView\('presence'\)/);
 assert.match(ui,/setInviteView\('gift'\)/);
 assert.match(ui,/const cancelEdit=\(\)=>\{if\(savedDraft\)/);
 assert.match(ui,/setPeople\(savedDraft\.people\.map/);
 assert.match(ui,/setGiftMode\(savedDraft\.giftMode\)/);
 assert.match(ui,/disabled=\{locked\|\|deadlineExpired\}/);
 assert.match(ui,/disabled=\{locked\|\|deadlineExpired\|\|!attending\}/);
 assert.match(css,/\.rsvpShell \.inviteEntryChoices/);
 assert.match(css,/@media\(max-width:680px\)/);
});

test('30/11 é apenas prazo interno e não bloqueia confirmados nem pendentes',()=>{
 assert.doesNotMatch(api,/RSVP_CUTOFF|isLateLegacy|rsvp_deadline_expired/);
 assert.doesNotMatch(ui,/deadlineExpired|O prazo inicial deste convite terminou|A referência de 30\/11/);
 assert.match(api,/if\(before\?\.invite_status==="declined"\)return json\(\{error:"declined_locked"\},409\)/);
 assert.match(api,/family:\{deadlineExpired:false/);
 assert.match(ui,/inviteView!=='summary'&&<>/);
});
