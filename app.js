const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const topics = ['Лендинги','Вебзастосунки','Інтернет-магазини','Чат-боти','Автоматизація','ШІ-інтеграції'];
$('.track').innerHTML = ('<div class="set">'+topics.map(t=>'<svg><use href="#star"/></svg><span>'+t+'</span>').join('')+'</div>').repeat(3);
const menu = $('.menu');
function setMenu(open) {
  $('#nav').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.addEventListener('click',()=>setMenu(!$('#nav').classList.contains('open')));
document.addEventListener('click',e=>{if(!menu.contains(e.target)) setMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#nav').classList.contains('open')) {setMenu(false);menu.focus()}
});
const form = $('#request');
const projectModal = $('#case');
const receipt = $('#done');
const cases = [
  {title:'Тиша',service:'Сайт або лендинг',desc:'Сторінка будинку в Карпатах. Гості переглядають фото й умови проживання та ще до заявки бачать вартість відпочинку. Спробуйте змінити кількість ночей.',unit:'Кількість ночей',price:3200},
  {title:'KAVA!',service:'Інтернет-магазин',desc:'Магазин для локальної обсмажувальні. Покупець обирає сорт, помел та кількість пачок. Кошик одразу показує, скільки коштуватиме замовлення.',unit:'Пачки по 250 г',price:420},
  {title:'Лад',service:'Вебзастосунок',desc:'Календар консультацій із самостійним записом. Клієнти бачать лише вільні години, а фахівець отримує готовий розклад на день. Оберіть час для прикладу.'}
];
function tryCase(item){
  const demo = $('#try');
  if (item.price) {
    let qty=1;
    demo.innerHTML='<span>'+item.unit+'</span><span class="step"><button aria-label="Зменшити">−</button><b></b><button aria-label="Збільшити">+</button></span><output aria-live="polite"></output>';
    const [minus,plus] = all('.step button');
    function update(){
      $('.step b').textContent=qty;
      $('#try output').textContent='Разом '+(qty*item.price).toLocaleString('uk-UA')+' грн';
      minus.disabled=qty<=1;
      plus.disabled=qty>=30;
    }
    minus.onclick=()=>{qty--;update()};
    plus.onclick=()=>{qty++;update()};
    update();
  } else {
    demo.innerHTML='<span class="times"><button>09:00</button><button>11:30</button><button>16:00</button></span><output aria-live="polite">Оберіть вільну годину</output>';
    all('.times button').forEach(btn=>{
      btn.setAttribute('aria-pressed','false');
      btn.onclick=()=>{
        all('.times button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
        $('#try output').textContent='Час консультації — '+btn.textContent;
      };
    });
  }
}
all('.project').forEach(button=>button.onclick=()=>{
  const item=cases[button.dataset.case];
  $('#case-image').replaceChildren(button.querySelector('.cover').cloneNode(true));
  $('#case-title').textContent=item.title;
  $('#case-text').textContent=item.desc;
  $('#similar').dataset.service=item.service;
  tryCase(item);
  projectModal.showModal();
  projectModal.scrollTop=0;
});
all('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{
    const r=d.getBoundingClientRect();
    if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
  });
});
all('a[href="#contact"]').forEach(link=>link.addEventListener('click',()=>{
  if(link.dataset.service)form.elements.service.value=link.dataset.service;
  if(projectModal.open)projectModal.close();
}));
const fields=['client','contact','brief'].map(n=>form.elements[n]);
function check(field) {
  const value=field.value.trim();
  let msg='';
  if(field.name==='client' && !value)msg='Введіть ваше ім’я.';
  if(field.name==='contact' && !/^(@[a-zA-Z][a-zA-Z0-9_]{4,31}|[^\s@]+@[^\s@]+\.[^\s@]{2,})$/.test(value))msg='Вкажіть email або Telegram у форматі @username.';
  if(field.name==='brief' && !value)msg='Розкажіть кількома словами про вашу ідею.';
  const hint=field.nextElementSibling;
  hint.id='error-'+field.name;
  hint.textContent=msg;
  field.setAttribute('aria-describedby',hint.id);
  if(msg)field.setAttribute('aria-invalid','true');
  else field.removeAttribute('aria-invalid');
  return !msg;
}
fields.forEach(field=>field.addEventListener('input',()=>{if(field.hasAttribute('aria-invalid'))check(field)}));
form.addEventListener('submit',e=>{
  e.preventDefault();
  const errors=fields.filter(f=>!check(f));
  if(errors.length){errors[0].focus();return}
  const [name,contact,brief]=fields.map(f=>f.value.trim());
  $('.receipt').textContent=[name,contact,'',form.elements.service.value,brief].join('\n');
  receipt.showModal();
  receipt.scrollTop=0;
});
$('#edit').onclick=()=>{receipt.close();fields[0].focus()};
$('#save').onclick=()=>{
  const file=new Blob(['\ufeffЗаявка на проєкт\n\n'+$('.receipt').textContent],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(file);
  a.download='zaiavka.txt';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),15000);
};
