const CARS=[{id:'eco',name:'Economy',seats:4,base:5,km:1.1},{id:'sedan',name:'Sedan',seats:4,base:8,km:1.4},{id:'suv',name:'SUV',seats:5,base:10,km:1.8},{id:'van',name:'Van',seats:7,base:15,km:2.2}];
const f=document.getElementById('f'),$=id=>document.getElementById(id),el=f.elements;
$('cars').innerHTML=CARS.map((c,i)=>`<label class="car"><input type="radio" name="car" value="${c.id}" ${i?'':'checked'}> <b>${c.name}</b><br>${c.seats} seats, €${c.base} + €${c.km}/km</label>`).join('');
const load=()=>{try{return JSON.parse(localStorage.getItem('trips'))||[]}catch{return[]}};
const save=t=>localStorage.setItem('trips',JSON.stringify(t));
function price(){
  const pax=+el.pax.value;
  el.car.forEach(r=>{const small=CARS.find(c=>c.id===r.value).seats<pax;r.disabled=small;r.closest('label').classList.toggle('off',small)});
  let c=CARS.find(c=>c.id===el.car.value&&c.seats>=pax);
  if(!c){c=CARS.find(c=>c.seats>=pax);if(c)el.car.value=c.id}
  if(!c)return 0;
  let p=c.base+c.km*(+el.km.value||0);
  const h=new Date(el.when.value).getHours();
  if(h>=22||h<6)p*=1.2;
  if(el.ret.checked)p*=1.8;
  p+=(el.child.checked?8:0)+(el.meet.checked?12:0);
  if(el.promo.value.trim().toUpperCase()==='SAVE10')p*=.9;
  return p;
}
function update(){const p=price();$('total').textContent=p?`Estimated fare €${p.toFixed(2)}`:'No car fits that group'}
function render(){
  const list=$('list');list.textContent='';
  const trips=load();
  if(!trips.length)list.textContent='No bookings yet. Fill in the form above to make one.';
  trips.forEach(t=>{
    const li=document.createElement('li'),b=document.createElement('button');
    li.textContent=`${t.ref}: ${t.from} to ${t.to}, ${t.when.replace('T',' ')}, ${t.car}, €${t.total} `;
    b.textContent='Cancel booking';
    b.onclick=()=>{save(load().filter(x=>x.ref!==t.ref));render()};
    li.append(b);list.append(li);
  });
}
f.oninput=update;
f.onsubmit=e=>{
  e.preventDefault();
  const p=price(),d=Object.fromEntries(new FormData(f));
  if(!p){$('msg').textContent='Reduce the number of passengers to 7 or fewer.';return}
  if(new Date(d.when)<new Date()){$('msg').textContent='Choose a date and time in the future.';return}
  const ref='RR'+Date.now().toString(36).toUpperCase();
  save([{...d,ref,total:p.toFixed(2)},...load()]);
  $('msg').textContent=`Booking confirmed. Reference ${ref}`;
  render();
};
update();render();
