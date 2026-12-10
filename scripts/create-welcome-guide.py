"""Build the fixed, source-linked Mamãe Zen welcome PDF (no child data)."""
from pathlib import Path
import subprocess, sys
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle

OUT = Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/mamae-guide/guia-visual-mamae-zen.pdf')
OUT.parent.mkdir(parents=True,exist_ok=True)
for name, family in [('Regular','DejaVu Sans'),('Bold','DejaVu Sans:bold')]:
    pdfmetrics.registerFont(TTFont(name,subprocess.check_output(['fc-match','-f','%{file}',family],text=True).strip()))
W,H=420,595
PINK='#E6007E'; INK='#15151B'; MUTED='#60606E'; SOFT='#FFF0F7'; LINE='#E9E9EF'
c=canvas.Canvas(str(OUT),pagesize=(W,H))
c.setTitle('Guia visual de bolso | Mamãe Zen'); c.setAuthor('Mamãe Zen')
def box(x,y,w,h,color,r=14,stroke=None):
    c.setFillColor(HexColor(color)); c.setStrokeColor(HexColor(stroke or color)); c.roundRect(x,y,w,h,r,fill=1,stroke=int(bool(stroke)))
def txt(x,y,s,size=10,color=INK,font='Regular'):
    c.setFillColor(HexColor(color)); c.setFont(font,size); c.drawString(x,y,s)
def para(x,top,s,width=356,size=10,color=MUTED,font='Regular',leading=None):
    p=Paragraph(s,ParagraphStyle('p',fontName=font,fontSize=size,leading=leading or size*1.5,textColor=HexColor(color)))
    _,h=p.wrap(width,H); p.drawOn(c,x,top-h); return top-h

def head(n,kicker,title,subtitle):
    c.setFillColor(HexColor('#FFFFFF')); c.rect(0,0,W,H,fill=1,stroke=0)
    txt(32,558,'Mamãe Zen',12,INK,'Bold'); txt(325,558,f'GUIA / 0{n}',8,MUTED)
    box(32,519,28,3,PINK,1)
    txt(32,496,kicker.upper(),8,PINK,'Bold')
    para(32,480,title,size=25,color=INK,font='Bold',leading=29)
    para(32,410,subtitle,size=10)

def foot(n):
    c.setStrokeColor(HexColor(LINE)); c.line(32,40,388,40)
    txt(32,24,'mamaezen.app · Material educativo',8,MUTED); txt(374,24,f'{n:02}',8,PINK,'Bold'); c.showPage()
def item(y,num,title,body,h=64):
    box(32,y-h,356,h,'#F8F8FB',12)
    box(44,y-33,23,23,SOFT,8); txt(51,y-26,str(num),10,PINK,'Bold')
    txt(79,y-21,title,11,INK,'Bold'); para(79,y-29,body,width=294,size=9,leading=13)
def phone(x,y,ios=False):
    box(x,y,116,168,INK,16); box(x+5,y+5,106,158,'#FFFFFF',12)
    box(x+38,y+147,40,6,INK,3)
    txt(x+16,y+125,'mamaezen.app',8,MUTED)
    if ios:
        c.setStrokeColor(HexColor(PINK)); c.setLineWidth(2); c.rect(x+49,y+22,18,16,fill=0,stroke=1)
        c.line(x+58,y+29,x+58,y+47); c.line(x+58,y+47,x+53,y+42); c.line(x+58,y+47,x+63,y+42)
    else:
        for dy in [0,5,10]:
            c.setFillColor(HexColor(PINK)); c.circle(x+92,y+121+dy,1.4,fill=1,stroke=0)
    box(x+15,y+72,86,37,SOFT,8); txt(x+23,y+94,'Mamãe Zen',10,PINK,'Bold'); txt(x+23,y+82,'Na tela inicial',7,MUTED)
    txt(x+17,y+66,'Adicionar à tela',7,INK); txt(x+17,y+54,'inicial / Instalar',7,INK)
def crib(x,y):
    box(x,y,220,96,'#FFFFFF',18,LINE)
    c.setStrokeColor(HexColor(PINK)); c.setLineWidth(2)
    c.roundRect(x+22,y+18,176,61,7,stroke=1,fill=0)
    for xx in range(32,195,20): c.line(x+xx,y+18,x+xx,y+31)
    c.line(x+32,y+18,x+32,y+5); c.line(x+188,y+18,x+188,y+5)
    c.setFillColor(HexColor('#F9D5BF')); c.circle(x+79,y+54,13,fill=1,stroke=0)
    box(x+96,y+40,62,26,SOFT,12)
    c.setStrokeColor(HexColor(INK)); c.setLineWidth(1); c.line(x+74,y+56,x+78,y+56); c.line(x+83,y+56,x+87,y+56)
    txt(x+96,y+50,'DE COSTAS',6,PINK,'Bold')

# 01 · Editorial cover
c.setFillColor(HexColor('#0D0D12')); c.rect(0,0,W,H,fill=1,stroke=0)
box(296,396,170,220,'#24101E',75)
c.drawImage('src/assets/mamae-zen-logo.png',30,503,46,46,mask='auto',preserveAspectRatio=True)
txt(88,524,'Mamãe Zen',17,'#FFFFFF','Bold'); txt(88,507,'SEU GUIA DE BOAS-VINDAS',7,'#EFA4CD')
txt(32,445,'CUIDADO QUE CABE NA ROTINA',8,'#F2A9CD','Bold')
para(32,423,'Pequenos passos.<br/>Mais clareza<br/>para cuidar.',size=32,color='#FFFFFF',font='Bold',leading=38)
para(32,289,'Instale o aplicativo, organize os primeiros cuidados e consulte orientações de sono seguro.',size=12,color='#DADAE2',width=320)
crib(100,139)
for x,label in [(32,'INSTALAÇÃO'),(153,'SONO SEGURO'),(286,'SINAIS DE ALERTA')]:
    txt(x,104,label,7,'#F2A9CD','Bold')
