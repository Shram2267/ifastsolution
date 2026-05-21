// FADE
const obs=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting)x.target.classList.add('visible')}),{threshold:.1});
document.querySelectorAll('.fade-in').forEach(el=>obs.observe(el));

// CALCULATOR
function fmt(n){return n>=10000?'₹'+Math.round(n/1000)+'K':'₹'+Math.round(n).toLocaleString('en-IN')}
function calcUpdate(){
  const emp=+document.getElementById('emp-slider').value;
  const hrs=+document.getElementById('hrs-slider').value;
  const sal=+document.getElementById('sal-input').value||15000;
  const savePct=+document.getElementById('save-slider').value/100;
  document.getElementById('emp-val').textContent=emp;
  document.getElementById('hrs-val').textContent=hrs;
  document.getElementById('save-val').textContent=Math.round(savePct*100);
  const workDays=26,hoursPerMonth=emp*hrs*workDays;
  const costPerHour=sal/(8*workDays);
  const monthlyCost=Math.round(hoursPerMonth*costPerHour);
  const yearlySaved=Math.round(monthlyCost*12*savePct);
  document.getElementById('r-hrs').textContent=Math.round(hoursPerMonth).toLocaleString('en-IN');
  document.getElementById('r-cost').textContent=fmt(monthlyCost);
  document.getElementById('r-save').textContent=fmt(yearlySaved);
  document.getElementById('calc-msg').textContent=`Your team could save ${fmt(yearlySaved)} and ${Math.round(hoursPerMonth*12*savePct).toLocaleString()} hours every year with automation. 🚀`;
}
calcUpdate();

// QUIZ
const questions=[
  {q:"How big is your team?",opts:["Just me (Solo)","2–5 people","6–20 people","20+ people"],scores:[1,2,3,4]},
  {q:"Where do you currently store your business data?",opts:["Paper registers / notebooks","Basic Excel or Sheets — manually updated","Mix of things — no proper system","Cloud-based software"],scores:[1,2,3,4]},
  {q:"How do you track orders and customers?",opts:["WhatsApp messages","Manually in a register or diary","Excel / Google Sheets","A CRM or software"],scores:[1,2,3,4]},
  {q:"How much time does your team spend on manual reporting each week?",opts:["8+ hours — way too much","3–8 hours","1–3 hours","Under 30 mins — mostly automated"],scores:[4,3,2,1]},
  {q:"How open is your team to learning new tools?",opts:["Not at all — they resist change","Some hesitation","Fairly open","Very ready — they want to learn"],scores:[1,2,3,4]}
];
let qIdx=0,qScores=[];
function renderQ(){
  const q=questions[qIdx];
  document.getElementById('qnum').textContent=qIdx+1;
  document.getElementById('qtext').textContent=q.q;
  document.getElementById('qcount').textContent=`${qIdx+1} of ${questions.length}`;
  document.getElementById('qbar').style.width=((qIdx+1)/questions.length*100)+'%';
  document.getElementById('qnext').disabled=true;
  const opts=document.getElementById('qopts');
  opts.innerHTML='';
  q.opts.forEach((o,i)=>{
    const btn=document.createElement('button');
    btn.className='q-opt';btn.textContent=o;
    btn.onclick=()=>{
      document.querySelectorAll('.q-opt').forEach(b=>b.classList.remove('selected'));
      btn.classList.add('selected');
      qScores[qIdx]=q.scores[i];
      document.getElementById('qnext').disabled=false;
    };
    opts.appendChild(btn);
  });
}
function quizNext(){
  qIdx++;
  if(qIdx<questions.length){renderQ();}else{showResult();}
}
function showResult(){
  const total=qScores.reduce((a,b)=>a+b,0);
  const pct=Math.round(total/(questions.length*4)*100);
  document.getElementById('quiz-content').style.display='none';
  document.getElementById('quiz-result').style.display='block';
  document.getElementById('score-num').textContent=pct;
  let tier,desc,recs,col;
  if(pct<=40){
    tier="🌱 Great Time to Start!";col='#ff6b35';
    desc="Aapka business abhi manual processes pe bahut depend karta hai — but good news yeh hai ki simple automation se bahut bada fark aa sakta hai, aur shuru karna utna mushkil nahi hai jitna lagta hai.";
    recs=["✅ Google Sheets automation — sabse zyada turant impact","✅ WhatsApp order tracking set up karein","✅ Basic attendance / daily report app (AppSheet)"];
  }else if(pct<=65){
    tier="⚡ Good Start — Room to Grow!";col='#6c63ff';
    desc="Aapne kuch systems banaye hain, par abhi bhi kaafi manual kaam ho raha hai. Sahi automation se aap apni team ka 40–60% time bachaa sakte ho aur errors bahut kam kar sakte ho.";
    recs=["✅ Excel/Sheets ko live dashboard se connect karein","✅ WhatsApp automation for follow-ups","✅ AppSheet app for stock ya delivery tracking"];
  }else{
    tier="🚀 You're Ready to Scale!";col='#00d4aa';
    desc="Aapka business already good practices follow karta hai. Thodi si help se aap ek fully automated, scalable system bana sakte ho jo aapke saath grow kare.";
    recs=["✅ Full business dashboard (Looker Studio) banayein","✅ AI workflows for repetitive tasks integrate karein","✅ Advanced WhatsApp + CRM automation set up karein"];
  }
  document.getElementById('score-ring').style.border=`4px solid ${col}`;
  document.getElementById('score-ring').style.boxShadow=`0 0 0 4px ${col}33`;
  document.getElementById('score-num').style.color=col;
  document.getElementById('result-tier').textContent=tier;
  document.getElementById('result-desc').textContent=desc;
  document.getElementById('result-recs-list').innerHTML=recs.map(r=>`<div class="rec-item">${r}</div>`).join('');
}
function quizRestart(){
  qIdx=0;qScores=[];
  document.getElementById('quiz-result').style.display='none';
  document.getElementById('quiz-content').style.display='block';
  renderQ();
}
renderQ();

