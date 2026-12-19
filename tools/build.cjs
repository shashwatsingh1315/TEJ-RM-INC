const fs=require('node:fs'), read=n=>fs.readFileSync('src/'+n,'utf8')
// The downloaded plan carries the same design system as the workspace.
const design=['tokens','app','simulator','sim-breakdown','price','export'].map(n=>read(n+'.css')).join('\n')
const js='const designCSS='+JSON.stringify(design)+';\n'+['engine','rupees','explain','how','app','sim-breakdown','cards','simulator','settings','plan','init'].map(s=>read(s+'.js')).join('\n;\n')
const css=['tokens','app','simulator','settings','plan','price','sim-breakdown','how'].map(s=>read(s+'.css')).join('\n')
new Function(js)
if(/<\/script[\s>]/i.test(js)) throw Error('unsafe script terminator')
fs.writeFileSync('index.html',read('shell.html').replace('/*STYLE*/',()=>css).replace('/*SCRIPT*/',()=>js))
