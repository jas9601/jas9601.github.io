import warnings;warnings.filterwarnings("ignore")
import pandas as pd,glob,numpy as np
pd.set_option("display.width",250,"display.max_columns",40);E=[];P=[]
for f in sorted(glob.glob('/home/claude/skc/o/data/matches/*/*dynamic_events.csv')):
    E.append(pd.read_csv(f,low_memory=False));P.append(pd.read_csv(f.replace('dynamic_events','phases_of_play')))
n=len(E);e=pd.concat(E);p=pd.concat(P);print('Spiele',n)
b=e[e.event_type=='player_possession']
op=~b.team_in_possession_phase_type.isin(['set_play','chaotic'])
print('Ballbesitze je Spiel',len(b)/n,'Dauer',b.duration.median())
b=b.assign(zone=pd.cut(b.x_start+52.5,[-5,17.5,35,52.5,70,87.5,110],labels=['0-17','17-35','35-52','52-70','70-87','87-105']))
print(b[op].groupby('zone',observed=True)[['last_defensive_line_height_start','n_teammates_ahead_start','n_opponents_ahead_start','separation_start','separation_end','n_passing_options','n_off_ball_runs','inside_defensive_shape_start']].mean().round(2))
print('sep quantile',b[op].groupby('zone',observed=True).separation_start.quantile([.1,.25,.5,.75]).unstack().round(1))
g=p.groupby('team_in_possession_phase_type');print(g[['team_in_possession_width_start','team_in_possession_length_start','team_out_of_possession_width_start','team_out_of_possession_length_start','duration']].mean().round(1).assign(n=g.size()/n))
r=e[e.event_type=='off_ball_run'];print('Laeufe je Spiel',len(r)/n);g=r.groupby('event_subtype');print(g[['distance_covered','speed_avg','duration','targeted','received','separation_start','separation_end']].mean().round(2).assign(n=(g.size()/n).round(1)))
o=e[e.event_type=='on_ball_engagement'];g=o.groupby('event_subtype');print(g[['duration','distance_covered','speed_avg','interplayer_distance_start','interplayer_distance_min','goal_side_start']].mean(numeric_only=True).round(2).assign(n=(g.size()/n).round(1)))
