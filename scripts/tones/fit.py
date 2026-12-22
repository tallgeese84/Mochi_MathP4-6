"""Fit a small four-way acoustic classifier on relative contours. No speaker or text features."""
import json,numpy as np
from sklearn.neural_network import MLPClassifier
from pathlib import Path
import sklearn
rng=np.random.default_rng(1729)
t=np.linspace(0,1,21)
train=[];ys=[]
def add(c,y,k):
 for _ in range(k):
  x=t+rng.uniform(-.135,.135)*4*t*(1-t)
  u=np.interp(x,t,c)*rng.uniform(.70,1.35)
  u+=rng.normal(0,.42)*(t-.5)+np.interp(t,t[::5],rng.normal(0,.18,5))
  u-=u.mean()
  u0=u[:4].mean();u1=u[-3:].mean();m=min(u[5:15])
  train.append([u0-m,u1-m,u1-u0,max(u[1:8])-u1,np.ptp(u),*u[1:20:3]])
  ys.append(y)
infile=json.loads(Path(__file__).with_name('contours.json').read_text())
for k,v in sorted(infile.items()):
 if not k.startswith('cw-'):continue
 add(v['curve'],int(k[-1]),24)
# Cover pitch ranges, timing and contour variants outside one speaker's voice.
for i in range(196):
 add(rng.uniform(-1.0,1.0)*t + rng.uniform(-.9,.65)*np.sin(np.pi*t),1,3)
 add(rng.uniform(3.5,10.0)*t**rng.uniform(.72,2.7)-rng.uniform(0,1.8)*np.sin(np.pi*t),2,3)
 # A small initial dip can precede a rising tone. Contrast its early
 # minimum and higher endpoint with a full third tone in isolation.
 b=rng.uniform(.25,3.25)
 add(np.interp(t,[0,rng.uniform(.16,.44),1],[b,0,b+rng.uniform(2.4,7.3)]),2,3)
 b=rng.uniform(2.7,7.6)
 add(np.interp(t,[0,rng.uniform(.34,.74),1],[b,0,b+rng.uniform(-2.0,1.75)]),3,4)
 add(-rng.uniform(3.7,11.)*t**rng.uniform(.66,1.9)+rng.uniform(-1,2.0)*np.sin(np.pi*t),4,3)
X=np.array(train)/4
net=MLPClassifier(random_state=27,hidden_layer_sizes=(12,),alpha=1,activation="tanh",max_iter=700,solver="lbfgs",tol=1e-6).fit(X,ys)
weights=[v.round(6).tolist() for v in [net.coefs_[0].T,net.intercepts_[0],net.coefs_[1].T,net.intercepts_[1]]]
# Class order must match the four buttons and the acoustic decision code.
assert list(net.classes_)==[1,2,3,4]
print(sklearn.__version__,np.__version__,len(ys),net.classes_)
json.dump(weights,open('weights.json','w'),separators=(',',':'))
