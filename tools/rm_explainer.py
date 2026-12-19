"""Render the single-page RM incentive guide on macOS using ReportLab."""
from pathlib import Path
import re
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'output'/'pdf'
OUT.mkdir(parents=True,exist_ok=True)
for name,index in [('Body',5),('Demi',2),('Bold',0)]:
    fm.registerFont(TTFont(name,'/System/Library/Fonts/Avenir Next.ttc',subfontIndex=index))
for name,file in [('Serif','Georgia'),('Heavy','Georgia Bold')]:
    fm.registerFont(TTFont(name,'/System/Library/Fonts/Supplemental/'+file+'.ttf'))
W,H=A4
L=30
R=W-L
B=R-L
ink='#142E32'
muted='#405D60'
teal='#08675A'
deep='#064A41'
green='#0A8877'
pale='#E5F6F0'
mint='#B7F2DA'
gold='#8C530F'
ochre='#F2BD5E'
cream='#FFF3DE'
white='#FFFFFF'
line='#CFDFDC'
grey='#F1F5F5'
def rect(x,y,w,h,col,r=0):
    c.setFillColor(HexColor(col))
    c.roundRect(x,H-y-h,w,h,r,stroke=0,fill=1)
def ln(x,y,x2,y2,col=line,stroke=.8):
    c.setLineWidth(stroke);c.setStrokeColor(HexColor(col));c.line(x,H-y,x2,H-y2)
def circle(x,y,r,col):
    c.setFillColor(HexColor(col));c.circle(x,H-y,r,stroke=0,fill=1)
def pieces(s,font):
    for part in re.split('(₹)',s):
        if part:
            yield part,('Heavy' if font in ['Bold','Heavy'] else 'Serif') if part=='₹' else font
def width(s,z,font):
    return sum(fm.stringWidth(t,f,z) for t,f in pieces(s,font))
def txt(x,y,s,z=12,font='Body',col=ink,align='left',limit=None):
    w=width(s,z,font)
    if limit and w>limit+.1:raise ValueError(('Wide',int(w),limit,s))
    if align=='right':x-=w
    if align=='center':x-=w/2
    if x<L-1 or x+w>R+1:raise ValueError(('Margin',round(x),round(x+w),s))
    c.setFillColor(HexColor(col))
    run=c.beginText(x,H-y)
    for t,f in pieces(s,font):
        run.setFont(f,z);run.textOut(t)
    c.drawText(run)
def para(y,s,x=L,w=B,z=12.6,lead=17.6,col=ink,font='Body',maxlines=0):
    lines=[]
    for par in s.split('\n'):
        row=''
        for word in par.split():
            test=(row+' '+word).strip()
            if width(test,z,font)>w and row:
                lines.append(row);row=word
            else:row=test
        lines.append(row)
    if maxlines and len(lines)>maxlines:raise ValueError(('Long',y,len(lines),maxlines,lines))
    for i,t in enumerate(lines):txt(x,y+i*lead,t,z,font,col)
    return y+len(lines)*lead
def start(name,title):
    global c
    c=Canvas(str(OUT/(name+'.pdf')),pagesize=A4,pageCompression=1)
    c.setTitle(title);c.setAuthor('RM sales team')
mid=W/2
def center(x,y,t,z=12,f='Demi',col=ink,lim=None):
    txt(x,y,t,z,f,col,'center',lim)
def poly(pts,col):
    p=c.beginPath();p.moveTo(pts[0][0],H-pts[0][1])
    for x,y in pts[1:]:p.lineTo(x,H-y)
    p.close();c.setFillColor(HexColor(col));c.drawPath(p,fill=1,stroke=0)

light='#F0F6F4'
slate='#163739'
red='#9C402C'
sand='#FFF3DE'
honey='#F4BE60'
def heading(n,x,y,s,sz=15):
    circle(x+9,y-5,9,deep)
    center(x+9,y-1.8,str(n),9.2,'Bold',white)
    txt(x+24,y,s,sz,'Bold',deep)
def bullet(x,y,s,w,z=10.35,lead=13.5,lines=1,col=ink):
    circle(x+2.5,y-3.5,1.85,green)
    para(y,s,x+11,w-11,z,lead,col,'Body',lines)
def pin(x,y,s,col):
    poly([(x-5*s,y+3*s),(x+5*s,y+3*s),(x,y+11*s)],col)
    circle(x,y,6*s,col);circle(x,y,2.45*s,white)
