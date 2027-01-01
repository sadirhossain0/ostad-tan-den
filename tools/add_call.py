# Puts two stretches of the real bus helper recording behind the other sounds. The original file is not in the repository.
# usage: add_call.py <recording.mp3> <voice folder>
import subprocess,numpy as np,json,sys
SR=22050;F,V=sys.argv[1:3];J=json.load(open(V+'/fx.json'));data=open(V+'/fx.mp3','rb').read()
assert 'call1' not in J,'already added'
for k,a,b in(('call1',72.3,83.9),('call2',66.6,69.35)):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',F,'-af','highpass=f=230,highpass=f=230','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
    n=len(x);i=int(.12*SR);o=int(.45*SR);x[:i]*=np.linspace(0,1,i);x[-o:]*=np.linspace(1,0,o)**2;x=np.tanh(x*.17/np.sqrt((x**2).mean()))
    m=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','64k','-write_xing','0','-f','mp3','-'],input=x.astype(np.float32).tobytes(),capture_output=True,check=True).stdout
    J[k]=[len(data),len(m),0];data+=m;print(k,round(n/SR,2),'s',len(m)//1024,'kB peak',round(float(abs(x).max()),2))
json.dump(J,open(V+'/fx.json','w'),separators=(',',':'));open(V+'/fx.mp3','wb').write(data)
