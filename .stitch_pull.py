import json, subprocess, os, urllib.request

API = "AQ.Ab8RN6JCYQXEpRNIuFZu0X2CYIvV6A5JtJM8iwmcWiLIlolKBw"
URL = "https://stitch.googleapis.com/mcp"
PROJ = "2600859006261973100"
OUT = ".stitch-export"
os.makedirs(OUT, exist_ok=True)

screens = [
    ("dashboard",        "78319cc274584e38be10a26d8da81fdf"),
    ("yield-prediction", "e3a87bae48154dadbbaf0fc74fafeaee"),
    ("prediction-result","b872833690f34c3181cd0159b43ec645"),
    ("recommendations",  "c81ca8a15173477daf6f07b4631fe775"),
    ("insights",         "640eb09a444c4d1b9619e3606ee121e8"),
    ("settings",         "772f1a22f23147baae2347da11ac2077"),
]

def mcp_call(idn, sid):
    body = json.dumps({
        "jsonrpc":"2.0","id":idn,"method":"tools/call",
        "params":{"name":"get_screen","arguments":{"name":f"projects/{PROJ}/screens/{sid}"}}
    })
    p = subprocess.run([
        "curl","-s","-X","POST",URL,
        "-H","Content-Type: application/json",
        "-H","Accept: application/json, text/event-stream",
        "-H",f"X-Goog-Api-Key: {API}",
        "-d",body
    ], capture_output=True, text=True)
    return json.loads(p.stdout)

manifest = {}
for i,(slug,sid) in enumerate(screens, start=10):
    resp = mcp_call(i, sid)
    inner = json.loads(resp["result"]["content"][0]["text"])
    dl = inner["htmlCode"]["downloadUrl"]
    fn = os.path.join(OUT, f"{slug}.html")
    urllib.request.urlretrieve(dl, fn)
    size = os.path.getsize(fn)
    manifest[slug] = {"id":sid,"title":inner["title"],"file":fn,
                      "width":inner.get("width"),"height":inner.get("height")}
    print(f"{slug:20s} -> {size:>8,} bytes  ({inner['title']})")

json.dump(manifest, open(os.path.join(OUT,"_manifest.json"),"w"), indent=2)
print("\nDONE. Files in", OUT)
