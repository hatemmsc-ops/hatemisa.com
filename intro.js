// The greeting plays once per browser session, and never for people who prefer less motion
(()=>{let seen=false;try{seen=sessionStorage.getItem('hello');sessionStorage.setItem('hello',1)}catch(e){}
if(!seen&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.classList.add('greet')})();
