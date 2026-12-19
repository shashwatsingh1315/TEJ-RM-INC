
// Keep numbers in the data model. Format only the editable display.
function rupeeFields(){
  const fmt=n=>Number.isFinite(n)?n.toLocaleString('en-IN',{maximumFractionDigits:0}):''
  function read(text){
    const raw=String(text).replace(/^\s*₹?\s*/,'').replace(/,/g,'').trim()
    return /^\d+$/.test(raw)&&Number(raw)<=999999999999?Number(raw):NaN
  }
  document.addEventListener('input',event=>{
    const el=event.target
    if(!el.matches('input[data-inr]')||event.isComposing)return
    const value=el.value, caret=el.selectionStart??value.length
    const n=read(value)
    const invalid=(value!==''&&!Number.isFinite(n))||(el.required&&!(n>0))
    el.setCustomValidity(invalid?'Enter a valid amount in whole rupees.':'')
    if(invalid||!value)return
    const after=value.slice(caret).replace(/\D/g,'').length
    el.value=fmt(n)
    let i=el.value.length,count=0
    while(i>0&&count<after)if(/\d/.test(el.value[--i]))count++
    el.setSelectionRange(i,i)
  },true)
  document.addEventListener('keydown',ev=>{
    const el=ev.target
    if(!el.matches('input[data-inr]')||el.selectionStart!==el.selectionEnd)return
    const i=el.selectionStart
    if(ev.key==='Backspace'&&el.value[i-1]===',')el.setSelectionRange(i-1,i-1)
    if(ev.key==='Delete'&&el.value[i]===',')el.setSelectionRange(i+1,i+1)
  },true)
  return {fmt,read}
}

