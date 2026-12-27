import sys,numpy as np;from PIL import Image
a=np.load('sortie/sol-%s.npz'%sys.argv[1]);v=a['V'];b=np.load('sortie/vol-%s.npz'%sys.argv[1])['V'];S='sortie/voir.png'
g=np.clip(v,0,1)**.45*255;u=np.nan_to_num(b[:,3,:,2])**.45*255
A=Image.fromarray(g.astype('u1')).resize((1400,560));C=Image.fromarray(np.clip(u,0,255).astype('u1')).resize((1400,560),0);M=Image.new('L',(1400,1120));M.paste(A);M.paste(C,(0,560));M.save(S);print(np.percentile(v,[5,25,50,75,95]))