def territory(x,y):
    def P(xy):return [(x+a,y+b) for a,b in xy]
    # A folded map with a route from one town to a larger territory.
    poly(P([(0,30),(36,15),(41,68),(4,83)]),'#C8E8DD')
    poly(P([(36,15),(77,27),(82,81),(41,68)]),'#E5F6EE')
    poly(P([(77,27),(115,11),(121,66),(82,81)]),'#BEE4D8')
    for pts in [[(1,43),(37,30),(79,43),(116,26)],[(3,69),(40,55),(82,67),(119,52)],[(9,26),(31,72)],[(55,21),(65,75)],[(89,22),(104,72)]]:
        for a,b in zip(P(pts),P(pts[1:])):ln(*a,*b,white,1.45)
    c.setDash([2.2,3.5],0)
    c.setStrokeColor(HexColor(teal));c.setLineWidth(1.8)
    c.bezier(x+18,H-y-55,x+41,H-y-83,x+32,H-y-13,x+58,H-y-45)
    c.bezier(x+58,H-y-45,x+85,H-y-79,x+85,H-y-53,x+101,H-y-35)
    c.setDash()
    for a,b,s,col in [(18,55,.95,teal),(58,45,1.22,green),(101,35,1.72,'#D58613')]:
        circle(x+a,y+b,2.1,col);pin(x+a,y+b-11*s,s,col)
def steps(x,y):
    txt(x,y,'Bonus rate',8.5,'Demi',muted)
    base=y+52
    ln(x,base,x+92,base,line)
    for i,h in enumerate([12,24,39]):
        a=x+i*31
        rect(a,base-h,29,h,pale)
        ln(a,base-h,a+31,base-h,green,2.4)
        ln(a,base-h*(2/3),a+31,base-h*(2/3),'#BB7213',2.4)
        if i:
            prev=[12,24][i-1]
            ln(a,base-prev,a,base-h,green,2.4)
            ln(a,base-prev*(2/3),a,base-h*(2/3),'#BB7213',2.4)
    ln(x+93,base-39,x+100,base-39,green,2.4)
    ln(x+93,base-26,x+100,base-26,'#BB7213',2.4)
    txt(x+106,base-36,'High margin',9.15,'Bold',teal)
    txt(x+106,base-23,'Base level',9.15,'Bold',gold)
    txt(x,base+12,'Higher collection slabs',8.6,'Demi',muted)
    ln(x+98,base+9,x+149,base+9,muted)
    poly([(x+148,base+6.5),(x+154,base+9),(x+148,base+11.5)],muted)
def person(x,y,r,col):
    circle(x,y,r,col)
    circle(x,y-r*.26,r*.275,white)
    c.setFillColor(HexColor(white))
    c.wedge(x-r*.55,H-y-r*1,x+r*.55,H-y,0,180,stroke=0,fill=1)
def team(x,y):
    ln(x,y+10,x,y+21,green,1.45)
    ln(x-35,y+21,x+35,y+21,green,1.45)
    for dx in [-35,0,35]:
        ln(x+dx,y+21,x+dx,y+32,green,1.45)
        person(x+dx,y+38,9,green)
    person(x,y,12,deep)
def scale(x,y,w,labels):
    unit=w/len(labels)
    for i,(title,subtitle,color,bg) in enumerate(labels):
        a=x+unit*i
        rect(a,y,unit-3,38,bg,3)
        rect(a,y,unit-3,2.5,color,1)
        center(a+(unit-3)/2,y+16,title,8.45,'Demi',ink,unit-6)
        center(a+(unit-3)/2,y+30,subtitle,9.2,'Bold',color,unit-5)
def icon(x,y,k):
    def path(*pts):
        for a,b in zip(pts,pts[1:]):ln(x+a[0],y+a[1],x+b[0],y+b[1],teal,1.35)
    if k==0:
        path((-9,-7),(0,-7),(8,1),(1,8),(-9,-2),(-9,-7))
        circle(x-4.5,y-3.7,1.5,teal)
    elif k==1:
        path((-11,4),(-11,-6),(1,-6),(1,4),(-11,4))
        path((1,-3),(6,-3),(10,1),(10,4),(1,4))
        for dx in [-6,6]:
            circle(x+dx,y+4.5,2.7,teal);circle(x+dx,y+4.5,1,white)
    else:
        path((-8,-1),(-8,7),(8,7),(8,-1),(-8,-1),(-8,-4),(8,-4),(8,-1))
        path((0,7),(0,-4),(-5,-6),(-4,-9),(-2,-8),(0,-4),(2,-8),(4,-9),(5,-6),(0,-4))

start('RM-incentive-policy','How your RM incentive works')
c.setLineCap(1);c.setLineJoin(1)
# Partnership and budget
txt(L,26,'RM   /   INCENTIVE PLAN',9.3,'Bold',teal)
ln(L+123,23,L+146,23,ochre,1.8)
txt(L+155,26,'FOR DISCUSSION',8.8,'Demi',muted)
txt(L,55,'Grow your market. Grow your earnings.',18.9,'Heavy',ink,limit=410)
para(74,'We look for partners who can grow from leading a city to leading a region. Direct sales let us reward you and the contractors who use our products.',L,398,10.8,13.7,ink,'Body',2)
territory(R-124,5)
rect(L,101,B,87,deep,10)
center(L+52,146,'8%',34,'Heavy',mint)
center(L+52,164,'OF SALES',9,'Bold',white)
ln(L+102,114,L+102,175,'#427B70',.75)
px=L+117
txt(px,122,'Our budget for the whole RM team is about 8% of sales.',12.25,'Bold',white,limit=B-128)
txt(px,139,'Your fixed pay + your bonus + your team’s pay and bonuses + travel and daily allowances',9.65,'Demi',mint,limit=B-128)
para(159,'For six months you receive fixed pay with a lower target. Team costs can reach 10% to 12% of sales as you build your market. Bonuses start in month 7.',px,B-127,10.25,13.6,white,'Body',2)

