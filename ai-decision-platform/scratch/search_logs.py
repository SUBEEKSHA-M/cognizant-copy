import os
import glob

brain_dir = r'C:\Users\subee\.gemini\antigravity\brain'
pattern = os.path.join(brain_dir, '*', '.system_generated', 'logs', 'overview.txt')

for log_path in glob.glob(pattern):
    try:
        with open(log_path, 'r', encoding='utf-8') as f:
            content = f.read()
            if 'company' in content.lower() or 'symbol' in content.lower() or '17' in content:
                print(f"Found in {log_path}")
                # Print a bit of context if found
                # For example, look for a list of companies
    except Exception as e:
        pass
