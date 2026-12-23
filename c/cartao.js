/* Cartão digital Dinamus — monta a página do cartão a partir dos dados.
   Usado pelo gerador (/area/cartoes/) e pela página pública (/c/). */
(function(){
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function wifiJs(d){
  if(!d.wifiNome)return 'null';
  const e=x=>String(x).replace(/([\\;,:"])/g,'\\$1');
  const t=d.wifiTipo||'WPA',w='WIFI:T:'+t+';S:'+e(d.wifiNome)+';'+(t!=='nopass'&&d.wifiSenha?'P:'+e(d.wifiSenha)+';':'')+';';
  return JSON.stringify(w).replace(/</g,'\\u003c');
}
function buildCard(d){
  const fone=d.whats.replace(/\D/g,''),fone55=fone?(fone.startsWith('55')?fone:'55'+fone):'';
  const url=d.url;
  const ini=esc((d.empresa||'?').trim()[0].toUpperCase());
  const lines=t=>t.split('\n').map(s=>s.trim()).filter(Boolean);
  const L=[];
  if(fone55)L.push(["WhatsApp","https://wa.me/"+fone55+"?text="+encodeURIComponent("Olá! Vim pelo seu cartão digital."),'<path fill="#25d366" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/><path fill="#fff" d="M9 7.5c.3 0 .5.1.6.4l.8 1.9c.1.2 0 .4-.1.6l-.5.6c.6 1.2 1.6 2.2 2.8 2.8l.6-.6c.2-.2.4-.2.6-.1l1.9.9c.3.1.4.4.3.7-.3 1-1.2 1.6-2.2 1.4A7.5 7.5 0 0 1 7.6 10c-.2-1 .4-2.1 1.4-2.5z"/>']);
  if(d.insta)L.push(["Instagram","https://instagram.com/"+encodeURIComponent(d.insta.replace(/^@/,'')),'<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="#e1306c" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="#e1306c" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="#e1306c"/>']);
  if(fone55)L.push(["Ligar","tel:+"+fone55,'<path fill="none" stroke="var(--p)" stroke-width="2" d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>']);
  if(d.email)L.push(["E-mail","mailto:"+d.email,'<rect x="2" y="4" width="20" height="16" rx="2" fill="none" stroke="var(--a)" stroke-width="2"/><path d="m22 6-10 7L2 6" fill="none" stroke="var(--a)" stroke-width="2"/>']);
  if(d.end)L.push(["Como chegar","https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(d.end),'<path fill="none" stroke="#e53935" stroke-width="2" d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3" fill="none" stroke="#e53935" stroke-width="2"/>']);
  if(d.site)L.push(["Site",d.site,'<circle cx="12" cy="12" r="10" fill="none" stroke="var(--p)" stroke-width="2"/><path fill="none" stroke="var(--p)" stroke-width="2" d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>']);
  const vcf=["BEGIN:VCARD","VERSION:3.0","FN:"+(d.pessoa||d.empresa),"ORG:"+d.empresa+(d.sub?" | "+d.sub:""),fone55?"TEL;TYPE=CELL:+"+fone55:"",d.email?"EMAIL:"+d.email:"",d.end?"ADR;TYPE=WORK:;;"+d.end.replace(/[,;]/g,' ')+";;;;":"",d.site?"URL:"+d.site:"","URL:"+url,"END:VCARD"].filter(Boolean).join("\r\n");
  const servs=lines(d.servs),hrs=lines(d.hrs);
  const logo=d.logo?`<img src="${d.logo}" alt="${esc(d.empresa)}">`:`<b>${ini}</b>`;
  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.empresa)} | Cartão digital</title>
<meta name="theme-color" content="${d.cP}">
<meta property="og:title" content="${esc(d.empresa)}"><meta property="og:description" content="${esc(d.sub)}">
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{--p:${d.cP};--s:${d.cS};--a:${d.cA};--bg:#f2f4f8;--card:#fff;--ink:#121626;--mut:#5d6580;--line:#e3e7ef}
@media(prefers-color-scheme:dark){:root{--bg:#0d1120;--card:#161c30;--ink:#eef1fb;--mut:#a6aecb;--line:#283253}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Inter,system-ui,sans-serif}
.top{background:linear-gradient(160deg,var(--p),var(--s));color:#fff;padding:30px 16px 90px;text-align:center;position:relative;overflow:hidden}
.top::after{content:"";position:absolute;left:-20%;right:-20%;bottom:-60px;height:120px;background:var(--bg);border-radius:50% 50% 0 0}
.logo{width:110px;height:110px;margin:0 auto 14px;border-radius:30px;background:#fff;display:grid;place-items:center;box-shadow:0 10px 30px #0004;position:relative;z-index:1;overflow:hidden}
.logo img{max-width:84%;max-height:84%}.logo b{font:700 50px Sora,sans-serif;color:var(--p)}
h1,h2{font-family:Sora,Inter,sans-serif;margin:0}.top h1{font-size:28px;line-height:1.1;position:relative;z-index:1}
.top p{margin:6px 0 0;opacity:.92;position:relative;z-index:1}.tag{display:inline-block;margin-top:12px;background:#ffffff26;padding:5px 12px;border-radius:99px;font-size:14px;position:relative;z-index:1}
.wrap{max-width:480px;margin:-60px auto 0;padding:0 16px 36px;position:relative;z-index:2}
.save{display:flex;align-items:center;justify-content:center;gap:10px;min-height:56px;border-radius:16px;background:var(--a);color:#fff;font-weight:600;font-size:17px;text-decoration:none;box-shadow:0 8px 20px #0003}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px}
.btn{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 6px;text-align:center;text-decoration:none;color:var(--ink);font-size:13px;font-weight:600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:84px}
.btn svg{width:28px;height:28px}
.box{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px;margin-top:14px}.box h2{font-size:17px;margin-bottom:10px}
.pix{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.pix code{flex:1 1 170px;font:600 16px Inter,sans-serif;background:var(--bg);padding:12px;border-radius:12px;overflow-wrap:anywhere}
.cp{min-height:44px;padding:0 16px;border:0;border-radius:12px;background:var(--p);color:#fff;font:600 15px Inter,sans-serif;cursor:pointer}
.wf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.wf div{background:var(--bg);border-radius:12px;padding:10px 12px}.wf small{display:block;color:var(--mut);font-size:13px}.wf b,.wf code{font:600 16px Inter,sans-serif;overflow-wrap:anywhere}.cp.alt{background:transparent;color:var(--ink);border:1px solid var(--line)}#wq{width:130px;height:130px;background:#fff;border-radius:12px;padding:8px}#wq svg{width:100%;height:100%}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chips span{background:var(--bg);border-radius:99px;padding:6px 12px;font-size:14px}
.hr{margin:0;padding:0;list-style:none}.hr li{padding:4px 0}.mut{color:var(--mut);font-size:14px;margin:8px 0 0}
.qr{display:flex;gap:16px;align-items:center;flex-wrap:wrap}#qr{width:130px;height:130px;background:#fff;border-radius:12px;padding:8px}#qr svg{width:100%;height:100%}
footer{text-align:center;color:var(--mut);font-size:12px;margin-top:22px}
#t{position:fixed;left:50%;bottom:22px;transform:translate(-50%,90px);background:var(--ink);color:var(--bg);padding:10px 18px;border-radius:99px;font-size:14px;transition:transform .25s}#t.on{transform:translate(-50%,0)}
</style></head><body>
<header class="top"><div class="logo">${logo}</div><h1>${esc(d.empresa)}</h1>${d.sub||d.pessoa?`<p>${esc([d.sub,d.pessoa].filter(Boolean).join(' · '))}</p>`:''}${d.cidade?`<div class="tag">${esc(d.cidade)}</div>`:''}</header>
<main class="wrap">
<a class="save" href="data:text/vcard;charset=utf-8,${encodeURIComponent(vcf)}" download="${esc(d.slug)}.vcf" title="Funciona no cartão publicado"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/></svg>Salvar contato</a>
<nav class="grid">${L.map(([t,h,i])=>`<a class="btn" href="${esc(h)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24">${i}</svg>${t}</a>`).join('')}</nav>
${d.wifiNome?`<section class="box"><h2>Wi-Fi</h2><div class="wf"><div><small>Rede</small><b>${esc(d.wifiNome)}</b></div>${d.wifiTipo!=='nopass'&&d.wifiSenha?`<div><small>Senha</small><code id="ws" data-s="${esc(d.wifiSenha)}">••••••••</code></div></div><div class="pix" style="margin-top:12px"><button class="cp" onclick="cp(document.getElementById('ws').dataset.s,'Senha copiada')">Copiar senha</button><button class="cp alt" onclick="var e=document.getElementById('ws');e.textContent=e.textContent===e.dataset.s?'••••••••':e.dataset.s">Mostrar senha</button></div>`:`<div><small>Senha</small><b>Rede aberta</b></div></div>`}<div class="qr" style="margin-top:14px"><div id="wq"></div><p class="mut" style="flex:1 1 150px;margin:0">Em outro celular, aponte a câmera para este código e toque em conectar.</p></div><p class="mut">No seu celular: copie a senha, abra o Wi-Fi e escolha a rede ${esc(d.wifiNome)}.</p></section>`:''}
${d.pix?`<section class="box"><h2>Pague com PIX</h2><div class="pix"><code id="k">${esc(d.pix)}</code><button class="cp" onclick="cp(document.getElementById('k').textContent,'Chave PIX copiada')">Copiar chave</button></div></section>`:''}
${servs.length?`<section class="box"><h2>Serviços</h2><div class="chips">${servs.map(s=>`<span>${esc(s)}</span>`).join('')}</div></section>`:''}
${hrs.length||d.end?`<section class="box"><h2>Horário e endereço</h2><ul class="hr">${hrs.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>${d.end?`<p class="mut">${esc(d.end)}</p>`:''}</section>`:''}
<section class="box"><h2>Compartilhe este cartão</h2><div class="qr"><div id="qr"></div><div style="flex:1 1 150px"><p class="mut" style="margin-top:0">Aponte a câmera ou envie o link.</p><button class="cp" style="margin-top:10px" onclick="cp('${url}','Link copiado')">Copiar link</button></div></div></section>
<footer>Cartão digital por Dinamus · Jacobina - BA</footer>
</main><div id="t"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"><\/script>
<script>
function cp(x,m){var t=document.getElementById('t');(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(function(){t.textContent=m},function(){t.textContent=x}).finally(function(){t.classList.add('on');setTimeout(function(){t.classList.remove('on')},1800)})}
if(window.qrcode){var q=qrcode(0,'M');q.addData('${url}');q.make();document.getElementById('qr').innerHTML=q.createSvgTag({scalable:true,margin:0});var W=${wifiJs(d)};if(W&&document.getElementById('wq')){var w=qrcode(0,'M');w.addData(W);w.make();document.getElementById('wq').innerHTML=w.createSvgTag({scalable:true,margin:0})}}
<\/script></body></html>`;
}
window.DNCartao={build:buildCard};
})();
