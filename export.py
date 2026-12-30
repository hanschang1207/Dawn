import csv,json
def table(f,keys):
 w=csv.writer(open(f+'.csv','w',encoding='utf-8-sig',newline=''));w.writerow(keys.split());return w
a=table('summary','難度 構築 局數 通關 通關率% 勝局平均餘血 每局平均回合 勝局平均回合')
b=table('cards','難度 構築 卡片ID 卡名 曾入組局 曾入手局 使用局 入組後勝局 入組率% 入手後使用率% 入組後勝率%')
c=table('rooms','難度 構築 房間 到達 死亡 死亡率%')
for f,n in [('standard','標準'),('original','原案')]:
 for x in json.load(open(f+'.json',encoding='utf-8-sig')):
  l=[n,x['build']]
  assert x['wins']+sum(i['deaths'] for i in x['rooms'])==x['N']
  a.writerow(l+[x[k] for k in ['N','wins','winPct','winHP','meanTurns','winTurns']])
  for i in x['cards']:
   assert i['used']<=i['seen']<=x['N'] and i['wins']<=i['obtained']<=x['N']
   b.writerow(l+list(i.values()))
  for i in x['rooms']:c.writerow(l+list(i.values()))
