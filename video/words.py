import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
A=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
m=WhisperModel('base.en',device='cpu',compute_type='int8'); s,_=m.transcribe(A,word_timestamps=True,vad_filter=False,initial_prompt='Pip the pawn. Rewind!')
w=[[x.word.strip(),round(x.start,2),round(x.end,2)] for g in s for x in g.words]; json.dump(w,open(sys.argv[2],'w')); print(' '.join(f'{a}@{b}' for a,b,c in w))