para(32,77,'Sem formulários e sem dados da criança.<br/>O mesmo guia, gratuito, para toda família.',size=9,color='#DADAE2')
c.showPage()
# 02 · Installation
head(2,'Comece por aqui','Mamãe Zen na<br/>sua tela inicial','O ícone facilita voltar ao app. A instalação depende do navegador e sempre pede sua confirmação.')
phone(52,175); phone(252,175,True)
txt(52,357,'ANDROID · CHROME',9,PINK,'Bold'); txt(252,357,'IPHONE · SAFARI',9,PINK,'Bold')
para(32,160,'<b>1.</b> Abra mamaezen.app no Chrome.<br/><b>2.</b> Toque nos três pontos.<br/><b>3.</b> Escolha “Instalar aplicativo” ou “Adicionar à tela inicial”.<br/><b>4.</b> Confirme a instalação.',width=170,size=9,leading=14)
para(232,160,'<b>1.</b> Abra mamaezen.app no Safari.<br/><b>2.</b> Toque em Compartilhar.<br/><b>3.</b> Escolha “Adicionar à Tela de Início”.<br/><b>4.</b> Toque em “Adicionar”.',width=156,size=9,leading=14)
para(32,74,'Veio pelo Gmail ou WhatsApp? Abra o link no navegador do celular. Os nomes e a posição dos botões podem variar. O app precisa de internet.',size=8)
c.linkURL('https://mamaezen.app/instalar',(32,48,388,85),relative=0)
foot(2)
# 03 · Safe sleep
head(3,'Uma referência para cada noite','Sono seguro,<br/>sem complicar','Não existe rotina perfeita. Comece por um ambiente de sono adequado, tanto nas sonecas quanto à noite.')
crib(100,270)
item(255,1,'Coloque o bebê de costas','Em todos os períodos de sono. Não use a posição de lado como alternativa.',60)
item(183,2,'Superfície firme, plana e livre','Berço ou moisés apropriado, só com lençol ajustado. Sem travesseiros, mantas soltas, ninhos ou brinquedos.',72)
item(99,3,'Mesmo quarto, superfície separada','Evite dividir a cama. Não adormeça com o bebê no sofá ou em uma poltrona.',52)
foot(3)
# 04 · Care and urgent signs
head(4,'Observar é parte do cuidado','Primeiros cuidados.<br/>Quando pedir ajuda.','Este guia não diagnostica doenças nem substitui atendimento. Na dúvida, converse com o pediatra.')
item(372,1,'Uma rotina possível','Lave as mãos antes de cuidar. Observe mamadas, fraldas e mudanças no comportamento. Não dê medicamentos sem orientação.',72)
item(289,2,'Prepare a noite com calma','Reduza luz e estímulos. Acompanhe sinais de sono, sem impor horários rígidos. Despertares são comuns nos primeiros meses.',72)
box(32,103,356,104,SOFT,12)
txt(46,186,'PROCURE ATENDIMENTO IMEDIATO',10,PINK,'Bold')
para(46,173,'Dificuldade importante para respirar, pausas respiratórias, lábios arroxeados ou sonolência excessiva exigem avaliação urgente. Se o bebê não responde ou não respira normalmente, ligue 192 e siga as orientações.',width=328,size=9,leading=13)
para(32,87,'Menor de 3 meses com suspeita de febre? Procure avaliação médica imediatamente. A leitura varia conforme o local da medição; não use uma tabela isolada para decidir esperar.',size=8.5,leading=12)
foot(4)
# 05 · Support and linked sources
head(5,'Salve para consultar','Apoio por perto.<br/>Fontes para confiar.','Compartilhe com quem ajuda a cuidar. Os telefones abaixo são do Brasil; fora do país, use o serviço de emergência local.')
box(32,290,356,82,INK,14)
txt(48,338,'192',30,'#FFFFFF','Bold'); txt(140,342,'SAMU',13,'#FFFFFF','Bold'); txt(140,322,'Urgências médicas · Brasil',10,'#DADAE2')
c.linkURL('tel:192',(32,290,388,372),relative=0)
para(32,272,'Em uma urgência, não espere uma resposta do chat. O localizador do Mamãe Zen ajuda na busca, mas não substitui os serviços de emergência.',size=10)
box(32,180,356,36,PINK,12); txt(105,193,'Abrir o Mamãe Zen',12,'#FFFFFF','Bold'); c.linkURL('https://mamaezen.app',(32,180,388,216),relative=0)
txt(32,158,'REFERÊNCIAS · TOQUE PARA ABRIR',8,PINK,'Bold')
refs=[('AAP / HealthyChildren · Sono seguro','https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx'),('AAP / HealthyChildren · Febre no bebê','https://www.healthychildren.org/English/health-issues/conditions/fever/pages/fever-and-your-baby.aspx'),('Ministério da Saúde · Sinais de emergência','https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/b/bronquiolite/faq/em-que-situacoes-devo-procurar')]
for i,(label,url) in enumerate(refs):
    y=136-i*20; txt(32,y,label,8,MUTED); c.linkURL(url,(32,y-4,388,y+11),relative=0)
para(32,68,'Edição: dezembro de 2026. Conteúdo educativo selecionado a partir das referências acima; sem revisão médica individual ou prescrição.',size=7.5,leading=10)
foot(5)
c.save(); print(OUT)
