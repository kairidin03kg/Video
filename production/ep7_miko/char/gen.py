import sys,json,base64,urllib.request
def gen(prompt,out,size="1536x1024",q="medium",model="gpt-image-2"):
    body=json.dumps({"model":model,"prompt":prompt,"size":size,"quality":q,"n":1}).encode()
    r=urllib.request.Request("https://api.openai.com/v1/images/generations",body,{"Content-Type":"application/json","Authorization":"Bearer sk-dummy"})
    d=json.load(urllib.request.urlopen(r,timeout=300))
    open(out,"wb").write(base64.b64decode(d["data"][0]["b64_json"]));print("ok",out)
if __name__=="__main__":
    gen(sys.argv[1],sys.argv[2],*(sys.argv[3:]))
