import { findIcon, iconPath, socialIcon, stackTitle } from '../icons.js';
import { font } from '../fonts/index.js';
import { compact, esc, fitSize, grouped, mix, rng, truncate, updatedLabel, wrap } from '../util.js';
import { HALF, W, card, fork, gridDays, star, statRows } from './shared.js';
const G = {
    ink: '#eee6d5', soft: '#bdcbbd', paper: '#263247', edge: '#526475', grass: '#75956f', grassD: '#456951', grassL: '#a5b894',
    dirt: '#776455', dirtD: '#4e484c', trunk: '#69564b', sky1: '#19243b', sky2: '#46566c',
};
const FONTS = ['fraunces700i', 'fraunces400', 'sans400'];
const FR = 0.52;
const PETALS = ['#c8a1b4', '#f4d48b', '#ffffff', '#b4a5d2', '#d8ac96'];
function css(accent) {
    return `
.__h{${font('fraunces400', 22)};font-weight:700;fill:${G.ink}}
.__name{${font('fraunces700i', 22)};fill:${G.ink}}
.__n{${font('fraunces400', 30)};fill:${G.ink}}
.__s{${font('sans400', 12)};fill:${G.ink}}
.__soft{fill:${G.soft}}
.__acc{fill:${accent}}
.__sway{transform-box:fill-box;transform-origin:50% 100%;animation:__sway 4.5s ease-in-out infinite alternate}
@keyframes __sway{from{transform:rotate(-2.2deg)}to{transform:rotate(2.2deg)}}
.__bob{animation:__bob 5s ease-in-out infinite alternate}
@keyframes __bob{to{transform:translateY(-7px)}}
.__drift{animation:__drift 40s linear infinite alternate}
@keyframes __drift{to{transform:translateX(-60px)}}
.__smoke{animation:__smoke 5.4s ease-out infinite;opacity:0;transform-box:fill-box;transform-origin:center}
@keyframes __smoke{0%{transform:translate(0,0) scale(.6);opacity:0}20%{opacity:.18}100%{transform:translate(10px,-29px) scale(1.2);opacity:0}}
.__flap{transform-box:fill-box;transform-origin:center;animation:__flap .35s ease-in-out infinite alternate}
@keyframes __flap{to{transform:scaleX(.25)}}
.__fall{animation:__fall .9s linear infinite}
@keyframes __fall{to{stroke-dashoffset:-24}}
.__grow{transform-box:fill-box;transform-origin:50% 100%;animation:__grow 1s cubic-bezier(.2,.9,.3,1.3) both}
@keyframes __grow{from{transform:scale(0)}}
.__window{animation:__window 4.8s ease-in-out infinite alternate}
@keyframes __window{0%,70%{opacity:.82}35%,100%{opacity:1}}
.__meteor{animation:__meteor 26s linear infinite;opacity:0}
@keyframes __meteor{0%,88%,100%{opacity:0;transform:translate(0,0)}90%{opacity:.65}94%{opacity:0;transform:translate(65px,30px)}}
@media(prefers-reduced-motion:reduce){.__window,.__meteor,.__bob,.__sway,.__drift,.__smoke,.__flap,.__fall,.__grow{animation:none!important}}`;
}
/** Five-petal flower centered at (x, y). */
function flower(x, y, r, color) {
    let s = '';
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        s += `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${(r * 0.8).toFixed(1)}" fill="${color}"/>`;
    }
    return s + `<circle cx="${x}" cy="${y}" r="${(r * 0.6).toFixed(1)}" fill="#e6c17b"/>`;
}
// Seasonal art is calendar-based for the Northern Hemisphere, not a live phenology observation.
function seasonFor(date) {
    const m = Number(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',month:'numeric'}).format(new Date(date || Date.now())));
    return m===12||m<=2?'winter':m<=5?'spring':m<=8?'summer':'autumn';
}
const SEASONS = {
    spring:{grass:'#809c79',edge:'#4f7157',leaf:['#486c52','#638760','#92ac7b','#b7c799'],flowers:['#e2d7ed','#e5b9c7','#f3e2ae','#d9e5ee']},
    summer:{grass:'#75956f',edge:'#456951',leaf:['#3e5f4c','#52765b','#769374','#96ad86'],flowers:['#b4a5d2','#d8ac96','#f4d48b','#e1d9cb']},
    autumn:{grass:'#8a8d66',edge:'#596c4c',leaf:['#725f43','#96784e','#bf9360','#d4b17b'],flowers:['#c7a7c6','#d9b478','#b7a6cf','#dfc8a6']},
    winter:{grass:'#788a80',edge:'#526b62',leaf:['#496251','#617765','#81917c','#a9b3a0'],flowers:['#e7e5da','#d2dcd9','#e9d6c1']}
};
function seasonalFlower(x,y,r,color,season,i) {
    if(season==='winter') return `<path d="M${x} ${y+3} q-3 -4 -2 -8 M${x} ${y+3} q3 -4 2 -8" stroke="#849b83" stroke-width=".85" fill="none"/><path d="M${x-3} ${y-4} q3 -4 6 0 q-3 4 -6 0" fill="${color}" opacity=".9"/>`;
    if(season==='spring' && i%3===0) return `<path d="M${x-3} ${y-2} Q${x-4} ${y-8} ${x} ${y-5} Q${x+4} ${y-8} ${x+3} ${y-2} Q${x} ${y+1} ${x-3} ${y-2}Z" fill="${color}"/>`;
    if(season==='summer' && i%3===0) return `<g fill="${color}">${[0,1,2,3].map(j=>`<ellipse cx="${x+(j%2?.8:-.8)}" cy="${y-j*2}" rx="1.9" ry="1.1"/>`).join('')}</g>`;
    return flower(x,y,r,color);
}
// Mean synodic month approximation; northern hemisphere waxing light on right.
function moonArt(date,x,y) {
    const period=29.530588853, epoch=Date.UTC(2000,0,6,18,14);
    const age=(((new Date(date||Date.now()).getTime()-epoch)/86400000)%period+period)%period;
    const phase=age/period, k=(1-Math.cos(phase*2*Math.PI))/2, radius=23;
    const waxing=phase<.5, side=waxing?1:0, rx=Math.max(.001,Math.abs(Math.cos(phase*2*Math.PI))*radius);
    const term=k<.5?1-side:side;
    const d=`M${x} ${y-radius} A${radius} ${radius} 0 0 ${side} ${x} ${y+radius} A${rx} ${radius} 0 0 ${term} ${x} ${y-radius}Z`;
    return `<g><title>Approximate lunar illumination: ${Math.round(k*100)}%</title><defs><radialGradient id="__lunarSurface" cx="35%" cy="30%" r="80%"><stop stop-color="#eae3d2"/><stop offset=".66" stop-color="#c8c3b4"/><stop offset="1" stop-color="#96999b"/></radialGradient><clipPath id="__litMoon"><path d="${d}"/></clipPath></defs><circle cx="${x}" cy="${y}" r="36" fill="url(#__moonGlow)" opacity="${(.08+k*.45).toFixed(2)}"/><circle cx="${x}" cy="${y}" r="${radius}" fill="#26344c" opacity=".7"/>${k>.005?`<path d="${d}" fill="url(#__lunarSurface)"/><g clip-path="url(#__litMoon)">${[[-9,-7,5],[5,-11,4],[9,5,6],[-5,11,3],[-14,3,2],[3,15,2],[-2,-1,7]].map(([dx,dy,rr],i)=>`<ellipse cx="${x+dx}" cy="${y+dy}" rx="${rr}" ry="${rr*.72}" transform="rotate(${i*23} ${x+dx} ${y+dy})" fill="#777e87" opacity="${i===6?.19:.22}"/><path d="M${x+dx-rr*.7} ${y+dy+rr*.2}q${rr*.6} ${rr*.8} ${rr*1.3} 0" stroke="#f9efd6" stroke-width=".6" fill="none" opacity=".19"/>`).join("")}${Array.from({length:32},(_,i)=>{const a=i*2.399963,rr=radius*.82*Math.sqrt((i+.5)/32),xx=x+rr*Math.cos(a),yy=y+rr*Math.sin(a);return `<circle cx="${xx.toFixed(2)}" cy="${yy.toFixed(2)}" r="${i%5===0?1.2:.65}" fill="#85878a" opacity=".17"/>`;}).join("")}</g>`:""}</g>`;
}
function tree(x,y,s,r,delay,species=0,season='summer') {
    const kind=species%4, evergreen=kind===3, bare=season==='winter'&&!evergreen;
    const th=25+s*30, cr=14+s*16, cy=y-th-cr*.4;
    const greens=season==='autumn'?[['#68503c','#957043','#b59259','#c8ad76'],['#596347','#7d8050','#a3a16a','#c1b77d'],['#794c3d','#a16d50','#bc8562','#d2a17b'],SEASONS[season].leaf][kind]:SEASONS[season].leaf, bark=kind===2?'#b7b3a6':'#6e5948';
    const id='t'+Math.round((x+400)*10)+'_'+Math.round((y+400)*10)+'_'+kind;
    let defs='', branches='', crown='';
    const trunk=`<path d="M${x-4} ${y+2} Q${x-2} ${y-th*.55} ${x-1} ${cy-3} L${x+1} ${cy-3} Q${x+1} ${y-th*.45} ${x+4} ${y+2}Z" fill="${bark}"/><path d="M${x-2} ${y-1} Q${x-1} ${y-th*.55} ${x} ${cy}" stroke="#d1c2a4" stroke-width=".7" opacity=".32" fill="none"/>`;
    if(!evergreen)for(let j=0;j<6;j++){const sign=j%2?1:-1, yy=y-th*(.38+j*.085), xx=x+sign*cr*(.40+(j%3)*.17), ey=yy-cr*(.55+j*.05); branches+=`<path d="M${x} ${yy} Q${x+sign*cr*.23} ${yy-6} ${xx} ${ey} M${xx-sign*cr*.16} ${ey+6} l${sign*cr*.18} -8" stroke="${bark}" stroke-width="${j<2?1.6:.85}" stroke-linecap="round" fill="none"/>`;}
    if(kind===2)for(let j=0;j<5;j++)branches+=`<path d="M${x-2} ${y-5-j*5}h3.8" stroke="#68645c" stroke-width=".85"/>`;
    function tuft(cx,yy,rx,ry,j,colors) {
        const key=id+'_'+j;
        defs+=`<radialGradient id="${key}" cx="32%" cy="23%" r="85%"><stop stop-color="${colors[3]}"/><stop offset=".42" stop-color="${colors[2]}"/><stop offset=".8" stop-color="${colors[1]}"/><stop offset="1" stop-color="${colors[0]}"/></radialGradient>`;
        const pts=Array.from({length:18},(_,i)=>{const a=i*Math.PI/9, k=r.range(.87,1.08);return [cx+Math.cos(a)*rx*k,yy+Math.sin(a)*ry*k]});
        const mid=(a,b)=>((a[0]+b[0])/2).toFixed(1)+' '+((a[1]+b[1])/2).toFixed(1);
        const d='M'+mid(pts[17],pts[0])+pts.map((p,i)=>' Q'+p.map(v=>v.toFixed(1)).join(' ')+' '+mid(p,pts[(i+1)%18])).join('')+'Z';
        return `<path d="${d}" fill="url(#${key})"/>`+Array.from({length:5},(_,i)=>{const a=i*1.25+.3,xx=cx+Math.cos(a)*rx*.48,yy2=yy+Math.sin(a)*ry*.42;return `<ellipse cx="${xx}" cy="${yy2}" rx="${rx*.28}" ry="${ry*.25}" fill="url(#${key})" opacity=".48"/>`;}).join("");
    }
    if(evergreen){
        const colors=['#2c493d','#3d624e','#597b5d','#83a17b'];
        for(let j=0;j<7;j++){
            const yy=y-9-j*(th+cr)*.115, ww=cr*(1-j*.125);
            const key=id+'_pine'+j;
            defs+=`<linearGradient id="${key}" x1="0" x2="1" y1="0" y2=".45"><stop stop-color="${colors[2]}"/><stop offset=".4" stop-color="${colors[1]}"/><stop offset="1" stop-color="${colors[0]}"/></linearGradient>`;
            const tip=yy-19, a=ww*.9,b=ww*1.04;
            crown+=`<path d="M${x} ${tip} Q${x-a*.3} ${yy-6} ${x-a} ${yy+1} Q${x-a*.8} ${yy+2} ${x-b} ${yy+4} Q${x-a*.45} ${yy+7} ${x-2} ${yy+4} Q${x+a*.4} ${yy+8} ${x+b} ${yy+4} Q${x+a*.8} ${yy+1} ${x+a} ${yy-1} Q${x+a*.3} ${yy-9} ${x} ${tip}Z" fill="url(#${key})"/><path d="M${x-a*.78} ${yy+1} Q${x-a*.35} ${yy-3} ${x} ${yy-9}" stroke="${colors[3]}" stroke-width=".65" fill="none" opacity=".45"/>`;
            if(season==='winter')crown+=`<path d="M${x-a*.5} ${yy-3} Q${x} ${yy-10} ${x+a*.42} ${yy-3}" fill="none" stroke="#c8d5d1" stroke-width="1.2" opacity=".5"/>`;
        }
    } else if(!bare){
        const clusters=kind===1?[[-.7,.05,.64,.72],[.68,.05,.64,.72],[0,-.5,.9,.68],[-.5,.3,.48,.85],[.5,.3,.48,.88],[0,-.08,.88,.72]]:kind===2?[[0,-.74,.55,.76],[-.42,-.29,.55,.72],[.43,-.15,.55,.75],[0,.3,.65,.67],[0,-.34,.65,.8]]:[[-.6,.1,.76,.7],[.58,.15,.76,.71],[0,-.5,.9,.75],[-.47,-.36,.65,.68],[.52,-.3,.64,.67],[0,.06,.93,.76]];
        clusters.forEach(([dx,dy,rx,ry],j)=>{crown+=tuft(x+dx*cr,cy+dy*cr,rx*cr,ry*cr,j,greens)});
        if(kind===1)for(let j=0;j<9;j++){const dx=(j-4)*cr*.19,yy=cy+cr*.15;crown+=`<path d="M${x+dx} ${yy} q${dx*.12} 8 ${dx*.22} ${9+Math.abs(dx)*.48}" stroke="${greens[j%2+1]}" stroke-width="1.4" opacity=".85" fill="none" stroke-linecap="round"/>`;}
    }
    return `<g><defs>${defs}</defs><ellipse cx="${x+4}" cy="${y+2}" rx="${cr*.8}" ry="${cr*.19}" fill="#243c35" opacity=".19"/><g class="__sway" style="animation-delay:-${delay.toFixed(2)}s">${trunk}${branches}${crown}</g></g>`;
}
function paper(c, w, h, title, inner) {
    return {
        fonts: FONTS,
        css: css(c.accent),
        radius: 20,
        body: `<rect width="${w}" height="${h}" fill="${G.paper}"/>` +
            `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="19" stroke="${G.edge}" stroke-width="1"/>` +
            `<g transform="translate(${w - 46} 14)"><path d="M0 22C2 8 14 0 30 2 28 16 16 24 0 22Z" fill="${G.grass}"/><path d="M2 21C10 14 18 9 27 5" stroke="${G.grassD}" stroke-width="1.4" fill="none"/></g>` +
            (title ? `<text x="28" y="38" class="__h" style="font-size:19px">${esc(title)}</text>` : '') +
            inner,
    };
}
export const garden = {
    id: 'garden',
    name: 'Garden',
    blurb: 'A floating island that grows with you. Repos become trees, contributions become flowers.',
    accent: '#c8a1b4',
    schemes: ['light'],
    header(c) {
        const p = c.p;
        const season=seasonFor(p.fetchedAt), palette=SEASONS[season];
        const H = 340;
        const r = rng(p.login + 'garden');
        const CX = 610;
        const CY = 194;
        const RX = 187;
        const RY = 37;
        const topY = (x) => CY - RY * Math.sqrt(Math.max(0, 1 - ((x - CX) / RX) ** 2));
        let cloudsSvg = '';
        for (let i = 0; i < 3; i++) {
            const x = r.range(490, W-45);
            const y = r.range(30, 150);
            const s = r.range(0.6, 1.2);
            cloudsSvg += `<g class="__drift" style="animation-delay:-${r.range(0, 30).toFixed(1)}s" fill="#aebbcf" opacity=".065"><ellipse cx="${x}" cy="${y}" rx="${34 * s}" ry="${12 * s}"/><circle cx="${x - 10 * s}" cy="${y - 8 * s}" r="${13 * s}"/><circle cx="${x + 12 * s}" cy="${y - 10 * s}" r="${16 * s}"/></g>`;
        }
        // underside of the island
        let under = `M${CX - RX} ${CY}`;
        const n = 24;
        for (let i = 1; i < n; i++) {
            const t = i / n;
            const x = CX - RX + t * 2 * RX;
            const depth = Math.sin(t * Math.PI) * 104 * (0.82 + r.range(0, 0.25));
            under += ` L${x.toFixed(1)} ${(CY + 8 + depth).toFixed(1)}`;
        }
        under += ` L${CX + RX} ${CY} Z`;
        let strata = '';
        const tex = rng(p.login + 'stone-grain');
        for(let i=0;i<36;i++){
            const x=tex.range(CX-RX,CX+RX), y=tex.range(CY+5,CY+112), w=tex.range(10,46), h=tex.range(5,24);
            strata+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(w*.65).toFixed(1)} ${(-h*.4).toFixed(1)} l${(w*.35).toFixed(1)} ${h.toFixed(1)} l${(-w*.6).toFixed(1)} ${(h*.45).toFixed(1)}Z" fill="${tex.pick(['#594f49','#8c7965','#a18e75','#63574e'])}" opacity=".23" stroke="#504843" stroke-width=".35"/>`;
        }
        strata=`<clipPath id="__rockclip"><path d="${under}"/></clipPath><g clip-path="url(#__rockclip)">${strata}</g>`;
        let meadow = '';
        for(let i=0;i<112;i++){
            const x=tex.range(CX-RX+8,CX+RX-8), k=Math.sqrt(Math.max(0,1-((x-CX)/RX)**2)), y=CY+tex.range(-.86,.84)*RY*k;
            meadow+=`<path d="M${(x-2).toFixed(1)} ${y.toFixed(1)} q1 -3 0 -5 m2 5 q0 -4 3 -6" fill="none" stroke="${tex.pick(['#b1c29b','#506f54','#8fac80'])}" stroke-width=".8" opacity=".48" stroke-linecap="round"/>`;
        }
        let roots = '';
        for (let i = 0; i < 6; i++) {
            const x = r.range(CX - 150, CX + 150);
            roots += `<path d="M${x.toFixed(0)} ${CY + 39} q${r.range(-12, 12).toFixed(0)} ${r.range(12, 24).toFixed(0)} ${r.range(-6, 6).toFixed(0)} ${r.range(30, 60).toFixed(0)}" stroke="${G.grassD}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`;
        }
        // trees from featured repos
        const repos = p.repos.slice(0, 6);
        const maxStars = Math.max(...repos.map((x) => x.stars), 1);
        const treeCount = Math.max(4, repos.length + 1);
        let trees = '';
        let planted=0;
        // Stable landscape plan; repository count and stars still affect growth.
        const plots=[[-154,3,.43],[0,-6,.57],[65,-4,.43],[150,-1,.53],[-170,15,.29],[29,17,.35],[110,17,.32]];
        for (let i=0;i<treeCount;i++) {
            const [dx,dy,base]=plots[i];
            const x=CX+dx, y=topY(x)+12+dy;
            const size=base+(repos[i]? .33*Math.sqrt(repos[i].stars/maxStars):0);
            trees+=tree(x,y,size,rng(p.login+'tree'+i),i*.83,i,season);
            planted++;
        }
        // flowers from contributions
        const fcount = Math.min(46, 8 + Math.round(p.stats.contributions / 35));
        let flowers = '';
        for (let i = 0; i < fcount; i++) {
            const x = Math.max(CX-RX+26,Math.min(CX+RX-48,CX+[-117,-46,29,72][i%4]+r.range(-16,16)));
            const yTop = topY(x) + 6;
            const y = r.range(Math.max(yTop,CY+5), CY + RY*Math.sqrt(Math.max(0,1-((x-CX)/RX)**2))-5);
            flowers += `<g class="__grow" style="animation-delay:${(0.3 + i * 0.03).toFixed(2)}s"><line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + 6).toFixed(1)}" stroke="${G.grassD}" stroke-width="1.2"/>${seasonalFlower(+x.toFixed(1), +y.toFixed(1), r.range(1.8, 2.8), r.pick(palette.flowers), season,i)}</g>`;
        }
        const hx = CX - 92;
        const hy = topY(hx) + 18;
        const house = `<g transform="translate(${hx} ${hy}) scale(1.32) translate(${-hx} ${-hy})"><rect x="${hx - 22}" y="${hy - 30}" width="44" height="30" rx="2" fill="url(#__cottageWall)" stroke="${G.dirtD}" stroke-width="1.2"/>` +
            `<g stroke="#766d66" stroke-width=".65" opacity=".45"><path d="M${hx-20} ${hy-24}h16m12 0h11M${hx-20} ${hy-16}h5m13 0h21M${hx-20} ${hy-8}h22m10 0h7M${hx-12} ${hy-24}v-5m18 5v-5m-24 13v8m18-8v8"/></g>` + `<path d="M${hx - 29} ${hy - 28}L${hx} ${hy - 52}L${hx + 29} ${hy - 28}Z" fill="url(#__roofMaterial)" stroke="${G.dirtD}" stroke-width="1.5" stroke-linejoin="round"/>` +
            `<g stroke="#afbbc1" stroke-width=".55" opacity=".37" fill="none">${Array.from({length:5},(_,j)=>{const yy=hy-30-j*4,ww=25-j*4.3;return `<path d="M${hx-ww} ${yy}h${ww*2}"/>`+Array.from({length:Math.max(1,Math.floor(ww/4))},(_,k)=>{const xx=hx-ww+4+k*8+(j%2)*3;return `<path d="M${xx} ${yy}l-1 -3"/>`;}).join("");}).join("")}</g>` + `<rect x="${hx + 10}" y="${hy - 56}" width="7" height="14" fill="#795d58"/>` +
            `<path d="M${hx-18} ${hy-28}V${hy-3} M${hx+18} ${hy-28}V${hy-3} M${hx-22} ${hy-25}H${hx+22} M${hx-18} ${hy-28}l9 10 M${hx+18} ${hy-28}l-9 10" stroke="#67534a" stroke-width="1.7" fill="none"/><path d="M${hx-11} ${hy-29} L${hx-11} ${hy-43} L${hx} ${hy-58} L${hx+11} ${hy-43} L${hx+11} ${hy-29}Z" fill="#c9c1ac" stroke="#62534c" stroke-width="1.3"/><path d="M${hx-11} ${hy-30}h22 M${hx-10} ${hy-42}l10 -13 10 13 M${hx-10} ${hy-41}v12 M${hx+10} ${hy-41}v12" fill="none" stroke="#67534a" stroke-width="1.2"/><path d="M${hx-14} ${hy-42}L${hx} ${hy-64}L${hx+14} ${hy-42}" fill="none" stroke="#4e5666" stroke-width="3" stroke-linejoin="round"/><rect class="__window" x="${hx-4}" y="${hy-44}" width="8" height="10" rx="1" fill="#f4d48b"/><path d="M${hx} ${hy-44}v10 M${hx-4} ${hy-39}h8" stroke="#8b7459" stroke-width=".8"/><rect class="__window" x="${hx - 15}" y="${hy - 22}" width="11" height="10" rx="1" fill="#f4d48b"/><path d="M${hx+22} ${hy-30}l8 -5v29l-8 6Z" fill="#8f8d82" stroke="#655b55" stroke-width=".9"/><path d="M${hx+20} ${hy-29}l9 -7 -7 -4Z" fill="#485262"/><rect class="__window" x="${hx-1}" y="${hy-21}" width="4" height="8" fill="#e7c68b"/><rect x="${hx + 4}" y="${hy - 18}" width="10" height="18" rx="1" fill="${G.trunk}"/>` +
            `<path d="M${hx-9.5} ${hy-22}v10 M${hx-15} ${hy-17}h11" stroke="#8b7459" stroke-width=".85"/><path d="M${hx+5} ${hy-3}h8" stroke="#b29b7d" stroke-width=".65"/><ellipse cx="${hx+11}" cy="${hy-9}" rx=".85" ry=".85" fill="#d9bc83"/>` + [0, 1.3, 2.6].map((d) => `<path class="__smoke" style="animation-delay:${d}s" d="M${hx+13} ${hy-57} q-5 -5 1 -10 t2 -9" stroke="#c2cad1" stroke-width="1.5" stroke-linecap="round" fill="none"/>`).join('') +
            `<g stroke="#526b48" fill="none" stroke-width=".9"><path d="M${hx-20} ${hy}q-3 -8 1 -15t-2 -11"/></g><g fill="#70875a">${[0,1,2,3,4].map(i=>`<ellipse cx="${hx-20+(i%2?2:-2)}" cy="${hy-4-i*5}" rx="2" ry="1.2" transform="rotate(${i%2?35:-35} ${hx-20} ${hy-4-i*5})"/>`).join("")}</g><g stroke="#bac1c4" opacity=".3" stroke-width=".55"><path d="M${hx-20} ${hy-32}h8m-3 -5h7m-1 -5h5 M${hx+13} ${hy-36}h7m-10 -5h5"/></g></g>`;
        const fx = CX + RX - 36;
        const fall = `<path d="M${fx} ${CY+RY*Math.sqrt(1-((fx+5-CX)/RX)**2)-1} C${fx-4} ${CY+45} ${fx+5} ${CY+72} ${fx-3} ${H} L${fx+13} ${H} C${fx+17} ${CY+72} ${fx+8} ${CY+45} ${fx+11} ${CY+RY*Math.sqrt(1-((fx+5-CX)/RX)**2)-1}Z" fill="url(#__waterfall)" opacity=".85"/>` +
            `<line x1="${fx + 3}" x2="${fx + 3}" y1="${CY+RY*Math.sqrt(1-((fx+5-CX)/RX)**2)+1}" y2="${H}" stroke="#d5e5e6" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="12 16" class="__fall"/>` +
            `<line x1="${fx + 7}" x2="${fx + 7}" y1="${CY+RY*Math.sqrt(1-((fx+5-CX)/RX)**2)+5}" y2="${H}" stroke="#d5e5e6" stroke-opacity=".4" stroke-width=".8" stroke-dasharray="8 19" class="__fall" style="animation-duration:1.3s"/>`;
        // butterflies fly along CSS keyframe waypoints (no SMIL, so they never get stuck at the origin)
        const bfly = (id, pts, col, dur) => {
            const frames = pts.map(([x, y], i) => `${Math.round((i / (pts.length - 1)) * 100)}%{transform:translate(${x}px,${y}px)}`).join('');
            return `<style>.__${id}{transform:translate(${pts[0][0]}px,${pts[0][1]}px);animation:__${id} ${dur}s ease-in-out infinite}@keyframes __${id}{${frames}}</style>` +
                `<g class="__${id}"><g class="__flap"><circle r="3.8" fill="#f4d48b" opacity=".11"/><circle r="1.7" fill="#f4d48b"/></g></g>`;
        };
        const butterflies = bfly('bf1', [[CX - 150, CY - 70], [CX - 60, CY - 130], [CX + 60, CY - 60], [CX + 170, CY - 100], [CX + 20, CY - 150], [CX - 150, CY - 70]], c.accent, 16) +
            bfly('bf2', [[CX + 130, CY - 120], [CX + 20, CY - 70], [CX - 110, CY - 140], [CX - 30, CY - 90], [CX + 200, CY - 70], [CX + 130, CY - 120]], '#f4d48b', 21);
        const riverEndY = CY + RY*Math.sqrt(1-((fx+5-CX)/RX)**2);
        const riverD = `M${CX+104} ${topY(CX+104)} C${CX+120} ${CY-22} ${CX+100} ${CY-10} ${CX+110} ${CY-4} S${CX+137} ${CY+2} ${fx+5} ${riverEndY+2}`;
        const stream = `<path d="${riverD}" stroke="#7d9ca5" stroke-width="8.5" fill="none"/><path d="${riverD}" stroke="url(#__streamWater)" stroke-width="6.5" fill="none"/><path d="${riverD}" stroke="#dbe5df" stroke-width=".8" stroke-dasharray="3 10 7 17" class="__fall" fill="none" opacity=".48"/>`;
        // Landscape planting zones are independently seeded, so edits to tree shapes do not move the garden.
        const land=rng(p.login+'landscape-v1');
        let ground='', plantings='', frontPlants='';
        function patch(x,y,rx,ry,color,opacity){
            return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" opacity="${opacity}"/>`;
        }
        function fern(x,y,k=1){
            let art=`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 1Q-2 -7 -5 -11 M0 1Q3 -8 6 -11 M0 1Q0 -8 0 -15" stroke="${palette.edge}" fill="none" stroke-width=".8"/>`;
            for(let j=0;j<4;j++){const h=-3-j*2.1;art+=`<path d="M0 ${h}q-4 -3 -5 -1q2 3 5 1M0 ${h}q4 -3 5 -1q-2 3 -5 1" fill="${palette.leaf[2]}" opacity=".85"/>`;}
            return art+'</g>';
        }
        function shrub(x,y,k=1){
            return `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="1" rx="9" ry="3" fill="#253e34" opacity=".22"/><path d="M-9 0Q-12 -5 -6 -7Q-4 -13 1 -9Q7 -12 8 -5Q13 -4 9 0Z" fill="${palette.leaf[0]}"/><path d="M-8 -2Q-10 -6 -5 -7Q-3 -11 2 -8Q7 -10 8 -4Q3 -1 -8 -2Z" fill="${palette.leaf[1]}"/><path d="M-5 -6Q-2 -10 2 -7M3 -7Q6 -8 7 -5" fill="none" stroke="${palette.leaf[3]}" stroke-width=".8" opacity=".6"/></g>`;
        }
        function stone(x,y,k=1){
            return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5 1L-4 -2 0 -4 4 -2 6 1 1 3Z" fill="#77786f"/><path d="M-4 -2L0 -4 4 -2 1 0 -5 1Z" fill="#b1b0a0" opacity=".68"/></g>`;
        }
        function clump(x,y,k=1){
            return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0Q-2 -5 -5 -8M0 0Q-1 -6 0 -10M0 0Q3 -5 6 -7M0 0Q4 -2 7 -3" stroke="${palette.leaf[1]}" stroke-width=".8" fill="none" stroke-linecap="round"/></g>`;
        }
        for(let i=0;i<30;i++){
            const dx=land.range(-160,160), x=CX+dx, lim=RY*Math.sqrt(Math.max(0,1-(dx/RX)**2)), y=CY+land.range(-.78,.78)*lim;
            ground+=patch(x,y,land.range(5,15),land.range(1.4,3.5),i%2?palette.leaf[0]:palette.leaf[3],.085);
        }
        // Cottage border, with its front door and path kept open.
        for(const [dx,dy,k] of [[-34,5,1],[-28,12,.8],[25,7,.82],[32,1,.95],[-40,1,.72]]) {
            const x=hx+dx,y=hy+dy;plantings+=shrub(x,y,k);
            if(season!=='winter')for(let j=0;j<3;j++)plantings+=seasonalFlower(x+(j-1)*4,y-5-j%2*2,1.1,palette.flowers[j%palette.flowers.length],season,j);
        }
        // Woodland understory and meadow edges.
        for(const [dx,dy,k] of [[-151,8,.8],[-128,19,.8],[-42,11,.7],[8,14,.7],[44,19,.9],[72,3,.8],[167,1,.7]])plantings+=fern(CX+dx,CY+dy,k);
        for(const [dx,dy,k] of [[-154,16,.8],[-118,22,.65],[-52,25,.7],[15,29,.7],[64,22,.8],[86,9,.65],[144,13,.72],[166,7,.7]])frontPlants+=clump(CX+dx,CY+dy,k);
        // Riverbank stones and reeds; never across the water itself.
        for(const [dx,dy,k] of [[96,-23,.65],[124,-17,.7],[101,-7,.6],[126,-2,.8],[137,11,.65],[163,9,.8],[145,24,.6]])frontPlants+=stone(CX+dx,CY+dy,k);
        for(const [dx,dy,k] of [[96,-15,.75],[128,-9,.6],[116,7,.85],[160,3,.8],[137,22,.6]])frontPlants+=clump(CX+dx,CY+dy,k);
        const island = `<g class="__bob">` +
            fall +
            `<path d="${under}" fill="url(#__rockMaterial)"/>` + strata + roots +
            `<ellipse cx="${CX}" cy="${CY}" rx="${RX}" ry="${RY}" fill="${palette.grass}"/>` + `<ellipse cx="${CX}" cy="${CY}" rx="${RX}" ry="${RY}" fill="url(#__lawnShade)"/>` +
            `<path d="M${CX - RX} ${CY} A${RX} ${RY} 0 0 0 ${CX + RX} ${CY} L${CX + RX - 4} ${CY + 10} A${RX - 4} ${RY} 0 0 1 ${CX - RX + 4} ${CY + 10}Z" fill="${palette.edge}"/>` +
            ground + meadow + `<ellipse cx="${hx+5}" cy="${hy+4}" rx="27" ry="6" fill="#263b36" opacity=".17"/>` + stream + `<ellipse cx="${CX+105}" cy="${topY(CX+104)+1}" rx="5.8" ry="2.4" fill="#898e81"/><ellipse cx="${CX+101}" cy="${topY(CX+104)-.5}" rx="3.6" ry="2.1" fill="#aca99a"/><ellipse cx="${CX+111}" cy="${topY(CX+104)+2}" rx="3.2" ry="1.7" fill="#737f76"/>` + `<g opacity=".83">${Array.from({length:10},(_,i)=>{const t=i/9,xx=hx+11+Math.sin(t*5)*7+t*8,yy=hy+2+t*(CY+27-hy);return `<ellipse cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" rx="${2.6+t*.9}" ry="${1.6+t*.6}" fill="${i%2?"#a79d86":"#8e8a7d"}" stroke="#d0c5a9" stroke-opacity=".35" stroke-width=".5" transform="rotate(${i%3*12-12} ${xx} ${yy})"/>`;}).join("")}</g>` + trees + house + plantings + flowers + frontPlants +
            `</g>`;
        const size = fitSize(c.name, 48, 365, FR, 24);
        let text = "";
        text += `<text x="42" y="135" class="__name" style="font-size:${size}px">${esc(c.name)}</text>`;
        let ty = 170;
        for (const l of wrap(c.tagline, 38, 2)) {
            text += `<text x="44" y="${ty}" class="__n" style="font-size:16px;fill:${G.soft}">${esc(l)}</text>`;
            ty += 22;
        }
        ty += 6;
        c.about.slice(0, 3).forEach((l) => {
            text += `<text x="36" y="${ty}" class="__s" style="font-size:12.5px">${flowerDot()} ${esc(truncate(l, 50))}</text>`;
            ty += 19;
        });
        const chip = `${planted} trees · ${grouped(fcount)} ${season==='winter'?'winter blooms':'flowers'}`;
        
        text += `<text x="44" y="${ty+22}" class="__s __soft" style="font-size:11px">${esc(chip)}</text>`;
        const body = `<rect width="${W}" height="${H}" fill="url(#__sky)"/>` +
            moonArt(p.fetchedAt,W-70,64) +
            Array.from({length: 48}, (_, i) => { const x = 18 + (i * 83 % (W - 36)); const y = 12 + (i * 37 % (x < 405 ? 78 : 116)); return `<circle cx="${x}" cy="${y}" r="${i % 7 === 0 ? 1.2 : .65}" fill="#eee6d5" opacity="${i % 3 === 0 ? .38 : .55}"/>`; }).join("") + cloudsSvg + `<path class="__meteor" d="M570 37l-17 -8" stroke="#eee6d5" stroke-width="1" stroke-linecap="round"/>` + island + butterflies + text;
        return card(W, H, `${c.name} · GitHub profile`, {
            fonts: FONTS,
            css: css(c.accent),
            radius: 22,
            defs: `<linearGradient id="__rockMaterial" x1="0" y1="0" x2=".75" y2="1"><stop stop-color="#8b7962"/><stop offset=".38" stop-color="#756553"/><stop offset="1" stop-color="#4b474a"/></linearGradient><linearGradient id="__cottageWall" x1="0" y1="0" x2="1" y2=".55"><stop stop-color="#ded2b7"/><stop offset=".65" stop-color="#c4baa3"/><stop offset="1" stop-color="#a69f90"/></linearGradient><linearGradient id="__roofMaterial" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#78818a"/><stop offset=".45" stop-color="#596273"/><stop offset="1" stop-color="#434c60"/></linearGradient><linearGradient id="__streamWater" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#8eacb9"/><stop offset=".45" stop-color="#b5c9cd"/><stop offset=".72" stop-color="#91aebd"/><stop offset="1" stop-color="#b8ccd1"/></linearGradient><radialGradient id="__lawnShade" cx="34%" cy="25%" r="80%"><stop stop-color="#d0d6aa" stop-opacity=".12"/><stop offset="1" stop-color="#203d36" stop-opacity=".22"/></radialGradient><linearGradient id="__waterfall" x2="0" y2="1"><stop stop-color="#b6d0d9" stop-opacity=".9"/><stop offset=".8" stop-color="#9fbccf" stop-opacity=".5"/><stop offset="1" stop-color="#b6d0d9" stop-opacity=".12"/></linearGradient><radialGradient id="__moonGlow"><stop offset="0" stop-color="#f6e8c7" stop-opacity=".13"/><stop offset="1" stop-color="#f6e8c7" stop-opacity="0"/></radialGradient><linearGradient id="__sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${G.sky1}"/><stop offset="1" stop-color="${G.sky2}"/></linearGradient>`,
            body,
        });
    },
    stats(c) {
        const cols = ['#c8a1b4', '#f4d48b', '#b4a5d2', '#75956f', '#d8ac96', '#8fd3ff'];
        let inner = '';
        statRows(c).forEach((s, i) => {
            const x = 28 + (i % 2) * 188;
            const y = 91 + Math.floor(i / 2) * 52;
            inner += `<g class="__grow" style="animation-delay:${i * 0.08}s">${flower(x + 8, y - 10, 3.6, cols[i])}</g>`;
            inner += `<text x="${x + 24}" y="${y}" class="__n" style="font-size:26px">${grouped(s.value)}</text>`;
            inner += `<text x="${x + 25}" y="${y + 16}" class="__s __soft" style="font-size:10.5px">${esc(s.label)}</text>`;
        });
        return card(HALF, 236, 'GitHub stats', paper(c, HALF, 236, 'The harvest', inner));
    },
    languages(c) {
        const langs = c.p.languages.slice(0, 6);
        const max = Math.max(...langs.map((l) => l.pct), 1);
        let defs = `<g id="__fl">${[0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return `<circle cx="${(Math.cos(a) * 3.4).toFixed(2)}" cy="${(Math.sin(a) * 3.4).toFixed(2)}" r="2.8"/>`; }).join('')}<circle r="2" fill="#e6c17b"/></g>`;
        let inner = langs.length ? '' : `<text x="24" y="90" class="__s __soft">Nothing planted yet</text>`;
        langs.forEach((l, i) => {
            const y = 83 + i * 25;
            const k = l.pct >= .05 ? Math.max(1, Math.round((l.pct / max) * 12)) : 0;
            inner += `<text x="24" y="${y + 4}" class="__s" style="font-size:12.5px">${esc(truncate(l.name, 14))}</text>`;
            inner += `<line x1="134" x2="${134 + 12 * 16}" y1="${y + 6}" y2="${y + 6}" stroke="${G.edge}" stroke-width="2" stroke-linecap="round"/>`;
            for (let j = 0; j < k; j++)
                inner += `<use href="#__fl" x="${140 + j * 16}" y="${y}" fill="${['#b4a5d2','#d8ac96','#91b5c4','#c8a1b4','#e6c17b','#a5b894'][i]}" class="__grow" style="animation-delay:${(i * 0.1 + j * 0.03).toFixed(2)}s"/>`;
            inner += `<text x="${HALF - 24}" y="${y + 4}" text-anchor="end" class="__s __soft" style="font-size:10.5px">${l.pct.toFixed(1)}%</text>`;
        });
        const pp = paper(c, HALF, 236, 'Flower beds', inner);
        return card(HALF, 236, 'Top languages', { ...pp, defs });
    },
    activity(c) {
        const cal = gridDays(c);
        const defs = `<g id="__g0"><circle cx="6" cy="6" r="1.8" fill="#687582"/></g>` +
            `<g id="__g1"><path d="M6 10V6.5M6 7C4 7 3 5.5 3 4.5 5 4.5 6 5.5 6 7ZM6 7C8 7 9 5.5 9 4.5 7 4.5 6 5.5 6 7Z" stroke="${G.grass}" fill="${G.grassL}" stroke-width=".8"/></g>` +
            `<g id="__g2"><path d="M6 11V3.5" stroke="${G.grassD}" stroke-width="1.1"/><path d="M6 7C3 7 2 5 2 3.5 5 3.5 6 5 6 7ZM6 5.5C9 5.5 10 3.5 10 2 7 2 6 3.5 6 5.5Z" fill="${G.grass}"/></g>` +
            `<g id="__g3"><path d="M6 11V5" stroke="${G.grassD}" stroke-width="1.1"/><path d="M6 8.5C3.5 8.5 2.5 7 2.5 6 5 6 6 7 6 8.5Z" fill="${G.grass}"/>${flower(6, 4, 1.6, mix(c.accent, '#ffffff', 0.35))}</g>` +
            `<g id="__g4">${flower(6, 6, 2.5, c.accent)}</g>`;
        let inner = '';
        cal.forEach((d, i) => {
            inner += `<use href="#__g${d.level}" x="${26 + Math.floor(i / 7) * 15}" y="${62 + (i % 7) * 15}"/>`;
        });
        const line = c.p.calendar.length
            ? `${grouped(c.p.stats.contributions)} contributions this year`
            : 'the contribution garden needs a GitHub token to grow';
        inner += `<text x="28" y="196" class="__s" style="font-size:12.5px;fill:${G.soft}">${esc(line)}</text>`;
        const pp = paper(c, W, 222, 'Seasons, last twelve months', inner);
        return card(W, 222, 'Contribution activity', { ...pp, defs });
    },
    repo(c, r) {
        const maxS = Math.max(...c.p.repos.map((x) => x.stars), 1);
        const s = 0.25 + 0.75 * Math.sqrt(r.stars / maxS);
        let inner = `<g transform="translate(36 ${78}) scale(.62)">${tree(0, 0, s, rng(r.name), 0, Math.max(0,c.p.repos.findIndex(x=>x.name===r.name)), seasonFor(c.p.fetchedAt))}</g>`;
        inner += `<text x="64" y="44" class="__h" style="font-size:${fitSize(r.name, 18, 290, FR, 12)}px">${esc(truncate(r.name, 30))}</text>`;
        wrap(({ "averymoon.co": "Professional portfolio, research and writing.", "beyond-the-burn": "Interactive documentary on wildfire smoke and its far-reaching effects.", "themoonaswesawit": "A visual exploration of the Moon." })[r.name] || r.description || "Project in development.", 44, 2).forEach((l, i) => {
            inner += `<text x="64" y="${68 + i * 17}" class="__s __soft" style="font-size:12.5px">${esc(l)}</text>`;
        });
        let x = 64;
        inner += star(x, 112, 13, `fill="#e6c17b"`) + `<text x="${x + 18}" y="123" class="__s" style="font-size:11.5px">${compact(r.stars)}</text>`;
        x += 30 + compact(r.stars).length * 7;
        inner += fork(x, 111, 13, G.soft) + `<text x="${x + 18}" y="123" class="__s" style="font-size:11.5px">${compact(r.forks)}</text>`;
        x += 32 + compact(r.forks).length * 7;
        if (r.language)
            inner += `<path transform="translate(${x} 111)" d="M0 12C1 4 7 0 13 1 12 8 7 12 0 12Z" fill="${r.language.color}"/><text x="${x + 18}" y="123" class="__s" style="font-size:11.5px">${esc(r.language.name)}</text>`;
        return card(HALF, 146, r.name, paper(c, HALF, 146, '', inner));
    },
    stack(c) {
        const items = c.c.stack ?? [];
        const per = 8;
        const rows = Math.max(1, Math.ceil(items.length / per));
        const h = 66 + rows * 82;
        const r = rng(c.p.login + 'stones');
        let inner = '';
        items.forEach((s, i) => {
            const cx = 24 + 48 + (i % per) * 99;
            const cy = 92 + Math.floor(i / per) * 82;
            const icon = findIcon(s);
            inner += `<ellipse cx="${cx}" cy="${cy}" rx="${(30 + r.range(-3, 3)).toFixed(1)}" ry="${(22 + r.range(-2, 3)).toFixed(1)}" fill="#efe7d4" stroke="#d9cdb2" stroke-width="1.5" transform="rotate(${r.range(-8, 8).toFixed(1)} ${cx} ${cy})"/>`;
            inner += `<ellipse cx="${cx - 8}" cy="${cy - 9}" rx="10" ry="4" fill="#fff" opacity=".6"/>`;
            inner += icon ? iconPath(icon, cx - 10, cy - 10, 20, `fill="#3f6b3a"`) : `<text x="${cx}" y="${cy + 6}" text-anchor="middle" class="__h" style="font-size:18px">${esc(s.slice(0, 1).toUpperCase())}</text>`;
            inner += `<text x="${cx}" y="${cy + 40}" text-anchor="middle" class="__s" style="font-size:11px;fill:${G.soft}">${esc(truncate(stackTitle(s), 14))}</text>`;
        });
        return card(W, h, 'Tech stack', paper(c, W, h, 'Tools in the shed', inner));
    },
    social(c, s) {
        const icon = socialIcon(s.kind);
        const text = truncate(s.label, 28);
        const w = Math.round(44 + text.length * 12.5 * 0.53 + 20);
        return card(w, 36, s.kind, {
            fonts: ['sans400'],
            css: `.__t{${font('sans400', 12.5)};fill:#eee6d5}`,
            body: `<rect x="1" y="1" width="${w - 2}" height="34" rx="8" fill="#263247" stroke="#526475" stroke-width="1"/>` +
                `` +
                iconPath(icon, 15, 10, 16, 'fill="#eee6d5"') +
                `<text x="41" y="22.5" class="__t">${esc(text)}</text>`,
        });
    },
    footer(c) {
        const r = rng(c.p.login + 'meadow');
        const season=seasonFor(c.p.fetchedAt), palette=SEASONS[season];
        let fl = '';
        for (let i = 0; i < 34; i++) {
            const x = r.range(10, W - 10);
            const y = r.range(52, 62);
            fl += `<g class="__sway" style="animation-delay:-${r.range(0, 4).toFixed(1)}s"><line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${y.toFixed(1)}" y2="${(y + 12).toFixed(1)}" stroke="${G.grassD}" stroke-width="1.2"/>${seasonalFlower(+x.toFixed(1), +y.toFixed(1), 2.4, r.pick(palette.flowers),season,i)}</g>`;
        }
        const body = `<rect width="${W}" height="84" fill="url(#__sky)"/>` +
            `<path d="M0 58Q120 44 260 56T540 54T840 52V84H0Z" fill="${palette.grass}"/><path d="M0 66Q160 58 320 66T640 64T840 66V84H0Z" fill="${palette.edge}"/>` +
            fl +
            `<text x="${W / 2}" y="32" text-anchor="middle" class="__h" style="font-size:11px">tended daily by Readme Atelier · ${updatedLabel(c.p.fetchedAt)}</text>`;
        return card(W, 84, 'Footer', {
            fonts: ['fraunces400'],
            css: css(c.accent),
            radius: 20,
            defs: `<linearGradient id="__sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${G.sky1}"/><stop offset="1" stop-color="${G.sky2}"/></linearGradient>`,
            body,
        });
    },
};
function days(n) {
    return `${n} ${n === 1 ? 'day' : 'days'}`;
}
function flowerDot() {
    return '·';
}
