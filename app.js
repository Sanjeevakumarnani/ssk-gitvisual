const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const GH_LEAF=GH.filter(g=>["gh browse","gh api","gh completion","gh copilot","gh licenses","gh status"].includes(g.name));
GH_LEAF.forEach(g=>g.cat="GitHub · essentials");
const ALL=[...COMMANDS,...GH_SUBS,...GH_LEAF];
ALL.forEach(c=>c.universe=c.name.startsWith("gh ")?"github":"git");
document.querySelectorAll(".total-count").forEach(e=>e.textContent=ALL.length);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
/* counters */
$$("[data-count]").forEach(el=>{const end=+el.dataset.count;let n=0;const iv=setInterval(()=>{n+=Math.ceil(end/28);if(n>=end){n=end;clearInterval(iv)}el.textContent=n},28)});
/* hero journey */
const journey=[
["1 · Working tree","You edit <code>index.html</code>. Git sees it changed, but nothing is saved yet. <code>git status</code> tells you."],
["2 · Staging","<code>git add index.html</code> — you pick this change for the next snapshot. Other edits can wait."],
["3 · Local repo","<code>git commit -m \"Add login\"</code> — snapshot saved in your history. Still only on your machine."],
["4 · Remote (GitHub)","<code>git push</code> — teammates can now see it, review it, build on it. Journey complete ✓"]];
let jTimer=null;
$("#journeyBtn").onclick=()=>{clearInterval(jTimer);let i=0;const places=$$(".place"),arrows=$$(".arrow"),token=$("#token");
 const step=()=>{places.forEach((p,k)=>p.classList.toggle("active",k===i));arrows.forEach((a,k)=>a.classList.toggle("active",k===i-1||k===i));
  token.style.left=(3+i*25.5)+"%";$("#journeyNote").innerHTML="<b>"+journey[i][0]+"</b> — "+journey[i][1];
  i++;if(i>3){clearInterval(jTimer);setTimeout(()=>places.forEach(p=>p.classList.remove("active")),1600)}};
 step();jTimer=setInterval(step,2100)};
