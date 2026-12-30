# Uebersetzt das PC-Programm ausserhalb von Unreal. Aufruf durch einen Auftrag, laeuft danach allein weiter.
import subprocess, os, time, sys
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, 'KPSpiel'); L = os.path.join(H, 'bau_log.txt')
def log(t): open(L, 'a', encoding='utf-8').write(time.strftime('%H:%M:%S ') + t + '\n')
open(L, 'w').close(); log('Beginn')
for v in range(40):
    t0 = time.time(); r = subprocess.run(['cmd', '/c', r'C:\Users\Jascha\Epic Games\UE_5.9\Engine\Build\BatchFiles\Build.bat', 'KPSpielEditor', 'Win64', 'Development', '-Project=' + os.path.join(P, 'KPSpiel.uproject'), '-WaitMutex', '-NoHotReload'], capture_output=True, text=True, errors='replace', creationflags=0x08000000)
    o = r.stdout + r.stderr
    if 'Live Coding is active' in o: time.sleep(15); continue
    Z = [x for x in o.split('\n') if 'error' in x.lower() or 'warning C' in x or 'Result' in x or 'Total exec' in x]; log('Versuch %d, Code %s, %.0f s\n%s\n%s' % (v, r.returncode, time.time() - t0, '\n'.join(dict.fromkeys(Z))[:12000], o[-1500:])); break
log('BAU ENDE')
