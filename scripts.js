// -------------------- DATA -------------------
const teams = ["India","Pakistan","Australia","England","Nepal","West Indies","UAE","Qatar","South Africa","Sri Lanka","Bangladesh","New Zealand"];
const teamStrength = {};
const teamLogos = {};
teams.forEach(t=>{
    teamStrength[t] = Math.floor(Math.random()*35)+65;
    teamLogos[t] = `logos/${t.toLowerCase().replace(' ','_')}.png`; // Add logos in folder
});

// Populate dropdowns
const teamASelect = document.getElementById("teamA");
const teamBSelect = document.getElementById("teamB");
teams.forEach(team=>{
    let optA=document.createElement("option"); optA.value=team; optA.text=team; teamASelect.add(optA);
    let optB=document.createElement("option"); optB.value=team; optB.text=team; teamBSelect.add(optB);
});

// Match History
let matchHistory = JSON.parse(localStorage.getItem("matchHistory")||'{"T20":{},"ODI":{},"Test":{}}');

// -------------------- UTILS -------------------
function simulatePlayerStats(team){
    let stats='';
    for(let i=1;i<=11;i++){
        let runs=Math.floor(Math.random()*71);
        let wickets=Math.floor(Math.random()*4);
        stats+=`Player${i}: ${runs} runs, ${wickets} wickets\n`;
    }
    return stats;
}

function getRecentForm(team,format){
    let form=[];
    for(let key in matchHistory[format]){
        if(key.includes(team)){
            let [a,b]=matchHistory[format][key];
            if(key.startsWith(team)) form.push(a>b?'W':'L');
            else form.push(b>a?'W':'L');
        }
    }
    return form.slice(-5);
}

// Confetti
const canvas = document.getElementById("confettiCanvas");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
const ctx = canvas.getContext("2d");
let confettiParticles=[];
function launchConfetti(){
    confettiParticles=[];
    for(let i=0;i<200;i++){
        confettiParticles.push({
            x:Math.random()*canvas.width,
            y:Math.random()*canvas.height*-1,
            size:Math.random()*10+5,
            color:['red','yellow','blue','green','orange','pink'][Math.floor(Math.random()*6)],
            speed:Math.random()*3+2
        });
    }
    animateConfetti();
}
function animateConfetti(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    confettiParticles.forEach(p=>{
        p.y+=p.speed;
        if(p.y>canvas.height) p.y=0;
        ctx.fillStyle=p.color;
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
        ctx.fill();
    });
    requestAnimationFrame(animateConfetti);
}

// Tooltip for player stats
const tooltip = document.getElementById("tooltip");
function showTooltip(e,text){
    tooltip.style.left = e.pageX+10+'px';
    tooltip.style.top = e.pageY+10+'px';
    tooltip.textContent = text;
    tooltip.style.opacity = 1;
}
function hideTooltip(){ tooltip.style.opacity=0;}

// Live commentary
const commentaryDiv = document.getElementById("commentary");
function addCommentary(text){
    commentaryDiv.textContent += text + "\n";
    commentaryDiv.scrollTop = commentaryDiv.scrollHeight;
}

// Flying team logos
function flyLogo(team){
    const logo = document.createElement("img");
    logo.src = teamLogos[team];
    logo.className = 'flying-logo';
    document.body.appendChild(logo);
    logo.style.left = '50%';
    logo.style.top = '80%';
    setTimeout(()=>{
        logo.style.transform = 'translate(-50%,-500px) rotate(360deg)';
    },10);
    setTimeout(()=>{ document.body.removeChild(logo); },3000);
}

// Winner sound
const winSound = document.getElementById("winSound");

// -------------------- MATCH SIMULATION -------------------
function simulateMatch(){
    const teamA = teamASelect.value;
    const teamB = teamBSelect.value;
    const format = document.getElementById("matchType").value;
    if(teamA===teamB){alert("Select two different teams!"); return;}

    // Set logos in progress bars
    document.getElementById("logoA").src = teamLogos[teamA];
    document.getElementById("logoB").src = teamLogos[teamB];

    // Calculate ratings
    let key1=`${teamA}-${teamB}`, key2=`${teamB}-${teamA}`;
    let historyA=0, historyB=0;
    if(matchHistory[format][key1]) [historyA,historyB]=matchHistory[format][key1];
    else if(matchHistory[format][key2]) [historyB,historyA]=matchHistory[format][key2];

    let ratingA = teamStrength[teamA]+historyA;
    let ratingB = teamStrength[teamB]+historyB;
    let total = ratingA+ratingB;
    let percentA = Math.floor(ratingA*100/total);
    let percentB = 100-percentA;
    let winner = Math.random()*total < ratingA ? teamA : teamB;

    // Animate progress bars
    let progA = document.getElementById("teamAProgress");
    let progB = document.getElementById("teamBProgress");
    let i=0;
    let interval = setInterval(()=>{
        if(i>100){ clearInterval(interval);
            document.getElementById("result").textContent=`🏆 Winner: ${winner} (${format})`;
            addCommentary(`🎉 ${winner} wins the ${format} match!`);
            addCommentary("---- Player Stats ----\n"+simulatePlayerStats(winner));
            addCommentary(`${teamA} Recent Form: ${getRecentForm(teamA,format).join('-')}`);
            addCommentary(`${teamB} Recent Form: ${getRecentForm(teamB,format).join('-')}`);
            winSound.play();
            launchConfetti();
            flyLogo(winner);
        }
        progA.style.width = percentA*i/100 + "%"; progA.textContent=Math.floor(percentA*i/100)+"%";
        progB.style.width = percentB*i/100 + "%"; progB.textContent=Math.floor(percentB*i/100)+"%";
        i++;
    },20);

    // Update history
    matchHistory[format][key1] = matchHistory[format][key1] || [0,0];
    if(winner===teamA) matchHistory[format][key1][0]++;
    else matchHistory[format][key1][1]++;
    localStorage.setItem("matchHistory", JSON.stringify(matchHistory));
}