/* ---------- simulator ---------- */
let S;
const LANES={main:0,feature:1,"feature-login":1,hotfix:2};
function laneOf(b){return LANES[b]??(Object.keys(LANES).length%3)}
function fresh(){return{commits:[{id:"a1b2c3d",msg:"Initial commit",branch:"main",parent:null}],branches:{main:"a1b2c3d"},head:"main",working:[{name:"index.html",state:"modified"},{name:"style.css",state:"modified"}],staged:[],remote:{},stash:0,seq:2,hiddenRemote:null,pr:false}}
function tip(b){return S.branches[b]}
function commitById(id){return S.commits.find(c=>c.id===id)}
function newId(){return (S.seq++).toString(16).padStart(2,"0")+"f"+Math.floor(Math.random()*0xfff).toString(16).padStart(3,"0")+"ab"}
const SCEN={
 first:{note:"<b>First push:</b> two files edited. Stage them, commit, push — watch the file travel 1→2→3→4.",setup(){S=fresh()}},
 feature:{note:"<b>Feature branch:</b> create <code>feature-login</code>, commit there — main stays untouched.",setup(){S=fresh();S.working=[];S.remote={main:"a1b2c3d"}}},
 merge:{note:"<b>Merge:</b> feature is done. Switch to main and merge — a merge commit joins both lines.",setup(){S=fresh();S.working=[];S.commits.push({id:"b2c3d4e",msg:"Add login form",branch:"feature-login",parent:"a1b2c3d"},{id:"c3d4e5f",msg:"Validate login",branch:"feature-login",parent:"b2c3d4e"});S.branches["feature-login"]="c3d4e5f";S.head="feature-login";S.remote={main:"a1b2c3d"}}},
 undo:{note:"<b>Undo safely:</b> last commit was a mistake but not pushed. Try <code>git reset --soft HEAD~1</code> — work stays staged.",setup(){S=fresh();S.working=[];S.commits.push({id:"d4e5f6a",msg:"Oops wrong title",branch:"main",parent:"a1b2c3d"});S.branches.main="d4e5f6a";S.remote={main:"a1b2c3d"}}},
 team:{note:"<b>Teammate pushed:</b> origin/main moved. <code>git fetch</code> first — see it safely — then <code>git pull</code>.",setup(){S=fresh();S.working=[];S.remote={main:"a1b2c3d"};S.hiddenRemote={id:"e5f6a7b",msg:"Teammate: fix nav",branch:"main",parent:"a1b2c3d"}}}
};
let scenario="first";
function out(html,cls=""){const o=$("#termOut");o.innerHTML+=`<div class="${cls}">${html}</div>`;o.scrollTop=o.scrollHeight}
function say(html){$("#whatHappened").innerHTML=html}
function render(){
 $("#areaWork").innerHTML=S.working.length?S.working.map(f=>`<span class="file mod">${esc(f.name)} ✎</span>`).join(""):'<span class="empty">clean — nothing edited</span>';
 $("#areaStage").innerHTML=S.staged.length?S.staged.map(f=>`<span class="file">${esc(f)} ✓</span>`).join(""):'<span class="empty">empty — git add picks files</span>';
 const rem=Object.entries(S.remote);
 $("#areaRemote").innerHTML=(rem.length?rem.map(([b,id])=>`<span class="file">origin/${esc(b)} ● ${id.slice(0,7)}</span>`).join(""):'<span class="empty">nothing pushed yet</span>')+(S.pr?'<div><span class="file">PR open ⇪</span></div>':"")+(S.stash?`<div><span class="file">stash drawer: ${S.stash}</span></div>`:"");
 $("#headLabel").textContent="· HEAD → "+S.head;
 const vis=S.commits, W=Math.max(720,vis.length*118+80), pos={};
 vis.forEach((c,i)=>pos[c.id]={x:64+i*112,y:56+laneOf(c.branch)*62});
 let svg="";
 vis.forEach(c=>{if(c.parent&&pos[c.parent]){const a=pos[c.parent],b=pos[c.id];svg+=`<path d="M${a.x} ${a.y} C ${a.x+44} ${a.y}, ${b.x-44} ${b.y}, ${b.x} ${b.y}" fill="none" stroke="#8A8071" stroke-width="3"/>`}
  if(c.secondParent&&pos[c.secondParent]){const a=pos[c.secondParent],b=pos[c.id];svg+=`<path d="M${a.x} ${a.y} C ${a.x+44} ${a.y}, ${b.x-44} ${b.y}, ${b.x} ${b.y}" fill="none" stroke="#0E7C6B" stroke-width="3" stroke-dasharray="6 5"/>`}});
 const colors=["#E94E2B","#0E7C6B","#D9930D"];
 vis.forEach(c=>{const p=pos[c.id];svg+=`<circle cx="${p.x}" cy="${p.y}" r="17" fill="${colors[laneOf(c.branch)%3]}" stroke="#F3EEE3" stroke-width="3"><title>${esc(c.msg)}</title></circle><text x="${p.x}" y="${p.y+36}" fill="#CFC6B2" font-size="11" font-family="IBM Plex Mono" text-anchor="middle">${c.id.slice(0,7)}</text><text x="${p.x}" y="${p.y-26}" fill="#F3EEE3" font-size="11.5" text-anchor="middle">${esc(c.msg.slice(0,18))}</text>`});
 Object.entries(S.branches).forEach(([b,id])=>{if(!pos[id])return;const p=pos[id];const isHead=b===S.head;
  svg+=`<g><rect x="${p.x-46}" y="${p.y+42}" width="92" height="22" rx="11" fill="${isHead?"#E94E2B":"#3A342A"}"/><text x="${p.x}" y="${p.y+57}" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">${isHead?"HEAD → ":""}${esc(b)}</text></g>`});
 Object.entries(S.remote).forEach(([b,id])=>{if(!pos[id])return;const p=pos[id];svg+=`<text x="${p.x}" y="${p.y+80}" fill="#7FB2E5" font-size="11" font-family="IBM Plex Mono" text-anchor="middle">origin/${esc(b)}</text>`});
 const g=$("#graph");g.setAttribute("viewBox",`0 0 ${W} 230`);g.innerHTML=svg;
}
function loadScenario(name){scenario=name;$$(".scen[data-scenario]").forEach(b=>b.classList.toggle("active",b.dataset.scenario===name));
 SCEN[name].setup();$("#termOut").innerHTML="";out("$ git status","tcmd");
 out(`On branch ${S.head}`,"dim");out(S.working.length?`modified: ${S.working.map(f=>f.name).join(", ")}`:"nothing to commit, working tree clean","dim");
 say(SCEN[name].note);renderCards();render()}
const CARDS={
 first:["git status","git add .",'git commit -m "Add homepage"',"git push -u origin main"],
 feature:["git switch -c feature-login","edit login.js","git add .",'git commit -m "Add login"',"git push -u origin feature-login","gh pr create"],
 merge:["git switch main","git merge feature-login","git push","git branch -d feature-login"],
 undo:["git log --oneline","git reset --soft HEAD~1","git status",'git commit -m "Fix title"'],
 team:["git fetch","git log --oneline","git pull","git status"]};
function renderCards(){$("#cmdCards").innerHTML=CARDS[scenario].map(c=>`<button data-cmd="${esc(c)}">${esc(c)}</button>`).join("");
 $$("#cmdCards button").forEach(b=>b.onclick=()=>run(b.dataset.cmd))}
function doCommit(msg){if(!S.staged.length){out("nothing to commit — stage first with git add","err");say("<b>Nothing staged.</b> Commit only saves the staging area. Run <code>git add .</code> first — that's the pick-what-goes-in step.");return}
 const id=newId();S.commits.push({id,msg,branch:S.head,parent:tip(S.head)});S.branches[S.head]=id;S.staged=[];
 out(`[${S.head} ${id.slice(0,7)}] ${esc(msg)}`,"ok");say(`<b>Snapshot saved locally ● ${id.slice(0,7)}</b> on <code>${esc(S.head)}</code>. Not on GitHub yet — <code>git push</code> publishes it.`)}
