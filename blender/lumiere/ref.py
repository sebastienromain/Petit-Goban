import sys;from scene import *
d,out=sys.argv[1:3];craie='craie' in sys.argv;S=ouvrir(48);S.cycles.use_denoising=True;s=Sc(d);O=jardin(s,craie);dit('monté');ciel(1.);soleil(s.inf['soleil'],4.2)
for o in O.values():
    if not isinstance(o,int) and s.m[o['id']]['sans']:o.visible_shadow=False # comme dans le jeu, le bosquet ne porte pas d'ombre sur le jardin
camera([-8,38,-50],[-24,24,-160],64,1000,600);rendre(out,'Standard' if craie else 'AgX',-.6)
