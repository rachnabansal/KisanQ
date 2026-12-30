"""Offline synthetic benchmark. Run with backend's locked ml dependency group."""
import json
from pathlib import Path
from datetime import date, timedelta
import numpy as np
import sklearn
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score

ROOT = Path(__file__).resolve().parents[1]
SEED = 1837
rng = np.random.default_rng(SEED)
start = date(2025, 1, 1)
cut = 144
days = 180
waits, slots = [], []
# Different latent service conditions by date. No queue outcome is an input.
for d in range(days):
    weekend = (start + timedelta(days=d)).weekday() >= 5
    pace = rng.lognormal(0, .12)
    for _ in range(80):
        counters = int(rng.integers(1, 6))
        ahead = int(rng.integers(0, 31))
        occupied = counters if ahead else int(rng.integers(0, counters + 1))
        baseline = 5 * ((ahead + occupied) // counters)
        free = np.zeros(counters)
        free[:occupied] = rng.uniform(0, 6, occupied) * pace
        for i in range(ahead):
            free[free.argmin()] += rng.gamma(6, 1.1) * pace
        waits.append([d, ahead, counters, baseline, min(free)])
    for centre in range(2):
        for crop in range(3):
            demand = rng.normal(0, .09)
            lead = int(rng.integers(0, 8))
            for morning in (1, 0):
                capacity = int(rng.choice([15, 20, 25]))
                interest = np.clip(.52 + .19*morning + .08*weekend + demand
                                   + rng.normal(0,.14), .12, .98)
                booked = rng.binomial(capacity, interest * (1 - .09*lead))
                # Remaining reservations depend on time left, daily demand and shift.
                added = rng.binomial(capacity-booked, min(.95, (.035+.089*lead)*interest))
                arrivals = rng.binomial(booked+added, .87+.05*morning-.04*weekend)
                slots.append([d, centre, crop, morning, int(weekend), lead, capacity, booked, arrivals])

def save(name, value):
    path = ROOT / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False)+"\n",encoding="utf8")

def metrics(y, pred):
    return {"mae":round(float(mean_absolute_error(y,pred)),4),
            "rmse":round(float(root_mean_squared_error(y,pred)),4),
            "r2":round(float(r2_score(y,pred)),4),
            "p90_absolute_error":round(float(np.quantile(abs(y-pred),.90)),4)}

models = {}
report = {"synthetic":True,"seed":SEED,"numpy":np.__version__,"sklearn":sklearn.__version__,
          "train":[str(start),str(start+timedelta(days=cut-1))],
          "test":[str(start+timedelta(days=cut)),str(start+timedelta(days=days-1))]}

def fit(name, rows, x, y, baseline, ceiling):
    train = rows[:,0]<cut
    test = ~train
    model = Ridge(alpha=1).fit(x[train], y[train])
    models[name] = [model.intercept_, *model.coef_]
    pred = np.clip(model.predict(x),0,ceiling)
    if name=="wait":
        pred[baseline==0]=0
    report[name]={"training_rows":int(sum(train)),"test_rows":int(sum(test)),
                  "ridge":metrics(y[test],pred[test]),"baseline":metrics(y[test],baseline[test])}
    return pred

w = np.array(waits)
_, a, c, base, actual = w.T
wp = fit("wait",w,np.column_stack([a/c,1/c,base]),actual,base,None)
s = np.array(slots)
d, centre, crop, morning, weekend, lead, capacity, booked, arrivals=s.T
fill = booked/capacity
target = arrivals/capacity
sp = fit("load",s,np.column_stack([fill,lead,lead*fill,morning,weekend,lead*morning]),target,fill,1)
# Eligible matched pairs, same day, centre and crop. Earlier window wins ties.
pairs = np.arange(len(s)).reshape(-1,2)
pairs = pairs[(d[pairs[:,0]]>=cut)&(booked[pairs]<capacity[pairs]).all(axis=1)]
def rank(score):
    selected = pairs[np.arange(len(pairs)),score[pairs].argmin(axis=1)]
    regret = target[selected]-target[pairs].min(axis=1)
    return {"optimal_or_tied":round(float(np.mean(regret==0)),4),
            "mean_excess_load_pp":round(float(regret.mean()*100),3)}
report["recommendation"]={"pairs":len(pairs),"model":rank(sp),"capacity_rule":rank(fill)}
save("frontend/src/ml/coefficients.json",models)
save("codex-evidence/verification/phase9/metrics.json",report)
save("ml/datasets/synthetic.json",{"waits":waits,"slots":slots})
print(json.dumps(report,indent=2))
