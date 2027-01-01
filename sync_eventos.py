#!/usr/bin/env python3
"""Sincroniza próximos eventos del Google Calendar de Ramiro al panel TV.

Lee la agenda de 30 días, filtra rutinas diarias y clases, y escribe
la lista en panel.json (campo "eventos"). El panel mezcla estos eventos
con los manuales de la app Familia.
"""
import json
import re
import subprocess
import sys
from datetime import date

RUTINA = re.compile(r'^(daycare|gym|trabajo|estudio|entrenamiento|💪)', re.I)
CLASE = re.compile(r'^[A-Z]{2,4} ?\d{3}\b')
PANEL = '/home/hatch/workspace/panel-tv/panel.json'


def main():
    out = subprocess.run(
        ['/opt/hatch/bin/hatch_gws_cli', 'calendar', '+agenda', '--days', '30',
         '--timezone', 'America/Denver', '--format', 'json'],
        capture_output=True, text=True, timeout=120)
    if out.returncode != 0:
        print('agenda falló:', out.stderr[:300], file=sys.stderr)
        return 1
    data = json.loads(out.stdout)
    hoy = date.today().isoformat()
    eventos = []
    for e in data.get('events') or []:
        cal = e.get('calendar') or ''
        if 'classroom' in cal or 'Persever' in cal:
            continue
        titulo = (e.get('summary') or '').strip()
        if not titulo or RUTINA.search(titulo) or CLASE.search(titulo):
            continue
        if e.get('all_day'):
            fecha, hora = (e.get('start') or '')[:10], ''
        else:
            local = (e.get('event_starts_at') or {}).get('user_local') or ''
            fecha, hora = local[:10], local[11:16]
        if not fecha or fecha < hoy:
            continue
        eventos.append({'fecha': fecha, 'titulo': titulo, 'hora': hora})
    eventos.sort(key=lambda x: (x['fecha'], x['hora']))
    vistos, final = set(), []
    for e in eventos:
        k = (e['fecha'], e['titulo'])
        if k in vistos:
            continue
        vistos.add(k)
        final.append(e)
    final = final[:6]

    panel = json.load(open(PANEL, encoding='utf-8'))
    if panel.get('eventos') == final:
        print('sin cambios:', len(final), 'eventos')
        return 0
    panel['eventos'] = final
    with open(PANEL, 'w', encoding='utf-8') as f:
        json.dump(panel, f, ensure_ascii=False, indent=2)
    print('eventos actualizados:', len(final))
    for e in final:
        print(e['fecha'], e['hora'], e['titulo'])
    return 0


if __name__ == '__main__':
    sys.exit(main())
