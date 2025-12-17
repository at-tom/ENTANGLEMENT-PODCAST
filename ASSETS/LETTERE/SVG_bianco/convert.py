import os
import re

# --- CONFIGURAZIONE ---
TARGET_COLOR = "#ECEDEF"  # Il tuo grigio chiaro
FOLDER_PATH = os.path.dirname(os.path.abspath(__file__))

print(f"📂 Cartella di lavoro: {FOLDER_PATH}")
print(f"🎨 Sostituisco TUTTO il nero (fill e stroke) con: {TARGET_COLOR}")

def convert_svgs():
    count = 0
    
    try:
        files = os.listdir(FOLDER_PATH)
    except FileNotFoundError:
        print("Errore: Cartella non trovata.")
        return

    for filename in files:
        if filename.lower().endswith(".svg"):
            filepath = os.path.join(FOLDER_PATH, filename)
            
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            
            original_content = content

            # LISTA DI SOSTITUZIONI MANUALI (Più sicura)
            # Copriamo attributi normali (=) e stili CSS (:)
            replacements = [
                # Attributi standard
                ('fill="#000000"', f'fill="{TARGET_COLOR}"'),
                ('fill="#000"',    f'fill="{TARGET_COLOR}"'),
                ('fill="black"',   f'fill="{TARGET_COLOR}"'),
                ('stroke="#000000"', f'stroke="{TARGET_COLOR}"'),
                ('stroke="#000"',    f'stroke="{TARGET_COLOR}"'),
                ('stroke="black"',   f'stroke="{TARGET_COLOR}"'),
                
                # Stili CSS (dentro style="...") - Nota i due punti
                ('fill:#000000', f'fill:{TARGET_COLOR}'),
                ('fill:#000',    f'fill:{TARGET_COLOR}'),
                ('fill:black',   f'fill:{TARGET_COLOR}'),
                ('stroke:#000000', f'stroke:{TARGET_COLOR}'),
                ('stroke:#000',    f'stroke:{TARGET_COLOR}'),
                ('stroke:black',   f'stroke:{TARGET_COLOR}'),
                
                # Varianti con spazi (per sicurezza)
                ('stroke: #000000', f'stroke: {TARGET_COLOR}'),
                ('stroke: #000',    f'stroke: {TARGET_COLOR}'),
            ]

            # 1. Applica le sostituzioni della lista
            for old, new in replacements:
                # Facciamo replace case-insensitive per beccare anche #000000 o BLACK
                # (Tecnica un po' grezza ma efficace per script veloci)
                content = content.replace(old, new)
                content = content.replace(old.upper(), new) 

            # 2. CONTROLLO FINALE "NUCLEAR" (Opzionale ma utile)
            # Se c'è ancora un #000000 in giro che non abbiamo beccato, lo pialliamo.
            # Rischioso solo se hai ID che si chiamano "id-000000", ma raro.
            content = content.replace('"#000000"', f'"{TARGET_COLOR}"')
            content = content.replace('"#000"', f'"{TARGET_COLOR}"')

            # Scrive solo se cambiato
            if content != original_content:
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(f"✅ Modificato: {filename}")
                count += 1
            else:
                print(f"⏭️  Nessun nero trovato in: {filename}")

    print(f"\nFinito. Modificati {count} file.")

if __name__ == "__main__":
    convert_svgs()