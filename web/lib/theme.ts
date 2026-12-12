// Marks repeat visits before paint so the intro never flashes (see Preloader).
export const introScript = `try{if(sessionStorage.getItem("ender-intro")==="1")document.documentElement.dataset.intro="seen"}catch(e){}`;