# Progressive rates
heading(1,L,213,'Grow your collections')
bullet(L,231,'Only payments received count. Higher slabs pay higher rates.',345)
bullet(L,245,'Your plan sets how much must come from high margin products.',345)
bullet(L,259,'High margin products pay more. Add each slab’s bonus.',345)
txt(L,276,'Slab bonus = (base level collections × slab rate)',10.45,'Bold',teal,limit=343)
txt(L+66,288,'+ (high margin collections × higher rate)',10.45,'Bold',teal,limit=283)
steps(R-166,215)
ln(L,296,R,296)

# Net pricing example with three levers
heading(2,L,319,'Make every bag count')
txt(R,318,'MSP   /   MINIMUM SELLING PRICE',9.2,'Bold',teal,'right')
para(338,'We set each product’s MSP to cover manufacturing and other costs. Spend less than the budget for freight or contractor points and you gain the difference. Discounts and extra spending reduce it.',L,B,10.35,13.5,ink,'Body',2)
y=365
rect(L,y,B,88,light,8)
cw=B/4
rect(L+3*cw,y,cw,88,deep,8)
for i,(title,action,value) in enumerate([
    ('Price above MSP','You negotiate a higher price.','₹5'),
    ('Freight saved','The buyer pays freight.','₹8'),
    ('Extra points','You offer extra rewards.','₹3'),
    ('Net gain per bag','All three changes combined','₹10')]):
    x=L+(i+.5)*cw
    if i!=3:icon(x,y+15,i)
    else:center(x,y+18,'EXAMPLE',8.5,'Bold',mint)
    center(x,y+35,title,10.65,'Bold',white if i==3 else deep,cw-6)
    center(x,y+49,action,8.7,'Body',mint if i==3 else muted,cw-6)
    center(x,y+75,value,17,'Bold',mint if i==3 else red if i==2 else deep)
for i,s in enumerate(['+','−','='],1):
    x=L+cw*i
    circle(x,y+69,8,white);center(x,y+73.5,s,15,'Bold',teal)
txt(L,472,'₹10 per bag × 10,000 bags = ₹1,00,000 in extra margin',12.1,'Bold',deep)
bullet(L,489,'Extra bonus = monthly net gain × your agreed share. A monthly shortfall reduces your bonus.',B,10.35)
ln(L,502,R,502)

# Credit quality
gap=24
half=(B-gap)/2
right=mid+gap/2
ln(mid,516,mid,631)
heading(3,L,526,'Prevent bad debts',14.3)
heading(4,right,526,'Collect on time',14.3)
bullet(L,547,'Bad debts (NPAs) cost us money to recover.',half,9.95)
bullet(L,563,'Stay below the allowance to share the savings.',half,9.95)
bullet(right,547,'Getting paid on time cuts financing costs.',half,9.95)
bullet(right,563,'PDCR tracks the share paid by the agreed date.',half,9.95)
txt(L,585,'Savings = bad debt allowance − bad debts',10.1,'Bold',teal,limit=half)
txt(right,585,'PDCR = amount paid on time ÷ amount due × 100',10.1,'Bold',teal,limit=half)
scale(L,595,half+3,[('Below allowance','Extra bonus',teal,pale),('Within range','Regular bonus',gold,sand),('Above limit','Bonus cut',red,'#FCEDE8')])
scale(right,595,half+3,[('Below target','Regular rate',muted,grey),('At or above target','Enhanced rate',teal,pale)])
ln(L,647,R,647)

heading(5,L,672,'Earn by mentoring your team')
bullet(L,691,'We combine your direct reports’ targets and collections. Yours stay separate.',406,10.25)
bullet(L,706,'You can earn this bonus even if you miss your own target.',406,10.25)
txt(L,726,'Mentorship bonus = combined team slab bonus × your share',11,'Bold',teal,limit=420)
team(R-60,676)

rect(L,740,B,46,deep,8)
for dx,t,b in [(54,'Total','earnings'),(142,'Fixed','pay'),(241,'Personal bonus','at your PDCR rate'),(360,'Margin and bad','debt adjustments'),(478,'Mentorship','bonus')]:
    center(L+dx,761,t,11,'Bold',mint if dx==54 else white)
    center(L+dx,774,b,10.4,'Demi',mint if dx==54 else white)
for dx,t in [(98,'='),(182,'+'),(300,'±'),(420,'+')]:center(L+dx,769,t,16,'Bold',ochre)
para(804,'As you meet targets consistently, your fixed pay and target grow. We’ll add products and technology to help you expand, and show your bonus breakdown in Adhikaar.',L,B,10.15,13,muted,'Demi',2)
c.showPage()
c.save()

