import json
import os
from collections import defaultdict

def parse_move_in_out(filepath, has_system_col):
    if not os.path.exists(filepath): return []
    with open(filepath, 'r', encoding='utf-8') as f:
        lines = f.read().splitlines()
    
    orders = []
    current_order = None
    
    start_parsing = False
    
    for line in lines:
        if not line.strip(): continue
        if line.startswith('SHEET:') or line.startswith('OrderID |') or line.startswith(' OrderID |'): 
            start_parsing = True
            continue
            
        parts = [p.strip() for p in line.split(' | ')]
        if len(parts) < 6: continue
        
        order_id = parts[0].strip()
        if order_id and order_id != current_order:
            current_order = order_id
            order_status = parts[1].strip()
            orders.append({
                "orderId": order_id,
                "status": order_status,
                "steps": []
            })
            
        if not current_order: continue
        
        if has_system_col:
            if len(parts) >= 9:
                req_raw = parts[7].strip()
                res_raw = parts[8].strip()
                
                req_json, res_json = req_raw, res_raw
                if req_raw.startswith('{'):
                    try: req_json = json.loads(req_raw)
                    except: pass
                if res_raw.startswith('{'):
                    try: res_json = json.loads(res_raw)
                    except: pass
                    
                orders[-1]["steps"].append({
                    "name": parts[2].strip(),
                    "status": parts[3].strip(),
                    "system": parts[4].strip(),
                    "bound": parts[5].strip(),
                    "timestamp": parts[6].strip(),
                    "request": req_json,
                    "response": res_json,
                })
        else:
            if len(parts) >= 8:
                req_raw = parts[6].strip()
                res_raw = parts[7].strip()
                
                req_json, res_json = req_raw, res_raw
                if req_raw.startswith('{'):
                    try: req_json = json.loads(req_raw)
                    except: pass
                if res_raw.startswith('{'):
                    try: res_json = json.loads(res_raw)
                    except: pass
                    
                orders[-1]["steps"].append({
                    "name": parts[2].strip(),
                    "status": parts[3].strip(),
                    "bound": parts[4].strip(),
                    "timestamp": parts[5].strip(),
                    "request": req_json,
                    "response": res_json,
                })
                
    return orders

def parse_complex(steps_file, payloads_file):
    if not os.path.exists(steps_file) or not os.path.exists(payloads_file): return []
    
    # Parse Payloads
    # orderId -> useCase -> list of payloads
    payloads_by_step = defaultdict(lambda: defaultdict(list))
    with open(payloads_file, 'r', encoding='utf-8') as f:
        for line in f.read().splitlines():
            if not line.strip() or line.startswith('SHEET:') or line.startswith('OrderID |'): continue
            parts = [p.strip() for p in line.split(' | ')]
            if len(parts) < 5: continue
            
            order_id = parts[0]
            use_case = parts[2]
            payload_str = parts[3]
            try:
                payload_json = json.loads(payload_str)
            except:
                payload_json = payload_str
            timestamp = parts[4]
            
            payloads_by_step[order_id][use_case].append({
                "ts": timestamp,
                "data": payload_json
            })
            
    # Parse Steps
    orders_map = {}
    with open(steps_file, 'r', encoding='utf-8') as f:
        current_order = None
        for line in f.read().splitlines():
            if not line.strip() or line.startswith('SHEET:') or line.startswith(' | Order Status'): continue
            parts = [p.strip() for p in line.split(' | ')]
            if len(parts) < 13: continue
            
            order_id = parts[0]
            if order_id and order_id != current_order:
                current_order = order_id
                orders_map[current_order] = {
                    "orderId": current_order,
                    "status": parts[1],
                    "steps": []
                }
                
            if not current_order: continue
            
            step_name = parts[6]
            step_status = parts[11]
            bound = parts[12]
            timestamp = parts[13] if len(parts) > 13 else ""
            
            # Find request/response
            req_data = None
            res_data = None
            if current_order in payloads_by_step and step_name in payloads_by_step[current_order]:
                pl_list = sorted(payloads_by_step[current_order][step_name], key=lambda x: x["ts"])
                if len(pl_list) > 0:
                    req_data = pl_list[0]["data"]
                if len(pl_list) > 1:
                    res_data = pl_list[1]["data"]
                    
            orders_map[current_order]["steps"].append({
                "name": step_name,
                "status": step_status,
                "bound": bound,
                "timestamp": timestamp,
                "request": req_data,
                "response": res_data
            })
            
    return list(orders_map.values())

def main():
    base_dir = '/Users/gtsol/source/repos/Dashboard'
    
    print("Parsing MoveIn...")
    move_in = parse_move_in_out(os.path.join(base_dir, 'xlsx_sheet_MoveIn.txt'), has_system_col=False)
    print("Parsing MoveOut...")
    move_out = parse_move_in_out(os.path.join(base_dir, 'xlsx_sheet_MoveOut.txt'), has_system_col=True)
    
    print("Parsing Modification...")
    mod = parse_complex(
        os.path.join(base_dir, 'xlsx_sheet_Modification_Steps.txt'),
        os.path.join(base_dir, 'xlsx_sheet_Modification_Payloads.txt')
    )
    print("Parsing Succession...")
    succ = parse_complex(
        os.path.join(base_dir, 'xlsx_sheet_Succession_Steps.txt'),
        os.path.join(base_dir, 'xlsx_sheet_Succession_Payloads.txt')
    )
    
    out_path = os.path.join(base_dir, 'orderflow-enterprise', 'src', 'lib', 'exact-excel-data.json')
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump({
            "MoveIn": move_in,
            "MoveOut": move_out,
            "Modification": mod,
            "Succession": succ
        }, f, indent=2, ensure_ascii=False)
        
    print(f"Done. MoveIn={len(move_in)}, MoveOut={len(move_out)}, Modification={len(mod)}, Succession={len(succ)}")

if __name__ == '__main__':
    main()