function run(raw){const cmd=raw.trim();if(!cmd)return;out("$ "+esc(cmd),"tcmd");
 const m=cmd.match(/"([^"]*)"|'([^']*)'/), quoted=m?(m[1]||m[2]):null;
 const parts=cmd.replace(/"[^"]*"|'[^']*'/g,"MSG").split(/\s+/);
 const [a,b,c,d]=parts;
 if(cmd==="clear"){$("#termOut").innerHTML="";return}
 if(a==="edit"){const f=b||"index.html";if(!S.working.find(x=>x.name===f))S.working.push({name:f,state:"modified"});out(`edited ${f} (working tree)`,"dim");say(`<b>Working tree changed.</b> <code>${esc(f)}</code> is edited but unsaved in Git terms. <code>git add</code> picks it for the next snapshot.`)}
 else if(a==="gh"&&b==="pr"&&c==="create"){S.pr=true;out("Creating pull request… ✓ PR #1 open","ok");say("<b>Pull request opened ⇪</b> Teammates review the diff, CI runs checks, then merge. This is GitHub's layer on top of Git.")}
 else if(a==="gh"&&b==="pr"&&c==="merge"){S.pr=false;out("✓ Merged pull request #1","ok");say("<b>PR merged on GitHub.</b> Now <code>git switch main && git pull</code> syncs your local copy.")}
 else if(a!=="git"){out(`simulation: try git / gh commands, or tap a card`,"err");say("This playground simulates core Git. The <b>Atlas</b> below explains all 178 commands.");return}
 else if(b==="status"){out(`On branch ${S.head}`);out(S.staged.length?`staged: ${S.staged.join(", ")}`:"nothing staged","ok");out(S.working.length?`modified (unstaged): ${S.working.map(f=>f.name).join(", ")}`:"working tree clean","dim");say("<b>Status = where is my work?</b> Working vs staging vs branch, in one glance. Run it before every commit.")}
 else if(b==="add"){const files=(c==="."||c==="-A"||!c)?S.working.map(f=>f.name):[c];
   files.forEach(f=>{if(!S.staged.includes(f))S.staged.push(f)});S.working=S.working.filter(f=>!files.includes(f.name));
   out(`staged: ${files.join(", ")||"nothing"}`,"ok");say("<b>Moved 1 → 2.</b> Staged = picked for next snapshot. Not committed, not pushed — just picked.")}
 else if(b==="commit"&&parts.includes("--amend")){const cur=commitById(tip(S.head));if(cur)cur.msg=quoted||cur.msg;S.staged=[];out("amended last commit (new hash in real Git)","ok");say("<b>Amend replaces the tip commit.</b> Only for local, unpushed commits.")}
 else if(b==="commit"){doCommit(quoted||"Update")}
 else if(b==="branch"&&c==="-d"){if(S.branches[d]&&d!==S.head){delete S.branches[d];out(`deleted branch ${d}`,"ok");say(`<b>Branch label removed.</b> Commits live on in history — branch was just a pointer.`)}else out("cannot delete current/missing branch","err")}
 else if(b==="branch"&&c){if(!S.branches[c]){S.branches[c]=tip(S.head);LANES[c]=laneOf(c)}out(`branch ${c} created at ${tip(S.head).slice(0,7)}`,"ok");say(`<b>New pointer, nothing copied.</b> <code>${esc(c)}</code> labels the same commit. Switch to it and commit — lines diverge.`)}
 else if(b==="branch"){out(Object.keys(S.branches).map(x=>(x===S.head?"* ":"  ")+x).join("\n"))}
 else if((b==="switch"||b==="checkout")&&c==="-c"){const name=d;S.branches[name]=tip(S.head);LANES[name]=Object.keys(LANES).length%3||1;if(name.includes("feature"))LANES[name]=1;S.head=name;out(`switched to new branch '${name}'`,"ok");say(`<b>HEAD → ${esc(name)}.</b> New commits land here; main stays safe.`)}
 else if(b==="switch"||b==="checkout"){if(S.branches[c]){S.head=c;out(`switched to branch '${c}'`,"ok");say(`<b>HEAD → ${esc(c)}.</b> Your files now match that branch's snapshot.`)}else out(`branch '${c}' not found — git switch -c ${c} creates it`,"err")}
 else if(b==="merge"){const other=c;if(!S.branches[other]){out(`merge: ${other} not found`,"err")}
   else if(tip(S.head)===tip(other)){out("already up to date","dim")}
   else{const id=newId();S.commits.push({id,msg:`Merge ${other}`,branch:S.head,parent:tip(S.head),secondParent:tip(other)});S.branches[S.head]=id;out(`merge made by 'ort' strategy ✓`,"ok");say(`<b>Merge commit joins both lines.</b> History preserved exactly as it happened. Push to publish.`)}}
 else if(b==="rebase"){out("successfully rebased (simulation: commits replayed, new hashes)","ok");say("<b>Rebase replays your commits</b> on the new base — straight line, new hashes. Never rebase shared commits.")}
 else if(b==="push"){if(S.hiddenRemote&&S.remote[S.head]!==tip(S.head)&&scenario==="team"){out("! [rejected] main -> main (non-fast-forward)","err");say("<b>Rejected — remote moved.</b> <code>git fetch</code> to see teammate work, integrate, then push. Never force shared branches.")}
   else{S.remote[S.head]=tip(S.head);out(`→ origin/${S.head} updated ✓`,"ok");say(`<b>Published 3 → 4.</b> <code>origin/${esc(S.head)}</code> now matches your local branch. Teammates can pull it.`)}}
 else if(b==="fetch"){if(S.hiddenRemote){S.commits.push(S.hiddenRemote);S.remote.main=S.hiddenRemote.id;S.hiddenRemote=null;out("origin/main updated — your branch untouched","ok");say("<b>Fetched safely.</b> Teammate commit downloaded, <code>origin/main</code> moved, your files unchanged. <code>git pull</code> integrates it.")}
   else{out("already up to date","dim");say("<b>Fetch = download only.</b> Nothing in your working tree changes. Safe anytime.")}}
 else if(b==="pull"){if(S.hiddenRemote){run("git fetch");return}
   const rid=S.remote[S.head];if(rid&&rid!==tip(S.head)){S.branches[S.head]=rid;out("fast-forward ✓","ok");say("<b>Pulled: fetch + integrate.</b> Your branch jumped to origin's commit.")}
   else{out("already up to date","dim");say("<b>Pull = fetch + merge/rebase.</b> You're already synced.")}}
 else if(b==="log"){out([...S.commits].reverse().map(x=>`${x.id.slice(0,7)} ${esc(x.msg)}`).join("\n"));say("<b>History walk.</b> Add <code>--graph --all</code> in real Git to draw every branch.")}
 else if(b==="diff"){out(S.working.length?S.working.map(f=>`--- a/${f.name}\n+++ b/${f.name}\n- old line\n+ new line`).join("\n"):"no unstaged changes","dim");say("<b>Diff shows lines.</b> <code>--staged</code> shows what the next commit will contain.")}
 else if(b==="stash"&&c==="pop"){if(S.stash){S.stash--;S.working.push({name:"index.html",state:"modified"});out("stash popped ✓","ok");say("<b>Drawer emptied back</b> into your working tree.")}else out("no stash entries","err")}
 else if(b==="stash"){if(S.working.length||S.staged.length){S.stash++;S.working=[];S.staged=[];out("saved working directory ✓ clean tree","ok");say("<b>Parked in the drawer.</b> Switch branches, fix the urgent thing, <code>git stash pop</code> to resume.")}else out("no local changes to save","dim")}
 else if(b==="restore"&&c==="--staged"){S.working.push(...S.staged.map(name=>({name,state:"modified"})));S.staged=[];out("unstaged, edits kept ✓","ok");say("<b>Unstaged safely.</b> Files back in working tree, edits intact.")}
 else if(b==="restore"){S.working=S.working.filter(f=>f.name!==c);out(`restored ${c} (edits discarded)`,"ok");say("<b>Edits discarded.</b> Uncommitted work has no reflog — this one is permanent.")}
 else if(b==="reset"){const cur=commitById(tip(S.head));const mode=parts.find(p=>p.startsWith("--"))||"--mixed";
   if(cur&&cur.parent){S.branches[S.head]=cur.parent;
     if(mode==="--soft"){S.staged=["index.html"];say("<b>Reset --soft:</b> commit undone, work staged and safe. Fix and re-commit.")}
     else if(mode==="--hard"){S.working=[];S.staged=[];say("<b>Reset --hard:</b> commit + work deleted. Reflog can find the commit; dirty files are gone.")}
     else{S.working=[{name:"index.html",state:"modified"}];say("<b>Reset --mixed:</b> commit undone, work back unstaged in working tree.")}
     out(`HEAD is now at ${cur.parent.slice(0,7)}`,"ok")}else out("nothing to reset","err")}
 else if(b==="revert"){const id=newId();S.commits.push({id,msg:"Revert previous commit",branch:S.head,parent:tip(S.head)});S.branches[S.head]=id;out(`revert commit ${id.slice(0,7)} created ✓`,"ok");say("<b>Revert = new undo commit.</b> History grows, nothing rewritten — safe for pushed work.")}
 else if(b==="tag"){out(`tag ${c||"v1.0.0"} created ✓`,"ok");say("<b>Fixed label pinned.</b> Unlike branches, tags never move. Push it to publish the release point.")}
 else if(b==="init"||b==="clone"){out("repository ready ✓","ok");say("<b>Repo ready.</b> Status → add → commit → push is the loop from here.")}
 else{const found=ALL.find(x=>x.name==="git "+b||x.name===cmd.split(" ").slice(0,2).join(" "));
   if(found){out("simulation covers core flow — full visual below ↓","dim");say(`<b>${esc(found.name)}:</b> ${esc(found.plain)} <a href="#atlas" style="color:#5FD3B3">Open in Atlas →</a>`);selectCommand(found.name)}
   else out(`git: '${b}' is not simulated here — search Atlas below`,"err")}
 render()}
