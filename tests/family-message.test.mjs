import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const form=read('games-online.jsx');
const review=read('game-guess-experience.jsx');
const api=read('supabase/functions/oliver-games/index.ts');
const admin=read('admin-games.jsx');
const migration=read('supabase/migrations/202611290001_online_guess_family_message.sql');
const css=read('games-online.css');

test('campo opcional tem limite, inspiração e mantém palpites como única pontuação',()=>{
 assert.match(form,/setFamilyMessage/);
 assert.match(form,/maxLength=\{500\}/);
 assert.match(form,/Um recadinho para nossa família \(opcional\)/);
 assert.match(form,/dica para os futuros papais/);
 assert.match(form,/family_message:familyMessage\.trim\(\)/);
 assert.match(form,/familyMessage\.trim\(\)\.length>500/);
 assert.match(css,/\.olieFamilyMessage textarea/);
});
test('confirmação e recibo exibem mensagem somente quando fornecida',()=>{
 assert.match(form,/familyMessage=\{familyMessage\.trim\(\)\}/);
 assert.match(review,/familyMessage&&<div className="olieReviewFamilyMessage"/);
 assert.match(form,/receipt\.family_message&&/);
 assert.match(form,/g\.family_message&&/);
});
test('API valida, persiste e recupera recado sem enviá-lo ao ranking público',()=>{
 assert.match(api,/if\(b\.family_message!==undefined&&typeof b\.family_message!==\"string\"\)/);
 assert.match(api,/if\(familyMessage\.length>500\)return reply\(\{error:\"family_message_too_long\"\},400\)/);
 assert.match(api,/family_message:familyMessage\|\|null/);
 assert.match(api,/weight_g,length_cm,family_message\"\)\.single\(\)/);
 assert.match(api,/participation_source,created_at,family_message\"\)/);
 assert.match(api,/contact_whatsapp,family_message,award_eligible\"\)\.order/);
 const publicBlock=api.slice(api.indexOf('if(action==="adminBirthRanking"||action==="publicBirthRanking")'),api.indexOf('if(action==="searchGuests")'));
 assert.doesNotMatch(publicBlock,/family_message/);
 assert.match(admin,/g\.family_message&&<div className="olieAdminFamilyMessage"/);
});
test('migração é opcional e não altera palpites anteriores',()=>{
 assert.match(migration,/add column if not exists family_message text/);
 assert.match(migration,/char_length\(family_message\) <= 500/);
 assert.doesNotMatch(migration,/\bupdate\b|\bdelete\b|\btruncate\b/i);
});

test('painel possui aba própria de recadinhos com contador, busca e atualização',()=>{
 assert.match(admin,/\['messages','💌 Recadinhos \('\+familyMessages\.length\+'\)'\]/);
 assert.match(admin,/section==='messages'&&<div className="olieGamesSection olieFamilyMessagesSection"/);
 assert.match(admin,/Recadinhos para o Oliver/);
 assert.match(admin,/visibleFamilyMessages\.map\(g=>/);
 assert.match(admin,/type="search" value=\{messageSearch\}/);
 assert.match(admin,/Atualizar mensagens/);
 assert.match(admin,/Acesso administrativo/);
 assert.match(admin,/familyMessages=remoteGuesses\.filter\(g=>typeof g\.family_message==='string'/);
 assert.doesNotMatch(admin,/localStorage\.setItem\(['"]family_message/);
});