// CHAT
let chatOpen=false,chatHistory=[];
function toggleChat(){
  chatOpen=!chatOpen;
  document.getElementById('chat-window').classList.toggle('open',chatOpen);
  document.getElementById('fab-icon').textContent=chatOpen?'✕':'🤖';
}
function addMsg(text,role){
  const msgs=document.getElementById('chat-msgs');
  const div=document.createElement('div');
  div.className='msg '+(role==='user'?'user':'bot');
  div.textContent=text;
  msgs.appendChild(div);
  msgs.scrollTop=msgs.scrollHeight;
  return div;
}
function sendSug(el){
  document.getElementById('chat-input').value=el.textContent;
  document.getElementById('chat-sugs').style.display='none';
  sendChat();
}
async function sendChat(){
  const inp=document.getElementById('chat-input');
  const text=inp.value.trim();
  if(!text)return;
  inp.value='';

  document.getElementById('chat-sugs').style.display='none';
  addMsg(text,'user');
  chatHistory.push({role:'user',content:text});
  const typing=addMsg('Thinking...','bot');
  typing.classList.add('typing');
  try{
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: chatHistory })
    });
    const data = await res.json();
    const reply = data.reply || 'Kuch error aa gaya — seedha WhatsApp karo!';
    typing.remove();
    addMsg(reply,'bot');
    chatHistory.push({role:'assistant',content:reply});
  }catch(e){
    typing.remove();
    addMsg('Network error. Seedha WhatsApp karo: wa.me/91XXXXXXXXXX','bot');
  }
}

// MOBILE NAV
function toggleNav() {
  const menu = document.getElementById('mobile-menu');
  const links = document.getElementById('nav-links');
  if (menu && links) {
    menu.classList.toggle('active');
    links.classList.toggle('active');
  }
}

// Dark mode toggle
function toggleDarkMode() {
  const html = document.documentElement;
  if (html.dataset.theme === 'dark') {
    html.dataset.theme = 'light';
  } else {
    html.dataset.theme = 'dark';
  }
}

// Initialize theme based on system preference
if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
  document.documentElement.dataset.theme = 'dark';
}

// FAQ accordion
document.addEventListener('click', function(e) {
  if (e.target && e.target.classList.contains('faq-question')) {
    const item = e.target.parentElement;
    item.classList.toggle('active');
  }
});