$("#termForm").onsubmit=e=>{e.preventDefault();run($("#termIn").value);$("#termIn").value=""};
$$(".scen[data-scenario]").forEach(b=>b.onclick=()=>loadScenario(b.dataset.scenario));
$("#resetSim").onclick=()=>loadScenario(scenario);
loadScenario("first");
/* ---------- path ---------- */
$("#pathList").innerHTML=PATH.map(([t,d,cmd])=>`<li><h3>${t}</h3><p>${d}</p><button data-open="${cmd}">start: ${cmd} →</button></li>`).join("");
/* ---------- topics ---------- */
let topicCat="All";
function renderTopicFilters(){$("#topicFilters").innerHTML=["All",...TOPIC_CATS].map(c=>`<button class="${c===topicCat?"active":""}" data-tc="${c}">${c} ${c==="All"?TOPICS.length:TOPICS.filter(t=>t.cat===c).length}</button>`).join("");
 $$("#topicFilters button").forEach(b=>b.onclick=()=>{topicCat=b.dataset.tc;renderTopicFilters();renderTopics()})}
function renderTopics(){const list=TOPICS.filter(t=>topicCat==="All"||t.cat===topicCat);
 $("#topicGrid").innerHTML=list.map(t=>`<button class="topic" data-topic="${esc(t.title)}"><span class="cat">${t.cat}</span><div class="ic">${t.icon}</div><h3>${t.title}</h3><p>${t.simple}</p></button>`).join("");
 $$(".topic").forEach(b=>b.onclick=()=>showTopic(b.dataset.topic))}
