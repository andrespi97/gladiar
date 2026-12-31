// La ventana de la web (src/components/Projects.astro) maneja cada demo con dos funciones:
//   window.demoPlay()   la pone en marcha sola (la llama el botón de play)
//   window.demoReset()  la deja como al principio (la define cada demo)
window.demoPlay = () => {
  const click = (sel) => document.querySelector(sel)?.click();
  switch (document.body.dataset.project) {
    case 'charlador': return click('#cv-cta');
    case 'escaner': return click('[data-act="demo"]');
    case 'asistente': return click('#sa-tour');
    case 'anuncios': click('[data-nav="chat"]'); return click('[data-starter="cut"]');
  }
};
