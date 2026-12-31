const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
// 4 scroll reveals, staggered via --i
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.16});
document.querySelectorAll('.reveal').forEach((el,i)=>{el.style.setProperty('--i',i%3);io.observe(el)});
// 3 parallax, rAF-throttled, gentle on mobile
if(!reduced){let tick=false;addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{document.querySelectorAll('[data-parallax]').forEach(el=>{const r=el.parentElement.getBoundingClientRect();el.style.transform=`translateY(${r.top*-0.08}px)`});tick=false})},{passive:true})}
// 5 cursor tilt, fine pointer only
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reduced){document.querySelectorAll('.tilt').forEach(card=>{card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(800px) rotateX(${-y*6}deg) rotateY(${x*6}deg) translateY(-4px)`});card.addEventListener('pointerleave',()=>card.style.transform='')})}
// 6 showcase progress
const rail=document.querySelector('.showcase'),bar=document.querySelector('.progress i');
if(rail&&bar)rail.addEventListener('scroll',()=>{const max=rail.scrollWidth-rail.clientWidth;bar.style.width=(25+(max?rail.scrollLeft/max*75:0))+'%'},{passive:true});
// 2 page transition for internal links only, WhatsApp untouched
document.querySelectorAll('a[href^="/"]').forEach(a=>a.addEventListener('click',e=>{if(reduced)return;e.preventDefault();document.querySelector('.page-wipe')?.classList.add('go');setTimeout(()=>location.href=a.href,560)}));
// Google reviews: one dot per review, dots follow the swipe, tap a dot to jump to that review
(()=>{const row=document.querySelector('.review-grid'),dots=document.querySelector('.dots');if(!row||!dots)return;
const cards=[...row.children],at=i=>Math.min(cards[i].offsetLeft-cards[0].offsetLeft,row.scrollWidth-row.clientWidth);
const btns=cards.map((c,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`Show review ${i+1} of ${cards.length}`);b.addEventListener('click',()=>row.scrollTo({left:at(i),behavior:reduced?'auto':'smooth'}));dots.append(b);return b});
const mark=()=>{let n=0;cards.forEach((c,i)=>{if(Math.abs(at(i)-row.scrollLeft)<Math.abs(at(n)-row.scrollLeft))n=i});btns.forEach((b,i)=>i===n?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))};
row.addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);mark()})();
