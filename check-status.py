#!/usr/bin/env python3
import subprocess
import time
import socket

def is_port_open(port, host='localhost'):
    """Check if a port is open and responding"""
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.settimeout(2)
    try:
        result = sock.connect_ex((host, port))
        return result == 0
    except:
        return False
    finally:
        sock.close()

def get_container_logs(container_name, lines=20):
    """Get last N lines of container logs"""
    try:
        result = subprocess.run(
            ['docker', 'logs', container_name, '--tail', str(lines)],
            capture_output=True,
            text=True,
            timeout=10
        )
        return result.stdout + result.stderr
    except Exception as e:
        return f"Error: {str(e)}"

def check_services():
    """Check status of all services"""
    services = {
        'Backend': {'port': 3000, 'container': 'yatrapay-backend'},
        'Frontend': {'port': 3001, 'container': 'yatrapay-frontend'},
        'PostgreSQL': {'port': 5433, 'container': 'yatrapay-postgres'},
        'Redis': {'port': 6379, 'container': 'yatrapay-redis'},
        'Kafka': {'port': 9092, 'container': 'yatrapay-kafka'},
    }
    
    print("\n" + "="*60)
    print("YatraPay Service Status Check")
    print("="*60 + "\n")
    
    for service_name, service_info in services.items():
        port = service_info['port']
        container = service_info['container']
        is_listening = is_port_open(port)
        
        status = "✅ LISTENING" if is_listening else "⏳ NOT RESPONDING"
        print(f"{service_name:15} (port {port:5}): {status}")
        
        # Show recent logs for services not responding
        if not is_listening:
            print(f"  Recent logs for {container}:")
            logs = get_container_logs(container, 5)
            if logs:
                for line in logs.split('\n')[-5:]:
                    if line.strip():
                        print(f"    {line[:70]}")
    
    print("\n" + "="*60 + "\n")
    
    # Check if all critical services are ready
    all_ready = (is_port_open(3000) and is_port_open(3001))
    if all_ready:
        print("✨ YatraPay is ready!")
        print("  Frontend: http://localhost:3001")
        print("  Backend API: http://localhost:3000")
    else:
        print("⏳ Services still initializing... Please wait...")
        print("   Typical initialization time: 3-5 minutes for npm install")

if __name__ == '__main__':
    check_services()
