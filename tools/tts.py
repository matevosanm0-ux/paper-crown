import json,base64,subprocess,sys,urllib.request,wave
txt,voice,out,model=sys.argv[1:5]
body={"contents":[{"parts":[{"text":txt}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":voice}}}}}
r=subprocess.run(['curl','-sS','-m','110','-X','POST',f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent','-H','x-goog-api-key: dummy','-H','Content-Type: application/json','-d',json.dumps(body)],capture_output=True,text=True)
d=json.loads(r.stdout)
try: p=d['candidates'][0]['content']['parts'][0]['inlineData']
except Exception: print(json.dumps(d)[:900]); sys.exit(1)
pcm=base64.b64decode(p['data']); print(p['mimeType'],len(pcm))
if pcm[:4]==b'RIFF': open(out,'wb').write(pcm)
else:
    w=wave.open(out,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm); w.close()
