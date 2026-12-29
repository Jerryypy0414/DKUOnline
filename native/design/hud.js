/* Journal v1. Keep a single set of native controls for the lifetime of the session. */
function journalOverlay(canvas,send,clear) {
  const root=document.createElement('section'), dock=document.createElement('div');
  root.id='fieldbook';
  root.hidden=true;
  root.setAttribute('aria-label','DKU Online');
  root.append(dock);
  document.body.append(root);
  let last=-1,started=0,labels=null;
  // The native build fills this palette from the local SVGs.
  const colouredIcons={"sun":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2264%22%20height%3D%2264%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22M2%2016H22M6%2016A6%206%200%200%201%2018%2016M12%203V6M3%207L5%209M21%207L19%209M5%2020Q9%2018%2012%2020T20%2020%22%20fill%3D%22none%22%20stroke%3D%22%23ff5f08%22%20stroke-width%3D%221.55%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E","map":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2264%22%20height%3D%2264%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22M2%206L9%203L15%206L22%203V18L15%2021L9%2018L2%2021ZM9%203V18M15%206V21%22%20fill%3D%22none%22%20stroke%3D%22%231c6e6b%22%20stroke-width%3D%221.55%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E","book":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2264%22%20height%3D%2264%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22M12%206Q6%202%202%204V19Q6%2017%2012%2021Q18%2017%2022%2019V4Q17%202%2012%206V21M16%204V12L18%2010L20%2011V4%22%20fill%3D%22none%22%20stroke%3D%22%232850a6%22%20stroke-width%3D%221.55%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E","leaf":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2264%22%20height%3D%2264%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22M4%2020Q10%2010%2018%207M6%2017C1%204%2013%206%2021%202C21%2016%2015%2021%206%2017M12%2012L12%209M10%2014L15%2014%22%20fill%3D%22none%22%20stroke%3D%22%231c6e6b%22%20stroke-width%3D%221.55%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E","orbit":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2264%22%20height%3D%2264%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22M4%2013C-3%2022%2022%2017%2022%209Q22%206%2018%207M19%2012A7%207%200%201%201%205%2012A7%207%200%201%201%2019%2012M18%203H21M19.5%201.5V4.5%22%20fill%3D%22none%22%20stroke%3D%22%23ff3b72%22%20stroke-width%3D%221.55%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E","bell":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2264%22%20height%3D%2264%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22M3%2017Q6%2015%206%2010A6%206%200%200%201%2018%2010Q18%2015%2021%2017ZM10%2020Q12%2023%2014%2020M12%202V4%22%20fill%3D%22none%22%20stroke%3D%22%23040b10%22%20stroke-width%3D%221.55%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E","hand":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2264%22%20height%3D%2264%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22M4%2014Q1%2010%205%2011L8%2013V4Q10%201%2011%204V10L13%207L16%209L18%208L21%2011L19%2020Q14%2023%209%2020Z%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.55%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E"};
  const buttons=JournalActions.slice(0,8).map(({id,key,icon})=>{
    const b=document.createElement('button'),image=document.createElement('img'),caption=document.createElement('span');
    image.alt='';
    const symbol=id===7?'bell':icon;
    if(Object.hasOwn(colouredIcons,symbol)){
      image.src=colouredIcons[symbol];image.dataset.ink='';
    }else image.src='design/'+symbol+'.svg';
    b.append(image,caption);
    b.dataset.action=key;
    b.onclick=()=>{
      canvas.focus({preventScroll:true});
      clear();
      send('journal '+id);
    };
    (id<=5?dock:root).append(b);
    return b;
  });
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  function update(flags) {
    if(!(flags&16))started=0;
    else if(!started)started=performance.now();
    const compact=started&&performance.now()-started>=2000?64:0;
    const locale=window.CampusLocale;
    // Starting a stride does not change any caption. Keep focus and
    // glyph runs intact through motion, interaction and compact mode.
    const next=((flags&~16)|compact)+':'+locale?.state?.lang;
    if(next===last)return;
    last=next;
    root.hidden=!(flags&1);
    root.classList.toggle('compact',!!compact);
    root.classList.toggle('quiet',!!(flags&32)||mq.matches);
    root.toggleAttribute('data-wj-night',!!(flags&2));
    buttons[7].hidden=!(flags&4);
    const lang=flags&8?'en':'zh';
    const language=locale?.state?.lang||lang;
    const key=language+':'+lang;
    if(labels===key)return;
    labels=key;
    root.lang=language;
    buttons.forEach((b,i)=>{
      const label=locale?.text?.(JournalActions[i][lang])??JournalActions[i][lang];
      b.lastChild.textContent=label;
      b.setAttribute('aria-label',label);
      b.title=label+(i===1?' · Tab':i===7?' · Q':'');
    });
  }
  root.addEventListener('keydown',e=>{
    if(['Escape','F6'].includes(e.key)){
      e.preventDefault();
      canvas.focus();
    }
    if(['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();
      const active=buttons.filter(b=>!b.hidden);
      active[(active.indexOf(e.target)+(e.key==='ArrowRight'?1:-1)+active.length)%active.length].focus();
    }
    e.stopPropagation();
  });
  root.addEventListener('keyup',e=>e.stopPropagation());
  root.addEventListener('focusin',clear);
  return {update,focus(){if(root.hidden)return false;buttons[0].focus();return true;}};
}
