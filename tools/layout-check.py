"""macOS WebKit smoke checks for local HTML without any network service."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json,subprocess
root=Path(__file__).resolve().parent.parent
with TemporaryDirectory() as tmp:
 exe=tmp+'/webview'
 subprocess.run(['clang','-w','-framework','WebKit','-framework','AppKit','-framework','Foundation','-o',exe,str(root/'tools/render.m')],check=True)
 def run(file,w,js,media=False):
  cmd=[exe,str(w),'1030',str(root/file),tmp+'/view.png',js]+(['print'] if media else [])
  proc=subprocess.run(cmd,capture_output=True,text=True,check=True)
  report=json.loads(proc.stderr.splitlines()[-1].split('] ',1)[1])
  assert report[0]==[] and report[1]==report[3],report
  result=proc.stderr.split('] js ')[-1].splitlines()[0]
  return json.loads(result)
 for w in [375,768,1024,1440]:
  result=run('index.html',w,'''JSON.stringify(["overview","simulator","settings","people","plan"].map(n=>{App.navigate(n);document.querySelectorAll("details").forEach(d=>d.open=true);return [n,document.body.scrollWidth,document.querySelector("h1").textContent,document.querySelector("#root").innerText.length]}))''')
  print(w,result)
  assert all(s[1]==w and s[3]>100 for s in result)
  person=run('index.html',w,'''(()=>{
    App.navigate('people')
    document.querySelector('#heading [data-act=edit]').click()
    const manager=document.querySelector('#person-form [name=manager]')
    manager.value='natwar'
    manager.dispatchEvent(new Event('change',{bubbles:true}))
    document.querySelectorAll('[data-impact]').forEach(d=>d.open=true)
    const addWidth=document.body.scrollWidth
    const preview=document.querySelector('[data-impact=review]').innerText.includes('105.6%')
    document.querySelector('[data-act=cancel-person]').click()
    App.edit('natwar')
    document.querySelectorAll('[data-impact]').forEach(d=>d.open=true)
    return JSON.stringify([addWidth,preview,document.body.scrollWidth,document.querySelector('h1').textContent])
  })()''')
  assert person==[w,True,w,'Edit person'],person
  test=run('index.html',w,'''App.navigate("simulator");document.querySelector("[data-add-seller]").click();JSON.stringify([document.body.scrollWidth,document.querySelector("[data-sim-output]").innerText.includes("11,437"),document.querySelector("[data-sim-output]").innerText.includes("2,866")])''')
  assert test==[w,True,True],test
  emp=run('output/Example-employee-plan.html',w,'''(()=>{for(const [key,n] of Object.entries({"p-basic":1500000,"p-advanced":600000,"t-basic":3000000,"t-advanced":1200000})){const el=document.getElementById(key); el.value=n;el.dispatchEvent(new Event("input",{bubbles:true}))}return JSON.stringify(document.getElementById("total").textContent)})()''')
  assert emp=='₹12,857',emp
 simheight=run('index.html',710,'App.navigate("simulator");document.querySelector("[data-add-seller]").click();window.dispatchEvent(new Event("beforeprint"));document.body.scrollHeight',True)
 assert simheight<1030,simheight
 print('Simulator print height with one test junior:',simheight)
 height=run('output/Example-employee-plan.html',700,'window.dispatchEvent(new Event("beforeprint"));document.body.scrollHeight',True)
 # One A4 page that really carries the rates, example and terms.
 assert 500<height<1030,height
 print('WebKit passed. Print style sample content height at 700px:',height)
