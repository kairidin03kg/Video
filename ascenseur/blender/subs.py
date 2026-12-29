import json
W=json.load(open('voice/words_fr.json'));R=json.load(open('voice/lines.json'));SH=json.load(open('grey/shots.json'))
RU=["Между седьмым и восьмым этажом загорается кнопка без номера.|Ты нажимаешь. Двери открываются.|Вкусно пахнет жареной картошкой.","— Опять без кепки ходишь?","Это твой дед.|Его похоронили в марте.","Пятьдесят пять.|Над дверью начинается обратный отсчёт.|Ты хватаешь его за рукав.","— Дед, пошли домой!","— Погоди, газ выключу.","Он шаркает на кухню в одном тапке.|Второй до сих пор стоит у тебя в прихожей.","Тридцать пять.|Свет гаснет, комната за комнатой.|Ты тащишь его к лифту.","— Я не приехал в больницу.","— Знаю. Пробки.","— Дед, пробок не было.","— Знаю.","Двадцать.|В кабине ты жмёшь «один». Ничего.|Ещё раз. Ничего.|Дед смотрит в коридор.|Там, на стене, горит кнопка.|Лифт отправляют только оттуда.","— Дед! Нет!","Он надевает на тебя свою кепку и выходит.","— Не ходи без кепки.","Твой этаж.|Кнопки без номера больше нет.|Кепка ещё тёплая.|Ты открываешь дверь квартиры.|В прихожей больше нет второго тапка."]
# word index (inside each line) where every subtitle piece begins
ST={0:[0,12,18],2:[0,3],3:[0,1,10],6:[0,11],7:[0,1,7],12:[0,1,9,11,16,23],16:[0,2,8,13,20]}
f=lambda t:f"{int(t//3600)}:{int(t//60)%60:02}:{t%60:05.2f}"
o="[Script Info]\nPlayResX: 640\nPlayResY: 360\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV\nStyle: S,DejaVu Sans,17,&H00FFFFFF,&H00000000,&H00000000,0,1,2,0,2,20,20,12\nStyle: N,DejaVu Sans,13,&H0000E0FF,&H00000000,&H00000000,1,1,1.5,0,7,8,8,6\n[Events]\nFormat: Layer,Start,End,Style,Text\n"
k=0
for i,_,_,_,t in R:
    w=t.replace(' ?','?').replace(' !','!').split();P=RU[i].split('|');s=ST.get(i,[0]);assert len(P)==len(s),i
    for j,p in enumerate(P):
        a=W['words'][k+s[j]];e=W['words'][k+(s[j+1] if j+1<len(s) else len(w))-1]['end']+.25; print(round(a['start'],2),a['word'],'|',p)
        if j+1<len(s): e=min(e,W['words'][k+s[j+1]]['start'])
        o+=f"Dialogue: 0,{f(a['start'])},{f(e)},S,{p}\n"
    k+=len(w)
for i,(t,n) in enumerate(SH):
    e=SH[i+1][0] if i+1<len(SH) else W['duration']; q=t
    while q<e-.01: z=min(e,int(q+1.0001)); o+=f"Dialogue: 1,{f(q)},{f(z)},N,План {i+1}   {int(q)//60}:{int(q)%60:02}\n"; q=z
open('grey/o.ass','w').write(o)
