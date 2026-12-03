(() => {
 const root=document.documentElement;
 const themeColor=document.querySelector('meta[name="theme-color"]');
 const preferenceKey='soccerstar-theme';
 const url=new URL(window.location.href);
 const requested=url.searchParams.get('theme');
 let preferred;
 try { preferred=localStorage.getItem(preferenceKey); } catch {}
 let mode=requested==='light'||requested==='dark'?requested:preferred==='light'?'light':'dark';

 function applyTheme(){
  root.dataset.theme=mode;
  themeColor.content=mode==='light'?'#e7eee1':'#101411';
  const toggle=document.querySelector('#theme-toggle');
  if(toggle){
   const label=mode==='light'?'Switch to Dark Mode':'Switch to Light Mode';
   toggle.setAttribute('aria-label',label);
   toggle.title=label;
  }
  const themeSelect=document.querySelector('#settings-theme');
  if(themeSelect)themeSelect.value=mode==='light'?'Light':'Dark';
 }
 function setTheme(nextMode){
  mode=nextMode;
  applyTheme();
  try { localStorage.setItem(preferenceKey,mode); } catch {}
  const next=new URL(window.location.href);
  next.searchParams.set('theme',mode);
  window.history.replaceState(window.history.state,'',next);
 }
 applyTheme();
 document.addEventListener('DOMContentLoaded',()=>{
  applyTheme();
  document.querySelector('#theme-toggle').addEventListener('click',()=>setTheme(mode==='light'?'dark':'light'));
 });
 document.addEventListener('change',event=>{
  if(event.target.id==='settings-theme')setTheme(event.target.value==='Light'?'light':'dark');
 });
})();