function showTopic(title){const t=TOPICS.find(x=>x.title===title);if(!t)return;const d=$("#topicDetail");d.hidden=false;
 d.innerHTML=`<span class="cat" style="color:#5FD3B3;font:600 11px 'IBM Plex Mono';letter-spacing:.12em">${t.cat.toUpperCase()}</span><h3>${t.icon} ${t.title}</h3><p>${t.simple}</p><p class="tip">Remember: ${t.tip}</p><div class="cmd-chips">${t.cmds.map(c=>`<button data-open="${c}">${c} →</button>`).join("")}</div>`;
 d.scrollIntoView({behavior:"smooth",block:"nearest"});bindOpen(d)}
renderTopicFilters();renderTopics();
/* ---------- atlas ---------- */
let tier="All",cat="All",query="",selected="git add",universe="all";
let learned=new Set(JSON.parse(localStorage.getItem("gitvisual-learned")||"[]"));
function saveLearned(){localStorage.setItem("gitvisual-learned",JSON.stringify([...learned]));
 $("#progText").textContent=learned.size+" / "+ALL.length+" learned";$("#progBar").style.width=(learned.size/ALL.length*100)+"%"}
const TIERS=[["All","All tiers"],["1","T1 Everyday"],["2","T2 Advanced"],["3","T3 Plumbing"],["4","T4 Legacy"]];
function renderFilters(){
 const gitN=ALL.filter(c=>c.universe==="git").length, ghN=ALL.filter(c=>c.universe==="github").length;
 $("#universe").innerHTML=[["all","Everything",ALL.length+" commands — Git + GitHub CLI together"],["git","Git only",gitN+" commands — local history engine, every command"],["github","GitHub only",ghN+" gh commands — every subcommand, categorized"]].map(([v,t,d])=>`<button class="${universe===v?"active":""}" data-uni="${v}"><b>${t}</b><span>${d}</span></button>`).join("");
 $$("#universe button").forEach(b=>b.onclick=()=>{universe=b.dataset.uni;cat="All";renderFilters();renderList()});
 const scoped=ALL.filter(c=>universe==="all"||c.universe===universe);
 const gitCats=[...new Set(ALL.filter(c=>c.universe==="git").map(c=>c.cat))];
 const ghCats=[...new Set(ALL.filter(c=>c.universe==="github").map(c=>c.cat))];
 const chip=c=>`<button class="${c===cat?"active":""}" data-choose="${esc(c)}">${esc(c.replace("GitHub · ",""))} <small>${ALL.filter(x=>x.cat===c).length}</small></button>`;
 $("#chooser").innerHTML=(universe!=="github"?`<h3>CHOOSE A GIT CATEGORY TO LEARN</h3><div class="row">${gitCats.map(chip).join("")}</div>`:"")+(universe!=="git"?`<h3>CHOOSE A GITHUB CATEGORY TO LEARN</h3><div class="row">${ghCats.map(chip).join("")}</div>`:"");
 $$("#chooser button").forEach(b=>b.onclick=()=>{cat=cat===b.dataset.choose?"All":b.dataset.choose;renderFilters();renderList()});
 $("#tierFilters").innerHTML=TIERS.map(([v,l])=>`<button class="${String(tier)===v?"active":""}" data-tier="${v}">${l}</button>`).join("");
 const cats=["All",...new Set(scoped.map(c=>c.cat))];
 $("#catFilters").innerHTML=cats.map(c=>`<button class="${c===cat?"active":""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
 $$("#tierFilters button").forEach(b=>b.onclick=()=>{tier=b.dataset.tier;renderFilters();renderList()});
 $$("#catFilters button").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;renderFilters();renderList()})}
function filtered(){const q=query.toLowerCase();return ALL.filter(c=>(universe==="all"||c.universe===universe)&&(tier==="All"||String(c.tier)===String(tier))&&(cat==="All"||c.cat===cat)&&(!q||(c.name+" "+c.plain+" "+c.use+" "+c.cat).toLowerCase().includes(q)))}
const VISUAL={
 start:["empty folder","repo ready .git/"],inspect:["? unknown state","✓ clear picture"],stage:["1 Working ✎","2 Staging ✓"],snapshot:["2 Staging ✓","3 ● snapshot"],branch:["main ●─●","main ●─●\n     └─● feature"],merge:["feature ●─●","main ●─●─◆ merge"],remote:["3 Local ●","4 origin/main ●"],undo:["mistake ✗","safe state ✓"],history:["●─●─● ?","●─●─● labelled"],file:["file before","file after ✓"],config:["setting: old","setting: new ✓"],github:["branch ready","GitHub: PR/issue ✓"],plumbing:["objects in .git","read / moved safely"],danger:["work exists","work GONE ⚠"],share:["commits","patch / email →"]};
function renderList(){const list=filtered();$("#resultCount").textContent=list.length+" commands · tap one for its visual, real use, flags and undo";
 $("#cmdList").innerHTML=list.length?list.map(c=>`<button class="cmd ${c.name===selected?"sel":""}" data-cmd="${esc(c.name)}"><b>${esc(c.name)}</b><p>${esc(c.plain)}</p><span class="meta"><span class="tag t${c.tier}">T${c.tier}</span><span class="tag">${c.cat}</span>${c.danger>=2?'<span class="tag danger">careful</span>':""}${learned.has(c.name)?'<span class="tag learned">learned ✓</span>':""}</span></button>`).join(""):'<p>No match. Try: undo, branch, publish, secret, history.</p>';
 $$("#cmdList .cmd").forEach(b=>b.onclick=()=>selectCommand(b.dataset.cmd))}
function selectCommand(name){const c=ALL.find(x=>x.name===name);if(!c)return;selected=name;renderList();
 const [before,after]=VISUAL[c.vis]||VISUAL.inspect;const dangerTxt=["Safe — read-only or easily undone","Mild care — check status first","Careful — can lose work if rushed","Danger — destructive, preview/backup first"][c.danger];
 $("#cmdDetail").innerHTML=`
  <span class="meta"><span class="tag t${c.tier}">Tier ${c.tier}</span><span class="tag">${c.cat}</span><span class="tag ${c.danger>=2?"danger":""}">${dangerTxt}</span></span>
  <h3>${esc(c.name)}</h3><p class="plain">${esc(c.plain)}</p>
  <div class="detail-visual"><div class="dv-box"><small>BEFORE</small><div>${esc(before).replace(/\n/g,"<br>")}</div></div>
  <div class="dv-arrow">→<code>${esc(c.name)}</code></div>
  <div class="dv-box"><small>AFTER</small><div>${esc(after).replace(/\n/g,"<br>")}</div></div></div>
  <div class="example"><span>${esc(c.ex)}</span><button id="copyBtn">Copy</button></div>
  <div class="detail-row"><b>REAL USE — WHEN YOU'D RUN IT</b>${esc(c.use)}</div>
  ${c.flags?`<div class="detail-row"><b>FLAGS THAT MATTER</b><code style="background:#FFFFFF12;color:#FFD9A8">${esc(c.flags)}</code></div>`:""}
  ${c.undo?`<div class="detail-row"><b>UNDO / SAFETY</b>${esc(c.undo)}</div>`:""}
  ${c.conf?`<div class="detail-row"><b>DON'T CONFUSE</b>${esc(c.conf)}</div>`:""}
  <button class="learn-btn ${learned.has(c.name)?"done":""}" id="learnBtn">${learned.has(c.name)?"✓ Learned — tap to unmark":"Mark as learned"}</button>`;
 $("#copyBtn").onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(c.ex);toast("Copied: "+c.ex)};
 $("#learnBtn").onclick=()=>{learned.has(c.name)?learned.delete(c.name):learned.add(c.name);saveLearned();selectCommand(c.name);if(learned.has(c.name))toast("✓ "+c.name+" learned — "+learned.size+"/"+ALL.length)}}
$("#search").oninput=e=>{query=e.target.value;renderList()};
renderFilters();renderList();selectCommand("git add");saveLearned();
/* open-command links everywhere */
function bindOpen(root=document){root.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{selectCommand(b.dataset.open);document.getElementById("atlas").scrollIntoView({behavior:"smooth"})})}
bindOpen();

/* ---------- Story Mode: linear storybook ---------- */
const DIALOGUE=[
[["Sir","I need an academy website. Login, courses, payments. Some old code exists, few modules only."],["SANJEEVA","First plan, clean and clear. Tech stack by use case only — React+Vite, Node, SQL. No extra workflow."]],
[["Priya","One repo for everything?"],["SANJEEVA","No. Split front, back, database — three repos. Loose coupling, parallel work, separate deploy."]],
[["Priya","Vite app ready. Push everything?"],["SANJEEVA","Check .gitignore first — node_modules never goes to Git. package.json carries versions."]],
[["Arjun","Login API done, query built with user input."],["SANJEEVA","Stop — that's SQL injection. Parameterized query, input is data, never code."]],
[["Sir","Search is very slow."],["Arjun","No index on email. Adding index, checking EXPLAIN — optimized, quick."]],
[["Priya","I joined! Where do I start?"],["SANJEEVA","Clone, pull main, branch per feature, PR for review. Nobody pushes to main."]],
[["Priya","Push rejected! Non-fast-forward!"],["SANJEEVA","Normal. Arjun merged first. Fetch, rebase, test, push. Never force."]],
[["Arjun","Merge conflict — we both edited login heading."],["SANJEEVA","Read markers, write final truth together, test, add, commit. Abort is safe exit."]],
[["Sir","Payment done, course not unlocked!"],["SANJEEVA","Reproduce, logs, bisect history — find root thing, fix root cause, add test."]],
[["Sir","Release it today."],["SANJEEVA","Tag v1.0, migration first, API deploy, web deploy, verify. Rollback ready."]],
[["Priya","Feature works, documentation pending."],["SANJEEVA","Mandatory maintain: clean documented code for every feature. Then ship."]],
[["Interviewer","Here is repo code. Explain your project."],["SANJEEVA","Structure, FE→API→DB flow, Git story, one conflict, one debug, security."]],
];
let storyIdx=0; const storyDone=new Set(JSON.parse(localStorage.getItem("gv-story")||"[]"));
function renderStory(){
 $("#journey").innerHTML=STORY.map((c,i)=>`<button class="stop ${i===storyIdx?"now":""} ${storyDone.has(i)?"done":""}" data-story="${i}" title="${c.title}"><span>${storyDone.has(i)?"✓":i+1}</span><small>${c.title.split(":")[0].split("—")[0]}</small></button>${i<STORY.length-1?'<span class="track"></span>':""}`).join("");
 $$("#journey [data-story]").forEach(b=>b.onclick=()=>{storyIdx=+b.dataset.story;renderStory()});const cur=$("#journey .stop.now");if(cur)cur.scrollIntoView({inline:"center",block:"nearest",behavior:"smooth"});
 const c=STORY[storyIdx];
 $("#storyMain").innerHTML=`
 <div class="ep-top"><span class="ep-badge">EPISODE ${storyIdx+1} / ${STORY.length}</span><div class="ep-bar"><i style="width:${(storyIdx+1)/STORY.length*100}%"></i></div></div>
 <h3>${c.title}</h3>
 <div class="ep-block"><h4>1 · What happens</h4><p class="scene">${c.scene}</p>
 <div class="dialogue">${DIALOGUE[storyIdx].map(([who,say])=>`<div class="line ${who==="SANJEEVA"?"me":""}"><b>${who}</b><p>“${say}”</p></div>`).join("")}</div></div>
 <div class="ep-block"><h4>2 · See it</h4><div class="story-visual">${c.visual.map((v,i)=>`${i?'<span class="arrow">→</span>':''}<span class="sv-box">${v}</span>`).join("")}</div></div>
 <div class="ep-block"><h4>3 · Do it in this order</h4><ol class="steps">${c.points.map(x=>`<li>${x}</li>`).join("")}</ol>
 <div class="story-cmds">${c.cmds.map((x,i)=>`<code><span>${i+1}</span>${esc(x)}</code>`).join("")}</div></div>
 <div class="ep-block story-q"><h4>4 · Your turn — answer to continue</h4><p><b>${c.q}</b></p><div class="opts">${c.opts.map((o,i)=>`<button data-opt="${i}">${o}</button>`).join("")}</div><p class="why" hidden></p></div>
 <div class="story-nav"><button id="storyPrev" ${storyIdx===0?"disabled":""}>← Previous episode</button><button id="storyNext" class="next">${storyIdx===STORY.length-1?"Finish — go to playground →":"Next episode →"}</button></div>`;
 $$("#storyMain [data-opt]").forEach(b=>b.onclick=()=>{const ok=+b.dataset.opt===c.ans;b.classList.add(ok?"right":"wrong");const w=$("#storyMain .why");w.hidden=false;w.textContent=(ok?"✓ Correct. ":"✗ Try again. ")+c.why;if(ok&&!storyDone.has(storyIdx)){storyDone.add(storyIdx);localStorage.setItem("gv-story",JSON.stringify([...storyDone]));const stop=$(`#journey [data-story="${storyIdx}"]`);if(stop){stop.classList.add("done");stop.querySelector("span").textContent="✓"}}});
 const prev=$("#storyPrev"),next=$("#storyNext");
 if(prev)prev.onclick=()=>{storyIdx--;renderStory();$("#story").scrollIntoView({behavior:"smooth"})};
 if(next)next.onclick=()=>{if(storyIdx<STORY.length-1){storyIdx++;renderStory();$("#story").scrollIntoView({behavior:"smooth"})}else{$("#play").scrollIntoView({behavior:"smooth"})}};
}
renderStory();
/* ---------- GitHub web options ---------- */
let ghwebCat="All";
function renderGhweb(){
 $("#ghwebFilters").innerHTML=["All",...GHWEB_CATS].map(c=>`<button class="${c===ghwebCat?"active":""}" data-gw="${c}">${c} ${c==="All"?GHWEB.length:GHWEB.filter(x=>x.cat===c).length}</button>`).join("");
 $$("#ghwebFilters button").forEach(b=>b.onclick=()=>{ghwebCat=b.dataset.gw;renderGhweb()});
 const list=GHWEB.filter(x=>ghwebCat==="All"||x.cat===ghwebCat);
 $("#ghwebGrid").innerHTML=list.map(x=>`<article class="topic" style="cursor:default"><span class="cat">${x.cat}</span><h3>${x.name}</h3><p>${x.what}</p><p style="margin-top:8px;color:var(--teal);font-weight:600">When: ${x.when}</p></article>`).join("")}
renderGhweb();
/* ---------- compare / flows / danger ---------- */
$("#compareGrid").innerHTML=COMPARE.map(([t,s,d,cmd])=>`<article class="compare"><h3>${t}</h3><div class="sub">${s}</div><p>${d}</p><button data-open="${cmd}">see ${cmd} →</button></article>`).join("");
bindOpen($("#compareGrid"));
let flow=Object.keys(FLOWS)[0];
function renderFlows(){$("#flowFilters").innerHTML=Object.keys(FLOWS).map(f=>`<button class="${f===flow?"active":""}" data-flow="${f}">${f}</button>`).join("");
 $$("#flowFilters button").forEach(b=>b.onclick=()=>{flow=b.dataset.flow;renderFlows()});
 $("#flowDetail").innerHTML=`<ol>${FLOWS[flow].map(([cmd,d])=>`<li><code>${esc(cmd)}</code><p>${d}</p></li>`).join("")}</ol>`}
renderFlows();
$("#dangerGrid").innerHTML=DANGER.map(([cmd,d,safe])=>`<article class="danger-card"><code>${cmd}</code><p>${d}</p><b>✓ ${safe}</b></article>`).join("");
$("#undoLadder").innerHTML=`<h3>Safe-undo ladder — match undo to where the mistake lives</h3><table>${LADDER.map(([s,c,n])=>`<tr><td>${s}</td><td><code>${c}</code></td><td>${n}</td></tr>`).join("")}</table>`;
/* ---------- quiz ---------- */
let qi=0,score=0,answered=false;
function renderQuiz(){const box=$("#quizBox");
 if(qi>=QUIZ.length){box.innerHTML=`<p class="qn">DONE</p><p class="q">Score: ${score} / ${QUIZ.length} ${score>=8?"— Git fear: cured ✓":score>=5?"— strong. Revisit Confusing pairs.":"— start at Level 1 path, then retry."}</p><button class="next" id="qRestart">Play again</button>`;
  $("#qRestart").onclick=()=>{qi=0;score=0;renderQuiz()};return}
 const [q,opts,[ans,why]]=QUIZ[qi];answered=false;
 box.innerHTML=`<p class="qn">QUESTION ${qi+1} / ${QUIZ.length} · SCORE ${score}</p><p class="q">${q}</p><div class="opts">${opts.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div><div id="qWhy"></div>`;
 $$("#quizBox .opts button").forEach(b=>b.onclick=()=>{if(answered)return;answered=true;const right=b.dataset.o===ans;if(right)score++;
  b.classList.add(right?"right":"wrong");if(!right)$$("#quizBox .opts button").find(x=>x.dataset.o===ans).classList.add("right");
  $("#qWhy").innerHTML=`<div class="why"><b>${right?"✓ Correct":"✗ Not quite"} — ${esc(ans)}</b><br>${why}</div><button class="next" id="qNext">${qi===QUIZ.length-1?"See score":"Next question"} →</button>`;
  $("#qNext").onclick=()=>{qi++;renderQuiz()}})}
renderQuiz();