// PORTFOLIO SLIDERS
async function loadPortfolio() {
  try {
    const res = await fetch('/api/portfolio');
    const items = await res.json();
    
    const projContainer = document.getElementById('projects-slider');
    const updContainer = document.getElementById('updates-slider');
    if (!projContainer || !updContainer) return;

    const projects = items.filter(i => ['AppSheet', 'Google Sheets', 'Apps Script'].includes(i.category));
    const updates = items.filter(i => !['AppSheet', 'Google Sheets', 'Apps Script'].includes(i.category));

    const renderCard = (item) => `
      <div class="slider-card fade-in" style="background:var(--surface);border:1px solid var(--border);border-radius:12px;overflow:hidden;box-shadow:var(--shadow-sm);transition:0.3s;display:flex;flex-direction:column;">
        ${item.image_url ? `<img src="${item.image_url}" alt="${item.title}" style="width:100%;height:180px;object-fit:cover;border-bottom:1px solid var(--border);">` : `<div style="width:100%;height:180px;background:var(--bg-alt);display:flex;align-items:center;justify-content:center;color:var(--muted);font-weight:600;">No Image</div>`}
        <div style="padding:20px;flex-grow:1;display:flex;flex-direction:column;">
          <div style="display:inline-block;padding:4px 10px;background:rgba(79,70,229,0.1);color:var(--accent);font-size:0.75rem;font-weight:700;border-radius:50px;text-transform:uppercase;margin-bottom:12px;width:fit-content;">${item.category}</div>
          <h4 style="margin-bottom:8px;font-size:1.1rem;color:var(--text)">${item.title}</h4>
          ${item.description ? `<p style="font-size:0.9rem;color:var(--muted);margin-bottom:16px;flex-grow:1;line-height:1.4;">${item.description}</p>` : ''}
          ${item.demo_url ? `<a href="${item.demo_url}" target="_blank" style="display:inline-block;color:var(--accent);text-decoration:none;font-weight:700;font-size:0.9rem;margin-top:auto;">View →</a>` : ''}
        </div>
      </div>
    `;

    projContainer.innerHTML = projects.length ? projects.map(renderCard).join('') : '<p style="color:var(--muted);padding:20px;">No projects yet.</p>';
    updContainer.innerHTML = updates.length ? updates.map(renderCard).join('') : '<p style="color:var(--muted);padding:20px;">No updates yet.</p>';
    
    document.querySelectorAll('.slider-card.fade-in').forEach(el=>obs.observe(el));
    startAutoSlide();
  } catch(e) {
    console.error("Error loading portfolio:", e);
  }
}
document.addEventListener('DOMContentLoaded', loadPortfolio);

function slide(id, dir) {
  const container = document.getElementById(id);
  const scrollAmount = 316; // card width (300) + gap (16)
  container.scrollBy({ left: dir * scrollAmount, behavior: 'smooth' });
}

function startAutoSlide() {
  ['projects-slider', 'updates-slider'].forEach(id => {
    const el = document.getElementById(id);
    if(!el) return;
    let isHovered = false;
    el.parentElement.addEventListener('mouseenter', () => isHovered = true);
    el.parentElement.addEventListener('mouseleave', () => isHovered = false);
    
    setInterval(() => {
      if(isHovered || el.children.length === 0) return;
      if(el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        slide(id, 1);
      }
    }, 4000);
  });
}

// CONTACT FORM
async function submitContact(e) {
  e.preventDefault();
  const name = document.getElementById('contact-name').value;
  const phone = document.getElementById('contact-phone').value;
  const problem = document.getElementById('contact-problem').value;
  const btn = document.getElementById('contact-btn');
  const msg = document.getElementById('contact-success');
  
  btn.textContent = "Sending...";
  btn.disabled = true;
  
  try {
    const res = await fetch('/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, problem })
    });
    const data = await res.json();
    if(res.ok) {
      msg.textContent = "✅ " + data.message;
      msg.style.display = "block";
      document.getElementById('contact-form').reset();
    } else {
      msg.textContent = "❌ Error: " + data.error;
      msg.style.display = "block";
    }
  } catch(err) {
    msg.textContent = "❌ Network error. Please try again.";
    msg.style.display = "block";
  }
  btn.textContent = "Submit Details";
  btn.disabled = false;
}
